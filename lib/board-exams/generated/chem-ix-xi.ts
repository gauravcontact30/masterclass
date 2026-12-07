import { ANIONS, CATIONS, ELEMENTS, compound, massSteps, molarMass, periodGroup, shells, sub, valency } from "./chem-data";
import { Bank, num, pick, sci, shuffle, twice, type Rand } from "./util";

/*
 * Generated Inorganic (and Physical) Chemistry for Class 9 and Class 11 (2026-12-07), computed from hand-checked
 * tables in chem-data.ts. Chapter names match lib/board-exams/syllabus.ts.
 */
const COMPOUNDS = CATIONS.flatMap(c => ANIONS.map(a => compound(c, a))).filter((x): x is NonNullable<typeof x> => !!x);
/** Mass numbers of common isotopes (Z, A, symbol, name). */
const NUCLIDES: [number, number, string, string][] = [[1, 1, "H", "Hydrogen"], [2, 4, "He", "Helium"], [3, 7, "Li", "Lithium"], [4, 9, "Be", "Beryllium"], [5, 11, "B", "Boron"], [6, 12, "C", "Carbon"], [6, 14, "C", "Carbon-14"], [7, 14, "N", "Nitrogen"], [8, 16, "O", "Oxygen"], [9, 19, "F", "Fluorine"], [10, 20, "Ne", "Neon"], [11, 23, "Na", "Sodium"], [12, 24, "Mg", "Magnesium"], [13, 27, "Al", "Aluminium"], [14, 28, "Si", "Silicon"], [15, 31, "P", "Phosphorus"], [16, 32, "S", "Sulphur"], [17, 35, "Cl", "Chlorine-35"], [17, 37, "Cl", "Chlorine-37"], [18, 40, "Ar", "Argon"], [19, 39, "K", "Potassium"], [20, 40, "Ca", "Calcium"], [26, 56, "Fe", "Iron"], [29, 63, "Cu", "Copper-63"], [30, 65, "Zn", "Zinc"], [92, 235, "U", "Uranium-235"], [92, 238, "U", "Uranium-238"]];
/** Oxidation number of the underlined element in common species (hand-checked). */
const OXIDATION: [string, string, number][] = [["KMnO₄", "Mn", 7], ["K₂MnO₄", "Mn", 6], ["MnO₂", "Mn", 4], ["K₂Cr₂O₇", "Cr", 6], ["Cr₂O₃", "Cr", 3], ["CrO₄²⁻", "Cr", 6], ["H₂SO₄", "S", 6], ["SO₂", "S", 4], ["H₂S", "S", -2], ["Na₂S₂O₃", "S", 2], ["HNO₃", "N", 5], ["NO₂", "N", 4], ["NH₃", "N", -3], ["N₂O", "N", 1], ["NH₄⁺", "N", -3], ["H₃PO₄", "P", 5], ["PCl₃", "P", 3], ["HClO₄", "Cl", 7], ["HClO", "Cl", 1], ["KClO₃", "Cl", 5], ["Fe₂O₃", "Fe", 3], ["Fe₃O₄", "Fe", 8 / 3], ["H₂O₂", "O", -1], ["OF₂", "O", 2], ["CO₂", "C", 4], ["CH₄", "C", -4], ["C₂H₆", "C", -3], ["CO", "C", 2], ["NaH", "H", -1], ["Na₂O₂", "O", -1]];
const signed = (x: number) => Number.isInteger(x) ? (x > 0 ? `+${x}` : x < 0 ? `−${-x}` : "0") : `+${num(x, 2)}`;

export function inorganicNine(b: Bank, r: Rand) {
  // Atoms and molecules: formulae and molar masses
  for (const c of shuffle(r, COMPOUNDS).slice(0, 70)) {
    const f = sub(c.formula); const M = molarMass(c.formula);
    b.mcq("Atoms and Molecules", `What is the formula unit mass of ${c.name} (${f})?`, `${num(M)} u`, [M + 16, M - 16, M + 1, M * 2].map(x => `${num(x)} u`), `${massSteps(c.formula).join("; ").replace("g/mol", "u")}.`);
    b.solved("Atoms and Molecules", `Calculate the formula unit mass of ${c.name} (${f}).`, `${num(M)} u`, ["// Add the atomic masses of every atom", ...massSteps(c.formula).map(line => line.replace("g/mol", "u")), `∴ ${num(M)} u`], 2);
    b.mcq("Atoms and Molecules", `What is the chemical formula of ${c.name}?`, f, COMPOUNDS.filter(o => o !== c && (o.cation === c.cation || o.anion === c.anion)).map(o => sub(o.formula)).concat([sub(c.formula.replace(/\d/g, "")), sub(c.anion.poly ? `${c.cation.symbol}(${c.anion.symbol})2` : `${c.cation.symbol}${c.anion.symbol}2`)]), `Criss-cross the valencies of ${sub(c.cation.symbol)} (${Math.abs(c.cation.charge)}) and ${sub(c.anion.symbol)} (${Math.abs(c.anion.charge)}): ${f}.`);
  }
  twice(b, 90, () => {
    const c = pick(r, COMPOUNDS); const M = molarMass(c.formula); const n = pick(r, [0.1, 0.2, 0.25, 0.5, 1, 2, 3, 5]); const m = Number((M * n).toFixed(2)); const f = sub(c.formula);
    if (pick(r, [true, false])) return { ch: "Atoms and Molecules", q: `How many moles are present in ${num(m)} g of ${f}?`, a: `${n} mol`, steps: ["// n = mass / molar mass", `M(${f}) = ${num(M)} g/mol`, `n = ${num(m)} / ${num(M)}`, `∴ n = ${n} mol`], wrong: [`${num(n * 2)} mol`, `${num(n / 2, 3)} mol`, `${num(m * M)} mol`, `${num(n + 1)} mol`], why: `n = m/M = ${n} mol.` };
    return { ch: "Atoms and Molecules", q: `Find the mass of ${n} mol of ${f}.`, a: `${num(m)} g`, steps: ["// m = n × M", `M(${f}) = ${num(M)} g/mol`, `m = ${n} × ${num(M)}`, `∴ m = ${num(m)} g`], wrong: [`${num(M / n)} g`, `${num(M)} g`, `${num(m * 2)} g`, `${num(m + M)} g`], why: `m = nM = ${num(m)} g.` };
  });
  twice(b, 40, () => {
    const n = pick(r, [0.1, 0.2, 0.5, 1, 2, 3]); const N = n * 6.022e23; const what = pick(r, ["water", "carbon dioxide", "oxygen", "ammonia", "methane"]);
    return { ch: "Atoms and Molecules", q: `How many molecules are there in ${n} mol of ${what}?`, a: sci(N), steps: ["// N = n × Avogadro's number", `N = ${n} × 6.022 × 10²³`, `∴ N = ${sci(N)}`], wrong: [sci(N * 10), sci(N / 10), sci(6.022e23), sci(N * 2)], why: `N = n × 6.022 × 10²³ = ${sci(N)}.` };
  });
  // Structure of the atom: particles and configurations
  for (const [z, a, sym, name] of NUCLIDES) {
    b.mcq("Structure of the Atom", `How many neutrons are there in ${name.replace(/-\d+$/, "")}-${a} (${sym}, Z = ${z}, A = ${a})?`, String(a - z), [String(z), String(a), String(a + z), String(a - z + 1)], `Neutrons = A − Z = ${a} − ${z} = ${a - z}.`);
    if (z <= 20) b.bank("Structure of the Atom", `Write the number of protons, electrons and neutrons in ${sym}-${a} (Z = ${z}).`, `Protons ${z}, electrons ${z}, neutrons ${a - z}.`, 1);
  }
  for (let z = 1; z <= 20; z++) {
    const name = ELEMENTS[z - 1]; const v = valency(z);
    b.mcq("Structure of the Atom", `What is the electronic configuration of ${name} (Z = ${z})?`, shells(z), [shells(Math.min(20, z + 1)), shells(Math.max(1, z - 1)), shells(z).split(", ").reverse().join(", "), shells(Math.min(20, z + 2))], `Fill K (2), L (8), M (8), then N: ${shells(z)}.`);
    if (v !== null) b.mcq("Structure of the Atom", `What is the valency of ${name} (Z = ${z})?`, String(v), ["0", "1", "2", "3", "4"], `${shells(z)}: it ${v === 0 ? "has a full outer shell" : `loses, gains or shares ${v} electron(s)`}.`);
    b.bank("Structure of the Atom", `Write the electronic configuration and valency of ${name} (Z = ${z}).`, `${shells(z)}; valency ${v ?? "variable"}.`, 1);
  }
  // Matter: temperature, concentration
  for (const c of [-273, -100, -40, 0, 25, 27, 37, 100, 127, 227, 327]) b.mcq("Matter in Our Surroundings", `Convert ${num(c)} °C to the kelvin scale.`, `${c + 273} K`, [`${num(c - 273)} K`, `${num(c)} K`, `${c + 373} K`, `${c + 173} K`], `K = °C + 273 = ${c + 273} K.`);
  for (const k of [0, 100, 173, 273, 300, 310, 373, 400, 500]) b.mcq("Matter in Our Surroundings", `Convert ${k} K to degrees Celsius.`, `${num(k - 273)} °C`, [`${k + 273} °C`, `${k} °C`, `${num(k - 373)} °C`, `${num(k - 173)} °C`], `°C = K − 273 = ${num(k - 273)} °C.`);
  twice(b, 60, () => {
    const solute = pick(r, [5, 10, 15, 20, 25, 30, 40, 50]), solvent = pick(r, [45, 90, 100, 150, 200, 250, 300]); const pct = solute / (solute + solvent) * 100;
    return { ch: "Is Matter Around Us Pure?", q: `${solute} g of salt is dissolved in ${solvent} g of water. Find the concentration of the solution in mass percentage.`, a: `${num(pct, 2)}%`, steps: ["// Mass of solution = solute + solvent", `${solute} + ${solvent} = ${solute + solvent} g`, `Concentration = ${solute}/${solute + solvent} × 100`, `∴ ${num(pct, 2)}%`], wrong: [`${num(solute / solvent * 100, 2)}%`, `${num(solvent / (solute + solvent) * 100, 2)}%`, `${num(pct * 2, 2)}%`, `${num(solute, 2)}%`].filter(x => x !== `${num(pct, 2)}%`), why: `Mass % = solute/solution × 100 = ${num(pct, 2)}%.` };
  });
  // ICSE: gas laws
  twice(b, 50, () => {
    const P1 = pick(r, [760, 700, 600, 380, 1]), V1 = pick(r, [100, 200, 250, 400, 500]), k = pick(r, [2, 4, 0.5, 1.25]); const P2 = P1 * k; const V2 = V1 / k; const unit = P1 === 1 ? "atm" : "mm of Hg";
    return { ch: "Study of Gas Laws", q: `A gas occupies ${V1} cm³ at ${P1} ${unit}. Find its volume at ${num(P2)} ${unit}, temperature unchanged.`, a: `${num(V2)} cm³`, steps: ["// Boyle's law: P₁V₁ = P₂V₂", `${P1} × ${V1} = ${num(P2)} × V₂`, `∴ V₂ = ${num(V2)} cm³`], wrong: [`${num(V1 * k)} cm³`, `${V1} cm³`, `${num(V2 * 2)} cm³`, `${num(P2 * V1 / P1 / 2)} cm³`].filter(x => x !== `${num(V2)} cm³`), why: `V₂ = P₁V₁/P₂ = ${num(V2)} cm³.` };
  });
  twice(b, 45, () => {
    const V1 = pick(r, [100, 150, 200, 300, 400]), t1 = pick(r, [0, 27, 127, 77, -73]), t2 = pick(r, [127, 227, 27, 327, 0]); if (t1 === t2) return null; const T1 = t1 + 273, T2 = t2 + 273; const V2 = V1 * T2 / T1;
    return { ch: "Study of Gas Laws", q: `A gas has a volume of ${V1} cm³ at ${num(t1)} °C. Find its volume at ${num(t2)} °C at constant pressure.`, a: `${num(V2)} cm³`, steps: ["// Charles's law uses kelvin: V₁/T₁ = V₂/T₂", `T₁ = ${T1} K, T₂ = ${T2} K`, `V₂ = ${V1} × ${T2}/${T1}`, `∴ V₂ = ${num(V2)} cm³`], wrong: [`${num(V1 * (t2 || 1) / (t1 || 1))} cm³`, `${num(V1 * T1 / T2)} cm³`, `${V1} cm³`, `${num(V2 + 10)} cm³`].filter(x => x !== `${num(V2)} cm³`), why: `Use kelvin: V₂ = V₁T₂/T₁ = ${num(V2)} cm³.` };
  });
  // ICSE: periodic table positions
  for (let z = 1; z <= 20; z++) {
    const { period, group } = periodGroup(z);
    b.mcq("The Periodic Table", `In which period and group is ${ELEMENTS[z - 1]} (Z = ${z})?`, `Period ${period}, group ${group}`, [`Period ${period + 1}, group ${group}`, `Period ${period}, group ${group === 18 ? 17 : group + 1}`, `Period ${Math.max(1, period - 1)}, group ${group === 1 ? 2 : group - 1}`, `Period ${group > 4 ? 4 : group}, group ${period}`], `${shells(z).split(", ").length} shells → period ${period}; outer electrons → group ${group}.`);
  }
}

export function inorganicEleven(b: Bank, r: Rand) {
  // Mole concept: molarity and moles
  twice(b, 70, () => {
    const c = pick(r, COMPOUNDS.filter(x => !/carbonate|phosphate|sulphate/.test(x.name) || r() < 0.5)); const M = molarMass(c.formula); const n = pick(r, [0.05, 0.1, 0.2, 0.25, 0.5, 1]); const V = pick(r, [100, 200, 250, 500, 1000]); const m = Number((M * n).toFixed(2)); const molarity = n / (V / 1000); const f = sub(c.formula);
    return { ch: "Some Basic Concepts of Chemistry", q: `${num(m)} g of ${f} is dissolved to make ${V} mL of solution. Find its molarity.`, a: `${num(molarity, 3)} M`, steps: ["// Moles of solute", `M(${f}) = ${num(M)} g/mol, n = ${num(m)}/${num(M)} = ${n} mol`, "// Molarity = moles/volume in litres", `M = ${n}/${V / 1000}`, `∴ ${num(molarity, 3)} M`], wrong: [`${num(n, 3)} M`, `${num(molarity * 10, 3)} M`, `${num(molarity / 2, 3)} M`, `${num(m / V, 3)} M`].filter(x => x !== `${num(molarity, 3)} M`), why: `n = ${n} mol in ${V / 1000} L gives ${num(molarity, 3)} M.` };
  });
  twice(b, 40, () => {
    const gas = pick(r, [["O₂", 32], ["N₂", 28], ["CO₂", 44], ["NH₃", 17], ["CH₄", 16], ["H₂", 2], ["SO₂", 64]] as const); const n = pick(r, [0.1, 0.25, 0.5, 1, 2, 3]); const V = n * 22.7;
    return { ch: "Some Basic Concepts of Chemistry", q: `What volume does ${num(n * gas[1])} g of ${gas[0]} occupy at STP (273 K, 1 bar)?`, a: `${num(V, 2)} L`, steps: ["// Moles", `n = ${num(n * gas[1])}/${gas[1]} = ${n} mol`, "// Molar volume at STP (1 bar) = 22.7 L", `V = ${n} × 22.7`, `∴ V = ${num(V, 2)} L`], wrong: [`${num(n * 22.4 * 2, 2)} L`, `${num(V / 2, 2)} L`, `${num(gas[1] * 22.7, 2)} L`, `${num(V * 2, 2)} L`], why: `V = n × 22.7 L = ${num(V, 2)} L.` };
  });
  // Structure of atom: Bohr energies and quantum numbers
  for (let n1 = 1; n1 <= 3; n1++) for (let n2 = n1 + 1; n2 <= 5; n2++) {
    const dE = 13.6 * (1 / (n1 * n1) - 1 / (n2 * n2)); const lambda = 1240 / dE;
    b.mcq("Structure of Atom", `Find the energy of the photon emitted when a hydrogen electron falls from n = ${n2} to n = ${n1}.`, `${num(dE, 2)} eV`, [`${num(13.6 / (n2 * n2), 2)} eV`, `${num(13.6 / (n1 * n1), 2)} eV`, `${num(dE * 2, 2)} eV`, `${num(13.6 * (1 / n1 - 1 / n2), 2)} eV`], `ΔE = 13.6(1/${n1}² − 1/${n2}²) = ${num(dE, 2)} eV.`);
    b.solved("Structure of Atom", `Calculate the wavelength of the line emitted when an electron in hydrogen falls from n = ${n2} to n = ${n1}. Which series is it in?`, `≈ ${num(lambda, 0)} nm (${["Lyman", "Balmer", "Paschen"][n1 - 1]} series)`, ["// Eₙ = −13.6/n² eV", `ΔE = 13.6(1/${n1 * n1} − 1/${n2 * n2}) = ${num(dE, 3)} eV`, "// λ = hc/ΔE with hc = 1240 eV nm", `λ = 1240/${num(dE, 3)}`, `∴ λ ≈ ${num(lambda, 0)} nm, ${["Lyman", "Balmer", "Paschen"][n1 - 1]} series`], 3);
  }
  for (let n = 1; n <= 5; n++) {
    b.mcq("Structure of Atom", `Find the energy of the electron in the n = ${n} orbit of hydrogen.`, `${num(-13.6 / (n * n), 2)} eV`.replace("-", "−"), [`${num(-13.6 / n, 2)} eV`.replace("-", "−"), `${num(13.6 / (n * n), 2)} eV`, `${num(-13.6 * n * n, 2)} eV`.replace("-", "−"), `${num(-13.6 / (n * n) - 1, 2)} eV`.replace("-", "−")], `Eₙ = −13.6/n² eV.`);
    b.mcq("Structure of Atom", `How many orbitals are there in the shell n = ${n}?`, String(n * n), [String(2 * n * n), String(n), String(2 * n), String(n * n + 1)].filter(x => x !== String(n * n)), `A shell has n² orbitals.`);
    b.mcq("Structure of Atom", `What is the maximum number of electrons in the shell n = ${n}?`, String(2 * n * n), [String(n * n), String(8), String(2 * n), String(4 * n)].filter(x => x !== String(2 * n * n)), `2n² = ${2 * n * n}.`);
  }
  for (const [label, n, l] of [["1s", 1, 0], ["2s", 2, 0], ["2p", 2, 1], ["3s", 3, 0], ["3p", 3, 1], ["3d", 3, 2], ["4s", 4, 0], ["4p", 4, 1], ["4d", 4, 2], ["4f", 4, 3], ["5s", 5, 0], ["5p", 5, 1]] as const) {
    b.mcq("Structure of Atom", `What are the values of n and l for a ${label} orbital?`, `n = ${n}, l = ${l}`, [`n = ${n}, l = ${l + 1}`, `n = ${l + 1}, l = ${n}`, `n = ${n + 1}, l = ${l}`, `n = ${n}, l = ${Math.max(0, l - 1) === l ? l + 2 : l - 1}`], `${label}: n = ${n}; s, p, d, f have l = 0, 1, 2, 3.`);
    b.mcq("Structure of Atom", `How many radial nodes does a ${label} orbital have?`, String(n - l - 1), [String(n - l), String(l), String(n - 1), String(n - l + 1)].filter(x => x !== String(n - l - 1)), `Radial nodes = n − l − 1 = ${n - l - 1}.`);
  }
  // Redox: oxidation numbers
  for (const [species, el, ox] of OXIDATION) b.mcq("Redox Reactions", `What is the oxidation number of ${el} in ${species}?`, signed(ox), ["+7", "+6", "+5", "+4", "+3", "+2", "+1", "−1", "−2", "−3", "−4"].filter(x => x !== signed(ox)).slice(0, 6).sort(() => r() - 0.5), `Using O = −2, H = +1 (−1 in metal hydrides), and the overall charge, ${el} is ${signed(ox)}.`);
  // Gases (UP, ISC)
  twice(b, 45, () => {
    const n = pick(r, [0.5, 1, 2, 4]), T = pick(r, [273, 300, 350, 400, 500]), V = pick(r, [5, 10, 20, 24.6, 50]); const P = n * 0.0821 * T / V;
    return { ch: "States of Matter: Gases and Liquids", q: `Find the pressure of ${n} mol of an ideal gas in ${V} L at ${T} K. (R = 0.0821 L atm K⁻¹ mol⁻¹)`, a: `${num(P, 2)} atm`, steps: ["// PV = nRT", `P = nRT/V = ${n} × 0.0821 × ${T}/${V}`, `∴ P ≈ ${num(P, 2)} atm`], wrong: [`${num(P * 2, 2)} atm`, `${num(P / 2, 2)} atm`, `${num(n * T / V, 2)} atm`, `${num(P * 10, 2)} atm`], why: `P = nRT/V ≈ ${num(P, 2)} atm.` };
  });
  // Thermodynamics
  twice(b, 60, () => {
    const dH = pick(r, [-80, -50, -30, -10, 10, 20, 40, 60]), dS = pick(r, [-100, -50, -20, 20, 50, 100, 150]), T = pick(r, [200, 298, 300, 400, 500, 1000]); const dG = dH - T * dS / 1000;
    return { ch: "Thermodynamics", q: `For a reaction ΔH = ${num(dH)} kJ mol⁻¹ and ΔS = ${num(dS)} J K⁻¹ mol⁻¹. Find ΔG at ${T} K and say whether it is spontaneous.`, a: `ΔG = ${num(dG, 1)} kJ mol⁻¹, ${dG < 0 ? "spontaneous" : dG > 0 ? "not spontaneous" : "at equilibrium"}`, steps: ["// ΔG = ΔH − TΔS (convert ΔS to kJ)", `ΔG = ${num(dH)} − ${T} × (${num(dS)}/1000)`, `ΔG = ${num(dG, 1)} kJ mol⁻¹`, `∴ ${dG < 0 ? "ΔG < 0: spontaneous" : dG > 0 ? "ΔG > 0: not spontaneous" : "ΔG = 0: at equilibrium"}`], wrong: [`ΔG = ${num(dH + T * dS / 1000, 1)} kJ mol⁻¹, ${dH + T * dS / 1000 < 0 ? "spontaneous" : "not spontaneous"}`, `ΔG = ${num(dH - T * dS, 1)} kJ mol⁻¹, ${dH - T * dS < 0 ? "spontaneous" : "not spontaneous"}`, `ΔG = ${num(dG, 1)} kJ mol⁻¹, ${dG < 0 ? "not spontaneous" : "spontaneous"}`, `ΔG = ${num(-dG, 1)} kJ mol⁻¹, ${-dG < 0 ? "spontaneous" : "not spontaneous"}`], why: `ΔG = ΔH − TΔS = ${num(dG, 1)} kJ mol⁻¹.` };
  });
  // Equilibrium: pH of strong acids and bases
  for (let p = 1; p <= 6; p++) {
    b.mcq("Equilibrium", `What is the pH of 10⁻${"⁰¹²³⁴⁵⁶⁷⁸⁹"[p]} M HCl?`, String(p), [String(14 - p), String(p + 1), String(7), String(-p)].map(x => x.replace("-", "−")), `[H⁺] = 10⁻${p} M, so pH = ${p}.`);
    b.mcq("Equilibrium", `What is the pH of 10⁻${"⁰¹²³⁴⁵⁶⁷⁸⁹"[p]} M NaOH?`, String(14 - p), [String(p), String(14 - p - 1), String(7), String(14 + p)], `pOH = ${p}, so pH = 14 − ${p} = ${14 - p}.`);
  }
  twice(b, 40, () => {
    const N2 = pick(r, [0.1, 0.2, 0.5, 1]), H2 = pick(r, [0.1, 0.2, 0.5, 1]), NH3 = pick(r, [0.1, 0.2, 0.4, 1]); const K = NH3 * NH3 / (N2 * H2 ** 3);
    return { ch: "Equilibrium", q: `For N₂ + 3H₂ ⇌ 2NH₃ at equilibrium, [N₂] = ${N2} M, [H₂] = ${H2} M and [NH₃] = ${NH3} M. Find Kc.`, a: num(K, 3), steps: ["// Kc = [NH₃]²/([N₂][H₂]³)", `Kc = (${NH3})²/(${N2} × (${H2})³)`, `∴ Kc = ${num(K, 3)}`], wrong: [num(NH3 / (N2 * H2), 3), num(NH3 * NH3 / (N2 * H2), 3), num(K * 2, 3), num(1 / K, 4)].filter(x => x !== num(K, 3)), why: `Kc = [NH₃]²/([N₂][H₂]³) = ${num(K, 3)}.` };
  });
  // Bonding: VSEPR shapes and hybridisation
  const SHAPES: [string, string, string][] = [["BeCl₂", "Linear", "sp"], ["CO₂", "Linear", "sp"], ["BF₃", "Trigonal planar", "sp²"], ["SO₃", "Trigonal planar", "sp²"], ["CH₄", "Tetrahedral", "sp³"], ["CCl₄", "Tetrahedral", "sp³"], ["NH₃", "Trigonal pyramidal", "sp³"], ["H₂O", "Bent (V-shaped)", "sp³"], ["PCl₅", "Trigonal bipyramidal", "sp³d"], ["SF₆", "Octahedral", "sp³d²"], ["SF₄", "See-saw", "sp³d"], ["ClF₃", "T-shaped", "sp³d"], ["XeF₂", "Linear", "sp³d"], ["XeF₄", "Square planar", "sp³d²"], ["NH₄⁺", "Tetrahedral", "sp³"], ["H₃O⁺", "Trigonal pyramidal", "sp³"], ["IF₅", "Square pyramidal", "sp³d²"], ["C₂H₄ (each C)", "Trigonal planar", "sp²"], ["C₂H₂ (each C)", "Linear", "sp"]];
  const shapes = [...new Set(SHAPES.map(s => s[1]))], hybrids = [...new Set(SHAPES.map(s => s[2]))];
  for (const [m, shape, hyb] of SHAPES) {
    b.mcq("Chemical Bonding and Molecular Structure", `What is the shape of ${m}?`, shape, shuffle(r, shapes.filter(x => x !== shape)), `By VSEPR theory, ${m} is ${shape.toLowerCase()}.`);
    b.mcq("Chemical Bonding and Molecular Structure", `What is the hybridisation of the central atom in ${m}?`, hyb, shuffle(r, hybrids.filter(x => x !== hyb)), `${m}: ${hyb}, giving a ${shape.toLowerCase()} shape.`);
    b.bank("Chemical Bonding and Molecular Structure", `State the hybridisation and shape of ${m}.`, `${hyb}; ${shape.toLowerCase()}.`, 1);
  }
  for (const [m, e] of [["H₂", 2], ["He₂⁺", 3], ["Li₂", 6], ["B₂", 10], ["C₂", 12], ["N₂", 14], ["N₂⁺", 13], ["O₂", 16], ["O₂⁺", 15], ["O₂⁻", 17], ["O₂²⁻", 18], ["F₂", 18]] as const) {
    // Bond orders by molecular orbital theory, hand-checked.
    const order: Record<string, number> = { "H₂": 1, "He₂⁺": 0.5, "Li₂": 1, "B₂": 1, "C₂": 2, "N₂": 3, "N₂⁺": 2.5, "O₂": 2, "O₂⁺": 2.5, "O₂⁻": 1.5, "O₂²⁻": 1, "F₂": 1 };
    const bo = order[m];
    b.mcq("Chemical Bonding and Molecular Structure", `What is the bond order of ${m} (${e} electrons) by molecular orbital theory?`, num(bo, 1), ["0.5", "1", "1.5", "2", "2.5", "3"].filter(x => x !== num(bo, 1)), `Bond order = ½(bonding − antibonding electrons) = ${num(bo, 1)}.`);
  }
  // Periodicity: electron configurations up to Z = 30 (Cr and Cu exceptions)
  const CONFIG: Record<number, string> = { 19: "[Ar] 4s¹", 20: "[Ar] 4s²", 21: "[Ar] 3d¹ 4s²", 22: "[Ar] 3d² 4s²", 23: "[Ar] 3d³ 4s²", 24: "[Ar] 3d⁵ 4s¹", 25: "[Ar] 3d⁵ 4s²", 26: "[Ar] 3d⁶ 4s²", 27: "[Ar] 3d⁷ 4s²", 28: "[Ar] 3d⁸ 4s²", 29: "[Ar] 3d¹⁰ 4s¹", 30: "[Ar] 3d¹⁰ 4s²" };
  for (let z = 19; z <= 30; z++) b.mcq("Classification of Elements and Periodicity", `Write the electronic configuration of ${ELEMENTS[z - 1]} (Z = ${z}).`, CONFIG[z], shuffle(r, Object.values(CONFIG).filter(x => x !== CONFIG[z])).slice(0, 3), `${ELEMENTS[z - 1]}: ${CONFIG[z]}${z === 24 || z === 29 ? " (half-filled or full d subshell is extra stable)" : ""}.`);
}
