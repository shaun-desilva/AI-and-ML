function lab(controls, calculate, actions = {}, reset, chart) {
  const card = document.createElement("div");
  card.className = "activity";
  const fields = document.createElement("div");
  fields.className = "activity-fields";
  const result = document.createElement("output");
  result.setAttribute("aria-live", "polite");
  const canvas = chart && document.createElement("canvas");
  if (canvas) {
    canvas.width = 720;
    canvas.height = 255;
    canvas.setAttribute("aria-hidden", "true");
  }
  const inputs = controls.map(([name, min, max, step, initial]) => {
    const label = document.createElement("label");
    const caption = document.createElement("span");
    const input = document.createElement("input");
    input.type = "range";
    Object.assign(input, { min, max, step, value: initial });
    label.append(caption, input);
    fields.append(label);
    input.addEventListener("input", update);
    return { input, caption, name, initial };
  });
  const actionRow = document.createElement("div");
  actionRow.className = "activity-actions";
  function update() {
    const values = inputs.map(({ input, caption, name }) => {
      caption.textContent = name + " · " + input.value;
      return input.valueAsNumber;
    });
    result.textContent = calculate(...values);
    if (canvas) drawSeries(canvas, chart(...values));
  }
  function addAction(label, handler) {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = label;
    button.addEventListener("click", () => {
      const values = handler(inputs.map(({ input }) => input.valueAsNumber));
      if (values) values.forEach((value, index) => { inputs[index].input.value = value; });
      update();
    });
    actionRow.append(button);
  }
  addAction("Reset", () => {
    reset?.();
    return inputs.map(({ initial }) => initial);
  });
  Object.entries(actions).forEach(([label, handler]) => addAction(label, handler));
  card.append(fields, result);
  if (canvas) card.append(canvas);
  card.append(actionRow);
  update();
  return card;
}

function drawSeries(canvas, series, axes) {
  const context = canvas.getContext?.("2d");
  if (!context) return;
  const { width, height } = canvas;
  const all = series.flatMap(({ points }) => points);
  const minX = Math.min(...all.map(p => p[0]));
  const maxX = Math.max(...all.map(p => p[0]));
  const minY = Math.min(...all.map(p => p[1]));
  const maxY = Math.max(...all.map(p => p[1]));
  const left = axes ? 76 : 58;
  const x = value => left + (value - minX) / (maxX - minX || 1) * (width - left - 28);
  const bottom = axes ? 85 : 48;
  const top = axes ? 43 : 30;
  const y = value => height - bottom - (value - minY) / (maxY - minY || 1) * (height - bottom - top);
  context.clearRect(0, 0, width, height);
  context.font = (axes ? "18" : "16") + "px system-ui";
  for (let i = 0; i <= 4; i++) {
    const value = minY + (maxY - minY) * i / 4;
    context.strokeStyle = "#d5dfde";
    context.beginPath();
    context.moveTo(left, y(value));
    context.lineTo(width - 28, y(value));
    context.stroke();
    context.fillStyle = "#242041";
    context.fillText(format(value, 1), 8, y(value) + 5);
  }
  if (axes) {
    context.fillText(axes[1], 8, 25);
    context.textAlign = "center";
    for (let i = 0; i <= 4; i++) {
      const value = minX + (maxX - minX) * i / 4;
      context.fillText(format(value, 1), x(value), height - 62);
    }
    context.fillText(axes[0], width / 2, height - 37);
    context.textAlign = "left";
  }
  series.forEach(({ label, color, points, dots }, index) => {
    context.beginPath();
    context.strokeStyle = context.fillStyle = color;
    context.lineWidth = 3;
    points.forEach(([px, py], i) => {
      if (dots) {
        context.moveTo(x(px) + 4, y(py));
        context.arc(x(px), y(py), 4, 0, 2 * Math.PI);
      } else if (i) context.lineTo(x(px), y(py));
      else context.moveTo(x(px), y(py));
    });
    if (dots) context.fill();
    else context.stroke();
    context.fillText(label, left + (axes ? (width - left) / series.length : 215) * index, height - 12);
  });
}

const format = (value, digits = 3) => Number(value.toFixed(digits)).toLocaleString();
const sigmoid = value => 1 / (1 + Math.exp(-value));

function gradientLab(target, startingWeight, rates) {
  let weight = startingWeight;
  let iterations = 0;
  return lab(
    [["Learning rate" + (rates ? " option" : ""), ...(rates ? [1, rates.length, 1, 2] : [.05, .95, .05, .1])]],
    value => {
      const rate = rates ? rates[value - 1] : value;
      return "Rate η = " + rate + "   ·   Iteration " + iterations + "\nWeight = " + format(weight) +
        "   ·   Loss = " + format((weight - target) ** 2) + "   ·   Gradient = " + format(2 * (weight - target));
    },
    {
      "Training step": ([value]) => {
        const rate = rates ? rates[value - 1] : value;
        weight -= rate * 2 * (weight - target);
        iterations++;
      }
    },
    () => { weight = startingWeight; iterations = 0; }
  );
}

const chromosomes = [6, 2, 5, 8];
const chromosomeNames = ["A", "B", "C", "D"];
const jugStates = [
  ["0, 0", "Start with both jugs empty."], ["3, 0", "Fill the 3-litre jug."],
  ["0, 3", "Pour those 3 litres into the 4-litre jug."], ["3, 3", "Refill the 3-litre jug."],
  ["2, 4", "Pour 1 litre into the 4-litre jug until it is full."],
  ["2, 0", "Empty the 4-litre jug. The smaller jug holds exactly 2 litres."]
];
const mergeStages = ["{A}, {B}, {C}, {D}", "{A, B}, {C}, {D}", "{A, B}, {C, D}", "{A, B, C, D}"];
const mergeDistances = [0, 1, 3, 5];
const regressionPoints = [[1, 32], [2, 36], [3, 52], [4, 60]];
const rocPositiveScores = [.40, .60, .70, .73, .90, .95];
const rocNegativeScores = [.10, .20, .30, .55, .65, .75];
function rocCounts(threshold) {
  return [rocPositiveScores, rocNegativeScores].map(scores => scores.filter(score => score >= threshold).length);
}
function rollingValues(windowSize, trend) {
  const values = Array.from({ length: 24 }, (_, t) => [12, 14, 12, 8, 6, 8][t % 6] + t * trend);
  const means = values.slice(windowSize - 1).map((_, i) =>
    values.slice(i, i + windowSize).reduce((a, b) => a + b, 0) / windowSize);
  return { values, means };
}

function selectionLab(capacity, options, quantity, benefit) {
  const controls = options.map(([name, cost, value, initial = 0]) => [
    name + " (" + cost + " " + quantity + ", " + value + " " + benefit + ") · include", 0, 1, 1, initial
  ]);
  function totals(bits) {
    return options.reduce(([cost, value], [, itemCost, itemValue], index) =>
      [cost + bits[index] * itemCost, value + bits[index] * itemValue], [0, 0]);
  }
  const simulator = lab([capacity, ...controls], (limit, ...bits) => {
    const [cost, value] = totals(bits);
    return "Illustrative dataset · Selection [" + bits.join(", ") + "]\nTotal: " + cost + " " +
      quantity + " / " + limit + " allowed · " + value + " " + benefit + "\n" +
      (cost <= limit ? "Within the limit" : "Exceeds the limit");
  }, {
    "Find best feasible selection": ([limit]) => {
      let best = options.map(() => 0);
      let bestValue = 0;
      for (let mask = 0; mask < 2 ** options.length; mask++) {
        const candidate = options.map((_, i) => Number(Boolean(mask & (1 << i))));
        const [cost, value] = totals(candidate);
        if (cost <= limit && value > bestValue) {
          best = candidate;
          bestValue = value;
        }
      }
      return [limit, ...best];
    }
  });
  const table = renderLectureVisual({
    title: "Available choices",
    rows: [["Item", quantity, benefit], ...options.map(([name, cost, value]) => [name, String(cost), String(value)])],
    description: "Set an item to 1 to include it or 0 to leave it out."
  });
  simulator.prepend(table);
  return simulator;
}

function reinforcementLab() {
  let position = 0, reward = 0, turns = 0, status = "Find the goal.";
  const obstacles = [5, 6, 9];
  const move = (dx, dy) => () => {
    if (position === 15) return;
    const x = position % 4 + dx, y = Math.floor(position / 4) + dy;
    const destination = y * 4 + x;
    turns++;
    if (x < 0 || x > 3 || y < 0 || y > 3 || obstacles.includes(destination)) {
      reward -= 5;
      status = "Blocked · reward −5";
    } else {
      position = destination;
      reward += position === 15 ? 20 : -1;
      status = position === 15 ? "Goal reached · reward +20" : "Moved · reward −1";
    }
  };
  return lab([], () => {
    const grid = Array.from({ length: 4 }, (_, y) => Array.from({ length: 4 }, (_, x) => {
      const cell = 4 * y + x;
      return cell === position ? "A" : cell === 15 ? "G" : obstacles.includes(cell) ? "■" : "·";
    }).join("　")).join("\n");
    return grid + "\nA = agent · G = goal · ■ = obstacle\n" + status +
      "\nCumulative reward: " + reward + " · Actions: " + turns;
  }, { Up: move(0, -1), Down: move(0, 1), Left: move(-1, 0), Right: move(1, 0) }, () => {
    position = 0;
    reward = 0;
    turns = 0;
    status = "Find the goal.";
  });
}

const activities = {
  1: {
    "interactive rule-based system": () => lab(
      [["Monthly salary (Rs.)", 20000, 200000, 5000, 100000], ["Credit score", 300, 850, 5, 700]],
      (salary, score) => (salary >= 100000 && score >= 700 ? "Approve loan" : "Reject loan") +
        "\nSalary ≥ Rs. 100,000: " + (salary >= 100000 ? "yes" : "no") +
        "   ·   Credit score ≥ 700: " + (score >= 700 ? "yes" : "no")
    ),
    "interactive machine learning model": () => lab(
      [["Study hours", 0, 8, .5, 4]],
      hours => "Predicted examination mark = 10 × " + hours + " + 20 = " + (10 * hours + 20) + " / 100"
    )
  },
  3: {
    "interactive optimisation example": () => lab(
      [["Value of x", -2, 8, .1, 1]],
      x => "f(" + x + ") = " + format(x ** 2 - 6 * x + 10, 2) + "\nMinimum: 1 at x = 3",
      { "Show minimum": () => [3] }, undefined, x => [
        { label: "f(x) = x² − 6x + 10", color: "#6439a8", points: Array.from({ length: 41 }, (_, i) => {
          const n = -2 + i / 4;
          return [n, n ** 2 - 6 * n + 10];
        }) },
        { label: "Selected point", color: "#087365", points: [[x, x ** 2 - 6 * x + 10]], dots: true }
      ]
    ),
    "hill climbing simulator": () => {
      const utility = [1, 3, 5, 4, 2, 4, 7, 10, 8, 5];
      let position, steps;
      function start(index) { position = index; steps = 0; }
      function neighbour() {
        return [position - 1, position + 1].reduce((best, index) =>
          utility[index] > utility[best] ? index : best, position);
      }
      start(0);
      return lab([], () => "Illustrative landscape · Utility = " + utility[position] + " · Steps = " + steps +
        "\n" + (neighbour() !== position ? "A better neighbour is available." :
          utility[position] === Math.max(...utility) ? "Reached the global maximum." : "Reached a local maximum."),
      { "Start A": () => start(0), "Start B": () => start(5), "Start C": () => start(9), "Move uphill": () => {
        const next = neighbour();
        if (next !== position) { position = next; steps++; }
      } }, () => start(0), () => [
        { label: "Utility by position", color: "#6439a8", points: utility.map((value, i) => [i, value]) },
        { label: "Current position", color: "#087365", points: [[position, utility[position]]], dots: true }
      ]);
    },
    "machine learning — manual training simulator": () => lab(
      [["Gradient m", 0, 20, .5, 5], ["Intercept c", 0, 40, 1, 10]],
      (m, c) => {
        const mse = [1, 2, 3, 4, 5].reduce((sum, x) => sum + (m * x + c - (10 * x + 20)) ** 2, 0) / 5;
        return "Prediction = " + m + "x + " + c + "\nMean squared error = " + format(mse, 2);
      },
      { "Show optimal solution": () => [10, 20] }, undefined, (m, c) => [
        { label: "Actual marks", color: "#6439a8", dots: true, points: [1, 2, 3, 4, 5].map(x => [x, 10 * x + 20]) },
        { label: "Predicted marks", color: "#087365", points: [[1, m + c], [5, 5 * m + c]] }
      ]
    ),
    "water jug problem": () => lab(
      [["Solution step", 0, 5, 1, 0]],
      step => "Current state: (" + jugStates[step][0] + ")\n" + jugStates[step][1],
      { "Previous": ([step]) => [Math.max(0, step - 1)], "Next step": ([step]) => [Math.min(5, step + 1)] }
    ),
    "interactive search-space calculator": () => lab(
      [["Number of cities", 3, 18, 1, 5]],
      cities => {
        let routes = 1n;
        for (let i = 2; i < cities; i++) routes *= BigInt(i);
        return "Fixed starting city: (" + (cities - 1) + ")! = " + routes.toLocaleString() +
          " routes\nCounting reverse routes as identical: " + (routes / 2n).toLocaleString();
      }
    ),
    "interactive expected utility simulator": () => lab(
      [["Project A success (%)", 0, 100, 5, 80], ["Project B success (%)", 0, 100, 5, 50]],
      (a, b) => {
        const utilityB = b * 1.4;
        return "Expected utility · A = " + a + ", B = " + format(utilityB) +
          "\nHighest expected utility: " + (Math.abs(a - utilityB) < 1e-9 ? "Tie" : a > utilityB ? "A" : "B");
      }
    )
  },
  4: {
    "find the optimal machine learning model": () => lab(
      [["Weight w", 0, 20, 1, 4], ["Bias b", 0, 40, 1, 10]],
      (w, b) => {
        const meanError = [0, 1, 2, 3, 4].reduce((sum, x) => sum + (w * x + b - (10 * x + 20)) ** 2, 0) / 5;
        return "Prediction = " + w + "x + " + b + "\nMean squared error = " + format(meanError) +
          "\nIllustrative inputs x = 0, 1, 2, 3, 4";
      },
      { "Show optimal model": () => [10, 20] }
    ),
    "seven-item knapsack simulator": () => selectionLab(["Capacity (kg)", 3, 20, 1, 10],
      [["A", 2, 30], ["B", 3, 44], ["C", 4, 50], ["D", 5, 65], ["E", 6, 72], ["F", 7, 78], ["G", 8, 85]], "kg", "Rs."),
    "production cost optimisation": () => lab(
      [["Product A units", 0, 100, 5, 45], ["Product B units", 0, 100, 5, 45]],
      (a, b) => "Total production = " + (a + b) + " units   ·   Cost = Rs. " + format(200 * a + 300 * b + 5000) +
        "\n" + (a >= 20 && b >= 20 && a + b >= 100 ? "Feasible" : "Requirements unmet") +
        "   ·   A ≥ 20: " + (a >= 20 ? "yes" : "no") + "   ·   B ≥ 20: " + (b >= 20 ? "yes" : "no") +
        "   ·   Total ≥ 100: " + (a + b >= 100 ? "yes" : "no"),
      { "Find minimum-cost solution": () => [80, 20] }
    )
  },
  5: {
    "knapsack optimisation": () => selectionLab(["Capacity (kg)", 3, 15, 1, 8],
      [["A", 2, 30], ["B", 3, 40], ["C", 4, 50], ["D", 5, 60], ["E", 1, 10]], "kg", "Rs."),
    "binary tournament simulator": () => lab(
      [["Candidate 1 (1 = A, 4 = D)", 1, 4, 1, 1], ["Candidate 2 (1 = A, 4 = D)", 1, 4, 1, 2]],
      (a, b) => {
        const first = chromosomes[a - 1], second = chromosomes[b - 1];
        return chromosomeNames[a - 1] + " (fitness " + first + ") vs " + chromosomeNames[b - 1] + " (fitness " + second + ")" +
          "\nSelected: " + chromosomeNames[(first >= second ? a : b) - 1];
      }
    ),
    "roulette wheel selection simulator": () => lab(
      [["Selection position (%)", 0, 99.9, .1, 40]],
      position => {
        let cumulative = 0;
        const index = chromosomes.findIndex(fitness => position * 21 / 100 < (cumulative += fitness));
        return "Selected parent: " + chromosomeNames[index] + "   ·   Fitness: " + chromosomes[index] +
          "   ·   Probability: " + format(100 * chromosomes[index] / 21, 2) + "%";
      },
      { "Spin wheel": () => [Math.floor(Math.random() * 1000) / 10] }
    )
  },
  6: {
    "travelling salesman problem simulator": () => {
      const cities = [[0, 0], [2, 0], [3, 2], [1, 3], [-1, 2]];
      const routes = [[0, 2, 1, 3, 4, 0], [0, 1, 2, 3, 4, 0], [0, 3, 2, 1, 4, 0], [0, 2, 4, 1, 3, 0]];
      const distances = routes.map(route => route.slice(1).reduce((sum, city, i) => {
        const [x1, y1] = cities[route[i]];
        const [x2, y2] = cities[city];
        return sum + Math.hypot(x1 - x2, y1 - y2);
      }, 0));
      const shortest = distances.indexOf(Math.min(...distances));
      return lab([["Candidate route", 1, 4, 1, 1]], route => {
        const tour = routes[route - 1].map(city => "ABCDE"[city]).join(" → ");
        return "Illustrative route: " + tour + "\nDistance = " + format(distances[route - 1], 2) +
          " · Shortest candidate = route " + (shortest + 1) + " (" + format(distances[shortest], 2) + ")";
      }, { "Select shortest candidate route": () => [shortest + 1] }, undefined, route => [
        { label: "Selected route", color: "#6439a8", points: routes[route - 1].map(city => cities[city]) },
        { label: "Cities", color: "#087365", points: cities, dots: true }
      ]);
    },
    "search-space growth calculator": () => lab(
      [["Binary decisions", 1, 60, 1, 10]],
      n => "2^" + n + " = " + (2n ** BigInt(n)).toLocaleString() + " combinations"
    )
  },
  7: {
    "identify the ml technique": () => {
      const examples = [
        ["Predict whether a customer will leave a company.", "Classification", "The target is a category: leaves or stays."],
        ["Predict the number of days required to complete a transaction.", "Regression", "The target is numerical."],
        ["Group customers by their purchasing behaviour.", "Clustering", "Find groups without predefined labels."],
        ["Find products that customers frequently buy together.", "Association rule mining", "Look for items that co-occur in transactions."],
        ["Train an agent to reach a goal using rewards and penalties.", "Reinforcement learning", "The agent learns by acting and receiving feedback."],
        ["Predict a customer's annual spending in rupees.", "Regression", "The target is a numerical amount."]
      ];
      let index = 0;
      let feedback = "";
      const methods = ["Classification", "Regression", "Clustering", "Association rule mining", "Reinforcement learning"];
      const actions = Object.fromEntries(methods.map(method => [method, () => {
        const [, correct, explanation] = examples[index];
        feedback = (method === correct ? "Correct. " : "Answer: " + correct + ". ") + explanation;
      }]));
      actions["Next example"] = () => { index = (index + 1) % examples.length; feedback = ""; };
      return lab([], () => (index + 1) + " of " + examples.length + " · " + examples[index][0] +
        (feedback ? "\n" + feedback : ""), actions, () => { index = 0; feedback = ""; });
    },
    "simulated human preference feedback": () => {
      const prompt = "What is machine learning?\nA: Learning patterns from data to make predictions.\nB: Computers automatically know everything.";
      let preference = "Choose the more accurate answer.";
      return lab([], () => prompt + "\n\n" + preference, {
        "Prefer response A": () => {
          preference = "Preference recorded for A. It accurately describes learning patterns from data.";
        },
        "Prefer response B": () => {
          preference = "Preference recorded for B. Compare the answers again: B makes an unsupported claim.";
        }
      }, () => { preference = "Choose the more accurate answer."; });
    },
    "chromosome and fitness simulator": () => selectionLab(["Budget (Rs. thousands)", 30, 160, 10, 100],
      [["A", 30, 20, 1], ["B", 50, 35], ["C", 20, 15, 1], ["D", 60, 40, 1]], "k Rs. cost", "k Rs. profit"),
    "genetic algorithm simulator": () => lab(
      [["Crossover point", 1, 7, 1, 4], ["Child 1 gene to mutate (0 = none)", 0, 8, 1, 0]],
      (point, gene) => {
        const first = "11001010", second = "00110101";
        let child = first.slice(0, point) + second.slice(point);
        if (gene) child = child.slice(0, gene - 1) + (child[gene - 1] === "0" ? "1" : "0") + child.slice(gene);
        return "Illustrative parents: " + first + " and " + second + "\nChild 1: " + child +
          "   ·   Child 2: " + second.slice(0, point) + first.slice(point) +
          (gene ? "\nMutation flips gene " + gene + " of child 1." : "");
      }
    ),
    "reinforcement learning environment": reinforcementLab
  },
  8: {
    "elbow method demonstration": () => {
      const wcss = [1000, 560, 250, 200, 168, 145, 128, 115, 104, 95];
      return lab([["Number of clusters K", 1, 10, 1, 3]], k => {
        const value = wcss[k - 1];
        const change = k === 1 ? "No previous K" : "Improvement from previous K = " + (wcss[k - 2] - value);
        return "Illustrative WCSS = " + value + "\n" + change + " · The curve bends at K = 3.";
      }, {}, undefined, k => [
        { label: "WCSS by K", color: "#6439a8", points: wcss.map((value, i) => [i + 1, value]) },
        { label: "Selected K", color: "#087365", points: [[k, wcss[k - 1]]], dots: true }
      ]);
    },
    "missing data handling": () => lab(
      [["Method (1 = mean, 2 = median, 3 = delete missing rows)", 1, 3, 1, 1]],
      method => {
        const students = [["A", 28], ["B", 22], ["C", 39], ["D", null], ["E", 41], ["F", null]];
        const substitute = method === 1 ? 32.5 : 33.5;
        const caption = ["Mean = (28 + 22 + 39 + 41) / 4 = 32.5", "Median = (28 + 39) / 2 = 33.5",
          "Delete rows D and F because their ages are missing."][method - 1];
        const records = students.filter(([, age]) => method !== 3 || age !== null);
        return caption + "\nProcessed ages: " + records.map(([name, age]) => name + " " + (age ?? substitute)).join(" · ");
      }
    ),
    "categorical data encoding simulator": () => lab(
      [["Region (1 = North, 2 = East, 3 = South, 4 = West)", 1, 4, 1, 2]],
      region => {
        const names = ["North", "East", "South", "West"];
        const vector = names.map((_, i) => Number(i === region - 1));
        return names[region - 1] + " · Integer label = " + region + "\n" +
          "One-hot vector [" + names.join(", ") + "] = [" + vector.join(", ") + "]";
      }
    ),
    "cosine similarity vs euclidean distance": () => lab(
      [["Angle between vectors (degrees)", 0, 180, 5, 30], ["Length of vector B", 1, 5, .5, 4]],
      (angle, length) => {
        const cosine = Math.cos(angle * Math.PI / 180);
        const distance = Math.sqrt(3 ** 2 + length ** 2 - 2 * 3 * length * cosine);
        return "Vector A length = 3 · Vector B length = " + length + "\nCosine similarity = " + format(cosine) +
          " · Cosine distance = " + format(1 - cosine) + " · Euclidean distance = " + format(distance);
      }
    ),
    "gower distance — 2024 past paper": () => lab(
      [["Assumed range R₁", 2.2, 20, .1, 2.2], ["Assumed range R₃", 7, 100, 1, 7],
       ["Assumed range R₅", 80, 500, 1, 80]],
      (r1, r3, r5) => {
        const contributions = [2.2 / r1, 1, 7 / r3, 0, 80 / r5];
        return "Feature contributions: " + contributions.map(value => format(value)).join(", ") +
          "\nGower distance = " + format(contributions.reduce((sum, value) => sum + value, 0) / 5);
      }
    ),
    "euclidean distance simulator": () => lab(
      [["Point B · x", 2, 8, 1, 5], ["Point B · y", 2, 8, 1, 6]],
      (x, y) => "A = (2, 2)   ·   B = (" + x + ", " + y + ")\nDistance = √(" + (x - 2) + "² + " + (y - 2) + "²) = " +
        format(Math.hypot(x - 2, y - 2))
    )
  },
  9: {
    "7.5 interactive silhouette calculator": () => lab(
      [["a · Average distance within own cluster", 0, 15, .1, 2],
       ["b · Average distance to nearest other cluster", 0, 15, .1, 8]],
      (a, b) => {
        const denominator = Math.max(a, b);
        if (!denominator) return "When both distances are zero, the silhouette is conventionally set to 0.";
        const score = (b - a) / denominator;
        return "Silhouette = (" + b + " − " + a + ") / " + denominator + " = " + format(score) + "\n" +
          (score > 0 ? "Closer on average to its own cluster." : score < 0
            ? "Closer on average to the neighbouring cluster." : "Equal average distances.");
      }
    ),
    "bias–variance trade-off": () => {
      const errors = complexity => [.64 / complexity, .183 + (complexity - 4) ** 2 * (complexity < 4 ? .06 : .014)];
      return lab([["Model complexity", 1, 10, 1, 4]],
        complexity => {
          const [training, validation] = errors(complexity);
          return "Illustrative training error = " + training.toFixed(3) + " · Validation error = " + validation.toFixed(3) +
            "\n" + (complexity < 4 ? "Low complexity can underfit." : complexity > 4
              ? "Higher complexity lowers training error while validation error rises." : "Validation error is lowest here.");
        }, {}, undefined, complexity => {
          const curve = metric => Array.from({ length: 10 }, (_, i) => [i + 1, errors(i + 1)[metric]]);
          return [
            { label: "Training error", color: "#6439a8", points: curve(0) },
            { label: "Validation error", color: "#087365", points: curve(1) },
            { label: "Selected model", color: "#a23b50", points: errors(complexity).map(value => [complexity, value]), dots: true }
          ];
        });
    },
    "five-fold cross-validation": () => lab(
      [["Validation fold", 1, 5, 1, 1]],
      fold => "Iteration " + fold + " of 5\nTrain using folds " + [1, 2, 3, 4, 5].filter(index => index !== fold).join(", ") +
        ". Validate using fold " + fold + ".",
      { "Next iteration": ([fold]) => [fold % 5 + 1] }
    ),
    "min-max normalisation": () => lab(
      [["Minimum", 0, 100, 1, 20], ["Maximum", 0, 100, 1, 60], ["Original value", 0, 100, 1, 25]],
      (min, max, value) => {
        if (max <= min) return "Choose a maximum greater than the minimum.";
        const normalised = (value - min) / (max - min);
        return "(" + value + " − " + min + ") / (" + max + " − " + min + ") = " + format(normalised) +
          (value < min || value > max ? "\nThis value falls outside the fitted range." : "");
      }
    ),
    "k-means clustering simulator": () => {
      const observations = [2, 4, 10, 12];
      let centroids = [];
      let previousK = 0;
      let iterations = 0;
      function clustersFor(centres) {
        const groups = centres.map(() => []);
        for (const x of observations) {
          const closest = centres.reduce((best, c, i) => Math.abs(x - c) < Math.abs(x - centres[best]) ? i : best, 0);
          groups[closest].push(x);
        }
        return groups;
      }
      function initialise(k) {
        previousK = k;
        centroids = k === 2 ? [2, 10] : observations.slice(0, k);
        iterations = 0;
      }
      return lab([["Clusters K", 2, 4, 1, 2]], k => {
        if (k !== previousK) initialise(k);
        return "Completed iterations: " + iterations + "\n" + clustersFor(centroids).map((group, i) =>
          "Cluster " + (i + 1) + " = {" + group.join(", ") + "}   ·   Centroid " + format(centroids[i])
        ).join("\n");
      }, {
        "Run next iteration": () => {
          centroids = clustersFor(centroids).map((group, i) =>
            group.length ? group.reduce((a, b) => a + b, 0) / group.length : centroids[i]);
          iterations++;
        }
      }, () => initialise(2));
    },
    "agglomerative clustering simulator": () => lab(
      [["Merge step", 0, 3, 1, 0]],
      step => (4 - step) + " clusters: " + mergeStages[step] +
        (step ? "\nLast merge distance = " + mergeDistances[step] : "\nNo merges yet"),
      { "Previous": ([step]) => [Math.max(0, step - 1)], "Next merge": ([step]) => [Math.min(3, step + 1)] }
    ),
    "understanding dendrograms": () => lab(
      [["Cut height", .5, 6, .5, 4]],
      height => {
        const step = mergeDistances.filter(distance => distance <= height).length - 1;
        return (4 - step) + " clusters at height " + height + ": " + mergeStages[step] +
          "\nRead leaves A, B, C and D from left to right.";
      }, {}, undefined, height => [
        { label: "Single-linkage tree", color: "#6439a8", points: [
          [1, 0], [1, 1], [2, 1], [2, 0], [2, 1], [1.5, 1], [1.5, 5], [3.5, 5],
          [3.5, 3], [3, 3], [3, 0], [3, 3], [4, 3], [4, 0]
        ] },
        { label: "Cut height", color: "#087365", points: [[.75, height], [4.25, height]] }
      ]
    )
  },
  10: {
    "illustrative 80:20 data split": () => lab(
      [["Training share (%)", 50, 95, 1, 80]],
      share => "10,000 observations · Training: " + format(100 * share) + " · Testing: " +
        format(100 * (100 - share)) + "\nUse the training set to fit the model and the test set to evaluate unseen predictions."
    ),
    "regression model evaluation simulator": () => lab(
      [["Gradient m", 0, 20, .1, 10], ["Intercept c", 0, 50, .1, 15]],
      (m, c) => {
        const squares = regressionPoints.reduce((sum, [x, y]) => sum + (y - m * x - c) ** 2, 0);
        const total = regressionPoints.reduce((sum, [, y]) => sum + (y - 45) ** 2, 0);
        return "Prediction = " + m + "x + " + c + "\nMSE = " + format(squares / 4) + "   ·   R² = " + format(1 - squares / total) +
          "\nIllustrative data: (1,32), (2,36), (3,52), (4,60)";
      },
      { "Find least-squares best fit": () => [10, 20] }, undefined,
      (m, c) => [
        { label: "Observed marks", color: "#6439a8", points: regressionPoints, dots: true },
        { label: "Predicted marks", color: "#087365", points: [[1, m + c], [4, 4 * m + c]] }
      ]
    ),
    "roc analysis simulator": () => lab(
      [["Classification threshold", 0, 1, .05, .5]],
      threshold => {
        const [tp, fp] = rocCounts(threshold);
        const n = rocPositiveScores.length;
        const wins = rocPositiveScores.reduce((sum, p) => sum + rocNegativeScores.filter(n => n < p).length, 0);
        return "TP = " + tp + "   ·   FN = " + (n - tp) + "   ·   FP = " + fp + "   ·   TN = " + (n - fp) +
          "\nTPR = " + format(100 * tp / n, 1) + "%   ·   FPR = " + format(100 * fp / n, 1) + "%   ·   AUC = " + format(wins / (n ** 2)) +
          "\nIllustrative dataset of six positives and six negatives. The chart plots FPR horizontally and TPR vertically.";
      }, {}, undefined, threshold => {
        const n = rocPositiveScores.length;
        const point = value => {
          const [tp, fp] = rocCounts(value);
          return [fp / n, tp / n];
        };
        const cutoffs = [1, ...[...rocPositiveScores, ...rocNegativeScores].sort((a, b) => b - a), 0];
        return [
          { label: "ROC curve", color: "#6439a8", points: cutoffs.map(point) },
          { label: "Current operating point", color: "#087365", points: [point(threshold)], dots: true }
        ];
      }
    ),
    "learn all five evaluation metrics": () => lab(
      [["True positives", 0, 100, 1, 30], ["False positives", 0, 100, 1, 10],
       ["False negatives", 0, 100, 1, 10], ["True negatives", 0, 100, 1, 50],
       ["Focus (1 = accuracy, 2 = precision, 3 = recall, 4 = specificity, 5 = F1)", 1, 5, 1, 3]],
      (tp, fp, fn, tn, focus) => {
        const metrics = [
          ["Accuracy", "(TP + TN) / (TP + FP + FN + TN)", tp + tn, tp + fp + fn + tn],
          ["Precision", "TP / (TP + FP)", tp, tp + fp], ["Recall", "TP / (TP + FN)", tp, tp + fn],
          ["Specificity", "TN / (TN + FP)", tn, tn + fp], ["F1", "2TP / (2TP + FP + FN)", 2 * tp, 2 * tp + fp + fn]
        ];
        const [name, formula] = metrics[focus - 1];
        return name + " formula: " + formula + "\n" +
          metrics.map(([label, , numerator, denominator]) => label + " = " + (denominator
            ? numerator + "/" + denominator + " = " + format(100 * numerator / denominator, 2) + "%"
            : "undefined (zero denominator)")).join("\n");
      }
    ),
    "one-vs-rest calculator": () => lab(
      [["Positive class (1 = Cat, 2 = Dog, 3 = Horse)", 1, 3, 1, 1]],
      choice => {
        const matrix = [[40, 5, 5], [3, 42, 5], [2, 4, 44]];
        const index = choice - 1;
        const tp = matrix[index][index];
        const fp = matrix.reduce((sum, row) => sum + row[index], 0) - tp;
        const fn = matrix[index].reduce((sum, count) => sum + count, 0) - tp;
        const tn = 150 - tp - fp - fn;
        return ["Cat", "Dog", "Horse"][index] + " vs rest · TP = " + tp + " · FP = " + fp + " · FN = " + fn + " · TN = " + tn +
          "\nPrecision = " + format(100 * tp / (tp + fp), 2) + "% · Recall = " + format(100 * tp / (tp + fn), 2) +
          "% · F1 = " + format(200 * tp / (2 * tp + fp + fn), 2) + "%";
      }
    )
  },
  11: {
    "train the machine manually": () => gradientLab(4, 1, [.01, .1, .8, 1.1]),
    "interactive activation function explorer": () => lab(
      [["Weighted input z", -5, 5, .1, 0]],
      z => "Linear = " + format(z) + " · Sigmoid = " + format(sigmoid(z)) +
        " · Tanh = " + format(Math.tanh(z)) + " · ReLU = " + format(Math.max(0, z))
    ),
    "decision boundary simulator": () => {
      const pass = [[.5, .65], [.6, .1], [.2, .5], [.7, -.15], [.1, .3]];
      const fail = [[-.55, -.7], [-.6, .2], [-.3, -.4], [.1, -.65], [-.55, -.15]];
      function normal(angle) {
        const radians = angle * Math.PI / 180;
        return [Math.cos(radians), Math.sin(radians)];
      }
      return lab([["Boundary normal angle (degrees)", 0, 180, 5, 45], ["Bias / offset", -.8, .8, .05, 0]],
        (angle, offset) => {
          const [a, b] = normal(angle);
          const predictsPass = ([x, y]) => a * x + b * y + offset >= 0;
          const correct = pass.filter(predictsPass).length + fail.filter(point => !predictsPass(point)).length;
          return "Illustrative dataset · " + correct + " of 10 correct (" + 10 * correct + "%)" +
            "\nBoundary: (" + format(a) + ")x₁ + (" + format(b) + ")x₂ + (" + format(offset) + ") = 0";
        }, {}, undefined, (angle, offset) => {
          const [a, b] = normal(angle);
          return [
            { label: "Pass", color: "#087365", points: pass, dots: true },
            { label: "Fail", color: "#a23b50", points: fail, dots: true },
            { label: "Boundary", color: "#6439a8", points: [-.9, .9].map(t => [-offset * a - t * b, -offset * b + t * a]) }
          ];
        });
    },
    "student prediction simulator": () => lab(
      [["Study hours", 0, 8, .5, 4]],
      hours => {
        const z = 2 * hours - 6;
        const probability = sigmoid(z);
        return "Linear regression: 10 × " + hours + " + 20 = " + (10 * hours + 20) + " marks" +
          "\nLogistic regression: z = " + z + " · Probability of passing = " + format(100 * probability, 2) +
          "% · Predicted class at a 0.5 threshold: " + (probability >= .5 ? "Pass" : "Fail");
      }
    )
  },
  13: {
    "gradient descent simulator": () => gradientLab(2, -3),
    "artificial neuron simulator": () => lab(
      [["Input x₁", -5, 5, .5, 2], ["Weight w₁", -2, 2, .1, .5], ["Input x₂", -5, 5, .5, 3],
       ["Weight w₂", -2, 2, .1, .8], ["Bias", -5, 5, .5, -1], ["Activation (1 = sigmoid, 2 = ReLU, 3 = linear)", 1, 3, 1, 1]],
      (x1, w1, x2, w2, bias, activation) => {
        const z = x1 * w1 + x2 * w2 + bias;
        const names = ["Sigmoid", "ReLU", "Linear"];
        const values = [sigmoid(z), Math.max(0, z), z];
        return "Weighted sum = " + format(z) + "\n" + names[activation - 1] + " output = " + format(values[activation - 1]);
      }
    ),
    "vanishing gradient demonstration": () => lab(
      [["Number of derivative factors", 1, 12, 1, 6], ["Derivative magnitude", .1, 1, .05, .3]],
      (n, derivative) => "Gradient magnitude = " + derivative + "^" + n + " = " + (derivative ** n).toExponential(4) +
        "\n" + Array.from({ length: n }, (_, i) => "Layer " + (n - i) + ": " + (derivative ** (i + 1)).toExponential(2)).join(" · ")
    ),
    "binary classification simulator": () => lab(
      [["Weighted sum z", -6, 6, .1, 1.5], ["Decision threshold", 0, 1, .05, .5]],
      (z, threshold) => "Probability = " + format(100 * sigmoid(z), 1) + "%   ·   Predicted class = " +
        (sigmoid(z) >= threshold ? "1 — Cat" : "0 — Not cat")
    ),
    "multiclass neural network output": () => lab(
      [["Cat score", -5, 5, .1, 2], ["Dog score", -5, 5, .1, 1], ["Horse score", -5, 5, .1, 0]],
      (...scores) => {
        const classes = ["Cat", "Dog", "Horse"];
        const maximum = Math.max(...scores);
        const exponentials = scores.map(score => Math.exp(score - maximum));
        const sum = exponentials.reduce((total, value) => total + value, 0);
        return classes.map((name, i) => name + ": " + format(100 * exponentials[i] / sum, 2) + "%").join(" · ") +
          "\nProbabilities sum to 100% · Highest: " + classes.filter((_, i) => scores[i] === maximum).join(" and ");
      }
    ),
    "interactive image feature calculator": () => lab(
      [["Width (pixels)", 1, 1024, 1, 400], ["Height (pixels)", 1, 1024, 1, 400],
       ["Image type (1 = grayscale, 2 = RGB)", 1, 2, 1, 1]],
      (width, height, type) => {
        const channels = type === 1 ? 1 : 3;
        return width + " × " + height + " × " + channels + " = " + format(width * height * channels) + " scalar input features";
      }
    ),
    "2d convolution simulator": () => {
      const image = [[0, 0, 0, 0, 1], [0, 0, 0, 1, 1], [0, 0, 1, 1, 1], [0, 0, 1, 1, 1], [0, 1, 1, 1, 1]];
      const kernels = [
        [[-1, 0, 1], [-1, 0, 1], [-1, 0, 1]],
        [[-1, -1, -1], [0, 0, 0], [1, 1, 1]],
        Array.from({ length: 3 }, () => [1 / 9, 1 / 9, 1 / 9])
      ];
      return lab([["Kernel (1 = vertical, 2 = horizontal, 3 = average)", 1, 3, 1, 1],
        ["Kernel row", 0, 2, 1, 1], ["Kernel column", 0, 2, 1, 1]],
      (type, row, column) => {
        const patch = image.slice(row, row + 3).map(pixels => pixels.slice(column, column + 3));
        const kernel = kernels[type - 1];
        const products = patch.map((pixels, y) => pixels.map((value, x) => value * kernel[y][x]));
        const total = products.flat().reduce((sum, value) => sum + value, 0);
        const matrix = rows => rows.map(items => "[" + items.map(value => format(value)).join(", ") + "]").join(" ");
        return "Illustrative image patch: " + matrix(patch) + "\nKernel: " + matrix(kernel) +
          "\nSum of nine products = " + format(total);
      }, { "Move kernel to next position": ([type, row, column]) => {
        const index = (row * 3 + column + 1) % 9;
        return [type, Math.floor(index / 3), index % 3];
      } });
    },
    "convolution output size calculator": () => lab(
      [["Input dimension", 5, 32, 1, 5], ["Kernel size", 1, 5, 1, 3],
       ["Padding", 0, 4, 1, 0], ["Stride", 1, 4, 1, 1]],
      (size, kernel, pad, stride) => {
        const output = Math.floor((size - kernel + 2 * pad) / stride) + 1;
        return "⌊(" + size + " − " + kernel + " + 2 × " + pad + ") / " + stride + "⌋ + 1 = " + output +
          "\nOutput dimensions: " + output + " × " + output;
      }
    ),
    "pooling simulator": () => {
      const windows = [[1, 3, 5, 6], [2, 1, 4, 3], [7, 2, 6, 1], [3, 4, 5, 8]];
      return lab([["Pooling (1 = max, 2 = average)", 1, 2, 1, 1], ["Window", 1, 4, 1, 1]],
        (method, index) => {
          const values = windows[index - 1];
          const output = method === 1 ? Math.max(...values) : values.reduce((total, x) => total + x, 0) / values.length;
          return "Window " + index + ": [" + values.join(", ") + "]\n" +
            (method === 1 ? "Max" : "Average") + " = " + format(output);
        }, { "Move pooling window": ([method, index]) => [method, index % 4 + 1] });
    }
  },
  14: {
    "time series components": () => lab(
      [["Trend (0 = off, 1 = on)", 0, 1, 1, 1], ["Seasonality (0 = off, 1 = on)", 0, 1, 1, 1],
       ["Noise (0 = off, 1 = on)", 0, 1, 1, 0]],
      (trend, seasonal, noise) => [
        trend ? "Increasing long-term trend." : "No long-term trend.",
        seasonal ? "Repeating fluctuations every 12 observations." : "No seasonal fluctuations.",
        noise ? "Irregular variation is present." : "Noise is off."
      ].join(" "), {}, undefined, (trend, seasonal, noise) => [
        { label: "Observed series", color: "#6439a8", points: Array.from({ length: 36 }, (_, t) =>
          [t, 30 + trend * t + seasonal * 6 * Math.sin(t * Math.PI / 6) + noise * [2, -3, 4, -1, 0, 3, -4][t % 7]]) }
      ]
    ),
    "understand time lag": () => lab(
      [["Time lag", 0, 12, 1, 1]],
      lag => {
        const coefficient = Math.cos(lag * Math.PI / 6);
        const description = Math.abs(coefficient) < .001 ? "Near-zero linear association"
          : coefficient > 0 ? "Positive relationship" : "Negative relationship";
        return "Sample correlation over three complete cycles = " + format(coefficient) + "\n" + description;
      }, {}, undefined, lag => {
        const points = shift => Array.from({ length: 36 }, (_, t) => [t, Math.sin((t - shift) * Math.PI / 6)]);
        return [
          { label: "Original series", color: "#6439a8", points: points(0) },
          { label: "Lagged series", color: "#087365", points: points(lag) }
        ];
      }
    ),
    "interactive arima model explorer": () => lab(
      [["p · AR order", 0, 5, 1, 2], ["d · Differencing order", 0, 2, 1, 1], ["q · MA order", 0, 5, 1, 3]],
      (p, d, q) => "ARIMA(" + [p, d, q].join(", ") + ")\n" +
        "AR lags: " + p + " · Differencing passes: " + d + " · Past errors used: " + q
    ),
    "acf and pacf model identification": () => {
      const patterns = [
        { name: "AR(1)", acf: [.75, .56, .42, .32, .24, .18], pacf: [.75, 0, 0, 0, 0, 0],
          description: "ACF tapers. PACF cuts off after lag 1." },
        { name: "MA(1)", acf: [.45, 0, 0, 0, 0, 0], pacf: [.45, -.25, .13, -.07, .04, -.02],
          description: "ACF cuts off after lag 1. PACF tapers." },
        { name: "ARMA", acf: [.72, .42, .25, .15, .09, .06], pacf: [.72, -.23, .13, -.08, .04, -.02],
          description: "Both ACF and PACF taper." }
      ];
      return lab([["Model (1 = AR, 2 = MA, 3 = ARMA)", 1, 3, 1, 1]],
        choice => patterns[choice - 1].name + " · " + patterns[choice - 1].description + "\nSchematic patterns for lags 1–6.",
        {}, undefined, choice => {
          const { acf, pacf } = patterns[choice - 1];
          return [
            { label: "ACF", color: "#6439a8", points: acf.map((value, index) => [index + 1, value]) },
            { label: "PACF", color: "#087365", points: pacf.map((value, index) => [index + 1, value]) }
          ];
        });
    },
    "rolling mean demonstration": () => lab(
      [["Window size", 2, 20, 1, 11], ["Increasing trend (0 = off, 1 = on)", 0, 1, 1, 1]],
      (windowSize, trend) => {
        const { values, means } = rollingValues(windowSize, trend);
        return "Original series: " + values.join(", ") + "\nTrailing means: " + means.map(value => format(value, 1)).join(", ");
      }, {}, undefined, (windowSize, trend) => {
        const { values, means } = rollingValues(windowSize, trend);
        return [
          { label: "Original series", color: "#6439a8", points: values.map((value, t) => [t, value]) },
          { label: "Trailing mean", color: "#087365", points: means.map((value, t) => [t + windowSize - 1, value]) }
        ];
      }
    ),
    "interactive ar(2) prediction": () => lab(
      [["Previous observation", 0, 100, 5, 80], ["Two observations ago", 0, 100, 5, 60]],
      (a, b) => "Predicted next value = 10 + 0.6 × " + a + " + 0.3 × " + b + " = " + format(10 + .6 * a + .3 * b)
    ),
    "differencing simulator": () => lab(
      [["Series (1 = linear, 2 = quadratic)", 1, 2, 1, 1], ["Order of differencing", 0, 2, 1, 0]],
      (trend, order) => {
        let series = Array.from({ length: 9 }, (_, i) => trend === 1 ? 10 * (i + 1) : (i + 1) ** 2);
        for (let i = 0; i < order; i++) series = series.slice(1).map((value, j) => value - series[j]);
        return "Order " + order + ": [" + series.join(", ") + "]";
      }
    )
  }
};
