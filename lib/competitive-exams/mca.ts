import { obj, pack, sub } from "./types";

/*
 * BCA & MCA entrance (user request 2026-11-28): NIMCET (the NITs' MCA entrance), CUET PG MCA and the state MCA tests,
 * and the BCA entrance tests that follow the CUET UG pattern. NIMCET sets Mathematics, Analytical Ability and Logical
 * Reasoning, Computer Awareness and General English; the general-aptitude rows come from the shared computed practice
 * (lib/competitive-exams/practice.ts). "asked" names the recurring topic, never one specific paper.
 */
const N = "NIMCET, CUET PG MCA (recurring topic)";
const B = "BCA entrance, CUET UG Computer Science (recurring topic)";
const MATH = "Mathematics";
const COMP = "Computer Awareness";
const ENG = "General English";
export default pack("mca", [
  // Mathematics
  obj(MATH, 5, N, "If A = {1, 2, 3}, the number of subsets of A is", ["3", "6", "8", "9"], 2, "A set with n elements has 2ⁿ subsets: 2³ = 8."),
  obj(MATH, 5, N, "The number of relations from a set with 2 elements to a set with 3 elements is", ["6", "8", "32", "64"], 3, "A × B has 2 × 3 = 6 pairs; every subset of it is a relation, so 2⁶ = 64."),
  obj(MATH, 5, N, "The determinant of [[2, 3], [1, 4]] is", ["5", "8", "11", "−5"], 0, "ad − bc = 2 × 4 − 3 × 1 = 5."),
  obj(MATH, 4, N, "If A is a 3 × 3 matrix with |A| = 4, then |2A| is", ["8", "16", "32", "64"], 2, "|kA| = kⁿ|A| for an n × n matrix: 2³ × 4 = 32."),
  obj(MATH, 5, N, "The value of sin²θ + cos²θ is", ["0", "1", "2", "depends on θ"], 1, "The Pythagorean identity holds for every θ."),
  obj(MATH, 4, N, "The derivative of x³ with respect to x is", ["x²", "3x", "3x²", "x³/3"], 2, "d/dx xⁿ = n xⁿ⁻¹."),
  obj(MATH, 4, N, "∫ 2x dx equals", ["x² + C", "2x² + C", "x + C", "2 + C"], 0, "The integral of xⁿ is xⁿ⁺¹/(n + 1); 2 × x²/2 = x²."),
  obj(MATH, 5, N, "The number of ways to arrange the letters of the word LEVEL is", ["120", "60", "30", "20"], 2, "5!/(2! × 2!) = 120/4 = 30, since L and E each repeat twice."),
  obj(MATH, 5, N, "⁵C₂ equals", ["10", "20", "5", "25"], 0, "5!/(2! × 3!) = 10."),
  obj(MATH, 4, N, "Two fair coins are tossed. The probability of at least one head is", ["1/4", "1/2", "3/4", "1"], 2, "Only TT has no head: 1 − 1/4 = 3/4."),
  obj(MATH, 4, N, "The distance between the points (1, 2) and (4, 6) is", ["3", "4", "5", "7"], 2, "√((4 − 1)² + (6 − 2)²) = √(9 + 16) = 5."),
  obj(MATH, 4, N, "The slope of the line 2x + 3y = 6 is", ["2/3", "−2/3", "3/2", "−3/2"], 1, "y = −(2/3)x + 2, so the slope is −2/3."),
  obj(MATH, 4, N, "The sum of the first 20 natural numbers is", ["200", "210", "220", "190"], 1, "n(n + 1)/2 = 20 × 21/2 = 210."),
  obj(MATH, 4, N, "The 10th term of the AP 3, 7, 11, … is", ["39", "40", "43", "36"], 0, "a + (n − 1)d = 3 + 9 × 4 = 39."),
  obj(MATH, 4, N, "The value of log₂ 64 is", ["4", "5", "6", "8"], 2, "2⁶ = 64."),
  obj(MATH, 4, N, "The centre of the circle x² + y² − 4x + 6y = 0 is", ["(2, −3)", "(−2, 3)", "(4, −6)", "(−4, 6)"], 0, "For x² + y² + 2gx + 2fy + c = 0 the centre is (−g, −f): g = −2, f = 3."),
  obj(MATH, 3, N, "If the vectors a = 2i + 3j and b = 3i − 2j, then a · b is", ["0", "12", "−12", "13"], 0, "2 × 3 + 3 × (−2) = 0, so the vectors are perpendicular."),
  obj(MATH, 3, N, "The limit of (sin x)/x as x → 0 is", ["0", "1", "∞", "does not exist"], 1, "A standard limit, used to differentiate sin x."),
  // Computer Awareness
  obj(COMP, 5, N, "The binary number 1011 equals which decimal number?", ["9", "10", "11", "13"], 2, "8 + 0 + 2 + 1 = 11."),
  obj(COMP, 5, N, "The decimal number 25 in binary is", ["11001", "10101", "11010", "10011"], 0, "16 + 8 + 1 = 25 → 11001."),
  obj(COMP, 5, N, "The hexadecimal number FF equals", ["15", "240", "255", "256"], 2, "15 × 16 + 15 = 255."),
  obj(COMP, 5, N, "The 2's complement of the 4-bit number 0101 is", ["1010", "1011", "0110", "1101"], 1, "Invert to 1010, then add 1: 1011."),
  obj(COMP, 5, N, "Which logic gate gives 1 only when both inputs are 1?", ["OR", "AND", "XOR", "NOR"], 1, "AND is true only when every input is true."),
  obj(COMP, 5, N, "Which gates are called universal gates?", ["AND and OR", "NAND and NOR", "XOR and XNOR", "NOT and AND"], 1, "Any Boolean function can be built from NAND alone, or from NOR alone."),
  obj(COMP, 4, N, "By De Morgan's law, (A + B)′ equals", ["A′ + B′", "A′ · B′", "A · B", "(A · B)′"], 1, "The complement of a sum is the product of the complements."),
  obj(COMP, 4, N, "One kilobyte (in the binary sense) is", ["1000 bytes", "1024 bytes", "1024 bits", "512 bytes"], 1, "2¹⁰ = 1024 bytes."),
  obj(COMP, 4, N, "Which memory is volatile?", ["ROM", "Hard disk", "RAM", "Flash drive"], 2, "RAM loses its contents when power is switched off."),
  obj(COMP, 4, N, "Cache memory sits between the", ["CPU and main memory", "main memory and hard disk", "keyboard and CPU", "monitor and GPU"], 0, "Cache is a small, fast memory that holds data the CPU is likely to need next."),
  obj(COMP, 4, N, "The part of the CPU that performs arithmetic and logic operations is the", ["control unit", "ALU", "register file", "cache"], 1, "The Arithmetic Logic Unit."),
  obj(COMP, 4, N, "Which of these is an operating system?", ["Oracle", "Linux", "Python", "Chrome"], 1, "Linux is an operating system kernel; the others are a database, a language and a browser."),
  obj(COMP, 4, N, "A compiler", ["executes a program line by line", "translates a whole high-level program to machine code before it runs", "is a hardware device", "only checks spelling"], 1, "An interpreter translates and runs line by line; a compiler translates the whole program first."),
  obj(COMP, 4, B, "Which data structure works on the Last In, First Out principle?", ["Queue", "Stack", "Array", "Tree"], 1, "The last item pushed onto a stack is the first one popped."),
  obj(COMP, 4, B, "Which data structure works on the First In, First Out principle?", ["Stack", "Queue", "Graph", "Heap"], 1, "Items leave a queue in the order they arrived."),
  obj(COMP, 4, N, "The worst-case time complexity of binary search on n sorted items is", ["O(n)", "O(log n)", "O(n log n)", "O(1)"], 1, "Each step halves the search range."),
  obj(COMP, 4, N, "Which sorting algorithm has a worst-case time of O(n log n)?", ["Bubble sort", "Quick sort", "Merge sort", "Insertion sort"], 2, "Merge sort is O(n log n) in every case; quick sort's worst case is O(n²)."),
  obj(COMP, 4, B, "What does HTTP stand for?", ["HyperText Transfer Protocol", "High Transfer Text Process", "HyperText Transmission Program", "Host Transfer Text Protocol"], 0, "The protocol of the web; HTTPS adds encryption with TLS."),
  obj(COMP, 4, B, "Which device forwards data packets between networks using IP addresses?", ["Hub", "Switch", "Router", "Repeater"], 2, "A router works at the network layer; a switch forwards frames inside one network."),
  obj(COMP, 3, N, "How many layers does the OSI model have?", ["4", "5", "7", "8"], 2, "Physical, Data Link, Network, Transport, Session, Presentation and Application."),
  obj(COMP, 3, N, "An IPv4 address is how many bits long?", ["16", "32", "64", "128"], 1, "IPv4 uses 32 bits; IPv6 uses 128."),
  obj(COMP, 4, B, "In a relational database, a primary key", ["can hold duplicate values", "uniquely identifies each row", "must be text", "links two databases"], 1, "A primary key is unique and not null for every row."),
  obj(COMP, 4, B, "Which SQL command removes rows from a table?", ["DROP", "DELETE", "REMOVE", "ERASE"], 1, "DELETE removes rows; DROP removes the whole table."),
  obj(COMP, 3, B, "In C, the size of a char is", ["1 byte", "2 bytes", "4 bytes", "depends on the compiler, never 1"], 0, "The C standard defines sizeof(char) as 1."),
  obj(COMP, 3, B, "Which of these is not an object-oriented programming concept?", ["Inheritance", "Encapsulation", "Polymorphism", "Compilation"], 3, "Compilation is a translation step, not an OOP principle."),
  obj(COMP, 3, B, "Who is known as the father of the computer?", ["Alan Turing", "Charles Babbage", "John von Neumann", "Tim Berners-Lee"], 1, "Babbage designed the Analytical Engine in the 1830s."),
  // General English
  obj(ENG, 4, N, "Choose the synonym of 'abundant'.", ["scarce", "plentiful", "tiny", "rare"], 1, "Abundant means existing in large quantities."),
  obj(ENG, 4, N, "Choose the antonym of 'transparent'.", ["clear", "opaque", "bright", "thin"], 1, "Opaque things do not let light through."),
  obj(ENG, 4, N, "Fill in the blank: She has been working here ___ 2019.", ["for", "since", "from", "by"], 1, "'Since' marks a point in time; 'for' marks a length of time."),
  obj(ENG, 3, N, "Choose the correctly spelt word.", ["Accomodation", "Accommodation", "Acommodation", "Accommodasion"], 1, "Accommodation has a double c and a double m."),
  obj(ENG, 3, N, "One word for 'a person who can speak two languages' is", ["bilingual", "bipolar", "biennial", "bilateral"], 0, "Bi- (two) + lingual (of language)."),
], [
  sub(COMP, 5, N, "Convert (156)₁₀ to binary, octal and hexadecimal, showing the method.", ["Binary: divide by 2 and read the remainders upwards: 156 → 10011100.", "Octal: group the binary in threes from the right: 010 011 100 → 234.", "Hexadecimal: group in fours: 1001 1100 → 9C.", "Check: 9 × 16 + 12 = 156."]),
  sub(COMP, 5, N, "Explain the difference between a compiler and an interpreter.", ["A compiler translates the whole program into machine code before it runs; an interpreter translates and runs it statement by statement.", "Compiled programs usually run faster; interpreted programs are easier to test and debug line by line.", "A compiler reports all syntax errors together; an interpreter stops at the first error it meets.", "Examples: C and C++ are compiled; Python and JavaScript are usually interpreted (often with just-in-time compilation)."]),
  sub(COMP, 5, B, "Distinguish a stack from a queue, with one use of each.", ["A stack is LIFO: insertion (push) and deletion (pop) happen at one end, the top.", "A queue is FIFO: insertion (enqueue) at the rear and deletion (dequeue) at the front.", "Stack use: function calls, undo, evaluating expressions.", "Queue use: printer jobs, CPU scheduling, breadth-first search."]),
  sub(COMP, 4, N, "What are universal gates? Show how a NOT gate is made from a NAND gate.", ["NAND and NOR are universal: any Boolean function can be built from either alone.", "Joining both inputs of a NAND gate gives (A · A)′ = A′, a NOT gate.", "Likewise, a NOR gate with joined inputs gives (A + A)′ = A′."]),
  sub(COMP, 4, B, "What is normalisation in a database? Name the first three normal forms.", ["Normalisation organises tables to reduce duplicated data and update anomalies.", "1NF: every column holds atomic values, with no repeating groups.", "2NF: 1NF, and every non-key column depends on the whole primary key.", "3NF: 2NF, and no non-key column depends on another non-key column (no transitive dependency)."]),
  sub(COMP, 4, B, "Explain the four pillars of object-oriented programming.", ["Encapsulation: data and the methods that use it are kept together and hidden behind an interface.", "Abstraction: only the essential features are shown; details stay inside.", "Inheritance: a class reuses and extends another class.", "Polymorphism: one interface, many forms, through overloading and overriding."]),
  sub(MATH, 5, N, "Find the number of ways a committee of 3 men and 2 women can be chosen from 6 men and 5 women.", ["Men: ⁶C₃ = 20 ways.", "Women: ⁵C₂ = 10 ways.", "Both choices are independent, so multiply: 20 × 10 = 200 ways."]),
  sub(MATH, 4, N, "Find the inverse of the matrix A = [[2, 1], [5, 3]].", ["|A| = 2 × 3 − 1 × 5 = 1, so the inverse exists.", "adj A = [[3, −1], [−5, 2]].", "A⁻¹ = adj A / |A| = [[3, −1], [−5, 2]]."]),
  sub(MATH, 4, N, "A bag holds 4 red and 6 blue balls. Two are drawn at random without replacement. Find the probability that both are red.", ["Ways to choose 2 red: ⁴C₂ = 6.", "Ways to choose any 2: ¹⁰C₂ = 45.", "Probability = 6/45 = 2/15."]),
  sub(COMP, 4, N, "What is an operating system? List four of its functions.", ["The operating system is the software that manages the hardware and gives programs a place to run.", "Process management: scheduling programs on the CPU.", "Memory management: allocating and freeing main memory.", "File management and device (input/output) management, plus security and the user interface."]),
]);
