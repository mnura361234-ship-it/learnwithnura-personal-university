export const domains = [
  { id: "mathematics", title: "Mathematics", description: "Build numerical and abstract foundations for engineering and computing.", topics: ["Number sense and arithmetic", "Fractions, ratios, and percentages", "Algebraic expressions", "Equations and inequalities", "Functions and graphs", "Geometry and trigonometry", "Introductory calculus"] },
  { id: "reasoning", title: "Logical reasoning", description: "Examine claims, recognise patterns, and reach justified conclusions.", topics: ["Statements and arguments", "Patterns and sequences", "Deductive reasoning", "Inductive reasoning", "Sets and basic logic", "Problem decomposition"] },
  { id: "computational-thinking", title: "Computational thinking", description: "Turn problems into clear steps a person or computer can follow.", topics: ["Decomposition", "Pattern recognition", "Abstraction", "Algorithms", "Flowcharts and pseudocode", "Testing and debugging"] },
  { id: "programming", title: "Programming", description: "Express solutions precisely through code.", topics: ["How programs work", "Values and variables", "Data types and operators", "Conditions", "Loops", "Functions", "Collections", "Problem-solving practice"] },
  { id: "computer-fundamentals", title: "Computer fundamentals", description: "Understand the systems and components that make computing possible.", topics: ["Computer systems overview", "CPU, memory, and storage", "Operating systems", "Files and networks", "Binary and data representation", "Internet fundamentals"] }
] as const;

export const lessons = [
  { id: "math-number-sense", domain: "mathematics", title: "Understanding numbers", objective: "Explain whole numbers, place value, and basic operations." },
  { id: "reasoning-patterns", domain: "reasoning", title: "Finding patterns", objective: "Identify a pattern and explain the rule behind it." },
  { id: "ct-decomposition", domain: "computational-thinking", title: "Breaking a problem into parts", objective: "Break a familiar problem into smaller manageable tasks." },
  { id: "programming-variables", domain: "programming", title: "What is a variable?", objective: "Explain and use a variable to store a value." },
  { id: "computer-components", domain: "computer-fundamentals", title: "The main parts of a computer", objective: "Describe the roles of the CPU, memory, and storage." }
] as const;