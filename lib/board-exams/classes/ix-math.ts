import { facts } from "../facts";
import { imp, mcq, pack, solved, unsolved } from "../types";

/* Class 9 Mathematics (2026-12-07). NCERT chapters for UP Board and CBSE (u, c); ICSE chapters tagged i. */
const F = facts("ix-math", `
# Number Systems @uc
What is a rational number? | A number that can be written as p/q, where p and q are integers and q ≠ 0. | A number with a square root; Any number with a decimal point; Only whole numbers | Rational numbers are quotients of integers with a non-zero denominator.
What kind of decimal expansion does an irrational number have? | Non-terminating and non-repeating | Terminating; Non-terminating and repeating; Always ending in zero | Irrational numbers never end and never repeat.
What kind of decimal expansion does 1/7 have? | Non-terminating and repeating | Terminating; Non-terminating and non-repeating; Ends after two digits | 1/7 = 0.142857142857…, the block 142857 repeats.
Is 0.3333… rational or irrational? | Rational: it equals 1/3. | Irrational; Neither; Both | A repeating decimal is always rational.
Write 0.4̄ (0.444…) as p/q. | 4/9 | 4/10; 2/5; 44/100 | Let x = 0.444…; 10x − x = 4, so x = 4/9.
Is √9 rational or irrational? | Rational, since √9 = 3. | Irrational; Neither; Imaginary | √9 = 3 = 3/1.
Is π rational or irrational? | Irrational | Rational; Equal to 22/7 exactly; Equal to 3.14 exactly | 22/7 and 3.14 are only approximations to π.
Simplify (√5 + √2)(√5 − √2). | 3 | 7; √3; 10 | (a + b)(a − b) = a² − b² = 5 − 2 = 3.
Simplify (3 + √3)(3 − √3). | 6 | 9; 12; 3 | 3² − (√3)² = 9 − 3 = 6.
Rationalise the denominator of 1/√7. | √7/7 | 7/√7; 1/7; √7 | Multiply top and bottom by √7.
Rationalise the denominator of 1/(√5 + √2). | (√5 − √2)/3 | (√5 + √2)/3; √5 − √2; (√5 − √2)/7 | Multiply by (√5 − √2); the denominator becomes 5 − 2 = 3.
Find the value of 64^(1/2). | 8 | 32; 16; 4 | 64^(1/2) = √64 = 8.
Find the value of 32^(1/5). | 2 | 16; 6.4; 5 | 2⁵ = 32.
Find the value of 125^(1/3). | 5 | 25; 15; 41.67 | 5³ = 125.
Find the value of 9^(3/2). | 27 | 13.5; 81; 18 | 9^(3/2) = (√9)³ = 27.
Simplify 2^(2/3) × 2^(1/3). | 2 | 4; 2^(2/9); 1 | Add the powers: 2/3 + 1/3 = 1.
What is a^0 for any non-zero real a? | 1 | 0; a; Undefined | Any non-zero number to the power 0 is 1.
Between any two rational numbers, how many rational numbers lie? | Infinitely many | None; Exactly one; Exactly ten | The average of two rationals is rational, and this can be repeated without end.
Is the sum of a rational and an irrational number rational or irrational? | Irrational | Rational; Zero; An integer | If it were rational, the irrational number would equal a difference of rationals.
# Rational and Irrational Numbers @i
What is a surd? | An irrational root of a rational number, such as √2 or ∛5. | Any square root; Any fraction; A recurring decimal | √4 = 2 is not a surd; √2 is.
What is the rationalising factor of √3 + 1? | √3 − 1 | √3 + 1; √3; 1 − √3 | (√3 + 1)(√3 − 1) = 3 − 1 = 2, a rational number.
Insert a rational number between 1/3 and 1/2. | 5/12 | 1/4; 3/4; 2/3 | The average (1/3 + 1/2)/2 = 5/12.
# Polynomials
What is the degree of the polynomial 5x³ − 4x² + 7? | 3 | 2; 5; 7 | The highest power of x is 3.
What is a polynomial of degree 1 called? | Linear polynomial | Quadratic polynomial; Cubic polynomial; Constant polynomial | Degree 1: linear; 2: quadratic; 3: cubic.
What is the degree of a non-zero constant polynomial? | 0 | 1; Not defined; −1 | 7 = 7x⁰, so the degree is 0.
What is the degree of the zero polynomial? | Not defined | 0; 1; −1 | The zero polynomial has no non-zero term.
State the Remainder Theorem. | If p(x) is divided by (x − a), the remainder is p(a). | The remainder is always zero; The remainder is p(0); The remainder is a
State the Factor Theorem. | (x − a) is a factor of p(x) if and only if p(a) = 0. | (x − a) is a factor if p(0) = a; (x + a) is a factor if p(a) = 0; Every linear expression is a factor
How many zeroes can a linear polynomial have? | Exactly one | None; Two; Infinitely many | ax + b = 0 has the one zero x = −b/a.
What is the zero of p(x) = 2x + 5? | −5/2 | 5/2; −2/5; 5 | 2x + 5 = 0 gives x = −5/2.
Write the identity for (x + y)². | x² + 2xy + y² | x² + y²; x² − 2xy + y²; x² + xy + y²
Write the identity for (x + y)³. | x³ + y³ + 3xy(x + y) | x³ + y³; x³ + 3x²y + y³; x³ + y³ + xy(x + y)
Write the identity for x³ + y³ + z³ − 3xyz. | (x + y + z)(x² + y² + z² − xy − yz − zx) | (x + y + z)³; (x − y)(x² + y²); (x + y + z)(x² + y² + z²)
If x + y + z = 0, what is x³ + y³ + z³? | 3xyz | 0; xyz; x + y + z | From x³ + y³ + z³ − 3xyz = (x + y + z)(…) = 0.
Evaluate 105 × 106 using an identity. | 11130 | 11030; 11230; 10130 | (x + a)(x + b) with x = 100: 10000 + 1100 + 30 = 11130.
Evaluate 99² using an identity. | 9801 | 9901; 9601; 9810 | (100 − 1)² = 10000 − 200 + 1 = 9801.
# Coordinate Geometry
In which quadrant does the point (−3, 5) lie? | Second quadrant | First quadrant; Third quadrant; Fourth quadrant | x negative, y positive: quadrant II.
In which quadrant does the point (4, −2) lie? | Fourth quadrant | First quadrant; Second quadrant; Third quadrant | x positive, y negative: quadrant IV.
What are the coordinates of the origin? | (0, 0) | (1, 1); (0, 1); (1, 0)
Where does the point (0, −4) lie? | On the y-axis | On the x-axis; In quadrant III; In quadrant IV | Its x-coordinate is 0.
What is the abscissa of the point (7, −2)? | 7 | −2; 5; 9 | The abscissa is the x-coordinate.
What is the ordinate of a point on the x-axis? | 0 | 1; The same as its abscissa; Undefined | Every point on the x-axis is (x, 0).
Who developed the Cartesian coordinate system? | René Descartes | Euclid; Pythagoras; Isaac Newton
# Linear Equations in Two Variables @uc
How many solutions does a linear equation in two variables have? | Infinitely many | Exactly one; Exactly two; None | Every point on its line is a solution.
Is (2, 1) a solution of x + 2y = 4? | Yes, since 2 + 2 × 1 = 4. | No; Only if y = 0; Only if x = 0
What is the graph of a linear equation in two variables? | A straight line | A circle; A parabola; A single point
Write the equation of the x-axis. | y = 0 | x = 0; y = x; x + y = 0
Write the equation of the y-axis. | x = 0 | y = 0; y = x; x = y + 1
The graph of y = 3 is a line parallel to which axis? | The x-axis | The y-axis; Neither axis; Both axes
# Introduction to Euclid's Geometry @uc
How many postulates did Euclid state? | Five | Seven; Ten; Three
State Euclid's first axiom. | Things which are equal to the same thing are equal to one another. | The whole is equal to the part; A line has two endpoints; All right angles are equal
What is Euclid's fifth postulate about? | Parallel lines | Circles; Right angles; Equal triangles | It leads to the statement that through a point outside a line exactly one parallel can be drawn.
How many lines can pass through two distinct points? | Exactly one | Two; Infinitely many; None
How many lines can pass through a single point? | Infinitely many | Exactly one; Two; None
# Lines and Angles
What is the sum of a linear pair of angles? | 180° | 90°; 360°; 270°
Vertically opposite angles are | Equal | Supplementary; Complementary; Unequal
If two parallel lines are cut by a transversal, alternate interior angles are | Equal | Supplementary; Complementary; Always 90°
If two parallel lines are cut by a transversal, co-interior angles are | Supplementary | Equal; Complementary; Always 90°
What is the complement of 35°? | 55° | 145°; 65°; 325°
What is the supplement of 70°? | 110° | 20°; 290°; 70°
An exterior angle of a triangle equals | The sum of the two interior opposite angles | The adjacent interior angle; 180°; Half the third angle
What is the sum of the angles of a triangle? | 180° | 360°; 90°; 270°
# Triangles
Which congruence rule uses two sides and the included angle? | SAS | ASA; SSS; RHS
Which congruence rule applies only to right triangles? | RHS | SAS; ASA; SSS
What is not a valid congruence rule? | AAA | SAS; SSS; ASA | Equal angles alone make triangles similar, not congruent.
In an isosceles triangle, angles opposite equal sides are | Equal | Supplementary; Complementary; Unequal
In a triangle, the greater angle is opposite | The longer side | The shorter side; The equal side; The base always
The sum of any two sides of a triangle is | Greater than the third side | Equal to the third side; Less than the third side; Twice the third side
Each angle of an equilateral triangle measures | 60° | 90°; 45°; 30°
# Quadrilaterals
What is the sum of the angles of a quadrilateral? | 360° | 180°; 270°; 540°
The diagonals of a parallelogram | Bisect each other | Are always equal; Are always perpendicular; Never meet
The diagonals of a rhombus | Bisect each other at right angles | Are always equal; Do not bisect each other; Are parallel
The diagonals of a rectangle are | Equal and bisect each other | Perpendicular only; Unequal; Parallel
State the mid-point theorem. | The segment joining the mid-points of two sides of a triangle is parallel to the third side and half of it. | It equals the third side; It is perpendicular to the third side; It is twice the third side
One angle of a parallelogram is 70°. Find the other three. | 110°, 70°, 110° | 70°, 70°, 70°; 110°, 110°, 110°; 20°, 70°, 20° | Adjacent angles are supplementary; opposite angles are equal.
# Circles
Equal chords of a circle subtend what at the centre? | Equal angles | Supplementary angles; Right angles; Unequal angles
The perpendicular from the centre to a chord | Bisects the chord | Doubles the chord; Is parallel to the chord; Meets the chord at its end
The angle subtended by an arc at the centre is | Double the angle it subtends at any point on the rest of the circle | Equal to it; Half of it; Unrelated to it
The angle in a semicircle is | 90° | 180°; 60°; 45°
Opposite angles of a cyclic quadrilateral are | Supplementary | Equal; Complementary; Always 90°
Angles in the same segment of a circle are | Equal | Supplementary; Complementary; Unequal
# Heron's Formula
State Heron's formula for the area of a triangle. | Area = √[s(s − a)(s − b)(s − c)], where s = (a + b + c)/2. | Area = ½ab; Area = s(a + b + c); Area = √(abc)
What is the semi-perimeter of a triangle with sides 3, 4 and 5 cm? | 6 cm | 12 cm; 5 cm; 7 cm
Find the area of an equilateral triangle of side a. | (√3/4)a² | (√3/2)a²; a²/2; (√2/4)a²
# Surface Areas and Volumes
Write the volume of a cylinder. | πr²h | 2πrh; ⅓πr²h; πr²
Write the curved surface area of a cylinder. | 2πrh | πr²h; 2πr(r + h); πrl
Write the total surface area of a cylinder. | 2πr(r + h) | 2πrh; πr(l + r); 4πr²
Write the volume of a cone. | ⅓πr²h | πr²h; ⅔πr³; πrl
Write the curved surface area of a cone. | πrl | 2πrh; πr²; ½πrl
Write the volume of a sphere. | (4/3)πr³ | 4πr²; (2/3)πr³; πr³
Write the surface area of a sphere. | 4πr² | 3πr²; 2πr²; (4/3)πr³
Write the volume of a hemisphere. | (2/3)πr³ | (4/3)πr³; 2πr²; 3πr²
Write the total surface area of a solid hemisphere. | 3πr² | 2πr²; 4πr²; πr²
Write the slant height of a cone of radius r and height h. | l = √(r² + h²) | l = r + h; l = √(h² − r²); l = rh
Write the total surface area of a cuboid. | 2(lb + bh + hl) | lbh; 4(l + b + h); 2(l + b)h
# Statistics
What is the mean of 2, 4, 6, 8 and 10? | 6 | 5; 8; 30
What is the median of 3, 7, 1, 9 and 5? | 5 | 7; 1; 9 | In order: 1, 3, 5, 7, 9; the middle value is 5.
What is the mode of 2, 3, 3, 5, 3, 7? | 3 | 2; 5; 7
Which graph has bars of width equal to the class size and no gaps? | Histogram | Bar graph; Pie chart; Line graph
What is the class mark of the class 10–20? | 15 | 10; 20; 30 | Class mark = (lower + upper)/2.
What is primary data? | Data collected by the investigator for the first time | Data taken from a newspaper; Data from a published report; Data from a website
# Compound Interest @i
Write the formula for the amount at compound interest, compounded yearly. | A = P(1 + r/100)ⁿ | A = P(1 + rn/100); A = Prn/100; A = P(1 − r/100)ⁿ
How is interest compounded half-yearly calculated? | Halve the rate and double the number of periods | Double the rate; Halve the time; Use simple interest
Find the compound interest on ₹1000 for 2 years at 10% p.a. | ₹210 | ₹200; ₹1210; ₹110 | A = 1000 × 1.1² = 1210; CI = 210.
Write the formula for depreciation at r% p.a. | V = P(1 − r/100)ⁿ | V = P(1 + r/100)ⁿ; V = P − rn; V = Pr/100
# Indices and Logarithms @i
What is log₁₀ 1000? | 3 | 2; 30; 100
What is log of 1 to any base? | 0 | 1; The base; Undefined
State the product law of logarithms. | log(mn) = log m + log n | log(mn) = log m × log n; log(m + n) = log m log n; log(mn) = n log m
State the power law of logarithms. | log mⁿ = n log m | log mⁿ = (log m)ⁿ; log mⁿ = log n + m; log mⁿ = m log n
If log₂ x = 5, find x. | 32 | 10; 25; 7
What is a⁻ⁿ equal to? | 1/aⁿ | −aⁿ; n/a; a/n
# Trigonometry @i
What is sin 30°? | 1/2 | √3/2; 1; 1/√2
What is cos 60°? | 1/2 | √3/2; 0; 1
What is tan 45°? | 1 | 0; √3; 1/√3
Write the reciprocal of sin θ. | cosec θ | sec θ; cot θ; cos θ
State the relation between sin θ and cos θ. | sin²θ + cos²θ = 1 | sin θ + cos θ = 1; sin θ = cos θ; sin²θ − cos²θ = 1
# Pythagoras Theorem @i
State Pythagoras theorem. | In a right triangle, the square on the hypotenuse equals the sum of the squares on the other two sides. | The hypotenuse equals the sum of the other two sides; All angles are 90°; The square of a side equals the hypotenuse
Is a triangle with sides 7, 24 and 25 right-angled? | Yes, since 7² + 24² = 625 = 25². | No; Only if it is isosceles; Cannot be decided
`);

const items = [
  imp("Number Systems", 5, "Prove that √2 is irrational.", "√2 is irrational.", ["// Suppose, on the contrary, that √2 is rational", "√2 = p/q, where p and q are co-prime integers and q ≠ 0", "// Square both sides", "2q² = p², so p² is even, hence p is even; put p = 2m", "2q² = 4m², so q² = 2m², hence q is even", "// Both p and q are even, so they share the factor 2: a contradiction", "∴ √2 is irrational"], 4, "uc"),
  imp("Number Systems", 5, "Express 0.47̄ (0.4777…) in the form p/q.", "43/90", ["// Let x = 0.4777…", "10x = 4.777…", "100x = 47.777…", "// Subtract to remove the repeating part", "100x − 10x = 47.777… − 4.777…", "90x = 43", "∴ x = 43/90"], 3, "uc"),
  imp("Polynomials", 5, "Factorise x³ − 23x² + 142x − 120 using the factor theorem.", "(x − 1)(x − 10)(x − 12)", ["// Try x = 1", "p(1) = 1 − 23 + 142 − 120 = 0, so (x − 1) is a factor", "// Divide p(x) by (x − 1)", "x³ − 23x² + 142x − 120 = (x − 1)(x² − 22x + 120)", "// Split the middle term: 120 = 10 × 12, 10 + 12 = 22", "x² − 22x + 120 = (x − 10)(x − 12)", "∴ p(x) = (x − 1)(x − 10)(x − 12)"], 4),
  imp("Polynomials", 4, "Find the remainder when x³ + 3x² + 3x + 1 is divided by x + 1.", "0", ["// By the Remainder Theorem, the remainder is p(−1)", "p(−1) = (−1)³ + 3(−1)² + 3(−1) + 1", "p(−1) = −1 + 3 − 3 + 1", "∴ Remainder = 0, so (x + 1) is a factor"], 3),
  imp("Lines and Angles", 5, "Prove that the sum of the angles of a triangle is 180°.", "∠A + ∠B + ∠C = 180°", ["// Given △ABC; draw a line PQ through A parallel to BC", "∠PAB = ∠B (alternate angles, PQ ∥ BC)", "∠QAC = ∠C (alternate angles)", "// Angles on the straight line PQ at A", "∠PAB + ∠BAC + ∠QAC = 180°", "∴ ∠B + ∠A + ∠C = 180°"], 4),
  imp("Triangles", 5, "Prove that the angles opposite equal sides of an isosceles triangle are equal.", "∠B = ∠C", ["// Given △ABC with AB = AC. Draw the bisector AD of ∠A, meeting BC at D", "In △BAD and △CAD:", "AB = AC (given), ∠BAD = ∠CAD (construction), AD = AD (common)", "△BAD ≅ △CAD (SAS)", "∴ ∠B = ∠C (CPCT)"], 4),
  imp("Quadrilaterals", 5, "State and prove the mid-point theorem.", "The line joining the mid-points of two sides of a triangle is parallel to the third side and equal to half of it.", ["// Given △ABC with E and F the mid-points of AB and AC", "Through C draw a line parallel to BA, meeting EF produced at D", "△AEF ≅ △CDF (ASA: AF = CF, ∠AFE = ∠CFD, ∠EAF = ∠DCF)", "So EF = DF and AE = CD = BE", "BCDE is a parallelogram (BE ∥ CD and BE = CD)", "So ED ∥ BC and ED = BC", "∴ EF ∥ BC and EF = ½ ED = ½ BC"], 5),
  imp("Circles", 5, "Prove that equal chords of a circle subtend equal angles at the centre.", "∠AOB = ∠COD", ["// Given AB = CD, chords of a circle with centre O", "In △AOB and △COD:", "OA = OC and OB = OD (radii), AB = CD (given)", "△AOB ≅ △COD (SSS)", "∴ ∠AOB = ∠COD (CPCT)"], 3),
  imp("Heron's Formula", 5, "Find the area of a triangle with sides 13 cm, 14 cm and 15 cm.", "84 cm²", ["// Semi-perimeter", "s = (13 + 14 + 15)/2 = 21 cm", "// Heron's formula", "Area = √[s(s − a)(s − b)(s − c)]", "Area = √[21 × 8 × 7 × 6]", "Area = √7056", "∴ Area = 84 cm²"], 3),
  solved("Surface Areas and Volumes", "A cone has radius 7 cm and height 24 cm. Find its slant height, curved surface area and volume. (π = 22/7)", "l = 25 cm, CSA = 550 cm², V = 1232 cm³", ["// Slant height", "l = √(7² + 24²) = √625 = 25 cm", "// Curved surface area", "CSA = πrl = 22/7 × 7 × 25 = 550 cm²", "// Volume", "V = ⅓πr²h = ⅓ × 22/7 × 49 × 24", "∴ V = 1232 cm³"], 4),
  solved("Compound Interest", "Find the amount and compound interest on ₹8000 for 2 years at 5% per annum, compounded yearly.", "A = ₹8820, CI = ₹820", ["// A = P(1 + r/100)ⁿ", "A = 8000 × (1 + 5/100)²", "A = 8000 × 1.1025", "A = ₹8820", "∴ CI = 8820 − 8000 = ₹820"], 3, "i"),
  solved("Indices and Logarithms", "Solve: log x + log 5 = 2 (base 10).", "x = 20", ["// Product law", "log 5x = 2", "// Convert to index form", "5x = 10² = 100", "∴ x = 20"], 3, "i"),
  unsolved("Coordinate Geometry", "Plot A(2, 3), B(−3, 3) and C(−3, −2). Name the quadrant of each point and the figure ABC.", "A in I, B in II, C in III; ABC is a right triangle with the right angle at B.", "AB is horizontal (same y) and BC is vertical (same x).", 3),
  unsolved("Statistics", "The marks of 10 students are 5, 8, 6, 9, 7, 8, 6, 8, 5 and 8. Find the mean, median and mode.", "Mean 7, median 7.5, mode 8.", "Sort the marks first; with 10 values the median is the average of the 5th and 6th.", 3),
];
const mcqs = [
  mcq("Number Systems", "Which of these is irrational?", ["√16", "0.25", "√7", "22/7"], 2, "7 is not a perfect square, so √7 is irrational.", "uc"),
  mcq("Polynomials", "If x − 2 is a factor of x² + kx + 6, then k is", ["5", "−5", "1", "−1"], 1, "p(2) = 4 + 2k + 6 = 0, so k = −5."),
  mcq("Heron's Formula", "The area of a triangle with sides 5, 12 and 13 cm is", ["30 cm²", "60 cm²", "65 cm²", "32.5 cm²"], 0, "It is right-angled (5² + 12² = 13²): ½ × 5 × 12 = 30 cm²."),
];
const sheets = [
  { title: "algebra.identities", lines: ["// Square and cube identities", "(x + y)² = x² + 2xy + y²", "(x − y)² = x² − 2xy + y²", "x² − y² = (x + y)(x − y)", "(x + a)(x + b) = x² + (a + b)x + ab", "(x + y + z)² = x² + y² + z² + 2xy + 2yz + 2zx", "(x + y)³ = x³ + y³ + 3xy(x + y)", "(x − y)³ = x³ − y³ − 3xy(x − y)", "x³ + y³ + z³ − 3xyz = (x + y + z)(x² + y² + z² − xy − yz − zx)", "// Theorems", "Remainder theorem: p(x) ÷ (x − a) leaves p(a)", "Factor theorem: (x − a) | p(x) ⇔ p(a) = 0"] },
  { title: "mensuration.formulas", lines: ["// Heron", "s = (a + b + c)/2", "Area = √[s(s − a)(s − b)(s − c)]", "// Cuboid and cube", "TSA cuboid = 2(lb + bh + hl), V = lbh", "TSA cube = 6a², V = a³", "// Cylinder", "CSA = 2πrh, TSA = 2πr(r + h), V = πr²h", "// Cone", "l = √(r² + h²), CSA = πrl, TSA = πr(l + r), V = ⅓πr²h", "// Sphere and hemisphere", "Sphere: S = 4πr², V = (4/3)πr³", "Hemisphere: CSA = 2πr², TSA = 3πr², V = (2/3)πr³"] },
  { title: "numbers.and.interest", lines: ["// Exponents", "aᵐ × aⁿ = aᵐ⁺ⁿ, aᵐ ÷ aⁿ = aᵐ⁻ⁿ, (aᵐ)ⁿ = aᵐⁿ", "a⁰ = 1, a⁻ⁿ = 1/aⁿ, a^(1/n) = ⁿ√a", "// Rationalising", "1/(√a + √b) = (√a − √b)/(a − b)", "// Compound interest (ICSE)", "A = P(1 + r/100)ⁿ, CI = A − P", "Half-yearly: A = P(1 + r/200)²ⁿ", "// Logarithms (ICSE)", "log mn = log m + log n, log m/n = log m − log n, log mⁿ = n log m"] },
];

export const quick = F.quick;
export default pack("ix-math", [...items, ...F.items], [...mcqs, ...F.mcqs], sheets);
