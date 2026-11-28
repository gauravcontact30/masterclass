import { quick } from "@/lib/quick-qa";

/* BCA & MCA entrance (NIMCET, CUET PG MCA, BCA entrance tests): quick questions with short answers. */
export default quick("mca", `
# Number systems
What is the base of the binary system? | 2.
What is the base of the octal system? | 8.
What is the base of the hexadecimal system? | 16.
What is 1010 in decimal? | 10.
What is 1111 in decimal? | 15.
What is 64 in binary? | 1000000.
What is A in hexadecimal, in decimal? | 10.
What is 17 in octal? | 21.
How many bits make a nibble? | 4.
How many bits make a byte? | 8.
What is the 1's complement of 1010? | 0101.
What is the 2's complement of 1000 (4-bit)? | 1000.
How many values can 8 bits represent? | 256 (2⁸).
What code uses 7 bits to represent characters? | ASCII.
Which character encoding covers almost every script in the world? | Unicode.
# Digital logic
What does an OR gate output when both inputs are 0? | 0.
What does an XOR gate output when both inputs are 1? | 0.
What is the output of a NOT gate for input 1? | 0.
Which gate outputs 1 only when both inputs are 0? | NOR.
What is A + A′ in Boolean algebra? | 1.
What is A · A′ in Boolean algebra? | 0.
What is A + 1 in Boolean algebra? | 1.
What is A · 0 in Boolean algebra? | 0.
What does De Morgan's law say for (A · B)′? | A′ + B′.
How many rows does the truth table of a 3-input gate have? | 8.
What is a flip-flop? | A circuit that stores one bit.
What is a multiplexer? | A circuit that selects one of many inputs onto one output.
# Computer organisation
What is the full form of CPU? | Central Processing Unit.
What is the full form of ALU? | Arithmetic Logic Unit.
What is the full form of RAM? | Random Access Memory.
What is the full form of ROM? | Read Only Memory.
Which memory is the fastest? | CPU registers.
Which memory holds the BIOS or firmware? | ROM (flash).
What is virtual memory? | Disk space used as an extension of main memory.
What is the full form of USB? | Universal Serial Bus.
What does GPU stand for? | Graphics Processing Unit.
What is 1 GB in MB (binary)? | 1024 MB.
What is the von Neumann architecture known for? | Storing program and data in the same memory.
# Programming and data structures
What does LIFO stand for? | Last In, First Out.
What does FIFO stand for? | First In, First Out.
What is the time complexity of linear search? | O(n).
What is the time complexity of binary search? | O(log n).
What is the worst case of quick sort? | O(n²).
What is the time complexity of merge sort? | O(n log n).
What is recursion? | A function calling itself.
How many children can a node in a binary tree have at most? | Two.
Which traversal of a binary search tree gives sorted order? | In-order.
Which data structure is used in breadth-first search? | A queue.
Which data structure is used in depth-first search? | A stack (or recursion).
What is an array index of the first element in C? | 0.
Which keyword defines a constant in C? | const.
Which operator gives the remainder in C? | % (modulus).
What is a pointer? | A variable that holds a memory address.
Which language was developed by Dennis Ritchie? | C.
Which language was developed by James Gosling? | Java.
Which language was developed by Guido van Rossum? | Python.
# Operating systems
What is an operating system? | Software that manages hardware and runs programs.
What is a process? | A program in execution.
What is a deadlock? | Processes waiting for each other's resources forever.
What does CPU scheduling decide? | Which process runs next on the CPU.
What is paging? | Dividing memory into fixed-size pages and frames.
What is thrashing? | Spending more time paging than executing.
Name a CPU scheduling algorithm. | Round Robin (others: FCFS, SJF, priority).
# Networks and the internet
What does LAN stand for? | Local Area Network.
What does WAN stand for? | Wide Area Network.
What does IP stand for? | Internet Protocol.
What does TCP stand for? | Transmission Control Protocol.
What does DNS do? | Translates domain names into IP addresses.
What does URL stand for? | Uniform Resource Locator.
What does HTML stand for? | HyperText Markup Language.
How many bits are in an IPv6 address? | 128.
Which layer of OSI does a router work at? | Network layer (layer 3).
Which protocol sends email? | SMTP.
Who invented the World Wide Web? | Tim Berners-Lee.
What is a firewall? | A system that filters network traffic by rules.
# Databases
What does DBMS stand for? | Database Management System.
What does SQL stand for? | Structured Query Language.
What is a foreign key? | A column that refers to the primary key of another table.
Which SQL clause filters rows? | WHERE.
Which SQL clause sorts results? | ORDER BY.
Which SQL clause groups rows? | GROUP BY.
What does ACID stand for? | Atomicity, Consistency, Isolation, Durability.
# Mathematics
How many subsets does a set with n elements have? | 2ⁿ.
What is n! for n = 5? | 120.
What is the formula for ⁿCᵣ? | n!/(r!(n − r)!).
What is the formula for ⁿPᵣ? | n!/(n − r)!.
What is the sum of the first n natural numbers? | n(n + 1)/2.
What is the nth term of an AP? | a + (n − 1)d.
What is the sum of an infinite GP with |r| < 1? | a/(1 − r).
What is the value of sin 30°? | 1/2.
What is the value of cos 60°? | 1/2.
What is the value of tan 45°? | 1.
What is the derivative of sin x? | cos x.
What is the derivative of eˣ? | eˣ.
What is the derivative of ln x? | 1/x.
What is ∫ cos x dx? | sin x + C.
What is the determinant of an identity matrix? | 1.
When is a matrix singular? | When its determinant is 0.
What is the distance formula? | √((x₂ − x₁)² + (y₂ − y₁)²).
What is the slope of a line through (x₁, y₁) and (x₂, y₂)? | (y₂ − y₁)/(x₂ − x₁).
What is the probability of an impossible event? | 0.
What is P(A) + P(not A)? | 1.
# Exam facts
Which body conducts NIMCET? | One of the NITs, by rotation, on behalf of the participating NITs.
Which section carries the most marks in NIMCET? | Mathematics.
How long is the NIMCET paper? | 2 hours.
Which test do many central universities use for MCA admission? | CUET PG.
Which test do many central universities use for BCA admission? | CUET UG.
`);
