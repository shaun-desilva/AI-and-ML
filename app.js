const lectureCount = 14;
const tabs = document.querySelector("#tabs");
const lesson = document.querySelector("#lesson");
const material = document.querySelector("#material");
const reviewButton = document.querySelector("#reviewed");
const previous = document.querySelector("#previous");
const next = document.querySelector("#next");
const mobile = matchMedia("(max-width: 650px)");
const progressKey = "exam-study-plan.reviewed.v1";
const guide = document.querySelector("#guide");
const sectionPicker = document.querySelector("#section-picker");

let active = 1;
let reviewed = new Set();
try {
  const saved = JSON.parse(localStorage.getItem(progressKey) || "[]");
  if (Array.isArray(saved)) reviewed = new Set(saved.filter(id => Object.hasOwn(lessons, id)));
} catch {
  // Study controls continue to work when storage is unavailable.
}

function element(tag, text) {
  const node = document.createElement(tag);
  if (text !== undefined) node.textContent = text;
  return node;
}

const buttons = Array.from({ length: lectureCount }, (_, index) => {
  const id = index + 1;
  const button = element("button");
  button.type = "button";
  button.id = "tab-" + id;
  button.setAttribute("role", "tab");
  button.setAttribute("aria-controls", "lesson");
  button.addEventListener("click", () => select(id));
  tabs.append(button);
  return button;
});

function refreshProgress() {
  document.querySelector("#progress").value = reviewed.size;
  document.querySelector("#progress-text").textContent = reviewed.size + " of " + lectureCount + " reviewed";
  buttons.forEach((button, index) => {
    const id = index + 1;
    const label = "Lecture " + id;
    const done = reviewed.has(id);
    const title = lessons[id]?.title;
    const subtitle = title || "Material unavailable";
    button.replaceChildren(element("strong", done ? label + " ✓" : label), element("small", subtitle));
    button.setAttribute("aria-label", [label, title, done ? "reviewed" : ""].filter(Boolean).join(", "));
  });
  reviewButton.textContent = reviewed.has(active) ? "Undo reviewed" : "Mark as reviewed";
  reviewButton.setAttribute("aria-pressed", String(reviewed.has(active)));
}

function renderSections(entries, destination, lectureId) {
  destination.replaceChildren();
  for (const [index, entry] of entries.entries()) {
    const section = element("section");
    section.id = destination.id + "-section-" + (index + 1);
    const body = element("div");
    const html = entry.html.replace(
      /<div class="equation">(?=[^<]*\\boxed\b)/g,
      '<div class="equation key-equation">'
    );
    const activity = activities[lectureId]?.[entry.heading.toLowerCase()];
    if (activity) {
      body.append(activity());
      const source = element("details");
      const notes = element("div");
      notes.innerHTML = html;
      source.append(element("summary", "Notes from the study chat"), notes);
      body.append(source);
    } else {
      body.innerHTML = html;
    }
    if (/^Question \d+\s*[—:-]/i.test(entry.heading)) {
      const answer = element("details");
      answer.className = "exam-question";
      answer.append(element("summary", entry.heading), body);
      section.append(answer);
    } else {
      if (entry.heading) section.append(element("h3", entry.heading));
      section.append(body);
    }
    destination.append(section);
  }
}

function typeset(destination) {
  window.MathJax?.startup?.promise?.then(() => {
    window.MathJax.typesetPromise([destination]).catch(() => {});
  }).catch(() => {});
}

function renderQuiz(questions, id) {
  const section = element("section");
  const form = element("form");
  form.className = "quiz";
  const feedback = element("output");
  feedback.setAttribute("aria-live", "polite");
  const choices = questions.map(({ prompt, options }, index) => {
    const group = element("fieldset");
    group.append(element("legend", (index + 1) + ". " + prompt));
    const inputs = options.map(option => {
      const label = element("label");
      const input = element("input");
      input.type = "radio";
      input.name = "lecture-" + id + "-question-" + index;
      label.append(input, element("span", option));
      group.append(label);
      return input;
    });
    const detail = element("p");
    detail.hidden = true;
    group.append(detail);
    form.append(group);
    return { inputs, detail };
  });
  const submit = element("button", "Check my answers");
  submit.type = "submit";
  form.append(submit, feedback);
  form.addEventListener("submit", event => {
    event.preventDefault();
    let score = 0;
    let answered = 0;
    choices.forEach(({ inputs, detail }, index) => {
      const selected = inputs.findIndex(input => input.checked);
      const { correct, options } = questions[index];
      detail.hidden = selected < 0;
      if (selected < 0) return;
      answered++;
      if (selected === correct) score++;
      detail.textContent = selected === correct ? "Correct" : "Correct answer: " + options[correct];
    });
    feedback.textContent = score + " of " + questions.length + " correct · " + answered + " answered";
  });
  section.append(element("h3", id === 3 ? "Lectures 2 and 3 mini-test" : "Lecture " + id + " mini-test"), form);
  return section;
}

function renderChecklist(items, id) {
  const key = "exam-study-plan.checklist." + id;
  const section = element("section");
  section.className = "quiz";
  const count = element("output");
  count.setAttribute("aria-live", "polite");
  section.append(element("h3", "Essential study checklist"), count);
  let saved = [];
  try {
    const value = JSON.parse(localStorage.getItem(key) || "[]");
    if (Array.isArray(value)) saved = value;
  } catch {}
  const inputs = items.map((text, index) => {
    const label = element("label");
    const input = element("input");
    input.type = "checkbox";
    input.checked = saved.includes(index);
    input.addEventListener("change", () => {
      refresh();
      try {
        localStorage.setItem(key, JSON.stringify(inputs.flatMap((item, i) => item.checked ? [i] : [])));
      } catch {}
    });
    label.append(input, element("span", text));
    section.append(label);
    return input;
  });
  function refresh() {
    count.textContent = inputs.filter(input => input.checked).length + " of " + items.length + " checked";
  }
  refresh();
  return section;
}

function select(id, writeHash = true) {
  active = id;
  const content = lessons[id];
  buttons.forEach((button, index) => {
    const selected = index === id - 1;
    button.setAttribute("aria-selected", String(selected));
    button.tabIndex = selected ? 0 : -1;
  });
  lesson.setAttribute("aria-labelledby", buttons[id - 1].id);
  document.querySelector("#lecture-number").textContent = "LECTURE " + id + " OF " + lectureCount;
  document.querySelector("#title").textContent = content?.title || "Lecture " + id;
  const status = document.querySelector("#source-status");
  status.hidden = !!content && !content.partial;
  status.textContent = content
    ? "The retrieved chat reply ends partway through this lecture."
    : "No study notes were available for this lecture.";
  document.querySelector("#study-tools").hidden = !content;

  window.MathJax?.typesetClear?.([material]);
  renderSections(content?.sections || [], material, id);
  const firstOption = element("option", "Choose a heading");
  firstOption.value = "";
  sectionPicker.replaceChildren(firstOption);
  for (const [index, entry] of (content?.sections || []).entries()) {
    if (!/^[\p{L}\p{N}]/u.test(entry.heading)) continue;
    const option = element("option", entry.heading);
    option.value = "material-section-" + (index + 1);
    sectionPicker.append(option);
  }
  document.querySelector("#section-nav").hidden = sectionPicker.children.length < 2;
  if (content?.quiz?.length) material.append(renderQuiz(content.quiz, id));
  if (content?.checklist?.length) material.append(renderChecklist(content.checklist, id));
  if (recallQuestions[id]?.length) {
    const practice = element("section");
    practice.append(element("h3", "Check your understanding"));
    for (const [prompt, answer] of recallQuestions[id]) {
      const card = element("details");
      card.append(element("summary", prompt), element("p", answer));
      practice.append(card);
    }
    material.append(practice);
  }

  previous.disabled = id === 1;
  next.disabled = id === lectureCount;
  refreshProgress();
  typeset(material);
  if (writeHash) location.hash = "lecture-" + id;
}

function syncHash() {
  const id = Number(/^#lecture-(\d+)$/.exec(location.hash)?.[1]);
  if (id >= 1 && id <= lectureCount) {
    if (id !== active) select(id, false);
  } else if (!location.hash && active !== 1) {
    select(1, false);
  }
}
function orientTabs() {
  tabs.setAttribute("aria-orientation", mobile.matches ? "horizontal" : "vertical");
}

tabs.addEventListener("keydown", event => {
  const forward = mobile.matches ? "ArrowRight" : "ArrowDown";
  const backward = mobile.matches ? "ArrowLeft" : "ArrowUp";
  let id;
  if (event.key === forward) id = active % lectureCount + 1;
  else if (event.key === backward) id = (active + lectureCount - 2) % lectureCount + 1;
  else if (event.key === "Home") id = 1;
  else if (event.key === "End") id = lectureCount;
  else return;
  event.preventDefault();
  select(id);
  buttons[id - 1].focus();
});

reviewButton.addEventListener("click", () => {
  if (reviewed.has(active)) reviewed.delete(active);
  else reviewed.add(active);
  try {
    localStorage.setItem(progressKey, JSON.stringify([...reviewed]));
  } catch {
    // Progress remains available during this session.
  }
  refreshProgress();
});
previous.addEventListener("click", () => { select(active - 1); lesson.focus(); });
next.addEventListener("click", () => { select(active + 1); lesson.focus(); });
mobile.addEventListener("change", orientTabs);
sectionPicker.addEventListener("change", () => {
  const section = document.getElementById(sectionPicker.value);
  if (!section) return;
  section.tabIndex = -1;
  section.focus({ preventScroll: true });
  section.scrollIntoView({ block: "start" });
});
document.querySelector("#open-guide").addEventListener("click", () => {
  guide.showModal();
  typeset(document.querySelector("#guide-material"));
});
document.querySelector("#math-renderer").addEventListener("load", () => typeset(material));
window.addEventListener("hashchange", syncHash);
renderSections(examGuide, document.querySelector("#guide-material"));
orientTabs();
select(1, false);
syncHash();

