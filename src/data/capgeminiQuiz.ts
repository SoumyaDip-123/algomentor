import type { QuizQuestion } from '../types';

export const PSEUDOCODE_QUESTIONS: QuizQuestion[] = [
  {
    id: 'pc-1',
    category: 'Pseudocode',
    difficulty: 'Easy',
    question: 'What will be the output of the following pseudocode?',
    code: `Integer a, b, c
Set a = 4, b = 6, c = 8
a = (a ^ b) + c
b = (b & c) + a
Print a + b`,
    options: ['20', '28', '26', '30'],
    correctIndex: 0,
    explanation: 'Using bitwise XOR (^) and AND (&): 4 ^ 6 = 2, so a = 2 + 8 = 10. Next, 6 & 8 = 0 (0110 & 1000 = 0000), so b = 0 + 10 = 10. Therefore a + b = 20.',
    traceSteps: [
      'a = 4 (0100), b = 6 (0110), c = 8 (1000)',
      'a ^ b = 0100 ^ 0110 = 0010 = 2',
      'a = 2 + 8 = 10',
      'b & c = 0110 & 1000 = 0000 = 0',
      'b = 0 + 10 = 10',
      'Print a + b = 10 + 10 = 20',
    ],
    shortcutTip: 'Always write 4-bit binary for bitwise ops so you never confuse ^ (XOR) and & (AND).',
  },
  {
    id: 'pc-2',
    category: 'Pseudocode',
    difficulty: 'Easy',
    question: 'What does this loop print?',
    code: `Integer sum = 0, i = 1
while i <= 5:
  if i mod 2 == 0:
    sum = sum + i * 2
  else:
    sum = sum + i
  i = i + 1
Print sum`,
    options: ['15', '21', '24', '19'],
    correctIndex: 1,
    explanation: 'Odd values (1, 3, 5) add themselves -> 9. Even values (2, 4) add double -> 4 + 8 = 12. Total = 9 + 12 = 21.',
    traceSteps: [
      'i=1 (odd): sum = 0 + 1 = 1',
      'i=2 (even): sum = 1 + 4 = 5',
      'i=3 (odd): sum = 5 + 3 = 8',
      'i=4 (even): sum = 8 + 8 = 16',
      'i=5 (odd): sum = 16 + 5 = 21',
    ],
  },
  {
    id: 'pc-3',
    category: 'Pseudocode',
    difficulty: 'Medium',
    question: 'What is returned by fun(5)?',
    code: `Function fun(Integer n):
  if n <= 1:
    return n
  return fun(n - 1) + fun(n - 2) + 1`,
    options: ['5', '9', '12', '8'],
    correctIndex: 2,
    explanation: 'Build bottom-up: fun(0)=0, fun(1)=1, fun(2)=1+0+1=2, fun(3)=2+1+1=4, fun(4)=4+2+1=7, fun(5)=7+4+1=12.',
    traceSteps: [
      'fun(0) = 0, fun(1) = 1',
      'fun(2) = 1 + 0 + 1 = 2',
      'fun(3) = 2 + 1 + 1 = 4',
      'fun(4) = 4 + 2 + 1 = 7',
      'fun(5) = 7 + 4 + 1 = 12',
    ],
    shortcutTip: 'Always tabulate small recursion values bottom-up instead of drawing a huge tree!',
  },
  {
    id: 'pc-4',
    category: 'Pseudocode',
    difficulty: 'Easy',
    question: 'What will be printed after the array updates?',
    code: `Integer arr[5] = {2, 4, 6, 8, 10}
for i from 0 to 3:
  arr[i] = arr[i + 1] - arr[i]
Print arr[2] + arr[4]`,
    options: ['12', '10', '14', '8'],
    correctIndex: 0,
    explanation: 'arr[2] becomes arr[3] - arr[2] = 8 - 6 = 2. arr[4] is untouched (loop stops at 3) so arr[4] = 10. Sum = 2 + 10 = 12.',
    traceSteps: [
      'i=0: arr[0] = 4 - 2 = 2',
      'i=1: arr[1] = 6 - 4 = 2',
      'i=2: arr[2] = 8 - 6 = 2',
      'i=3: arr[3] = 10 - 8 = 2',
      'arr[4] remains 10 -> arr[2] + arr[4] = 2 + 10 = 12',
    ],
  },
  {
    id: 'pc-5',
    category: 'Pseudocode',
    difficulty: 'Medium',
    question: 'What is the output of this bit-shift expression?',
    code: `Integer x = 5
Integer y = (x << 2) - (x >> 1)
Print y`,
    options: ['18', '17', '22', '15'],
    correctIndex: 0,
    explanation: 'Left shift by 2 multiplies by 4: 5 << 2 = 20. Right shift by 1 integer-divides by 2: 5 >> 1 = 2. Result: 20 - 2 = 18.',
    traceSteps: [
      '5 in binary = 0101',
      '5 << 2 = 10100 = 20',
      '5 >> 1 = 0010 = 2',
      '20 - 2 = 18',
    ],
    shortcutTip: 'x << k multiplies by 2^k; x >> k floor-divides by 2^k for positive integers.',
  },
  {
    id: 'pc-6',
    category: 'Pseudocode',
    difficulty: 'Medium',
    question: 'How many times does the inner statement "count = count + 1" execute?',
    code: `Integer count = 0
for i from 1 to 4:
  for j from i to 4:
    count = count + 1
Print count`,
    options: ['16', '10', '6', '12'],
    correctIndex: 1,
    explanation: 'Inner loop runs 4, 3, 2, 1 times -> 4 + 3 + 2 + 1 = 10 (triangular number n*(n+1)/2).',
    traceSteps: [
      'i=1: j in {1,2,3,4} -> 4 times',
      'i=2: j in {2,3,4} -> 3 times',
      'i=3: j in {3,4} -> 2 times',
      'i=4: j in {4} -> 1 time',
      'Total = 10',
    ],
  },
  {
    id: 'pc-7',
    category: 'Pseudocode',
    difficulty: 'Easy',
    question: 'What is the output of this short-circuit condition snippet?',
    code: `Integer p = 1, q = 0, r = 5
if (q != 0) AND (r / q > 2):
  p = 10
else:
  p = p + 3
Print p`,
    options: ['Runtime Error', '10', '4', '1'],
    correctIndex: 2,
    explanation: 'Short-circuit AND stops immediately when (q != 0) is false, so r / q is never evaluated! The else branch executes: p = 1 + 3 = 4.',
    traceSteps: [
      'q != 0 evaluates to false',
      'AND short-circuits; division by zero skipped',
      'else runs: p = 1 + 3 = 4',
    ],
  },
  {
    id: 'pc-8',
    category: 'Pseudocode',
    difficulty: 'Medium',
    question: 'What will be printed?',
    code: `Integer a = 7, b = 3, c = 2
c = (a % b) + (a / b)
if c > 3:
  c = c * 2
else:
  c = c + 5
Print c`,
    options: ['8', '6', '9', '7'],
    correctIndex: 0,
    explanation: 'In integer pseudocode, 7 % 3 = 1 and integer division 7 / 3 = 2, so c = 1 + 2 = 3. Since c > 3 is false, the else branch runs: c = 3 + 5 = 8.',
    traceSteps: [
      '7 % 3 = 1 (remainder)',
      '7 / 3 = 2 (integer quotient)',
      'c = 1 + 2 = 3',
      '3 > 3 is FALSE -> else branch',
      'c = 3 + 5 = 8',
    ],
  },
  {
    id: 'pc-9',
    category: 'Pseudocode',
    difficulty: 'Hard',
    question: 'What is the output of this recursive mystery function for solve(4)?',
    code: `Function solve(Integer n):
  if n == 0:
    return 0
  return (n % 2) + 10 * solve(n / 2)`,
    options: ['100', '101', '10', '11'],
    correctIndex: 0,
    explanation: 'This function converts decimal n into its binary representation printed as a base-10 integer! 4 in binary is 100.',
    traceSteps: [
      'solve(4) = 0 + 10 * solve(2)',
      'solve(2) = 0 + 10 * solve(1)',
      'solve(1) = 1 + 10 * solve(0) = 1',
      'solve(2) = 10',
      'solve(4) = 100',
    ],
  },
  {
    id: 'pc-10',
    category: 'Pseudocode',
    difficulty: 'Easy',
    question: 'What does this XOR swap pseudocode print?',
    code: `Integer x = 12, y = 7
x = x ^ y
y = x ^ y
x = x ^ y
Print x - y`,
    options: ['5', '-5', '12', '0'],
    correctIndex: 1,
    explanation: 'Classic in-place XOR swap exchanges x and y. After swapping, x = 7 and y = 12, so x - y = 7 - 12 = -5.',
    traceSteps: [
      'Initially x = 12, y = 7',
      'After 3 XOR steps: x = 7, y = 12',
      'x - y = 7 - 12 = -5',
    ],
  },
  {
    id: 'pc-11',
    category: 'Pseudocode',
    difficulty: 'Medium',
    question: 'What is printed by the following loop with continue?',
    code: `Integer total = 0
for k from 1 to 6:
  if k == 3 OR k == 5:
    continue
  total = total + k
Print total`,
    options: ['15', '13', '21', '18'],
    correctIndex: 1,
    explanation: 'Sum of 1..6 is 21. Skipping 3 and 5 gives 21 - 8 = 13.',
    traceSteps: ['1 + 2 + (skip 3) + 4 + (skip 5) + 6 = 13'],
  },
  {
    id: 'pc-12',
    category: 'Pseudocode',
    difficulty: 'Medium',
    question: 'Trace the final value of res:',
    code: `Integer a = 9, b = 5, res = 0
while a > 0:
  if a & 1 == 1:
    res = res + b
  a = a >> 1
  b = b << 1
Print res`,
    options: ['45', '40', '50', '35'],
    correctIndex: 0,
    explanation: 'This is Russian Peasant Multiplication — it computes a * b = 9 * 5 = 45!',
    traceSteps: [
      'a=9 (odd): res = 5; a=4, b=10',
      'a=4 (even): res = 5; a=2, b=20',
      'a=2 (even): res = 5; a=1, b=40',
      'a=1 (odd): res = 45; a=0, b=80',
      'Output: 45',
    ],
  },
  {
    id: 'pc-13',
    category: 'Pseudocode',
    difficulty: 'Easy',
    question: 'What is the output?',
    code: `Integer a = 3, b = 4
a = a + b
b = a - b
a = a - b
Print a * 10 + b`,
    options: ['34', '43', '74', '47'],
    correctIndex: 1,
    explanation: 'Arithmetic swap exchanges a and b -> a = 4, b = 3. So 4 * 10 + 3 = 43.',
    traceSteps: [
      'a = 3 + 4 = 7',
      'b = 7 - 4 = 3',
      'a = 7 - 3 = 4',
      '4 * 10 + 3 = 43',
    ],
  },
  {
    id: 'pc-14',
    category: 'Pseudocode',
    difficulty: 'Medium',
    question: 'What does mystery(1234) return?',
    code: `Function mystery(Integer n):
  Integer s = 0
  while n > 0:
    s = s + (n % 10)
    n = n / 10
  return s`,
    options: ['1234', '4321', '10', '4'],
    correctIndex: 2,
    explanation: 'Extracts each digit using % 10 and sums them: 4 + 3 + 2 + 1 = 10.',
    traceSteps: ['s = 4 -> 7 -> 9 -> 10'],
  },
  {
    id: 'pc-15',
    category: 'Pseudocode',
    difficulty: 'Hard',
    question: 'What is the output of this pass-by-value vs local scope snippet?',
    code: `Integer x = 5
Procedure update(Integer x):
  x = x * 2
  Print x
Call update(x)
Print x`,
    options: ['10 10', '10 5', '5 5', '5 10'],
    correctIndex: 1,
    explanation: 'Pass-by-value copies x into the parameter. Inside update(), x becomes 10 and prints 10. Outer x remains 5, so output is "10 5".',
    traceSteps: [
      'update(5) prints local x = 10',
      'Caller variable x is unchanged = 5',
      'Final output: 10 5',
    ],
  },
];

export const CS_FUNDAMENTAL_QUESTIONS: QuizQuestion[] = [
  {
    id: 'cs-1',
    category: 'DBMS & SQL',
    difficulty: 'Easy',
    question: 'Which SQL clause is used to filter aggregated groups AFTER a GROUP BY operation?',
    options: ['WHERE', 'HAVING', 'ORDER BY', 'DISTINCT'],
    correctIndex: 1,
    explanation: 'WHERE filters individual rows before grouping; HAVING filters groups after GROUP BY aggregation.',
  },
  {
    id: 'cs-2',
    category: 'DBMS & SQL',
    difficulty: 'Medium',
    question: 'Which normal form eliminates transitive dependency of non-key attributes on a candidate key?',
    options: ['1NF', '2NF', '3NF', '4NF'],
    correctIndex: 2,
    explanation: '3NF requires 2NF plus no transitive dependency (A -> B -> C where A is key and B is non-key).',
  },
  {
    id: 'cs-3',
    category: 'DBMS & SQL',
    difficulty: 'Easy',
    question: 'In ACID properties, what does "I" (Isolation) guarantee?',
    options: [
      'Committed changes survive power failure',
      'Concurrent transactions do not interfere improperly with each other',
      'All constraints stay satisfied after a transaction',
      'A transaction executes completely or not at all',
    ],
    correctIndex: 1,
    explanation: 'Isolation ensures concurrent execution leaves the database in the same state as serial execution.',
  },
  {
    id: 'cs-4',
    category: 'OS',
    difficulty: 'Easy',
    question: 'Which of the following is NOT one of Coffman’s four necessary conditions for deadlock?',
    options: ['Mutual Exclusion', 'Hold and Wait', 'Preemption', 'Circular Wait'],
    correctIndex: 2,
    explanation: 'The four conditions are Mutual Exclusion, Hold and Wait, NO Preemption, and Circular Wait.',
  },
  {
    id: 'cs-5',
    category: 'OS',
    difficulty: 'Medium',
    question: 'Which CPU scheduling algorithm minimizes average waiting time (when burst times are known)?',
    options: ['First-Come First-Served (FCFS)', 'Round Robin', 'Shortest Job First (SJF)', 'Priority Aging'],
    correctIndex: 2,
    explanation: 'SJF (non-preemptive / SRTF preemptive) is provably optimal for minimizing average waiting time.',
  },
  {
    id: 'cs-6',
    category: 'OS',
    difficulty: 'Medium',
    question: 'What is "thrashing" in virtual memory systems?',
    options: [
      'CPU overheating from tight loops',
      'Excessive paging where the system spends more time swapping than executing',
      'Corrupt page table entries',
      'Deadlock between two disk controllers',
    ],
    correctIndex: 1,
    explanation: 'Thrashing occurs when working sets exceed physical RAM, causing constant page faults and disk swapping.',
  },
  {
    id: 'cs-7',
    category: 'CN',
    difficulty: 'Easy',
    question: 'Which OSI layer is responsible for logical addressing (IP) and packet routing?',
    options: ['Data Link Layer (2)', 'Network Layer (3)', 'Transport Layer (4)', 'Session Layer (5)'],
    correctIndex: 1,
    explanation: 'Layer 3 (Network) handles IP addresses and routing across networks. Layer 2 handles MAC frames.',
  },
  {
    id: 'cs-8',
    category: 'CN',
    difficulty: 'Easy',
    question: 'Which protocol uses a three-way handshake (SYN, SYN-ACK, ACK) to establish a reliable connection?',
    options: ['UDP', 'ICMP', 'TCP', 'ARP'],
    correctIndex: 2,
    explanation: 'TCP is connection-oriented and establishes state via the 3-way handshake before transferring bytes.',
  },
  {
    id: 'cs-9',
    category: 'CN',
    difficulty: 'Easy',
    question: 'What is the default port number for HTTPS?',
    options: ['80', '22', '443', '8080'],
    correctIndex: 2,
    explanation: 'HTTP uses port 80, SSH uses 22, and HTTPS (HTTP over TLS) uses port 443.',
  },
  {
    id: 'cs-10',
    category: 'OOPs',
    difficulty: 'Easy',
    question: 'Which OOP concept enables runtime polymorphism in Java/C++?',
    options: ['Method overloading', 'Method overriding with dynamic dispatch', 'Encapsulation', 'Constructor chaining'],
    correctIndex: 1,
    explanation: 'Method overloading is compile-time polymorphism; overriding (virtual methods in C++ / normal instance methods in Java) is runtime polymorphism.',
  },
  {
    id: 'cs-11',
    category: 'OOPs',
    difficulty: 'Easy',
    question: 'Which feature hides internal implementation details and exposes only essential behavior?',
    options: ['Inheritance', 'Abstraction', 'Polymorphism', 'Composition'],
    correctIndex: 1,
    explanation: 'Abstraction exposes the "what" via interfaces/abstract classes while hiding the "how".',
  },
  {
    id: 'cs-12',
    category: 'DSA Complexity',
    difficulty: 'Easy',
    question: 'What is the worst-case time complexity of searching in a balanced Binary Search Tree (e.g., AVL tree) with n nodes?',
    options: ['O(1)', 'O(log n)', 'O(n)', 'O(n log n)'],
    correctIndex: 1,
    explanation: 'A balanced BST maintains height O(log n), so search, insert, and delete all run in O(log n).',
  },
  {
    id: 'cs-13',
    category: 'DSA Complexity',
    difficulty: 'Medium',
    question: 'Which sorting algorithm is guaranteed O(n log n) in best, average, AND worst cases, and is stable?',
    options: ['Quick Sort', 'Heap Sort', 'Merge Sort', 'Selection Sort'],
    correctIndex: 2,
    explanation: 'Merge Sort always takes O(n log n) and preserves relative order of equal keys (stable). Quick Sort is O(n^2) worst case; Heap Sort is unstable.',
  },
  {
    id: 'cs-14',
    category: 'DSA Complexity',
    difficulty: 'Easy',
    question: 'Which data structure is best suited for Breadth-First Search (BFS) traversal of a graph?',
    options: ['Stack', 'Queue', 'Min Heap', 'Disjoint Set'],
    correctIndex: 1,
    explanation: 'BFS explores level by level using a FIFO Queue. DFS uses a LIFO Stack (or recursion).',
  },
  {
    id: 'cs-15',
    category: 'DBMS & SQL',
    difficulty: 'Easy',
    question: 'What is the key difference between DELETE and TRUNCATE in SQL?',
    options: [
      'DELETE drops the table schema; TRUNCATE does not',
      'DELETE is DML and supports WHERE; TRUNCATE is DDL and removes all rows quickly',
      'TRUNCATE fires row-level triggers for every deleted row',
      'DELETE cannot be rolled back inside a transaction',
    ],
    correctIndex: 1,
    explanation: 'DELETE (DML) removes rows one by one with an optional WHERE clause. TRUNCATE (DDL) deallocates all rows rapidly without WHERE.',
  },
];

export const LOGIC_QUESTIONS: QuizQuestion[] = [
  {
    id: 'lg-1',
    category: 'Aptitude Logic',
    difficulty: 'Easy',
    question: 'Find the next number in the series: 2, 6, 12, 20, 30, ?',
    options: ['40', '42', '44', '36'],
    correctIndex: 1,
    explanation: 'Pattern is n*(n+1): 1*2=2, 2*3=6, 3*4=12, 4*5=20, 5*6=30, 6*7=42 (differences increase by +2 each step).',
  },
  {
    id: 'lg-2',
    category: 'Aptitude Logic',
    difficulty: 'Easy',
    question: 'If CODE is written as DPEF, how is EXAM written?',
    options: ['FYBN', 'FYAN', 'EZBN', 'FXBN'],
    correctIndex: 0,
    explanation: 'Every letter shifts forward by +1: E->F, X->Y, A->B, M->N => FYBN.',
  },
  {
    id: 'lg-3',
    category: 'Aptitude Logic',
    difficulty: 'Medium',
    question: 'Find the missing number: 3, 9, 27, ?, 243',
    options: ['54', '81', '72', '90'],
    correctIndex: 1,
    explanation: 'Geometric progression multiplying by 3 each time: 27 * 3 = 81.',
  },
  {
    id: 'lg-4',
    category: 'Aptitude Logic',
    difficulty: 'Medium',
    question: 'If 5 developers write 5 modules in 5 days, how many days do 10 developers take to write 10 modules (same pace)?',
    options: ['10 days', '5 days', '2.5 days', '1 day'],
    correctIndex: 1,
    explanation: 'Each developer writes 1 module in 5 days. With 10 developers working in parallel, 10 modules still take 5 days!',
  },
  {
    id: 'lg-5',
    category: 'Aptitude Logic',
    difficulty: 'Easy',
    question: 'A train 120m long passes a pole in 6 seconds. What is its speed in km/h?',
    options: ['60 km/h', '72 km/h', '54 km/h', '68 km/h'],
    correctIndex: 1,
    explanation: 'Speed = 120 / 6 = 20 m/s. Convert to km/h by multiplying by 18/5 -> 20 * 18 / 5 = 72 km/h.',
  },
  {
    id: 'lg-6',
    category: 'Aptitude Logic',
    difficulty: 'Medium',
    question: 'Find the odd one out in the number grid: 8, 27, 64, 100, 125',
    options: ['27', '64', '100', '125'],
    correctIndex: 2,
    explanation: '8=2³, 27=3³, 64=4³, 125=5³ are perfect cubes; 100 is a square (10²), not a cube.',
  },
];

export const ALL_QUIZ_QUESTIONS: QuizQuestion[] = [
  ...PSEUDOCODE_QUESTIONS,
  ...CS_FUNDAMENTAL_QUESTIONS,
  ...LOGIC_QUESTIONS,
];

export const CAPGEMINI_ROUNDS = [
  {
    round: 'Round 1',
    title: 'Technical & Pseudocode Assessment',
    duration: '40–50 mins',
    focus: 'Pseudocode output tracing, bitwise operators, recursion, DBMS/SQL, OS, CN, OOPs, DSA complexity.',
    tip: 'Eliminate wrong options early using parity/bit tracing and short-circuit rules. Manage ~60–90 seconds per MCQ.',
  },
  {
    round: 'Round 2',
    title: 'English Communication Assessment',
    duration: '30 mins',
    focus: 'Grammar, reading comprehension, sentence correction, listening & speaking clarity.',
    tip: 'Keep sentences clear and well-paced in speaking tasks; focus on subject-verb agreement and tense consistency.',
  },
  {
    round: 'Round 3',
    title: 'Game-Based Cognitive Aptitude',
    duration: '24 mins (4 mini-games)',
    focus: 'Deductive logic (grid sudoku-like), inductive pattern matching, spatial motion challenge, switch/digit challenge.',
    tip: 'Prioritize accuracy over frantic speed — wrong clicks reset combo levels in adaptive game rounds.',
  },
  {
    round: 'Round 4',
    title: 'Behavioral Competency (ADEPT)',
    duration: '15–20 mins',
    focus: 'Consistent work-style & personality trait statements (no strict right/wrong, measures consistency).',
    tip: 'Answer honestly and consistently across similar rephrased questions about teamwork, ownership, and adaptability.',
  },
  {
    round: 'Round 5',
    title: 'Coding & Technical/HR Interview',
    duration: '30–45 mins',
    focus: '1–2 easy/medium coding questions (Arrays, Strings, HashMap, DP basics) + project deep-dive + STAR HR questions.',
    tip: 'Always think aloud: clarify constraints -> brute force -> optimal approach -> edge cases -> dry run.',
  },
];
