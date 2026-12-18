export const lessonContent = {
  "math-number-sense": {
    sections: [
      { title: "1. What is a number?", body: "Numbers help us count, measure, compare, and describe quantities. Whole numbers include 0, 1, 2, 3 and so on. A digit is one symbol used to write a number; place value tells us what that digit is worth." },
      { title: "2. Place value", body: "In 352, the 3 represents 300 (three hundreds), the 5 represents 50 (five tens), and the 2 represents 2 (two ones). So 352 = 300 + 50 + 2." },
      { title: "3. Four basic operations", body: "Addition combines quantities; subtraction finds a difference; multiplication is repeated equal groups; division shares or measures equal groups. Work carefully and estimate to check whether an answer is reasonable." },
      { title: "Worked example", body: "A student has 3 notebooks that cost ₦250 each. Total cost = 3 × 250 = ₦750. If the student pays ₦1,000, change = 1,000 − 750 = ₦250." }
    ],
    question: "What is the value of the digit 5 in 352?",
    choices: ["5", "50", "500", "352"],
    answer: 1,
    explanation: "The 5 is in the tens position, so its value is 5 × 10 = 50.",
    task: "Write 4,206 in expanded form. Then create one everyday example involving multiplication and subtraction."
  },
  "reasoning-patterns": {
    sections: [
      { title: "1. What is a pattern?", body: "A pattern is a regular rule or structure. To find one, compare terms and ask what changes and what stays the same." },
      { title: "2. Number patterns", body: "In 3, 6, 9, 12, each term increases by 3. The rule is 'add 3'. In 2, 4, 8, 16, each term is multiplied by 2." },
      { title: "3. Explain your reasoning", body: "Do not only guess the next item. State the rule and test it against more than one pair of terms. Some patterns can have more than one possible rule, so explain the assumption you use." },
      { title: "Worked example", body: "Sequence: 5, 9, 13, 17. Differences are 4, 4, 4. Add 4 to 17, giving 21." }
    ],
    question: "What comes next: 7, 11, 15, 19, ...?",
    choices: ["20", "21", "23", "24"],
    answer: 2,
    explanation: "The difference is consistently +4, so 19 + 4 = 23.",
    task: "Create a five-term sequence, write its rule, and explain how you checked the rule."
  },
  "ct-decomposition": {
    sections: [
      { title: "1. What is decomposition?", body: "Decomposition means breaking a large problem into smaller parts that are easier to understand, solve, and test." },
      { title: "2. Why it matters", body: "A large task can hide several different problems. Separating them helps you identify what information is needed and what order the work should follow." },
      { title: "3. A simple method", body: "Describe the goal, list the smaller tasks, identify what each task needs, arrange tasks in a sensible order, then check whether the parts solve the original problem." },
      { title: "Worked example", body: "To prepare a class result: collect scores, verify student names, calculate totals, calculate averages, assign grades using the school's rules, then review the result sheet." }
    ],
    question: "What is the main purpose of decomposition?",
    choices: ["Make a task look difficult", "Break a problem into manageable parts", "Avoid checking work", "Write code without understanding"],
    answer: 1,
    explanation: "Decomposition reduces complexity by separating a problem into smaller manageable tasks.",
    task: "Break the task 'organise a personal study timetable' into at least six smaller tasks in a logical order."
  },
  "programming-variables": {
    sections: [
      { title: "1. What is a variable?", body: "A variable is a named reference used by a program to store or refer to a value. The value can be used later and may change while the program runs." },
      { title: "2. A Python example", body: "student_name = \"Nura\"\nage = 23\nprint(student_name)\nprint(age)\nThe names student_name and age refer to the values assigned to them." },
      { title: "3. Naming variables", body: "Choose clear names such as total_score or first_name. In Python, names are case-sensitive: score and Score are different names. A name cannot begin with a number." },
      { title: "4. Updating a value", body: "score = 10\nscore = score + 5\nprint(score)\nThe second line calculates 10 + 5 and assigns 15 back to score." }
    ],
    question: "What will this Python code display? score = 4; score = score + 3; print(score)",
    choices: ["4", "3", "7", "score"],
    answer: 2,
    explanation: "The program adds 3 to the original value 4 and stores 7 in score.",
    task: "Write a short Python program that stores your name and a study-hour value in variables, then prints both."
  },
  "computer-components": {
    sections: [
      { title: "1. A computer system", body: "A computer system accepts input, processes information, stores data, and produces output. Hardware is the physical equipment; software is the instructions and programs." },
      { title: "2. CPU", body: "The central processing unit (CPU) executes instructions and coordinates many operations. It is often described as the processor of the computer." },
      { title: "3. RAM and storage", body: "RAM is fast working memory used while programs are running; its contents are normally lost when power is removed. SSD or hard-drive storage keeps files and programs when the computer is off." },
      { title: "4. Input and output", body: "A keyboard and mouse are input devices. A monitor and speakers are output devices. Some devices, such as touchscreens, can do both." }
    ],
    question: "Which component normally keeps your files when the computer is switched off?",
    choices: ["RAM", "CPU", "SSD", "Cache"],
    answer: 2,
    explanation: "An SSD is non-volatile storage, so it retains files without power.",
    task: "Draw or describe a simple input → processing → output example, and identify where long-term storage is used."
  }
} as const;
