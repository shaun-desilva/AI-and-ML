const lectureCount = 14;
const tabs = document.querySelector("#tabs");
const lesson = document.querySelector("#lesson");
const material = document.querySelector("#material");
const reviewButton = document.querySelector("#reviewed");
const previous = document.querySelector("#previous");
const next = document.querySelector("#next");
const progressKey = "exam-study-plan.reviewed.v1";
const guide = document.querySelector("#guide");
const sectionPicker = document.querySelector("#section-picker");
const sectionNav = document.querySelector("#section-nav");
const modeLinks = [...document.querySelectorAll("[data-mode]")];
const modes = ["overview", "learn", "labs", "practice"];
const topicNames = ["AI & machine learning", "Intelligent agents", "Search & optimisation",
  "Mathematical optimisation", "Optimisation & genetic algorithms", "Complex problem solving",
  "Genetic algorithms", "Distances & preprocessing", "Clustering & overfitting",
  "Regression & model evaluation", "Neural networks & gradient descent", "Lecture unavailable",
  "Artificial & convolutional networks", "Time series prediction"];
const topicGroups = [
  ["Foundations", [1, 2, 3]],
  ["Optimisation", [4, 5, 6, 7]],
  ["Preparing & evaluating data", [8, 9, 10]],
  ["Neural networks & forecasting", [11, 12, 13, 14]]
];
const featuredLabs = {
  1: "interactive machine learning model",
  3: "water jug problem",
  4: "production cost optimisation",
  5: "knapsack optimisation",
  6: "travelling salesman problem simulator",
  7: "reinforcement learning environment",
  8: "gower distance — 2024 past paper",
  9: "k-means clustering simulator",
  10: "learn all five evaluation metrics",
  11: "train the machine manually",
  13: "2d convolution simulator",
  14: "interactive ar(2) prediction"
};
let mode = "";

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

const buttons = [];
for (const [label, ids] of topicGroups) {
  const group = element("div");
  group.className = "topic-group";
  group.setAttribute("role", "group");
  group.setAttribute("aria-label", label);
  const title = element("p", label);
  title.setAttribute("aria-hidden", "true");
  group.append(title);
  for (const id of ids) {
    const button = element("button");
    button.type = "button";
    button.id = "tab-" + id;
    button.setAttribute("role", "tab");
    button.setAttribute("aria-controls", "lesson");
    button.addEventListener("click", () => select(id, true, true));
    group.append(button);
    buttons.push(button);
  }
  tabs.append(group);
}

function showMode(nextMode) {
  mode = nextMode;
  for (const name of modes) document.querySelector("#" + name + "-view").hidden = name !== mode;
  for (const link of modeLinks) {
    if (link.dataset.mode === mode) link.setAttribute("aria-current", "page");
    else link.removeAttribute("aria-current");
  }
}

function lectureLink(id, text, suffix = "") {
  const link = element("a", text);
  link.href = "#lecture-" + id + suffix;
  return link;
}

function buildDirectories() {
  const map = document.querySelector("#course-map");
  const labs = document.querySelector("#lab-directory");
  const practice = document.querySelector("#practice-directory");
  for (const [label, ids] of topicGroups) {
    const group = element("section");
    group.className = "map-group";
    const cards = element("div");
    cards.className = "map-cards";
    group.append(element("h3", label), cards);
    map.append(group);
    for (const id of ids) {
      const item = lessons[id];
      const card = lectureLink(id);
      card.className = "map-card";
      card.id = "course-card-" + id;
      const number = element("span", String(id).padStart(2, "0"));
      number.className = "topic-number";
      card.append(number, element("strong", topicNames[id - 1]));
      cards.append(card);
      if (!item) continue;
      const activityTitles = activities[id] || {};
      const labLinks = item.sections.flatMap((section, index) => {
        return activityTitles[section.heading.toLowerCase()]
          ? [lectureLink(id, section.heading, "/section-" + (index + 1))]
          : [];
      });
      if (labLinks.length) {
        const set = studyDisclosure("Lecture " + id + " · " + topicNames[id - 1] + " (" + labLinks.length + ")");
        const list = element("ul");
        list.className = "directory-links";
        for (const link of labLinks) {
          const li = element("li");
          li.append(link);
          list.append(li);
        }
        set.content.append(list);
        labs.append(set.details);
      }
      if (item.quiz?.length || recallQuestions[id]?.length) {
        const description = item.quiz?.length ? item.quiz.length + " quiz questions" : "Recall questions";
        const row = lectureLink(id, undefined, "/practice");
        row.className = "practice-row";
        row.append(number.cloneNode(true), element("strong", topicNames[id - 1]), element("span", description));
        practice.append(row);
      }
    }
  }
}

function refreshProgress() {
  document.querySelector("#progress").value = reviewed.size;
  document.querySelector("#progress-text").textContent = reviewed.size + " of " + Object.keys(lessons).length;
  buttons.forEach((button, index) => {
    const id = index + 1;
    const label = "Lecture " + id;
    const done = reviewed.has(id);
    const title = lessons[id]?.title;
    const number = element("span", done ? "✓" : String(id).padStart(2, "0"));
    number.className = "topic-number";
    button.replaceChildren(number, element("span", topicNames[index]));
    button.setAttribute("aria-label", [label, title, done ? "reviewed" : ""].filter(Boolean).join(", "));
    document.querySelector("#course-card-" + id).classList.toggle("is-reviewed", done);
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
    const activity = lectureId === undefined && entry.heading === "Confusion matrix simulator"
      ? activities[10]["learn all five evaluation metrics"]
      : activities[lectureId]?.[entry.heading.toLowerCase()];
    if (activity) {
      body.append(activity());
      const source = element("details");
      const notes = element("div");
      notes.innerHTML = html
        .replace(/<blockquote>(?:(?!<\/blockquote>)[\s\S])*?Current value unavailable\.(?:(?!<\/blockquote>)[\s\S])*?<\/blockquote>/gi, "")
        .replace(/<p>(?:[^<]*Current selection unavailable\.|\[Input value unavailable\]|\[(?:Reset(?: [^<\]]+)?|Next step|Previous|Select shortest candidate route|Show optimal (?:model|solution|selection))\])<\/p>/gi, "");
      source.append(element("summary", "Notes from the study chat"), notes);
      body.append(source);
    } else {
      body.innerHTML = html;
    }
    if (lectureId === 4 && entry.heading === "Important — What We Still Need to Study") {
      const button = element("button", "Open extra exam practice");
      button.type = "button";
      button.addEventListener("click", () => {
        openExamGuide();
        jumpTo(document.getElementById("extra-exam-practice"));
      });
      body.append(button);
    }
    if (entry.heading === "Extra exam practice") section.id = "extra-exam-practice";
    if (/^Question \d+\s*[—:-]/i.test(entry.heading)) {
      const answer = element("details");
      answer.className = "exam-question";
      answer.append(element("summary", entry.heading), body);
      section.append(answer);
    } else {
      if (entry.heading) section.append(element("h3", entry.heading));
      const visual = lectureId && sectionVisuals[entry.heading];
      if (visual) section.append(renderLectureVisual(visual));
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

function renderQuiz(questions, id, label) {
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
  const title = label || (id === 3 ? "Lectures 2 and 3 mini-test" : "Lecture " + id + " mini-test");
  section.append(element("h3", title), form);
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

function studyDisclosure(title) {
  const details = element("details");
  details.className = "study-disclosure";
  const content = element("div");
  details.append(element("summary", title), content);
  return { details, content };
}

function select(id, writeHash = true, moveFocus = false) {
  active = id;
  showMode("learn");
  document.querySelector("#learn-link").href = "#lecture-" + id;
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
  material.replaceChildren();
  sectionNav.hidden = true;
  if (content) {
    const [scenario, ...steps] = lessonStarters[id - 1];
    const starter = element("section");
    starter.className = "lesson-starter";
    const flow = element("ol");
    flow.className = "lesson-flow";
    for (const step of steps) flow.append(element("li", step));
    starter.append(element("h3", "Start with an example"), element("p", scenario), flow);
    material.append(starter);
    material.append(renderLectureVisual(lectureVisuals[id]));
    const essentials = element("section");
    essentials.className = "quick-review";
    const points = element("ul");
    for (const [label, text] of quickReview[id]) {
      const point = element("li");
      point.append(element("strong", label), element("span", text));
      points.append(point);
    }
    essentials.append(element("h3", "What to understand"), points);
    material.append(essentials);
    const links = element("div");
    links.className = "lesson-actions";
    const labIndex = content.sections.findIndex(section => section.heading.toLowerCase() === featuredLabs[id]);
    if (labIndex >= 0) {
      const lab = lectureLink(id, "Try the example", "/section-" + (labIndex + 1));
      lab.className = "action-link primary";
      links.append(lab);
    }
    if (content.quiz?.length || recallQuestions[id]?.length) {
      const practice = lectureLink(id, "Test yourself", "/practice");
      practice.className = "action-link secondary";
      links.append(practice);
    }
    material.append(links);
    const notes = element("section");
    notes.className = "lecture-details";
    const notesContent = element("div");
    notesContent.id = "lecture-notes";
    renderSections(content.sections, notesContent, id);
    notes.append(element("h3", "Full notes, diagrams and activities"), sectionNav, notesContent);
    sectionNav.hidden = false;
    material.append(notes);
  }
  const firstOption = element("option", "Choose a heading");
  firstOption.value = "";
  sectionPicker.replaceChildren(firstOption);
  for (const [index, entry] of (content?.sections || []).entries()) {
    if (!/^[\p{L}\p{N}]/u.test(entry.heading)) continue;
    const option = element("option", entry.heading);
    option.value = "lecture-notes-section-" + (index + 1);
    sectionPicker.append(option);
  }
  sectionNav.hidden = sectionPicker.children.length < 2;
  if (content?.quiz?.length) {
    const quiz = studyDisclosure("Take the mini-test");
    quiz.details.id = "lecture-practice";
    quiz.content.append(renderQuiz(content.quiz, id, content.quizTitle));
    material.append(quiz.details);
  }
  if (content?.checklist?.length) {
    const checklist = studyDisclosure("Study checklist");
    checklist.content.append(renderChecklist(content.checklist, id));
    material.append(checklist.details);
  }
  if (recallQuestions[id]?.length) {
    const practice = studyDisclosure("Quick recall questions");
    if (!content?.quiz?.length) practice.details.id = "lecture-practice";
    for (const [prompt, answer] of recallQuestions[id]) {
      const card = element("details");
      card.append(element("summary", prompt), element("p", answer));
      practice.content.append(card);
    }
    material.append(practice.details);
  }

  previous.disabled = id === 1;
  next.disabled = id === lectureCount;
  refreshProgress();
  typeset(material);
  if (writeHash) location.hash = "lecture-" + id;
  if (moveFocus) {
    lesson.focus({ preventScroll: true });
    lesson.scrollIntoView({ block: "start" });
  }
}

function syncHash() {
  const route = /^#lecture-(\d+)(?:\/(section-\d+|practice))?$/.exec(location.hash);
  const id = Number(route?.[1]);
  if (id >= 1 && id <= lectureCount) {
    const changed = id !== active || mode !== "learn";
    if (changed) select(id, false, !route[2]);
    if (route[2] === "practice") {
      jumpTo(document.getElementById("lecture-practice"), true);
    } else if (route[2]) {
      jumpTo(document.getElementById("lecture-notes-" + route[2]));
    }
  } else {
    const page = location.hash.slice(1);
    if (page === "main") return;
    const nextMode = modes.includes(page) && page !== "learn" ? page : "overview";
    if (mode !== nextMode) {
      showMode(nextMode);
      if (page) jumpTo(document.querySelector("#main"));
    }
  }
}

function jumpTo(section, open = false) {
  if (!section) return;
  if (open) section.open = true;
  section.tabIndex = -1;
  section.focus({ preventScroll: true });
  section.scrollIntoView({ block: "start" });
}

tabs.addEventListener("keydown", event => {
  const focusedId = buttons.indexOf(event.target) + 1;
  if (!focusedId) return;
  let id;
  if (event.key === "ArrowDown") id = focusedId % lectureCount + 1;
  else if (event.key === "ArrowUp") id = (focusedId + lectureCount - 2) % lectureCount + 1;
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
previous.addEventListener("click", () => select(active - 1, true, true));
next.addEventListener("click", () => select(active + 1, true, true));
sectionPicker.addEventListener("change", () => {
  jumpTo(document.getElementById(sectionPicker.value));
});
function openExamGuide() {
  guide.showModal();
  typeset(document.querySelector("#guide-material"));
}
document.querySelector("#open-guide").addEventListener("click", openExamGuide);
document.querySelector("#math-renderer").addEventListener("load", () => typeset(material));
window.addEventListener("hashchange", syncHash);
renderSections([...examGuide, ...extraExamPractice], document.querySelector("#guide-material"));
buildDirectories();
buttons[0].tabIndex = 0;
buttons.slice(1).forEach(button => { button.tabIndex = -1; });
buttons.forEach(button => button.setAttribute("aria-selected", "false"));
refreshProgress();
if (matchMedia("(max-width: 740px)").matches) document.querySelector("#lecture-menu").open = false;
syncHash();

