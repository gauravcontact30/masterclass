import { Bank, frac, gcd, int, neg, num, pick, twice, type Rand } from "./util";

/*
 * Generated Mathematics for Class 9 and Class 11 (2026-12-07). Every answer is computed from the question's own
 * numbers. Chapter names match lib/board-exams/syllabus.ts; chapters set only by ICSE are tagged later by the pack.
 */
const n = (x: number) => neg(String(x));
const fact = (k: number): number => (k <= 1 ? 1 : k * fact(k - 1));
const nPr = (a: number, r: number) => fact(a) / fact(a - r);
const nCr = (a: number, r: number) => Math.round(fact(a) / (fact(r) * fact(a - r)));
const HERON: [number, number, number, number][] = [[3, 4, 5, 6], [5, 12, 13, 30], [6, 8, 10, 24], [13, 14, 15, 84], [9, 10, 17, 36], [10, 13, 13, 60], [7, 15, 20, 42], [11, 13, 20, 66], [13, 20, 21, 126], [15, 15, 18, 108], [10, 17, 21, 84], [8, 15, 17, 60], [20, 21, 29, 210], [12, 16, 20, 96], [5, 5, 6, 12], [5, 5, 8, 12], [17, 25, 26, 204], [25, 25, 14, 168]];
const OPP: Record<string, string> = { "<": ">", ">": "<", "≤": "≥", "≥": "≤" };
const QUADRANT = (x: number, y: number) => x > 0 && y > 0 ? "First quadrant" : x < 0 && y > 0 ? "Second quadrant" : x < 0 && y < 0 ? "Third quadrant" : "Fourth quadrant";

export function mathNine(b: Bank, r: Rand) {
  // Polynomials: remainder theorem
  twice(b, 70, () => {
    const a3 = pick(r, [0, 1, 1, 2]), a2 = int(r, -4, 5), a1 = int(r, -6, 6), a0 = int(r, -9, 9), x = pick(r, [-3, -2, -1, 1, 2, 3]);
    const p = `${a3 ? `${a3 === 1 ? "" : a3}x³ ` : ""}${a2 >= 0 ? (a3 ? "+ " : "") : "− "}${Math.abs(a2)}x² ${a1 >= 0 ? "+" : "−"} ${Math.abs(a1)}x ${a0 >= 0 ? "+" : "−"} ${Math.abs(a0)}`;
    const value = a3 * x ** 3 + a2 * x ** 2 + a1 * x + a0;
    return { ch: "Polynomials", q: `Find the remainder when p(x) = ${p} is divided by (x ${x < 0 ? "+" : "−"} ${Math.abs(x)}).`, a: n(value),
      steps: ["// Remainder theorem: the remainder is p(a) for the divisor (x − a)", `a = ${n(x)}`, `p(${n(x)}) = ${a3 ? `${a3}(${n(x)})³ + ` : ""}${a2}(${n(x)})² + ${a1}(${n(x)}) + ${a0}`.replace(/\+ -/g, "− "), `∴ Remainder = ${n(value)}`],
      wrong: [n(value + 2), n(-value || 3), n(value - x), n(a0)], why: `By the remainder theorem the remainder is p(${n(x)}) = ${n(value)}.` };
  });
  // Exponents
  twice(b, 45, () => {
    const base = pick(r, [4, 8, 9, 16, 25, 27, 32, 64, 81, 125]);
    const roots: Record<number, [number, number][]> = { 4: [[1, 2], [3, 2]], 8: [[1, 3], [2, 3]], 9: [[1, 2], [3, 2]], 16: [[1, 2], [1, 4], [3, 4], [3, 2]], 25: [[1, 2], [3, 2]], 27: [[1, 3], [2, 3]], 32: [[1, 5], [2, 5], [3, 5]], 64: [[1, 2], [1, 3], [1, 6], [2, 3], [5, 6]], 81: [[1, 2], [1, 4], [3, 4]], 125: [[1, 3], [2, 3]] };
    const [p, q] = pick(r, roots[base]); const root = Math.round(base ** (1 / q)); const value = root ** p;
    if (Math.abs(root ** q - base) > 0.001) return null;
    return { ch: "Number Systems", q: `Find the value of ${base}^(${p}/${q}).`, a: String(value), steps: ["// a^(p/q) = (ᑫ√a)^p", `${q === 2 ? "√" : `${q}th root of `}${base} = ${root}`, `${root}^${p} = ${value}`, `∴ ${base}^(${p}/${q}) = ${value}`], wrong: [String(base * p / q), String(value * root), String(root), String(value + 1)], why: `${base}^(${p}/${q}) = (${root})^${p} = ${value}.` };
  });
  // Coordinate geometry: quadrants
  for (let i = 0; i < 40; i++) {
    const x = pick(r, [-9, -7, -5, -4, -3, -2, -1, 1, 2, 3, 4, 5, 6, 8]), y = pick(r, [-8, -6, -5, -3, -2, -1, 1, 2, 3, 4, 6, 7, 9]);
    b.mcq("Coordinate Geometry", `In which quadrant does the point (${n(x)}, ${n(y)}) lie?`, QUADRANT(x, y), ["First quadrant", "Second quadrant", "Third quadrant", "Fourth quadrant", "On the x-axis"], `x is ${x > 0 ? "positive" : "negative"} and y is ${y > 0 ? "positive" : "negative"}.`);
  }
  // Linear equations in two variables
  twice(b, 45, () => {
    const a = pick(r, [1, 2, 3, 4, 5]), c = pick(r, [1, 2, 3, 4]), x = int(r, -4, 6), k = int(r, 1, 6) * pick(r, [1, -1]); const rhs = a * x + c * k;
    return { ch: "Linear Equations in Two Variables", q: `If x = ${n(x)} is a solution of ${a === 1 ? "" : a}x + ${c === 1 ? "" : c}y = ${n(rhs)}, find y.`, a: `y = ${n(k)}`, steps: ["// Substitute the value of x", `${a}(${n(x)}) + ${c}y = ${n(rhs)}`, `${c}y = ${n(rhs)} − ${n(a * x)} = ${n(rhs - a * x)}`, `∴ y = ${n(k)}`], wrong: [`y = ${n(-k)}`, `y = ${n(k + 1)}`, `y = ${frac(rhs, c)}`, `y = ${n(rhs - a)}`], why: `${c}y = ${n(rhs)} − ${n(a * x)}, so y = ${n(k)}.` };
  });
  // Lines and angles, triangles, quadrilaterals
  twice(b, 40, () => {
    const A = int(r, 25, 80), B = int(r, 25, 80); if (A + B >= 160) return null; const C = 180 - A - B;
    return { ch: "Lines and Angles", q: `Two angles of a triangle are ${A}° and ${B}°. Find the third angle and the exterior angle at the third vertex.`, a: `${C}°; exterior angle ${A + B}°`, steps: ["// Angle sum property", `Third angle = 180° − (${A}° + ${B}°) = ${C}°`, "// Exterior angle = sum of the interior opposite angles", `∴ Exterior angle = ${A}° + ${B}° = ${A + B}°`], wrong: [`${C}°; exterior angle ${C}°`, `${180 - A}°; exterior angle ${B}°`, `${A + B}°; exterior angle ${C}°`, `${C + 10}°; exterior angle ${A + B - 10}°`], why: `The angles add to 180°; the exterior angle equals the sum of the two opposite interior angles.` };
  });
  for (let deg = 10; deg <= 85; deg += 5) {
    b.mcq("Lines and Angles", `What is the complement of ${deg}°?`, `${90 - deg}°`, [`${180 - deg}°`, `${deg}°`, `${360 - deg}°`, `${90 + deg}°`], `Complementary angles add to 90°.`);
    b.mcq("Lines and Angles", `What is the supplement of ${deg}°?`, `${180 - deg}°`, [`${90 - deg}°`, `${deg}°`, `${360 - deg}°`, `${180 + deg}°`], `Supplementary angles add to 180°.`);
  }
  twice(b, 30, () => {
    const x = int(r, 40, 140); if (x === 90) return null;
    return { ch: "Quadrilaterals", q: `One angle of a parallelogram is ${x}°. Find all its angles.`, a: `${x}°, ${180 - x}°, ${x}°, ${180 - x}°`, steps: ["// Opposite angles are equal; adjacent angles are supplementary", `Adjacent angle = 180° − ${x}° = ${180 - x}°`, `∴ The angles are ${x}°, ${180 - x}°, ${x}°, ${180 - x}°`], wrong: [`${x}°, ${x}°, ${x}°, ${x}°`, `${x}°, ${90 - Math.min(x, 89)}°, ${x}°, ${90 - Math.min(x, 89)}°`, `${x}°, ${360 - 3 * x}°, ${x}°, ${x}°`, `${180 - x}°, ${180 - x}°, ${x}°, ${180 - x}°`], why: `Adjacent angles of a parallelogram add to 180°.` };
  });
  // Heron's formula
  for (const [a, c, d, area] of HERON) {
    const s = (a + c + d) / 2;
    b.mcq("Heron's Formula", `Find the area of a triangle with sides ${a} cm, ${c} cm and ${d} cm.`, `${area} cm²`, [`${area * 2} cm²`, `${s * 2} cm²`, `${area + s} cm²`, `${a * c / 2 === area ? area + 6 : a * c / 2} cm²`], `s = ${s}; area = √[${s} × ${s - a} × ${s - c} × ${s - d}] = ${area} cm².`);
    b.solved("Heron's Formula", `Using Heron's formula, find the area of a triangle whose sides are ${a} cm, ${c} cm and ${d} cm.`, `${area} cm²`, ["// Semi-perimeter", `s = (${a} + ${c} + ${d}) / 2 = ${s}`, "// Heron's formula", `Area = √[s(s − a)(s − b)(s − c)] = √[${s} × ${s - a} × ${s - c} × ${s - d}]`, `Area = √${s * (s - a) * (s - c) * (s - d)}`, `∴ Area = ${area} cm²`], 3);
  }
  // Surface areas and volumes (π = 22/7, radii multiples of 7)
  twice(b, 90, () => {
    const rad = pick(r, [7, 14, 21, 3.5, 10.5, 28]), h = pick(r, [10, 12, 14, 15, 20, 24, 30]); const solid = pick(r, ["cylinder", "cone", "sphere", "hemisphere"] as const);
    const pi = 22 / 7;
    if (solid === "cylinder") { const V = pi * rad * rad * h, C = 2 * pi * rad * h; return { ch: "Surface Areas and Volumes", q: `A cylinder has radius ${rad} cm and height ${h} cm. Find its volume. (π = 22/7)`, a: `${num(V)} cm³`, steps: ["V = πr²h", `V = 22/7 × ${rad} × ${rad} × ${h}`, `∴ V = ${num(V)} cm³`], wrong: [`${num(C)} cm³`, `${num(V / 3)} cm³`, `${num(V * 2)} cm³`, `${num(pi * rad * h)} cm³`], why: `V = πr²h = ${num(V)} cm³.` }; }
    if (solid === "cone") { const V = pi * rad * rad * h / 3; return { ch: "Surface Areas and Volumes", q: `A cone has radius ${rad} cm and height ${h} cm. Find its volume. (π = 22/7)`, a: `${num(V)} cm³`, steps: ["V = ⅓πr²h", `V = ⅓ × 22/7 × ${rad} × ${rad} × ${h}`, `∴ V = ${num(V)} cm³`], wrong: [`${num(V * 3)} cm³`, `${num(V / 2)} cm³`, `${num(pi * rad * h)} cm³`, `${num(V * 2)} cm³`], why: `V = ⅓πr²h = ${num(V)} cm³.` }; }
    if (solid === "sphere") { const S = 4 * pi * rad * rad, V = 4 / 3 * pi * rad ** 3; return { ch: "Surface Areas and Volumes", q: `Find the surface area of a sphere of radius ${rad} cm. (π = 22/7)`, a: `${num(S)} cm²`, steps: ["S = 4πr²", `S = 4 × 22/7 × ${rad} × ${rad}`, `∴ S = ${num(S)} cm²`], wrong: [`${num(S / 2)} cm²`, `${num(3 * pi * rad * rad)} cm²`, `${num(V)} cm²`, `${num(pi * rad * rad)} cm²`], why: `S = 4πr² = ${num(S)} cm².` }; }
    const V = 2 / 3 * pi * rad ** 3; return { ch: "Surface Areas and Volumes", q: `Find the volume of a hemisphere of radius ${rad} cm. (π = 22/7)`, a: `${num(V)} cm³`, steps: ["V = (2/3)πr³", `V = 2/3 × 22/7 × ${rad}³`, `∴ V = ${num(V)} cm³`], wrong: [`${num(V * 2)} cm³`, `${num(V / 2)} cm³`, `${num(3 * pi * rad * rad)} cm³`, `${num(pi * rad ** 3)} cm³`], why: `V = (2/3)πr³ = ${num(V)} cm³.` };
  });
  // Statistics: mean, median, mode of raw data
  twice(b, 70, () => {
    const size = pick(r, [5, 7, 9]); const data = Array.from({ length: size }, () => int(r, 2, 40)); data[int(r, 0, size - 1)] = data[0];
    const sorted = data.toSorted((x, y) => x - y); const sum = data.reduce((s, x) => s + x, 0); const kind = pick(r, ["mean", "median"] as const);
    if (kind === "median") { const med = sorted[(size - 1) / 2]; return { ch: "Statistics", q: `Find the median of ${data.join(", ")}.`, a: String(med), steps: ["// Arrange in ascending order", sorted.join(", "), `n = ${size} is odd: the median is the ${(size + 1) / 2}th value`, `∴ Median = ${med}`], wrong: [String(data[(size - 1) / 2] === med ? med + 1 : data[(size - 1) / 2]), num(sum / size), String(sorted[0]), String(sorted[size - 1])], why: `In order, the middle (${(size + 1) / 2}th) value is ${med}.` }; }
    return { ch: "Statistics", q: `Find the mean of ${data.join(", ")}.`, a: num(sum / size), steps: ["// Mean = sum of observations / number of observations", `Sum = ${sum}`, `n = ${size}`, `∴ Mean = ${sum} / ${size} = ${num(sum / size)}`], wrong: [num(sum / (size - 1)), String(sorted[(size - 1) / 2] === Number(num(sum / size)) ? sum : sorted[(size - 1) / 2]), num(sum / size + 1), String(sum)], why: `Mean = ${sum}/${size} = ${num(sum / size)}.` };
  });
  // ICSE: compound interest
  twice(b, 60, () => {
    const P = pick(r, [1000, 2000, 4000, 5000, 8000, 10000, 12000, 15000, 16000, 20000, 25000]), rate = pick(r, [5, 10, 4, 8, 20, 15]), t = pick(r, [2, 2, 3]);
    const A = Math.round(P * (1 + rate / 100) ** t * 100) / 100; const CI = Math.round((A - P) * 100) / 100;
    return { ch: "Compound Interest", q: `Find the compound interest on ₹${P} for ${t} years at ${rate}% per annum, compounded yearly.`, a: `₹${num(CI)}`, steps: ["// A = P(1 + r/100)ⁿ", `A = ${P} × (1 + ${rate}/100)^${t}`, `A = ₹${num(A)}`, "// CI = A − P", `∴ CI = ${num(A)} − ${P} = ₹${num(CI)}`], wrong: [`₹${num(P * rate * t / 100)}`, `₹${num(A)}`, `₹${num(CI * 2)}`, `₹${num(CI - P * rate / 100)}`], why: `A = ₹${num(A)}, so CI = ₹${num(CI)} (simple interest would be ₹${num(P * rate * t / 100)}).` };
  });
  // ICSE: logarithms
  for (const [base, value] of [[2, 8], [2, 16], [2, 32], [2, 64], [3, 9], [3, 27], [3, 81], [5, 25], [5, 125], [10, 100], [10, 1000], [10, 10000], [4, 64], [6, 36], [7, 49]] as const) {
    const ans = Math.round(Math.log(value) / Math.log(base));
    b.mcq("Indices and Logarithms", `Find the value of log${String(base).replace(/\d/g, d => "₀₁₂₃₄₅₆₇₈₉"[Number(d)])} ${value}.`, String(ans), [String(ans + 1), String(ans - 1), String(value / base), String(ans * 2)], `${base}^${ans} = ${value}.`);
  }
  // Trigonometry ratios from a right triangle (ICSE)
  for (const [p, base, h] of [[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25], [20, 21, 29], [9, 40, 41]] as const) {
    b.mcq("Trigonometry", `In a right triangle, sin θ = ${p}/${h}. Find cos θ.`, `${base}/${h}`, [`${p}/${base}`, `${h}/${base}`, `${base}/${p}`, `${p}/${h}`], `The third side is √(${h}² − ${p}²) = ${base}, so cos θ = ${base}/${h}.`);
    b.mcq("Trigonometry", `In a right triangle, sin θ = ${p}/${h}. Find tan θ.`, `${p}/${base}`, [`${base}/${p}`, `${base}/${h}`, `${h}/${p}`, `${p}/${h}`], `tan θ = opposite/adjacent = ${p}/${base}.`);
  }
  void gcd;
}

export function mathEleven(b: Bank, r: Rand) {
  // Sets
  twice(b, 50, () => {
    const A = int(r, 10, 60), B = int(r, 10, 60), both = int(r, 2, Math.min(A, B) - 1);
    return { ch: "Sets", q: `n(A) = ${A}, n(B) = ${B} and n(A ∩ B) = ${both}. Find n(A ∪ B).`, a: String(A + B - both), steps: ["// n(A ∪ B) = n(A) + n(B) − n(A ∩ B)", `n(A ∪ B) = ${A} + ${B} − ${both}`, `∴ n(A ∪ B) = ${A + B - both}`], wrong: [String(A + B), String(A + B + both), String(A + B - 2 * both), String(Math.abs(A - B))], why: `${A} + ${B} − ${both} = ${A + B - both}.` };
  });
  for (let k = 1; k <= 8; k++) {
    b.mcq("Sets", `How many subsets does a set with ${k} elements have?`, String(2 ** k), [String(k * k), String(2 * k), String(2 ** k - 1), String(2 ** (k + 1))], `A set with n elements has 2ⁿ subsets: 2^${k} = ${2 ** k}.`);
  }
  // Relations
  for (const [p, q] of [[1, 2], [2, 2], [2, 3], [3, 2], [1, 3], [3, 3], [2, 4], [1, 4]] as const) {
    b.mcq("Relations and Functions", `If n(A) = ${p} and n(B) = ${q}, how many relations are there from A to B?`, String(2 ** (p * q)), [String(p * q), String(2 ** (p + q)), String((p * q) ** 2), String(2 * p * q)], `n(A × B) = ${p * q}, and every subset is a relation: 2^${p * q}.`);
  }
  // Trigonometric functions: degree ↔ radian
  for (const [deg, rad] of [[30, "π/6"], [45, "π/4"], [60, "π/3"], [90, "π/2"], [120, "2π/3"], [135, "3π/4"], [150, "5π/6"], [180, "π"], [210, "7π/6"], [225, "5π/4"], [240, "4π/3"], [270, "3π/2"], [300, "5π/3"], [315, "7π/4"], [330, "11π/6"], [360, "2π"]] as const) {
    b.mcq("Trigonometric Functions", `Convert ${deg}° into radians.`, rad, ["π/6", "π/4", "π/3", "π/2", "2π/3", "3π/4", "5π/6", "π", "3π/2", "2π"].filter(x => x !== rad), `Multiply by π/180: ${deg} × π/180 = ${rad}.`);
    b.mcq("Trigonometric Functions", `Convert ${rad} radians into degrees.`, `${deg}°`, [`${deg + 30}°`, `${Math.max(30, deg - 30)}°`, `${deg * 2}°`, `${deg / 2}°`].filter(x => x !== `${deg}°`), `Multiply by 180/π: ${rad} × 180/π = ${deg}°.`);
  }
  // Complex numbers
  twice(b, 60, () => {
    const a = int(r, -6, 7), c = int(r, -6, 7), d = int(r, -5, 6), e = int(r, -5, 6); if (!c || !e) return null;
    const re = a * d - c * e, im = a * e + c * d; const z = (x: number, y: number) => `${n(x)} ${y < 0 ? "−" : "+"} ${Math.abs(y)}i`;
    return { ch: "Complex Numbers and Quadratic Equations", q: `Multiply (${z(a, c)})(${z(d, e)}) and write the answer as a + ib.`, a: z(re, im), steps: ["// (a + ib)(c + id) = (ac − bd) + i(ad + bc), using i² = −1", `Real part = (${n(a)})(${n(d)}) − (${n(c)})(${n(e)}) = ${n(re)}`, `Imaginary part = (${n(a)})(${n(e)}) + (${n(c)})(${n(d)}) = ${n(im)}`, `∴ ${z(re, im)}`], wrong: [z(a * d + c * e, im), z(re, a * e - c * d), z(a * d, c * e), z(-re, im)], why: `(ac − bd) + i(ad + bc) = ${z(re, im)}.` };
  });
  for (const [a, c, m] of [[3, 4, 5], [5, 12, 13], [6, 8, 10], [8, 15, 17], [7, 24, 25], [9, 12, 15], [12, 5, 13], [1, 0, 1], [0, 2, 2], [20, 21, 29]] as const) {
    b.mcq("Complex Numbers and Quadratic Equations", `Find the modulus of ${a} ${c >= 0 ? "+" : "−"} ${Math.abs(c)}i.`, String(m), [String(a + c), String(m * m), String(Math.abs(a - c) || 3), String(m + 1)], `|z| = √(${a}² + ${c}²) = ${m}.`);
  }
  // Linear inequalities
  twice(b, 40, () => {
    const a = pick(r, [2, 3, 4, 5, -2, -3]), c = int(r, -9, 9), x = int(r, -5, 8); const rhs = a * x + c; const sign = pick(r, ["<", ">", "≤", "≥"] as const);
    const flip = (s: string) => a < 0 ? OPP[s] : s;
    return { ch: "Linear Inequalities", q: `Solve ${a}x ${c >= 0 ? "+" : "−"} ${Math.abs(c)} ${sign} ${n(rhs)} for real x.`, a: `x ${flip(sign)} ${n(x)}`, steps: ["// Move the constant", `${a}x ${sign} ${n(rhs)} − ${n(c)} = ${n(rhs - c)}`, a < 0 ? "// Dividing by a negative number reverses the inequality" : "// Divide by the positive coefficient", `∴ x ${flip(sign)} ${n(x)}`], wrong: [`x ${OPP[flip(sign)]} ${n(x)}`, `x ${flip(sign)} ${n(-x)}`, `x ${flip(sign)} ${n(x + 1)}`, `x ${flip(sign)} ${frac(rhs + c, a)}`], why: `${a}x ${sign} ${n(rhs - c)}${a < 0 ? "; dividing by a negative number flips the sign" : ""}, so x ${flip(sign)} ${n(x)}.` };
  });
  // Permutations and combinations
  twice(b, 70, () => {
    const total = int(r, 4, 12), k = int(r, 2, Math.min(5, total - 1)); const perm = pick(r, [true, false]);
    if (perm) return { ch: "Permutations and Combinations", q: `Evaluate ${total}P${k}.`, a: String(nPr(total, k)), steps: ["// nPr = n!/(n − r)!", `${total}P${k} = ${total}!/${total - k}!`, `= ${Array.from({ length: k }, (_, i) => total - i).join(" × ")}`, `∴ ${total}P${k} = ${nPr(total, k)}`], wrong: [String(nCr(total, k)), String(nPr(total, k - 1)), String(total ** k), String(nPr(total, k) * 2)], why: `${total}P${k} = ${nPr(total, k)}.` };
    return { ch: "Permutations and Combinations", q: `In how many ways can ${k} students be chosen from ${total}?`, a: String(nCr(total, k)), steps: ["// Order does not matter: use combinations", `${total}C${k} = ${total}!/[${k}! × ${total - k}!]`, `= ${nPr(total, k)}/${fact(k)}`, `∴ ${nCr(total, k)} ways`], wrong: [String(nPr(total, k)), String(nCr(total, k - 1) === nCr(total, k) ? nCr(total, k) + 1 : nCr(total, k - 1)), String(total * k), String(nCr(total, k) + total)], why: `${total}C${k} = ${nCr(total, k)}.` };
  });
  for (const word of ["APPLE", "BANANA", "LEVEL", "MISSISSIPPI", "BOOK", "LETTER", "SCHOOL", "INDIA", "COMMITTEE", "ASSASSINATION", "MATHEMATICS", "ALLAHABAD", "EXAMINATION", "PEPPER", "DADDY"]) {
    const counts = [...word].reduce((m, c) => m.set(c, (m.get(c) ?? 0) + 1), new Map<string, number>());
    const ways = fact(word.length) / [...counts.values()].reduce((p, c) => p * fact(c), 1);
    if (!Number.isSafeInteger(ways)) continue;
    b.mcq("Permutations and Combinations", `How many different arrangements can be made of the letters of the word ${word}?`, ways.toLocaleString("en-IN"), [fact(word.length).toLocaleString("en-IN"), (ways * 2).toLocaleString("en-IN"), Math.round(ways / 2).toLocaleString("en-IN"), (ways + word.length).toLocaleString("en-IN")], `${word.length}! divided by the factorials of the repeated letters = ${ways.toLocaleString("en-IN")}.`);
  }
  // Binomial theorem: coefficient of xᵏ in (a + bx)ⁿ
  twice(b, 60, () => {
    const p = int(r, 3, 8), k = int(r, 1, p - 1), a = pick(r, [1, 1, 2, 3]), c = pick(r, [1, 2, 3, -1, -2]); const coef = nCr(p, k) * a ** (p - k) * c ** k;
    return { ch: "Binomial Theorem", q: `Find the coefficient of x^${k} in the expansion of (${a} ${c < 0 ? "−" : "+"} ${Math.abs(c) === 1 ? "" : Math.abs(c)}x)^${p}.`, a: n(coef), steps: ["// General term Tᵣ₊₁ = ⁿCᵣ aⁿ⁻ʳ (bx)ʳ", `Put r = ${k}: T${k + 1} = ${p}C${k} × ${a}^${p - k} × (${n(c)})^${k} x^${k}`, `${p}C${k} = ${nCr(p, k)}`, `∴ Coefficient = ${n(coef)}`], wrong: [n(nCr(p, k)), n(-coef), n(nCr(p, k) * c ** k), n(coef * 2)], why: `${p}C${k} × ${a}^${p - k} × (${n(c)})^${k} = ${n(coef)}.` };
  });
  // Sequences: GP
  twice(b, 70, () => {
    const a = pick(r, [1, 2, 3, 4, 5]), q = pick(r, [2, 3, -2, 4]), k = int(r, 4, 8); const term = a * q ** (k - 1); const sum = a * (q ** k - 1) / (q - 1);
    if (pick(r, [true, false])) return { ch: "Sequences and Series", q: `Find the ${k}th term of the GP ${a}, ${a * q}, ${a * q * q}, …`, a: n(term), steps: ["// aₙ = arⁿ⁻¹", `a = ${a}, r = ${n(q)}`, `a${k} = ${a} × (${n(q)})^${k - 1}`, `∴ a${k} = ${n(term)}`], wrong: [n(a * q ** k), n(a * q ** (k - 2)), n(a + (k - 1) * q), n(-term)], why: `aₙ = arⁿ⁻¹ = ${n(term)}.` };
    return { ch: "Sequences and Series", q: `Find the sum of the first ${k} terms of the GP ${a}, ${a * q}, ${a * q * q}, …`, a: n(sum), steps: ["// Sₙ = a(rⁿ − 1)/(r − 1)", `a = ${a}, r = ${n(q)}, n = ${k}`, `S${k} = ${a}((${n(q)})^${k} − 1)/(${n(q)} − 1)`, `∴ S${k} = ${n(sum)}`], wrong: [n(term), n(sum + term), n(a * k * q), n(sum - a)], why: `Sₙ = a(rⁿ − 1)/(r − 1) = ${n(sum)}.` };
  });
  for (let i = 0; i < 30; i++) {
    const x = pick(r, [2, 3, 4, 5, 6]), y = pick(r, [8, 12, 18, 27, 32, 50, 75]); const g = Math.sqrt(x * y); if (!Number.isInteger(g)) continue;
    b.mcq("Sequences and Series", `Find the geometric mean of ${x} and ${y}.`, String(g), [num((x + y) / 2), String(g + 2), String(x * y), String(g * 2)], `GM = √(${x} × ${y}) = ${g}.`);
  }
  // Straight lines: slope, distance from a line
  twice(b, 60, () => {
    const x1 = int(r, -6, 6), y1 = int(r, -6, 6), x2 = int(r, -6, 6), y2 = int(r, -6, 6); if (x1 === x2) return null;
    const m = frac(y2 - y1, x2 - x1);
    return { ch: "Straight Lines", q: `Find the slope of the line through (${n(x1)}, ${n(y1)}) and (${n(x2)}, ${n(y2)}).`, a: m, steps: ["// m = (y₂ − y₁)/(x₂ − x₁)", `m = (${n(y2)} − (${n(y1)}))/(${n(x2)} − (${n(x1)}))`, `m = ${n(y2 - y1)}/${n(x2 - x1)}`, `∴ m = ${m}`], wrong: [frac(x2 - x1, y2 - y1 || 1), frac(y1 - y2 + 1, x2 - x1), frac(-(y2 - y1), x2 - x1), frac(y2 + y1, x2 + x1 || 1)], why: `m = (y₂ − y₁)/(x₂ − x₁) = ${m}.` };
  });
  twice(b, 40, () => {
    const [A, B, H] = pick(r, [[3, 4, 5], [4, 3, 5], [5, 12, 13], [12, 5, 13], [6, 8, 10], [8, 15, 17]] as const); const C = int(r, -12, 12), x = int(r, -5, 5), y = int(r, -5, 5); const top = Math.abs(A * x + B * y + C);
    return { ch: "Straight Lines", q: `Find the distance of the point (${n(x)}, ${n(y)}) from the line ${A}x + ${B}y ${C >= 0 ? "+" : "−"} ${Math.abs(C)} = 0.`, a: `${frac(top, H)} units`, steps: ["// d = |Ax₁ + By₁ + C|/√(A² + B²)", `d = |${A}(${n(x)}) + ${B}(${n(y)}) + (${n(C)})|/√(${A * A} + ${B * B})`, `d = ${top}/${H}`, `∴ d = ${frac(top, H)} units`], wrong: [`${frac(top, A + B)} units`, `${frac(top + 1, H)} units`, `${top} units`, `${frac(top, H * H)} units`], why: `|${A * x + B * y + C}|/${H} = ${frac(top, H)}.` };
  });
  // Conic sections: circles and parabolas
  twice(b, 50, () => {
    const h = int(r, -6, 6), k = int(r, -6, 6), rad = int(r, 1, 9); const D = -2 * h, E = -2 * k, F = h * h + k * k - rad * rad;
    const eq = `x² + y² ${D >= 0 ? "+" : "−"} ${Math.abs(D)}x ${E >= 0 ? "+" : "−"} ${Math.abs(E)}y ${F >= 0 ? "+" : "−"} ${Math.abs(F)} = 0`;
    return { ch: "Conic Sections", q: `Find the centre and radius of the circle ${eq}.`, a: `Centre (${n(h)}, ${n(k)}), radius ${rad}`, steps: ["// Compare with x² + y² + 2gx + 2fy + c = 0: centre (−g, −f), r = √(g² + f² − c)", `g = ${n(D / 2)}, f = ${n(E / 2)}, c = ${n(F)}`, `Centre = (${n(h)}, ${n(k)})`, `r = √(${h * h} + ${k * k} − (${n(F)})) = √${rad * rad}`, `∴ r = ${rad}`], wrong: [`Centre (${n(-h)}, ${n(-k)}), radius ${rad}`, `Centre (${n(h)}, ${n(k)}), radius ${rad * rad}`, `Centre (${n(D)}, ${n(E)}), radius ${rad}`, `Centre (${n(h)}, ${n(k)}), radius ${rad + 1}`], why: `Centre (−g, −f) = (${n(h)}, ${n(k)}), r = ${rad}.` };
  });
  for (const a of [1, 2, 3, 4, 5, 6, 8, 9, 10, 12]) {
    b.mcq("Conic Sections", `Find the focus of the parabola y² = ${4 * a}x.`, `(${a}, 0)`, [`(0, ${a})`, `(${4 * a}, 0)`, `(−${a}, 0)`, `(${2 * a}, 0)`], `y² = 4ax with 4a = ${4 * a}, so a = ${a}; focus (a, 0).`);
    b.mcq("Conic Sections", `Find the length of the latus rectum of x² = ${4 * a}y.`, String(4 * a), [String(a), String(2 * a), String(8 * a), String(a * a)], `For x² = 4ay the latus rectum is 4a = ${4 * a}.`);
  }
  // 3D: distance
  twice(b, 40, () => {
    const [dx, dy, dz, d] = pick(r, [[1, 2, 2, 3], [2, 3, 6, 7], [1, 4, 8, 9], [2, 6, 9, 11], [4, 4, 7, 9], [3, 4, 12, 13], [2, 10, 11, 15], [6, 6, 7, 11]] as const);
    const x1 = int(r, -4, 4), y1 = int(r, -4, 4), z1 = int(r, -4, 4); const x2 = x1 + dx * pick(r, [1, -1]), y2 = y1 + dy * pick(r, [1, -1]), z2 = z1 + dz * pick(r, [1, -1]);
    return { ch: "Introduction to Three-dimensional Geometry", q: `Find the distance between (${n(x1)}, ${n(y1)}, ${n(z1)}) and (${n(x2)}, ${n(y2)}, ${n(z2)}).`, a: `${d} units`, steps: ["// d = √[(x₂ − x₁)² + (y₂ − y₁)² + (z₂ − z₁)²]", `d = √[${dx * dx} + ${dy * dy} + ${dz * dz}]`, `d = √${d * d}`, `∴ d = ${d} units`], wrong: [`${dx + dy + dz} units`, `${d * d} units`, `${d + 1} units`, `√${dx + dy + dz} units`], why: `√(${dx}² + ${dy}² + ${dz}²) = ${d}.` };
  });
  // Limits and derivatives: polynomials
  twice(b, 70, () => {
    const c3 = int(r, 0, 4), c2 = int(r, -5, 6), c1 = int(r, -7, 7), c0 = int(r, -9, 9), x = int(r, -3, 3);
    const poly = `${c3 ? `${c3 === 1 ? "" : c3}x³ ` : ""}${c2 < 0 ? "− " : c3 ? "+ " : ""}${Math.abs(c2)}x² ${c1 < 0 ? "−" : "+"} ${Math.abs(c1)}x ${c0 < 0 ? "−" : "+"} ${Math.abs(c0)}`;
    const d = 3 * c3 * x * x + 2 * c2 * x + c1;
    return { ch: "Limits and Derivatives", q: `If f(x) = ${poly}, find f′(${n(x)}).`, a: n(d), steps: ["// Differentiate term by term: d/dx xⁿ = nxⁿ⁻¹", `f′(x) = ${3 * c3}x² + ${2 * c2}x + ${c1}`.replace(/\+ -/g, "− "), `f′(${n(x)}) = ${3 * c3}(${x * x}) + ${2 * c2}(${n(x)}) + ${c1}`.replace(/\+ -/g, "− "), `∴ f′(${n(x)}) = ${n(d)}`], wrong: [n(d + c1), n(c3 * x ** 3 + c2 * x * x + c1 * x + c0), n(-d || 4), n(d + 2)], why: `f′(x) = ${3 * c3}x² + ${2 * c2}x + ${c1}, which is ${n(d)} at x = ${n(x)}.` };
  });
  twice(b, 40, () => {
    const a = int(r, 1, 5), k = int(r, 2, 6); const value = k * a ** (k - 1);
    return { ch: "Limits and Derivatives", q: `Evaluate lim(x→${a}) (x^${k} − ${a ** k})/(x − ${a}).`, a: String(value), steps: ["// Standard limit: lim(x→a) (xⁿ − aⁿ)/(x − a) = naⁿ⁻¹", `n = ${k}, a = ${a}`, `= ${k} × ${a}^${k - 1}`, `∴ ${value}`], wrong: [String(a ** k), String(k * a ** k), String((k - 1) * a ** (k - 1)), String(value + k)], why: `naⁿ⁻¹ = ${k} × ${a}^${k - 1} = ${value}.` };
  });
  // Statistics: variance of small data
  twice(b, 50, () => {
    const mean = int(r, 4, 20); const devs = pick(r, [[-2, -1, 0, 1, 2], [-3, -1, 0, 1, 3], [-4, -2, 0, 2, 4], [-3, -3, 0, 3, 3], [-1, -1, 0, 1, 1], [-5, -1, 0, 1, 5]]);
    const data = devs.map(d => mean + d); const v = devs.reduce((s, d) => s + d * d, 0) / devs.length;
    return { ch: "Statistics", q: `Find the variance of ${data.join(", ")}.`, a: num(v), steps: [`// Mean x̄ = ${data.reduce((s, x) => s + x, 0)}/${data.length} = ${mean}`, `Deviations: ${devs.map(n).join(", ")}`, `Σ(x − x̄)² = ${devs.reduce((s, d) => s + d * d, 0)}`, `σ² = ${devs.reduce((s, d) => s + d * d, 0)}/${data.length}`, `∴ σ² = ${num(v)}`], wrong: [num(Math.sqrt(v)), num(v * 2), String(mean), num(devs.reduce((s, d) => s + Math.abs(d), 0) / devs.length)], why: `σ² = Σ(x − x̄)²/n = ${num(v)}.` };
  });
  // Probability: dice and cards
  const dice: [string, number][] = [["a sum of 7", 6], ["a sum of 8", 5], ["a sum of 10", 3], ["a sum of 12", 1], ["a doublet", 6], ["a sum less than 5", 6], ["a sum of 9", 4], ["a sum of 11", 2], ["a sum greater than 10", 3], ["a sum of 2", 1], ["a sum of 6", 5], ["a product of 12", 4]];
  for (const [event, ways] of dice) b.mcq("Probability", `Two dice are thrown together. Find the probability of getting ${event}.`, frac(ways, 36), [frac(ways + 1, 36), frac(ways, 12), frac(ways, 6), frac(Math.max(1, ways - 1), 36)].filter(x => x !== frac(ways, 36)), `${ways} of the 36 outcomes, so P = ${frac(ways, 36)}.`);
  const cards: [string, number][] = [["a king", 4], ["a red card", 26], ["a spade", 13], ["a face card", 12], ["a red king", 2], ["an ace of hearts", 1], ["a black queen", 2], ["a diamond or a club", 26], ["a number card (2 to 10)", 36], ["a king or a queen", 8]];
  for (const [event, ways] of cards) b.mcq("Probability", `A card is drawn from a well-shuffled pack of 52. Find the probability that it is ${event}.`, frac(ways, 52), [frac(ways + 2, 52), frac(ways, 26), frac(52 - ways, 52), frac(Math.max(1, ways - 1), 52)].filter(x => x !== frac(ways, 52)), `${ways} favourable cards out of 52, so P = ${frac(ways, 52)}.`);
}
