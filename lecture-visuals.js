const exampleMarks = [[1, 30], [2, 40], [3, 50], [4, 60], [5, 70]];
const monthlySales = [18, 19, 20, 21, 24, 26, 28, 27, 25, 28, 34, 48];

const lectureVisuals = {
  1: {
    title: "From examples to a prediction",
    description: "The example model predicts 60 marks for four study hours. Each extra hour adds 10 marks in this simplified model.",
    axes: ["Study hours", "Exam mark"],
    series: [
      { label: "Model: y = 10x + 20", color: "#12624e", points: [[0, 20], [5, 70]] },
      { label: "Training examples", color: "#a61b29", points: exampleMarks, dots: true }
    ]
  },
  2: {
    title: "How an agent senses and acts",
    asset: "intelligent-system.svg",
    alt: "The environment sends information to sensors. An intelligent system uses that information and memory to command actuators, which act on the environment.",
    description: "A robot detects a wall with a sensor, chooses a turn, and uses its motors to change direction."
  },
  3: {
    title: "States in the water-jug problem",
    description: "Each pair gives the litres in the 3-litre jug and the 4-litre jug. The goal is 2 litres in the smaller jug.",
    steps: [
      ["(0, 0)", "Start empty"], ["(3, 0)", "Fill the small jug"], ["(0, 3)", "Pour into the large jug"],
      ["(3, 3)", "Refill the small jug"], ["(2, 4)", "Top up the large jug"], ["(2, 0)", "Empty the large jug"]
    ]
  },
  4: {
    title: "Compare the cost of feasible plans",
    description: "Each plan produces 100 units and at least 20 of each product. Using more of the cheaper product A lowers the cost.",
    rows: [
      ["Product A", "Product B", "Total cost"],
      ["80 units", "20 units", "Rs. 27,000"],
      ["60 units", "40 units", "Rs. 29,000"],
      ["20 units", "80 units", "Rs. 33,000"]
    ],
    highlight: 1
  },
  5: {
    title: "Crossover combines two parents",
    description: "Cut after four genes. The first child takes its left half from Parent 1 and its right half from Parent 2.",
    rows: [["Chromosome", "Genes 1–4", "Genes 5–8"], ["Parent 1", "1100", "1010"],
      ["Parent 2", "0011", "0101"], ["Child 1", "1100", "0101"]],
    highlight: 3
  },
  6: {
    title: "Why exhaustive search gets expensive",
    description: "Each extra binary choice doubles the search space. Five choices give 32 combinations, while ten give 1,024.",
    axes: ["Binary choices", "Possible combinations"],
    series: [{ label: "2ⁿ combinations", color: "#12624e", points: Array.from({ length: 11 }, (_, n) => [n, 2 ** n]) }]
  },
  7: {
    title: "The reinforcement learning loop",
    description: "A reward gives the agent feedback about an action. Repeating this loop helps it learn a policy for future decisions.",
    steps: [["State", "Detect an obstacle"], ["Action", "Turn left"], ["Feedback", "Observe the new state and reward"], ["Repeat", "Use feedback to improve future choices"]],
    loop: true
  },
  8: {
    title: "Euclidean distance forms a right triangle",
    description: "From (2, 2) to (5, 6), the changes are 3 across and 4 up. The straight-line distance is √(3² + 4²) = 5.",
    axes: ["x coordinate", "y coordinate"],
    series: [
      { label: "Changes: 3 and 4", color: "#32547a", points: [[2, 2], [5, 2], [5, 6]] },
      { label: "Distance: 5", color: "#a61b29", points: [[2, 2], [5, 6]] }
    ]
  },
  9: {
    title: "K-means moves each centre to its group’s mean",
    description: "The points 2 and 4 form one group, with a mean of 3. The points 10 and 12 form the other, with a mean of 11.",
    rows: [["Step", "Group 1", "Group 2"], ["Initial centre", "2", "10"],
      ["Assigned points", "2 and 4", "10 and 12"], ["Updated centre", "3", "11"]],
    highlight: 3
  },
  10: {
    title: "Read the confusion matrix by row",
    description: "Of the 40 actual positives, the model catches 30. Recall is 30 ÷ (30 + 10) = 75%.",
    rows: [
      ["Actual class", "Predicted positive", "Predicted negative"],
      ["Positive", "30 true positives", "10 false negatives"],
      ["Negative", "10 false positives", "50 true negatives"]
    ],
    highlight: 1
  },
  11: {
    title: "Gradient descent moves downhill",
    description: "At weight 1 the loss is 9 and the slope is −6. With a learning rate of 0.1, the new weight is 1.6 and the loss drops to 5.76.",
    axes: ["Weight", "Loss"],
    series: [
      { label: "Loss = (w − 4)²", color: "#12624e", points: Array.from({ length: 33 }, (_, i) => [i / 4, (i / 4 - 4) ** 2]) },
      { label: "First update", color: "#a61b29", points: [[1, 9], [1.6, 5.76]], dots: true }
    ]
  },
  13: {
    title: "A convolution filter produces one output value",
    description: "Multiply the patch and kernel cell by cell, then add the products. This vertical-edge kernel produces 3 at the illustrated position.",
    matrices: [
      ["Image patch", [[0, 0, 1], [0, 1, 1], [0, 1, 1]]],
      ["Kernel", [[-1, 0, 1], [-1, 0, 1], [-1, 0, 1]]],
      ["Products", [[0, 0, 1], [0, 0, 1], [0, 0, 1]]]
    ],
    result: "Sum of products = 3"
  },
  14: {
    title: "Trend and seasonality can appear together",
    description: "In this illustrative series, December peaks occur at months 12 and 24. The second year also has a higher baseline.",
    axes: ["Month", "Illustrative sales"],
    series: [
      { label: "Monthly sales", color: "#12624e", points: Array.from({ length: 24 }, (_, i) => [i + 1, monthlySales[i % 12] + (i >= 12 ? 8 : 0)]) },
      { label: "December peaks", color: "#a61b29", points: [[12, 48], [24, 56]], dots: true }
    ]
  }
};

function seriesPoints(label, points, color = "#12624e", dots = false) {
  return { label, points, color, dots };
}

const sectionVisuals = {
  "1. Predictive AI vs Generative AI": {
    title: "The output tells you which type of task it is",
    rows: [["Task", "Input", "Output"], ["Predict future sales", "Historical sales", "Estimated number"],
      ["Generate a story", "Written prompt", "New text"]],
    description: "Both systems can learn from data. Their tasks differ in what they produce."
  },
  "8. Local and Global Optima": {
    title: "A nearby peak can hide a better one",
    axes: ["Candidate position", "Objective value"],
    series: [
      seriesPoints("Illustrative search landscape", [[0, 1], [1, 4], [2, 6], [3, 4], [4, 2], [5, 5], [6, 9], [7, 8], [8, 4]]),
      seriesPoints("Local and global peaks", [[2, 6], [6, 9]], "#a61b29", true)
    ],
    description: "A search starting on the left can stop at value 6. The global maximum is 9."
  },
  "1. How Does a Machine Actually Learn?": {
    title: "Feedback during supervised training",
    steps: [["Predict", "Apply the current model to an input."], ["Measure error", "Compare the prediction with the known answer."],
      ["Update", "Adjust the model parameters to reduce the loss."], ["Repeat", "Check the predictions again."]],
    loop: "↶ After the update, predict again.",
    description: "The known answer is available during training and provides the feedback."
  },
  "4. Production Cost Minimisation": {
    title: "Cost falls as the mix shifts toward product A",
    axes: ["Units of A in a 100-unit plan", "Total cost (Rs.)"],
    series: [
      seriesPoints("Feasible production mix", [[20, 33000], [80, 27000]]),
      seriesPoints("Minimum cost", [[80, 27000]], "#a61b29", true)
    ],
    description: "For plans that make exactly 100 units, A can range from 20 to 80 and B fills the remainder. The cheapest mix is A = 80 and B = 20."
  },
  "5. Three Essential Components of Optimisation": {
    title: "Turn the factory example into an optimisation problem",
    steps: [["Decision variables", "Choose quantities A and B."], ["Objective", "Minimise 200A + 300B + 5,000."],
      ["Constraints", "A and B are each at least 20. Their sum is at least 100."]],
    description: "The optimiser compares costs among production plans that meet all the constraints."
  },
  "7. Travelling Salesman Problem (TSP)": {
    title: "A tour returns to its starting city",
    axes: ["East–west coordinate", "North–south coordinate"],
    series: [
      seriesPoints("Example tour", [[0, 0], [2, 0], [3, 2], [1, 3], [-1, 2], [0, 0]]),
      seriesPoints("Cities", [[0, 0], [2, 0], [3, 2], [1, 3], [-1, 2]], "#a61b29", true)
    ],
    description: "This illustrative route visits each city once and returns to the start. Its cost is the sum of the five legs."
  },
  "8. Mathematical Representation": {
    title: "A bit represents an item choice",
    rows: [["Item", "A", "B", "C"], ["Choice xᵢ", "1", "0", "1"], ["Include?", "Yes", "No", "Yes"]],
    description: "In this example, add the values and weights of A and C. The solution is feasible if their combined weight fits the bag."
  },
  "10. Roulette Wheel Selection": {
    title: "Fitness determines the selection share",
    bars: [["A", 6], ["B", 2], ["C", 5], ["D", 8]],
    description: "There are 21 fitness units in total. D receives the largest share: 8 ÷ 21 ≈ 38.1%."
  },
  "15. Complete Genetic Algorithm Procedure": {
    title: "One generation of a genetic algorithm",
    steps: [["Evaluate", "Score the current population."], ["Select", "Choose parent candidates."],
      ["Recombine", "Apply crossover and mutation."], ["Replace", "Build the next population and check the stopping condition."]],
    loop: "↶ Evaluate the next generation.",
    description: "A new generation is evaluated again if the stopping condition has not been reached."
  },
  "6. From Individual Solutions to Populations": {
    title: "Search with several candidates",
    steps: [["Population", "Start from several possible solutions."], ["Evaluation", "Compare candidates with a common objective."],
      ["New candidates", "Use promising solutions to explore other possibilities."]],
    description: "A population can retain different useful characteristics while the search progresses."
  },
  "16. How Are Large Language Models Trained?": {
    title: "Three broad training stages",
    steps: [["Pretraining", "Learn patterns by predicting parts of text."], ["Instruction tuning", "Learn from prompts paired with useful responses."],
      ["Preference feedback", "Use comparisons between responses to improve behaviour."]],
    description: "This is the simplified training sequence discussed in the lesson."
  },
  "3. Dimensionality Reduction": {
    title: "A two-dimensional projection for inspection",
    axes: ["Projection coordinate 1", "Projection coordinate 2"],
    series: [
      seriesPoints("Illustrative group A", [[1, 2], [1.3, 1.6], [1.6, 2.3], [1.9, 1.8]], "#12624e", true),
      seriesPoints("Illustrative group B", [[4, 4.1], [4.4, 4.6], [4.6, 3.8], [5, 4.3]], "#a61b29", true)
    ],
    description: "A projection can reveal possible groups. These points illustrate the idea and are not a computed t-SNE result."
  },
  "6. Cosine Similarity and Cosine Distance": {
    title: "Same direction, different lengths",
    axes: ["First feature", "Second feature"],
    series: [
      seriesPoints("Vector B = (4, 8)", [[0, 0], [4, 8]], "#a61b29"),
      seriesPoints("Vector A = (2, 4)", [[0, 0], [2, 4]], "#12624e")
    ],
    description: "B is twice as long as A and points in the same direction. The cosine similarity is 1, while Euclidean distance is greater than zero."
  },
  "7. Silhouette Coefficient": {
    title: "Compare distance within and between groups",
    bars: [["Within own cluster (a)", 2], ["Nearest other cluster (b)", 8]],
    description: "For a = 2 and b = 8, the silhouette is (8 − 2) ÷ 8 = 0.75. Larger positive scores indicate better separation."
  },
  "18. Understanding Overfitting": {
    title: "A more flexible model can generalise worse",
    axes: ["Model complexity", "Illustrative error"],
    series: [
      seriesPoints("Training error", [[1, .64], [2, .32], [3, .21], [4, .16], [5, .13], [6, .11], [7, .09]]),
      seriesPoints("Validation error", [[1, .72], [2, .42], [3, .24], [4, .18], [5, .20], [6, .24], [7, .31]], "#a61b29")
    ],
    description: "Training error keeps falling. Validation error starts rising once the model becomes too flexible for this example."
  },
  "13. Area Under the Curve (AUC)": {
    title: "Compare ROC curve shapes",
    axes: ["False positive rate", "True positive rate"],
    series: [
      seriesPoints("Perfect ranking", [[0, 0], [0, 1], [1, 1]], "#32547a"),
      seriesPoints("Useful ranking", [[0, 0], [.05, .43], [.18, .72], [.4, .88], [.7, .96], [1, 1]]),
      seriesPoints("Random ranking", [[0, 0], [1, 1]], "#a61b29")
    ],
    description: "The diagonal has AUC 0.5. Curves toward the upper-left better separate positives from negatives in these schematic examples."
  },
  "17. Training Data vs Testing Data": {
    title: "Different jobs for the two data splits",
    rows: [["Subset", "Observations in the example", "Used for"], ["Training", "8,000", "Learn model parameters"],
      ["Testing", "2,000", "Estimate performance on unseen observations"]],
    description: "The test subset stays separate while the model is trained or tuned."
  },
  "4. Basic Structure of an Artificial Neuron": {
    title: "Inside a single artificial neuron",
    steps: [["Inputs", "Receive feature values x₁, x₂, …"], ["Weighted sum", "Multiply inputs by weights and add the bias."],
      ["Activation", "Transform the weighted sum into the neuron’s output."]],
    description: "The weights control the influence of each input. The bias shifts the weighted sum."
  },
  "5. Activation Functions": {
    title: "Activation functions shape the same input differently",
    axes: ["Weighted input z", "Activation output"],
    series: [
      seriesPoints("Sigmoid", Array.from({ length: 41 }, (_, i) => { const z = i / 5 - 4; return [z, sigmoid(z)]; })),
      seriesPoints("ReLU", [[-4, 0], [0, 0], [4, 4]], "#a61b29"),
      seriesPoints("Tanh", Array.from({ length: 41 }, (_, i) => { const z = i / 5 - 4; return [z, Math.tanh(z)]; }), "#32547a")
    ],
    description: "Sigmoid stays between 0 and 1. Tanh stays between −1 and 1. ReLU is zero for negative inputs and grows linearly for positive inputs."
  },
  "12. What is a Convolutional Neural Network (CNN)?": {
    title: "An image travels through a CNN",
    steps: [["Input image", "A grid of pixel values."], ["Convolution", "Learn local patterns such as edges."],
      ["Pooling", "Reduce the size of feature maps."], ["Classifier", "Use extracted features to predict a class."]],
    description: "A CNN reuses each filter across the image to detect the same type of pattern in different locations."
  },
  "15. Pooling Layer": {
    title: "A 2 × 2 window can become one number",
    matrices: [["Input window", [[1, 3], [5, 6]]], ["Max pooling", [[6]]], ["Average pooling", [[3.75]]]],
    description: "Max pooling retains the largest value. Average pooling adds the four values and divides by four."
  },
  "8. Differencing — Making a Time Series Stationary": {
    title: "Differencing removes the linear trend in this example",
    axes: ["Observation", "Value"],
    series: [
      seriesPoints("Original values", [[1, 10], [2, 20], [3, 30], [4, 40], [5, 50], [6, 60]]),
      seriesPoints("First differences", [[2, 10], [3, 10], [4, 10], [5, 10], [6, 10]], "#a61b29")
    ],
    description: "Subtract the preceding observation from the current one. All differences are 10, and the first observation has no preceding value."
  },
  "11. ARMA and ARIMA Models": {
    title: "Decode ARIMA(2, 1, 3)",
    steps: [["AR · 2", "Use two lagged values of the modelled series."], ["I · 1", "Difference the series once."],
      ["MA · 3", "Use three lagged shocks or forecast errors."]],
    description: "The order is always p for autoregression, d for differencing, then q for the moving-average term."
  }
};

function renderLectureVisual(spec) {
  const figure = element("figure");
  figure.className = "lecture-visual";
  const caption = element("figcaption", spec.title);
  figure.append(caption);

  if (spec.series) {
    const canvas = element("canvas");
    canvas.width = 620;
    canvas.height = 286;
    canvas.setAttribute("role", "img");
    canvas.setAttribute("aria-label", spec.axes[1] + " by " + spec.axes[0] + ". " + spec.description);
    drawSeries(canvas, spec.series, spec.axes);
    figure.append(canvas);
  } else if (spec.bars) {
    const bars = element("ul");
    bars.className = "visual-bars";
    const max = Math.max(...spec.bars.map(([, value]) => value));
    for (const [label, value] of spec.bars) {
      const row = element("li");
      const bar = element("span");
      bar.className = "visual-bar";
      bar.style.setProperty("--value", value / max * 100 + "%");
      bar.setAttribute("aria-hidden", "true");
      row.append(element("span", label), bar, element("strong", String(value)));
      bars.append(row);
    }
    figure.append(bars);
  } else if (spec.steps) {
    const list = element("ol");
    list.className = "visual-steps";
    for (const [label, explanation] of spec.steps) {
      const item = element("li");
      item.append(element("strong", label), element("span", explanation));
      list.append(item);
    }
    figure.append(list);
    if (spec.loop) figure.append(element("p", spec.loop === true ? "↶ The new state starts the next turn." : spec.loop));
  } else if (spec.rows) {
    const table = element("table");
    table.setAttribute("aria-label", spec.title);
    const head = element("thead");
    const body = element("tbody");
    for (const [index, cells] of spec.rows.entries()) {
      const row = element("tr");
      if (index === spec.highlight) row.className = "visual-highlight";
      for (const [column, value] of cells.entries()) {
        const cell = element(index && column ? "td" : "th", value);
        if (!index || !column) cell.scope = index ? "row" : "col";
        row.append(cell);
      }
      (index ? body : head).append(row);
    }
    table.append(head, body);
    figure.append(table);
  } else if (spec.matrices) {
    const matrices = element("div");
    matrices.className = "visual-matrices";
    for (const [label, values] of spec.matrices) {
      const matrix = element("table");
      matrix.append(element("caption", label));
      const body = element("tbody");
      for (const valuesRow of values) {
        const row = element("tr");
        for (const value of valuesRow) row.append(element("td", String(value)));
        body.append(row);
      }
      matrix.append(body);
      matrices.append(matrix);
    }
    figure.append(matrices);
    if (spec.result) figure.append(element("strong", spec.result));
  } else {
    const diagram = element("img");
    diagram.src = "./assets/" + spec.asset;
    diagram.alt = spec.alt;
    diagram.width = 340;
    diagram.height = 240;
    figure.append(diagram);
  }
  const description = element("p", spec.description);
  description.className = "visual-caption";
  figure.append(description);
  return figure;
}
