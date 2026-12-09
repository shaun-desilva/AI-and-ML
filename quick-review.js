const quickReview = {
  "1": [
    [
      "AI, machine learning, and deep learning",
      "AI is the broader field. Machine learning discovers patterns from data, and deep learning uses multilayer neural networks."
    ],
    [
      "Rules vs learned models",
      "A rule-based system follows explicitly written rules. A learned model predicts from patterns found during training."
    ],
    [
      "Learn the prediction types",
      "Classification predicts a category, regression predicts a number, and clustering finds groups without labels."
    ],
    [
      "Know the vocabulary",
      "Features are the inputs, the target is what you predict, and the model is what training produces."
    ]
  ],
  "2": [
    [
      "Intelligent agent",
      "Sensors collect information, the agent decides, and actuators affect the environment."
    ],
    [
      "Predictive vs generative AI",
      "Predictive AI estimates an outcome. Generative AI produces content such as text or images."
    ],
    [
      "ANI, AGI, and ASI",
      "Narrow AI specialises in a task, AGI would act across many domains, and ASI would exceed human capabilities."
    ],
    [
      "Turing Test and Chinese Room",
      "The Turing Test assesses human-like behaviour. The Chinese Room asks whether that behaviour implies understanding."
    ]
  ],
  "3": [
    [
      "State-space search",
      "Start from an initial state and apply allowed actions until you reach a goal state."
    ],
    [
      "Informed search",
      "A heuristic estimates which states look promising. A fixed-start tour through n cities has (n − 1)! orders when both directions count."
    ],
    [
      "Expected utility",
      "Multiply each outcome’s utility by its probability and add the results."
    ],
    [
      "Hill climbing",
      "Move to a better neighbouring solution until there is none. The final solution may be a local optimum."
    ]
  ],
  "4": [
    [
      "Set up the problem",
      "Choose decision variables, define the objective to minimise or maximise, and write the constraints."
    ],
    [
      "Check feasibility before comparing costs",
      "In the production example, making 80 units of A and 20 of B meets the constraints at a cost of Rs. 27,000."
    ],
    [
      "Connect optimisation to learning",
      "Training adjusts weights and bias to minimise a loss such as mean squared error."
    ],
    [
      "Know the two search examples",
      "TSP finds a low-cost tour. A 0–1 knapsack picks whole items to maximise value within a capacity."
    ]
  ],
  "5": [
    [
      "Formulate an optimisation problem",
      "State what can change, what is being optimised, and what limits a valid solution."
    ],
    [
      "Represent a solution",
      "An encoded candidate is a chromosome. Its decoded solution is the phenotype."
    ],
    [
      "Compare parent selection",
      "Tournament selection compares sampled candidates. Roulette selection gives a candidate probability proportional to fitness."
    ],
    [
      "Explain genetic operations",
      "Crossover combines genes, mutation introduces variation, and elitism preserves selected strong candidates."
    ]
  ],
  "6": [
    [
      "Why search becomes expensive",
      "n binary choices generate 2ⁿ candidates. With a fixed start, an n-city tour has (n − 1)! orders before removing reverse duplicates."
    ],
    [
      "Compare solutions",
      "A feasible solution meets all constraints. The objective measures how good it is."
    ],
    [
      "Exhaustive vs guided search",
      "Exhaustive search checks all candidates. A heuristic uses estimates to guide the search."
    ],
    [
      "Why use a population?",
      "Multiple candidates can retain different useful features and explore different parts of the search space."
    ]
  ],
  "7": [
    [
      "Genetic algorithm cycle",
      "Encode solutions, evaluate fitness, select parents, combine genes, mutate, and repeat."
    ],
    [
      "Identify the task",
      "Classification predicts categories, regression predicts numbers, clustering finds groups, and association rules find co-occurring items."
    ],
    [
      "Reinforcement learning",
      "An agent learns a policy for choosing actions by receiving rewards or penalties."
    ],
    [
      "Language-model training",
      "Broad stages include self-supervised pretraining, instruction tuning, and learning from preference feedback."
    ]
  ],
  "8": [
    [
      "Pick the right distance",
      "Use Euclidean for scaled numerical data, cosine for direction or document vectors, Hamming for mismatched positions, and Gower for mixed features."
    ],
    [
      "State the Gower assumption",
      "The past-paper example gives 0.8 when the two supplied observations define the numerical ranges."
    ],
    [
      "Choose K",
      "The elbow method looks for the point where increasing K yields much smaller WCSS improvements."
    ],
    [
      "Prepare the data",
      "Handle missing values, one-hot encode unordered categories, and scale features before distance-based learning."
    ]
  ],
  "9": [
    [
      "Run K-means by hand",
      "Assign points to the closest centroid, then update each centroid to the mean of its assigned points."
    ],
    [
      "Check cluster quality",
      "Silhouette = (b − a) / max(a, b), with a for the own cluster and b for the closest other cluster."
    ],
    [
      "Read a dendrogram",
      "Agglomerative clustering starts with individual points and merges upward. Single linkage uses the nearest pair."
    ],
    [
      "Recognise overfitting",
      "Very low training error with high validation error suggests overfitting. Cross-validation and regularisation can help."
    ]
  ],
  "10": [
    [
      "Start with the confusion matrix",
      "Count true positives, true negatives, false positives, and false negatives before calculating metrics."
    ],
    [
      "Know the key ratios",
      "Precision = TP/(TP + FP). Recall = TP/(TP + FN). F1 = 2TP/(2TP + FP + FN). Accuracy can hide poor recall."
    ],
    [
      "Read ROC and AUC",
      "ROC plots TPR against FPR as the threshold changes. AUC summarises ranking performance."
    ],
    [
      "Evaluate on held-out examples",
      "Use unseen data for testing. For regression, lower MSE and higher R² generally indicate better fit on the same test set."
    ]
  ],
  "11": [
    [
      "Linear vs logistic regression",
      "Linear regression estimates a number. Logistic regression applies sigmoid to estimate the probability of a class."
    ],
    [
      "Artificial neuron",
      "Multiply inputs by weights, add a bias, then apply an activation function such as ReLU or sigmoid."
    ],
    [
      "Training steps",
      "Calculate prediction loss, find its gradient, and update the weight by subtracting learning rate × gradient."
    ],
    [
      "Decision boundaries",
      "A basic logistic classifier produces a straight boundary in two features. Nonlinear activations enable more complex boundaries."
    ]
  ],
  "13": [
    [
      "ANN training",
      "Forward propagation produces predictions, backpropagation computes gradients, and an optimiser updates weights and biases."
    ],
    [
      "Activation choice",
      "ReLU is common in hidden CNN layers, sigmoid in binary outputs, and softmax in mutually exclusive multiclass outputs."
    ],
    [
      "Image and CNN calculations",
      "Input features = width × height × channels. Convolution output size per axis is floor((N − F + 2P)/S) + 1."
    ],
    [
      "Follow the CNN pipeline",
      "Convolution extracts features, pooling reduces spatial dimensions, and flattening turns feature maps into a vector."
    ]
  ],
  "14": [
    [
      "What makes it a time series?",
      "The order of observations matters. Look for trend, seasonality, and irregular variation."
    ],
    [
      "Identify nonstationarity",
      "Check plots and rolling statistics. A low ADF p-value is evidence against its unit-root null. Differencing can remove some trends."
    ],
    [
      "Read ARIMA(p, d, q)",
      "p counts autoregressive lags, d is the differencing order, and q counts previous error terms."
    ],
    [
      "Read ACF and PACF",
      "A cutoff in PACF suggests an AR order. A cutoff in ACF suggests an MA order. SARIMA includes seasonal terms."
    ]
  ]
};
const lessonStarters = [
  [
    "A student studies for four hours. How could a computer predict their exam mark from earlier students’ results?",
    "Study hours",
    "Learn from marked examples",
    "Predict a mark"
  ],
  [
    "A robot vacuum sees a wall ahead. How does it turn that observation into an action?",
    "Distance sensor",
    "Choose an action",
    "Turn the wheels"
  ],
  [
    "You have a 3-litre jug and a 4-litre jug. What sequence of actions leaves exactly 2 litres in the smaller jug?",
    "Empty jugs",
    "Search possible moves",
    "Reach 2 litres"
  ],
  [
    "A factory needs to produce 100 units. How can it meet production limits for the lowest cost?",
    "Choose quantities",
    "Check constraints",
    "Compare cost"
  ],
  [
    "You cannot carry every item in your bag. How can you find a combination with a high total value?",
    "Encode item choices",
    "Score and vary candidates",
    "Keep better solutions"
  ],
  [
    "A delivery driver must visit every stop and return to the depot. What makes one route better than another?",
    "List candidate routes",
    "Calculate distance",
    "Choose a shorter tour"
  ],
  [
    "An agent earns a reward for reaching a goal. How can its past moves help it make better choices?",
    "Observe the situation",
    "Choose an action",
    "Learn from the reward"
  ],
  [
    "Two customers have different ages, spending, and regions. How should you measure how similar they are?",
    "Choose useful features",
    "Scale or encode them",
    "Measure distance"
  ],
  [
    "A supermarket wants to find groups of customers without labelling them in advance. How can K-means help?",
    "Start with centroids",
    "Assign nearby customers",
    "Update centroids"
  ],
  [
    "A churn model looks accurate but misses many customers who leave. Which metric exposes the problem?",
    "Count the outcomes",
    "Calculate recall",
    "Compare thresholds"
  ],
  [
    "A model predicts a student’s mark badly. How does the error tell it which way to change its weights?",
    "Make a prediction",
    "Calculate loss and gradient",
    "Update the weights"
  ],
  null,
  [
    "A small filter slides across a photo. How can that simple operation help a neural network recognise a shape?",
    "Read image pixels",
    "Extract local features",
    "Predict a class"
  ],
  [
    "Shop sales rise every December. How can past observations help forecast the next month?",
    "Keep the time order",
    "Account for seasonality",
    "Forecast the next value"
  ]
];
const extraExamPractice = [
  {
    heading: "Extra exam practice",
    html: "<p>These short worked examples cover topics flagged in the past-paper guide.</p>"
  },
  {
    heading: "Decision trees and information gain",
    html: `<p><strong>Entropy measures label uncertainty.</strong> A group with four passes and four fails has entropy 1 bit. A group whose labels all match has entropy 0.</p>
<p><strong>Worked split:</strong> A question sends three passes and one fail left, and one pass and three fails right. Both groups have entropy about 0.811. The weighted child entropy is also 0.811, so information gain is 1 − 0.811 ≈ <strong>0.189 bits</strong>.</p>
<p>A random forest combines predictions from many trees trained with bootstrap samples and random feature choices.</p>`
  },
  {
    heading: "Association rules and Apriori",
    html: `<p>In 20 baskets, bread appears in 8, milk in 10, and both in 6. For the rule bread → milk:</p>
<ul><li><strong>Support:</strong> 6 ÷ 20 = 30% of all baskets.</li><li><strong>Confidence:</strong> 6 ÷ 8 = 75% of bread baskets.</li><li><strong>Lift:</strong> 0.75 ÷ (10 ÷ 20) = 1.5. Milk is 1.5 times as common in bread baskets as it is overall.</li></ul>
<p><strong>Apriori:</strong> An infrequent itemset cannot have a frequent superset. Use that rule to prune candidates.</p>`
  },
  {
    heading: "Data science fundamentals",
    html: `<p><strong>The three Vs:</strong> Volume means how much data there is. Velocity means how quickly it arrives or must be processed. Variety means how many forms it takes.</p>
<p><strong>TDSP stages:</strong> Business understanding → data acquisition and understanding → modelling → deployment → customer acceptance.</p>
<p><strong>Feature engineering</strong> creates useful inputs, such as monthly spending from transaction records. <strong>Feature selection</strong> chooses which existing inputs to keep.</p>`
  },
  {
    heading: "Choosing an algorithm",
    html: `<ul><li><strong>Logistic regression:</strong> A baseline for binary outcomes, such as churn, that yields estimated probabilities.</li>
<li><strong>K-nearest neighbours:</strong> Predict from similar examples. Scale numeric features when they have different ranges.</li>
<li><strong>Decision tree:</strong> Follow rules that can be inspected. Limit depth or prune to curb overfitting.</li>
<li><strong>Random forest:</strong> Combine trees for a more stable prediction. Explaining an individual prediction can take extra work.</li></ul>`
  }
];
