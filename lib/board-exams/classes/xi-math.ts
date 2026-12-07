import { facts } from "../facts";
import { imp, mcq, pack, solved, unsolved } from "../types";

/* Class 11 Mathematics (2026-12-07): NCERT for UP Board and CBSE, and ISC Class 11, which follows the same chapters. */
const F = facts("xi-math", `
# Sets
What is a set? | A well-defined collection of distinct objects | Any group of things; A list with repeats; A number
What is the empty set? | A set with no elements, written ∅ or { } | A set containing 0; A set with one element; The universal set
How many subsets does a set with n elements have? | 2ⁿ | n²; 2n; n!
How many proper subsets does a set with 3 elements have? | 7 | 8; 6; 3
What is the power set of A? | The set of all subsets of A | The set of all elements of A; The empty set; A squared
State the formula for n(A ∪ B). | n(A) + n(B) − n(A ∩ B) | n(A) + n(B); n(A) × n(B); n(A) − n(B)
What is A − B? | The set of elements in A but not in B | Elements in both; Elements in B only; All elements
State De Morgan's law for the complement of a union. | (A ∪ B)′ = A′ ∩ B′ | (A ∪ B)′ = A′ ∪ B′; (A ∪ B)′ = A ∩ B; (A ∪ B)′ = A′ − B′
Are {1, 2, 3} and {3, 2, 1} equal sets? | Yes: order does not matter | No; Only if written in order; Only for finite sets
Is the set of natural numbers finite or infinite? | Infinite | Finite; Empty; Singleton
# Relations and Functions
If n(A) = 3 and n(B) = 2, how many elements does A × B have? | 6 | 5; 8; 9
How many relations are there from A to B if n(A) = 2 and n(B) = 3? | 64 | 6; 8; 32 | 2^(2×3) = 2⁶ = 64.
What is a function? | A relation in which every element of the domain has exactly one image | A relation with any number of images; A set of numbers; An equation with two answers
What is the range of f(x) = x²? | [0, ∞) | All real numbers; (0, ∞); (−∞, 0]
What is the domain of f(x) = √x? | [0, ∞) | All real numbers; (0, ∞); (−∞, 0]
What is the domain of f(x) = 1/x? | All real numbers except 0 | All real numbers; Positive numbers only; [0, ∞)
What is the modulus function? | f(x) = |x|, equal to x for x ≥ 0 and −x for x < 0 | f(x) = x²; f(x) = 1/x; f(x) = −x
What is the signum function of a negative number? | −1 | 1; 0; The number itself
What is the greatest integer function [2.7]? | 2 | 3; 2.7; 0.7
# Trigonometric Functions
Convert 180° to radians. | π radians | 2π radians; π/2 radians; 1 radian
Convert π/6 radians to degrees. | 30° | 60°; 45°; 90°
How many degrees are in one radian, approximately? | 57.3° | 60°; 45°; 90°
In which quadrant are both sine and cosine negative? | Third quadrant | Second quadrant; Fourth quadrant; First quadrant
Which function is positive in the second quadrant? | Sine (and cosec) | Cosine; Tangent; Secant
What is the period of sin x? | 2π | π; π/2; 4π
What is the period of tan x? | π | 2π; π/2; 4π
Write the formula for sin(A + B). | sin A cos B + cos A sin B | sin A sin B + cos A cos B; sin A + sin B; sin A cos B − cos A sin B
Write the formula for cos(A + B). | cos A cos B − sin A sin B | cos A cos B + sin A sin B; cos A + cos B; sin A cos B + cos A sin B
Write sin 2x in terms of sin x and cos x. | 2 sin x cos x | sin²x − cos²x; 2 sin x; sin x cos x
Write cos 2x in terms of cos x. | 2cos²x − 1 | 1 − 2cos²x; cos²x − 1; 2cos x
What is sin(−x)? | −sin x | sin x; cos x; −cos x
What is cos(−x)? | cos x | −cos x; sin x; −sin x
What is the value of sin 75°? | (√6 + √2)/4 | (√6 − √2)/4; √3/2; 1/2
What is the value of tan 15°? | 2 − √3 | 2 + √3; √3 − 1; 1/√3
# Complex Numbers and Quadratic Equations
What is i²? | −1 | 1; i; −i
What is i³? | −i | i; −1; 1
What is i⁴? | 1 | −1; i; −i
What is the conjugate of 3 + 4i? | 3 − 4i | −3 + 4i; −3 − 4i; 4 + 3i
What is the modulus of 3 + 4i? | 5 | 7; 25; 1
What is the multiplicative inverse of a non-zero z? | z̄ / |z|² | z̄; −z; |z|
When does a quadratic equation have complex (non-real) roots? | When its discriminant b² − 4ac < 0 | When b² − 4ac > 0; When b² − 4ac = 0; Never
What are the roots of x² + 1 = 0? | ±i | ±1; 0; ±2
What is the argument of the complex number 1 + i? | π/4 | π/2; π; π/3
# Linear Inequalities
If a < b, then for a negative number c, | ac > bc | ac < bc; ac = bc; ac ≤ bc always
Solve 3x − 5 < 4. | x < 3 | x > 3; x < 1/3; x ≤ 3
Solve −2x ≥ 8. | x ≤ −4 | x ≥ −4; x ≤ 4; x ≥ 4
How is x > 2 shown on a number line? | An open circle at 2 and the line shaded to the right | A filled circle at 2 shaded left; A filled circle shaded right; An open circle shaded left
# Permutations and Combinations
State the fundamental principle of counting. | If one event can occur in m ways and another in n ways, both can occur in m × n ways | They occur in m + n ways; They occur in m − n ways; They occur in m/n ways
What is 0!? | 1 | 0; Undefined; Infinity
Write the formula for nPr. | n!/(n − r)! | n!/[r!(n − r)!]; n!/r!; nʳ
Write the formula for nCr. | n!/[r!(n − r)!] | n!/(n − r)!; n!/r!; nʳ/r
What is nC0? | 1 | 0; n; n!
What is nCr equal to? | nC(n − r) | nC(r + 1); nPr; r!
In how many ways can 5 people sit in a row? | 120 | 25; 60; 24
In how many ways can a committee of 2 be chosen from 5 people? | 10 | 20; 25; 5
How many words can be made from the letters of 'BOOK'? | 12 | 24; 6; 4 | 4!/2! = 12, since O repeats.
# Binomial Theorem
How many terms are there in the expansion of (a + b)ⁿ? | n + 1 | n; n − 1; 2n
Write the general term of (a + b)ⁿ. | Tᵣ₊₁ = ⁿCᵣ aⁿ⁻ʳ bʳ | Tᵣ = ⁿCᵣ aʳ bⁿ⁻ʳ; Tᵣ₊₁ = ⁿPᵣ aⁿ bʳ; Tᵣ₊₁ = aⁿ⁻ʳ bʳ
What is the sum of the binomial coefficients in (1 + x)ⁿ? | 2ⁿ | n²; n!; 2n
How many middle terms does (a + b)¹⁰ have? | One, the 6th term | Two; None; Three
What is the coefficient of x² in (1 + x)⁵? | 10 | 5; 20; 25
# Sequences and Series
Write the nth term of a GP. | arⁿ⁻¹ | a + (n − 1)d; arⁿ; a/rⁿ
Write the sum of n terms of a GP (r ≠ 1). | a(rⁿ − 1)/(r − 1) | n/2 [2a + (n − 1)d]; arⁿ⁻¹; a/(1 − r)
Write the sum of an infinite GP with |r| < 1. | a/(1 − r) | a/(r − 1); a(1 − r); ar
What is the arithmetic mean of 4 and 16? | 10 | 8; 12; 64
What is the geometric mean of 4 and 16? | 8 | 10; 12; 20
What is the relation between the AM and GM of two positive numbers? | AM ≥ GM | AM ≤ GM; AM = GM always; AM = 2GM
What is the sum of the first n natural numbers? | n(n + 1)/2 | n²; n(n + 1); n(n − 1)/2
What is the sum of the squares of the first n natural numbers? | n(n + 1)(2n + 1)/6 | n²(n + 1)²/4; n(n + 1)/2; n³
What is the sum of the cubes of the first n natural numbers? | [n(n + 1)/2]² | n(n + 1)(2n + 1)/6; n³; n²(n + 1)
What is the common ratio of the GP 3, 6, 12, 24? | 2 | 3; 6; 1/2
# Straight Lines
Write the slope of the line through (x₁, y₁) and (x₂, y₂). | (y₂ − y₁)/(x₂ − x₁) | (x₂ − x₁)/(y₂ − y₁); (y₂ + y₁)/(x₂ + x₁); y₁x₂ − y₂x₁
When are two lines parallel? | When their slopes are equal | When the product of slopes is −1; When their slopes add to zero; Always
When are two non-vertical lines perpendicular? | When the product of their slopes is −1 | When their slopes are equal; When slopes add to 1; Never
Write the slope–intercept form of a line. | y = mx + c | x/a + y/b = 1; y − y₁ = m(x − x₁); ax + by + c = 0
Write the intercept form of a line. | x/a + y/b = 1 | y = mx + c; ax + by = c²; x + y = ab
Write the distance of (x₁, y₁) from Ax + By + C = 0. | |Ax₁ + By₁ + C| / √(A² + B²) | (Ax₁ + By₁ + C)/(A + B); √(A² + B²); |Ax₁ + By₁|
What is the slope of a line parallel to the x-axis? | 0 | 1; Undefined; −1
What is the slope of the line 2x + 3y = 6? | −2/3 | 2/3; 3/2; −3/2
# Conic Sections
Write the centre and radius of x² + y² = 25. | Centre (0, 0), radius 5 | Centre (0, 0), radius 25; Centre (5, 5), radius 5; Centre (0, 0), radius √5
Write the standard equation of a circle with centre (h, k) and radius r. | (x − h)² + (y − k)² = r² | (x + h)² + (y + k)² = r; x² + y² = r; (x − h) + (y − k) = r²
What is the focus of the parabola y² = 4ax? | (a, 0) | (0, a); (−a, 0); (4a, 0)
What is the directrix of y² = 4ax? | x = −a | x = a; y = −a; y = a
What is the length of the latus rectum of y² = 4ax? | 4a | 2a; a; 8a
Write the eccentricity of an ellipse with semi-axes a > b. | e = √(1 − b²/a²) | e = √(1 + b²/a²); e = b/a; e = a/b
What is the eccentricity of a parabola? | 1 | 0; Less than 1; Greater than 1
What is the eccentricity of a hyperbola? | Greater than 1 | Less than 1; Exactly 1; 0
What is the eccentricity of a circle? | 0 | 1; Greater than 1; Undefined
# Introduction to Three-dimensional Geometry
How many octants do the coordinate planes divide space into? | Eight | Four; Six; Two
What are the coordinates of a point on the x-axis? | (x, 0, 0) | (0, y, 0); (0, 0, z); (x, y, 0)
Write the distance between (x₁, y₁, z₁) and (x₂, y₂, z₂). | √[(x₂ − x₁)² + (y₂ − y₁)² + (z₂ − z₁)²] | (x₂ − x₁) + (y₂ − y₁) + (z₂ − z₁); √(x₂² + y₂² + z₂²); |x₂ − x₁|
Find the distance of (2, 3, 6) from the origin. | 7 | 11; 49; √11
# Limits and Derivatives
What is lim(x→0) sin x / x? | 1 | 0; Infinity; Undefined
What is lim(x→a) (xⁿ − aⁿ)/(x − a)? | n aⁿ⁻¹ | aⁿ; n aⁿ; (n − 1) aⁿ
What is lim(x→0) (1 − cos x)/x? | 0 | 1; 1/2; Infinity
What is the derivative of xⁿ? | n xⁿ⁻¹ | xⁿ⁺¹/(n + 1); n xⁿ; xⁿ⁻¹
What is the derivative of a constant? | 0 | 1; The constant; Undefined
What is the derivative of sin x? | cos x | −cos x; sin x; −sin x
What is the derivative of cos x? | −sin x | sin x; cos x; −cos x
Write the product rule. | (uv)′ = u′v + uv′ | (uv)′ = u′v′; (uv)′ = u′/v′; (uv)′ = u′v − uv′
Write the quotient rule. | (u/v)′ = (u′v − uv′)/v² | (u/v)′ = u′/v′; (u/v)′ = (u′v + uv′)/v²; (u/v)′ = uv′ − u′v
# Statistics
Write the formula for variance. | σ² = Σ(x − x̄)²/n | σ = Σ(x − x̄)/n; σ² = Σx/n; σ² = (Σx)²/n
What is the standard deviation? | The positive square root of the variance | The variance squared; The mean deviation; The range
Write the coefficient of variation. | (σ / x̄) × 100 | (x̄ / σ) × 100; σ × x̄; σ²/x̄
Which of two series with the same mean is more consistent? | The one with the lower standard deviation (lower CV) | The one with the higher SD; Both equally; The one with more terms
Find the range of 4, 9, 2, 15, 7. | 13 | 11; 15; 9
# Probability
What is the probability of an impossible event? | 0 | 1; 1/2; −1
What is the probability of a sure event? | 1 | 0; 1/2; 2
What are mutually exclusive events? | Events that cannot occur together | Events that always occur together; Equally likely events; Independent events
Write P(A ∪ B) for any two events. | P(A) + P(B) − P(A ∩ B) | P(A) + P(B); P(A) × P(B); P(A) − P(B)
What is P(not A)? | 1 − P(A) | P(A) − 1; 1 + P(A); P(A)
Two coins are tossed. What is the probability of two heads? | 1/4 | 1/2; 3/4; 1/3
A card is drawn from a pack of 52. What is the probability of a king? | 1/13 | 1/52; 4/13; 1/4
How many outcomes are there when a die is thrown twice? | 36 | 12; 6; 18
`);

const items = [
  imp("Sets", 5, "In a group of 50 people, 35 speak Hindi, 25 speak English and every person speaks at least one. How many speak both?", "10", ["// Let H and E be the sets of Hindi and English speakers", "n(H ∪ E) = 50, n(H) = 35, n(E) = 25", "n(H ∪ E) = n(H) + n(E) − n(H ∩ E)", "50 = 35 + 25 − n(H ∩ E)", "∴ n(H ∩ E) = 10"], 3),
  imp("Trigonometric Functions", 5, "Using cos(A + B) = cos A cos B − sin A sin B, show that cos 2A = cos²A − sin²A = 2cos²A − 1 = 1 − 2sin²A.", "All three forms of cos 2A follow.", ["// Put B = A in cos(A + B)", "cos 2A = cos A cos A − sin A sin A = cos²A − sin²A", "// Use sin²A = 1 − cos²A", "cos 2A = cos²A − (1 − cos²A) = 2cos²A − 1", "// Use cos²A = 1 − sin²A", "∴ cos 2A = 1 − 2sin²A"], 3),
  imp("Complex Numbers and Quadratic Equations", 5, "Find the multiplicative inverse of 2 − 3i.", "(2 + 3i)/13", ["// z⁻¹ = z̄ / |z|²", "z̄ = 2 + 3i", "|z|² = 2² + (−3)² = 13", "∴ z⁻¹ = (2 + 3i)/13 = 2/13 + (3/13)i"], 3),
  imp("Binomial Theorem", 5, "Find the middle term in the expansion of (x + 2)⁸.", "1120x⁴", ["// n = 8 is even, so there is one middle term: the (8/2 + 1) = 5th term", "T₅ = T₄₊₁ = ⁸C₄ x⁸⁻⁴ 2⁴", "⁸C₄ = 70, 2⁴ = 16", "T₅ = 70 × 16 x⁴", "∴ T₅ = 1120x⁴"], 3),
  imp("Sequences and Series", 5, "Find the sum to n terms of the series 1 × 2 + 2 × 3 + 3 × 4 + …", "n(n + 1)(n + 2)/3", ["// The kth term is k(k + 1) = k² + k", "Sₙ = Σk² + Σk", "Sₙ = n(n + 1)(2n + 1)/6 + n(n + 1)/2", "Sₙ = n(n + 1)/6 [(2n + 1) + 3]", "Sₙ = n(n + 1)(2n + 4)/6", "∴ Sₙ = n(n + 1)(n + 2)/3"], 4),
  imp("Straight Lines", 5, "Find the equation of the line through (2, 3) perpendicular to the line 3x − 4y + 5 = 0.", "4x + 3y − 17 = 0", ["// Slope of the given line: m = 3/4", "Slope of the perpendicular: −4/3", "// Point–slope form", "y − 3 = −4/3 (x − 2)", "3y − 9 = −4x + 8", "∴ 4x + 3y − 17 = 0"], 3),
  imp("Limits and Derivatives", 5, "Find the derivative of f(x) = x² from first principles.", "f′(x) = 2x", ["// f′(x) = lim(h→0) [f(x + h) − f(x)]/h", "= lim(h→0) [(x + h)² − x²]/h", "= lim(h→0) [2xh + h²]/h", "= lim(h→0) (2x + h)", "∴ f′(x) = 2x"], 3),
  imp("Probability", 4, "A die is thrown. Find the probability of getting (i) a prime number (ii) a number greater than 4.", "(i) 1/2 (ii) 1/3", ["// Sample space {1, 2, 3, 4, 5, 6}, n(S) = 6", "Primes: {2, 3, 5}, so P = 3/6 = 1/2", "Greater than 4: {5, 6}, so P = 2/6", "∴ (i) 1/2 (ii) 1/3"], 2),
  solved("Conic Sections", "Find the focus, the equation of the directrix and the length of the latus rectum of y² = 12x.", "Focus (3, 0); x = −3; latus rectum 12", ["// Compare with y² = 4ax", "4a = 12, so a = 3", "Focus (a, 0) = (3, 0)", "Directrix x = −a = −3", "∴ Latus rectum = 4a = 12"], 3),
  solved("Permutations and Combinations", "In how many ways can a committee of 3 men and 2 women be formed from 6 men and 5 women?", "200", ["// Choose the men and the women separately", "⁶C₃ = 20", "⁵C₂ = 10", "// Multiply by the counting principle", "∴ 20 × 10 = 200"], 3),
  unsolved("Statistics", "Find the mean and variance of 6, 7, 10, 12, 13, 4, 8, 12.", "Mean 9, variance 9.25", "Find x̄ = Σx/n, then Σ(x − x̄)²/n.", 3),
  unsolved("Introduction to Three-dimensional Geometry", "Show that the points (−2, 3, 5), (1, 2, 3) and (7, 0, −1) are collinear.", "Collinear: the distances satisfy AB + BC = AC.", "AB = √14, BC = 2√14, AC = 3√14.", 3),
];
const mcqs = [
  mcq("Sets", "If A = {1, 2} then the number of elements of the power set of A is", ["2", "3", "4", "8"], 2, "2² = 4: ∅, {1}, {2}, {1, 2}."),
  mcq("Trigonometric Functions", "The value of sin 15° is", ["(√6 + √2)/4", "(√6 − √2)/4", "(√3 − 1)/2", "1/4"], 1, "sin(45° − 30°) = (√3 − 1)/(2√2) = (√6 − √2)/4."),
  mcq("Limits and Derivatives", "lim(x→2) (x² − 4)/(x − 2) equals", ["0", "2", "4", "Undefined"], 2, "(x² − 4)/(x − 2) = x + 2 → 4."),
];
const sheets = [
  { title: "algebra.formulas", lines: ["// Sets", "n(A ∪ B) = n(A) + n(B) − n(A ∩ B)", "(A ∪ B)′ = A′ ∩ B′, (A ∩ B)′ = A′ ∪ B′", "// Counting", "nPr = n!/(n − r)!, nCr = n!/[r!(n − r)!]", "nCr = nC(n − r), nCr + nC(r − 1) = (n + 1)Cr", "// Binomial", "Tᵣ₊₁ = ⁿCᵣ aⁿ⁻ʳ bʳ", "// Sequences", "GP: aₙ = arⁿ⁻¹, Sₙ = a(rⁿ − 1)/(r − 1), S∞ = a/(1 − r)", "Σk = n(n + 1)/2, Σk² = n(n + 1)(2n + 1)/6, Σk³ = [n(n + 1)/2]²", "// Complex numbers", "|a + ib| = √(a² + b²), z⁻¹ = z̄/|z|²"] },
  { title: "trigonometry.formulas", lines: ["// Radians", "π rad = 180°, 1 rad ≈ 57.3°", "// Sum and difference", "sin(A ± B) = sin A cos B ± cos A sin B", "cos(A ± B) = cos A cos B ∓ sin A sin B", "tan(A + B) = (tan A + tan B)/(1 − tan A tan B)", "// Double angle", "sin 2A = 2 sin A cos A", "cos 2A = cos²A − sin²A = 2cos²A − 1 = 1 − 2sin²A", "// Signs: All, Sin, Tan, Cos in quadrants I to IV"] },
  { title: "geometry.calculus", lines: ["// Lines", "m = (y₂ − y₁)/(x₂ − x₁), parallel: m₁ = m₂, perpendicular: m₁m₂ = −1", "d = |Ax₁ + By₁ + C| / √(A² + B²)", "// Conics", "Circle: (x − h)² + (y − k)² = r²", "Parabola y² = 4ax: focus (a, 0), directrix x = −a, LR = 4a", "Ellipse: e = √(1 − b²/a²); hyperbola: e = √(1 + b²/a²)", "// Limits and derivatives", "lim sin x / x = 1, lim (xⁿ − aⁿ)/(x − a) = naⁿ⁻¹", "d/dx xⁿ = nxⁿ⁻¹, (uv)′ = u′v + uv′, (u/v)′ = (u′v − uv′)/v²", "// Statistics", "σ² = Σ(x − x̄)²/n, CV = σ/x̄ × 100"] },
];

export const quick = F.quick;
export default pack("xi-math", [...items, ...F.items], [...mcqs, ...F.mcqs], sheets);
