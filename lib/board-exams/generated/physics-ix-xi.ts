import { Bank, int, num, pick, sci, twice, type Rand } from "./util";

/* Generated Physics for Class 9 and Class 11 (2026-12-07): numericals computed from their own values. g = 10 m/s² where stated. */
export function physicsNine(b: Bank, r: Rand) {
  // Motion: equations of motion
  twice(b, 90, () => {
    const u = pick(r, [0, 0, 2, 4, 5, 10]), a = pick(r, [1, 2, 3, 4, 5]), t = pick(r, [2, 3, 4, 5, 6, 8, 10]); const v = u + a * t, s = u * t + a * t * t / 2;
    const ask = pick(r, ["v", "s", "a"] as const);
    if (ask === "v") return { ch: "Motion", q: `A body starts with ${u} m/s and accelerates uniformly at ${a} m/s² for ${t} s. Find its final velocity.`, a: `${v} m/s`, steps: ["// First equation of motion", "v = u + at", `v = ${u} + ${a} × ${t}`, `∴ v = ${v} m/s`], wrong: [`${a * t} m/s`, `${u + a + t} m/s`, `${v * 2} m/s`, `${s} m/s`].filter(x => x !== `${v} m/s`), why: `v = u + at = ${v} m/s.` };
    if (ask === "s") return { ch: "Motion", q: `A car moving at ${u} m/s accelerates at ${a} m/s² for ${t} s. How far does it travel in this time?`, a: `${num(s)} m`, steps: ["// Second equation of motion", "s = ut + ½at²", `s = ${u} × ${t} + ½ × ${a} × ${t}²`, `∴ s = ${num(s)} m`], wrong: [`${num(u * t + a * t * t)} m`, `${num(a * t * t / 2)} m`, `${num(v * t)} m`, `${num(s + u)} m`].filter(x => x !== `${num(s)} m`), why: `s = ut + ½at² = ${num(s)} m.` };
    return { ch: "Motion", q: `The velocity of a body changes from ${u} m/s to ${v} m/s in ${t} s. Find its acceleration.`, a: `${a} m/s²`, steps: ["// a = (v − u)/t", `a = (${v} − ${u})/${t}`, `∴ a = ${a} m/s²`], wrong: [`${num(v / t)} m/s²`, `${num((v + u) / t)} m/s²`, `${a * 2} m/s²`, `${v - u} m/s²`].filter(x => x !== `${a} m/s²`), why: `a = (v − u)/t = ${a} m/s².` };
  });
  twice(b, 40, () => {
    const u = pick(r, [10, 15, 20, 25, 30]), a = pick(r, [2, 2.5, 5]); const s = u * u / (2 * a); const t = u / a;
    return { ch: "Motion", q: `A car moving at ${u} m/s is brought to rest by brakes giving a retardation of ${a} m/s². Find the stopping distance and time.`, a: `${num(s)} m in ${num(t)} s`, steps: ["// Third equation with v = 0 and acceleration −a", "0 = u² − 2as", `s = u²/2a = ${u * u}/${2 * a} = ${num(s)} m`, "// Time from v = u − at", `∴ t = u/a = ${num(t)} s`], wrong: [`${num(s * 2)} m in ${num(t)} s`, `${num(u * u / a)} m in ${num(t * 2)} s`, `${num(s)} m in ${num(t / 2)} s`, `${num(u * t)} m in ${num(t)} s`], why: `s = u²/2a = ${num(s)} m and t = u/a = ${num(t)} s.` };
  });
  // Force and laws of motion
  twice(b, 70, () => {
    const m = pick(r, [0.5, 1, 2, 5, 10, 20, 50, 100, 1000]), a = pick(r, [0.5, 1, 2, 3, 4, 5]); const F = m * a;
    return { ch: "Force and Laws of Motion", q: `What force is needed to give a mass of ${m} kg an acceleration of ${a} m/s²?`, a: `${num(F)} N`, steps: ["// Newton's second law", "F = ma", `F = ${m} × ${a}`, `∴ F = ${num(F)} N`], wrong: [`${num(m / a)} N`, `${num(m + a)} N`, `${num(F * 10)} N`, `${num(F / 2)} N`].filter(x => x !== `${num(F)} N`), why: `F = ma = ${num(F)} N.` };
  });
  twice(b, 45, () => {
    const m1 = pick(r, [0.01, 0.02, 0.05]), v1 = pick(r, [100, 200, 250, 400, 500]), m2 = pick(r, [2, 4, 5, 10]); const v2 = m1 * v1 / m2;
    return { ch: "Force and Laws of Motion", q: `A bullet of mass ${m1 * 1000} g is fired at ${v1} m/s from a gun of mass ${m2} kg. Find the recoil velocity of the gun.`, a: `${num(v2, 3)} m/s backwards`, steps: ["// Conservation of momentum: total momentum before firing = 0", `m₁v₁ + m₂v₂ = 0`, `${m1} × ${v1} + ${m2} × v₂ = 0`, `v₂ = −${num(m1 * v1)}/${m2}`, `∴ v₂ = ${num(v2, 3)} m/s, opposite to the bullet`], wrong: [`${num(v1 / m2)} m/s backwards`, `${num(m1 * v1 * m2)} m/s backwards`, `${num(v2 * 10, 3)} m/s backwards`, `${num(v2, 3)} m/s forwards`], why: `m₂v₂ = −m₁v₁, so v₂ = ${num(v2, 3)} m/s backwards.` };
  });
  // Gravitation
  twice(b, 45, () => {
    const m = pick(r, [6, 12, 15, 30, 45, 60, 75, 90]); const W = m * 9.8, Wm = W / 6;
    return { ch: "Gravitation", q: `A body has a mass of ${m} kg. Find its weight on the Earth (g = 9.8 m/s²) and on the Moon (one-sixth of g).`, a: `${num(W)} N on the Earth, ${num(Wm)} N on the Moon`, steps: ["// W = mg", `W_earth = ${m} × 9.8 = ${num(W)} N`, "// The Moon's gravity is one-sixth", `∴ W_moon = ${num(W)}/6 = ${num(Wm)} N; the mass stays ${m} kg`], wrong: [`${m} N on the Earth, ${num(m / 6)} N on the Moon`, `${num(W)} N on the Earth, ${num(W)} N on the Moon`, `${num(W)} N on the Earth, ${num(W * 6)} N on the Moon`, `${num(Wm)} N on the Earth, ${num(W)} N on the Moon`], why: `W = mg; the Moon's g is one-sixth of the Earth's.` };
  });
  twice(b, 40, () => {
    const h = pick(r, [5, 20, 45, 80, 125, 180]); const t = Math.sqrt(2 * h / 10), v = 10 * t;
    return { ch: "Gravitation", q: `A stone is dropped from a height of ${h} m. Find the time it takes to reach the ground and its speed on impact. (g = 10 m/s²)`, a: `${num(t)} s, ${num(v)} m/s`, steps: ["// s = ½gt² with u = 0", `${h} = ½ × 10 × t²`, `t = √(${2 * h}/10) = ${num(t)} s`, "// v = gt", `∴ v = 10 × ${num(t)} = ${num(v)} m/s`], wrong: [`${num(t * 2)} s, ${num(v)} m/s`, `${num(t)} s, ${num(v * 2)} m/s`, `${num(h / 10)} s, ${num(h)} m/s`, `${num(t / 2)} s, ${num(v / 2)} m/s`], why: `t = √(2h/g) = ${num(t)} s; v = gt = ${num(v)} m/s.` };
  });
  // Fluids
  twice(b, 45, () => {
    const F = pick(r, [100, 200, 500, 600, 800, 1000, 1500]), A = pick(r, [0.01, 0.02, 0.05, 0.1, 0.2, 0.5]); const P = F / A;
    return { ch: "Fluids: Pressure and Upthrust", q: `A force of ${F} N acts on an area of ${A} m². Find the pressure.`, a: `${num(P)} Pa`, steps: ["// Pressure = thrust/area", `P = ${F}/${A}`, `∴ P = ${num(P)} Pa`], wrong: [`${num(F * A)} Pa`, `${num(A / F, 5)} Pa`, `${num(P / 10)} Pa`, `${num(P * 2)} Pa`], why: `P = F/A = ${num(P)} Pa.` };
  });
  twice(b, 35, () => {
    const mAir = pick(r, [200, 300, 400, 500, 600, 800]), loss = pick(r, [20, 40, 50, 80, 100, 200]); if (loss >= mAir) return null; const rd = mAir / loss;
    return { ch: "Fluids: Pressure and Upthrust", q: `A solid weighs ${mAir} gf in air and ${mAir - loss} gf when fully immersed in water. Find the upthrust and the relative density of the solid.`, a: `Upthrust ${loss} gf, RD ${num(rd)}`, steps: ["// Upthrust = loss in weight", `Upthrust = ${mAir} − ${mAir - loss} = ${loss} gf`, "// RD = weight in air / loss of weight in water", `∴ RD = ${mAir}/${loss} = ${num(rd)}`], wrong: [`Upthrust ${mAir - loss} gf, RD ${num(mAir / (mAir - loss))}`, `Upthrust ${loss} gf, RD ${num(loss / mAir, 3)}`, `Upthrust ${mAir} gf, RD ${num(rd)}`, `Upthrust ${loss} gf, RD ${num(rd + 1)}`], why: `Upthrust = loss of weight = ${loss} gf; RD = ${num(rd)}.` };
  });
  for (const [h, rho] of [[2, 1000], [5, 1000], [10, 1000], [20, 1000], [0.76, 13600], [1, 13600], [3, 800], [4, 1030]] as const) {
    const P = h * rho * 10;
    b.mcq("Fluids: Pressure and Upthrust", `Find the pressure due to a liquid column ${h} m deep of density ${rho} kg/m³. (g = 10 m/s²)`, `${num(P)} Pa`, [`${num(h * rho)} Pa`, `${num(P / 10)} Pa`, `${num(P * 2)} Pa`, `${num(rho / h)} Pa`], `P = hρg = ${h} × ${rho} × 10 = ${num(P)} Pa.`);
  }
  // Work and energy
  twice(b, 90, () => {
    const kind = pick(r, ["W", "KE", "PE", "P"] as const);
    if (kind === "W") { const F = pick(r, [5, 10, 20, 25, 40, 50, 100]), s = pick(r, [2, 3, 4, 5, 8, 10, 20]); const W = F * s; return { ch: "Work and Energy", q: `A force of ${F} N moves a body ${s} m in its own direction. Find the work done.`, a: `${W} J`, steps: ["// W = F × s", `W = ${F} × ${s}`, `∴ W = ${W} J`], wrong: [`${num(F / s)} J`, `${F + s} J`, `${W * 2} J`, `${num(W / 2)} J`], why: `W = Fs = ${W} J.` }; }
    if (kind === "KE") { const m = pick(r, [0.5, 1, 2, 4, 5, 10, 20, 50]), v = pick(r, [2, 3, 4, 5, 6, 10, 20]); const KE = m * v * v / 2; return { ch: "Work and Energy", q: `Find the kinetic energy of a ${m} kg body moving at ${v} m/s.`, a: `${num(KE)} J`, steps: ["// KE = ½mv²", `KE = ½ × ${m} × ${v}²`, `∴ KE = ${num(KE)} J`], wrong: [`${num(m * v)} J`, `${num(m * v * v)} J`, `${num(m * v / 2)} J`, `${num(KE * 4)} J`], why: `KE = ½mv² = ${num(KE)} J.` }; }
    if (kind === "PE") { const m = pick(r, [1, 2, 5, 10, 20, 40, 50]), h = pick(r, [2, 3, 5, 10, 15, 20]); const PE = m * 10 * h; return { ch: "Work and Energy", q: `Find the potential energy of a ${m} kg mass raised to a height of ${h} m. (g = 10 m/s²)`, a: `${PE} J`, steps: ["// PE = mgh", `PE = ${m} × 10 × ${h}`, `∴ PE = ${PE} J`], wrong: [`${m * h} J`, `${num(PE / 2)} J`, `${m * 10 + h} J`, `${PE * 10} J`], why: `PE = mgh = ${PE} J.` }; }
    const W = pick(r, [500, 1000, 1200, 2400, 3000, 6000]), t = pick(r, [5, 10, 20, 30, 60]); const P = W / t; return { ch: "Work and Energy", q: `A machine does ${W} J of work in ${t} s. Find its power.`, a: `${num(P)} W`, steps: ["// P = W/t", `P = ${W}/${t}`, `∴ P = ${num(P)} W`], wrong: [`${W * t} W`, `${num(t / W, 4)} W`, `${num(P * 2)} W`, `${W - t} W`], why: `P = W/t = ${num(P)} W.` };
  });
  twice(b, 35, () => {
    const watt = pick(r, [40, 60, 100, 200, 500, 1000, 1500, 2000]), hours = pick(r, [2, 4, 5, 6, 8, 10]), days = pick(r, [10, 15, 30]); const kwh = watt * hours * days / 1000;
    return { ch: "Work and Energy", q: `A ${watt} W appliance is used for ${hours} hours a day for ${days} days. How many units (kWh) of energy does it use?`, a: `${num(kwh)} kWh`, steps: ["// Energy = power × time", `= ${watt}/1000 kW × ${hours} h × ${days}`, `∴ Energy = ${num(kwh)} kWh (units)`], wrong: [`${num(watt * hours * days)} kWh`, `${num(kwh / days)} kWh`, `${num(kwh * 10)} kWh`, `${num(watt * hours / 1000)} kWh`], why: `${num(watt / 1000)} kW × ${hours * days} h = ${num(kwh)} kWh.` };
  });
  // Sound
  twice(b, 70, () => {
    const ask = pick(r, ["v", "l", "echo"] as const);
    if (ask === "echo") { const v = pick(r, [330, 340, 344, 1500]), t = pick(r, [0.5, 1, 1.5, 2, 3, 4]); const d = v * t / 2; return { ch: "Sound", q: `A sound is reflected from a ${v === 1500 ? "sea bed" : "cliff"} and the echo is heard after ${t} s. If sound travels at ${v} m/s, how far is the ${v === 1500 ? "sea bed" : "cliff"}?`, a: `${num(d)} m`, steps: ["// The sound travels there and back: 2d = vt", `2d = ${v} × ${t}`, `∴ d = ${num(d)} m`], wrong: [`${num(v * t)} m`, `${num(d / 2)} m`, `${num(v / t)} m`, `${num(d + v)} m`], why: `2d = vt, so d = ${num(d)} m.` }; }
    const f = pick(r, [100, 200, 220, 256, 340, 440, 500, 1000, 2000]), l = pick(r, [0.17, 0.5, 0.68, 0.75, 1, 1.5, 2]); const v = f * l;
    if (ask === "v") return { ch: "Sound", q: `A sound wave has a frequency of ${f} Hz and a wavelength of ${l} m. Find its speed.`, a: `${num(v)} m/s`, steps: ["// v = fλ", `v = ${f} × ${l}`, `∴ v = ${num(v)} m/s`], wrong: [`${num(f / l)} m/s`, `${num(l / f, 5)} m/s`, `${num(v * 2)} m/s`, `${num(f + l)} m/s`], why: `v = fλ = ${num(v)} m/s.` };
    return { ch: "Sound", q: `Sound travels at ${num(v)} m/s. Find the wavelength of a note of frequency ${f} Hz.`, a: `${l} m`, steps: ["// λ = v/f", `λ = ${num(v)}/${f}`, `∴ λ = ${l} m`], wrong: [`${num(v * f)} m`, `${num(f / v, 4)} m`, `${num(l * 2)} m`, `${num(l / 2, 3)} m`], why: `λ = v/f = ${l} m.` };
  });
  for (const f of [10, 15, 18, 25, 50, 200, 1000, 5000, 18000, 20000, 25000, 40000, 50000, 100000]) {
    const kind = f < 20 ? "Infrasound" : f > 20000 ? "Ultrasound" : "Audible sound";
    b.mcq("Sound", `A sound has a frequency of ${f.toLocaleString("en-IN")} Hz. What kind of sound is it?`, kind, ["Infrasound", "Ultrasound", "Audible sound", "Electromagnetic wave"], `Audible range: 20 Hz to 20 kHz; below is infrasound, above is ultrasound.`);
  }
  // ICSE: plane mirrors and simple circuits
  for (const angle of [30, 36, 40, 45, 60, 72, 90, 120, 180]) {
    const images = 360 / angle - 1;
    b.mcq("Light: Reflection at Plane Surfaces", `How many images are formed by two plane mirrors inclined at ${angle}°?`, String(images), [String(images + 1), String(images - 1 < 0 ? 2 : images - 1), String(360 / angle), String(images * 2)].filter(x => x !== String(images)), `n = 360°/θ − 1 = ${360 / angle} − 1 = ${images}.`);
  }
  twice(b, 30, () => {
    const V = pick(r, [1.5, 3, 6, 9, 12, 24]), R = pick(r, [2, 3, 4, 6, 10, 12]); const I = V / R;
    return { ch: "Current Electricity and Magnetism", q: `A ${V} V battery is connected across a ${R} Ω resistor. What current flows?`, a: `${num(I, 3)} A`, steps: ["// Ohm's law: I = V/R", `I = ${V}/${R}`, `∴ I = ${num(I, 3)} A`], wrong: [`${num(V * R)} A`, `${num(R / V, 3)} A`, `${num(I * 2, 3)} A`, `${num(V + R)} A`], why: `I = V/R = ${num(I, 3)} A.` };
  });
  // ICSE: heat
  for (const c of [-40, -10, 0, 25, 27, 37, 100, 127, 227, 273]) b.mcq("Heat and Energy", `Convert ${c} °C to kelvin.`, `${c + 273} K`, [`${c - 273} K`, `${c} K`, `${c + 373} K`, `${c + 173} K`], `T(K) = t(°C) + 273 = ${c + 273} K.`);
}

export function physicsEleven(b: Bank, r: Rand) {
  // Units and measurements: percentage error
  twice(b, 30, () => {
    const [p, q, s] = [int(r, 1, 3), int(r, 1, 3), int(r, 1, 2)]; const ea = pick(r, [1, 2, 3]), eb = pick(r, [1, 2]), ec = pick(r, [1, 2, 3]); const total = p * ea + q * eb + s * ec;
    return { ch: "Units and Measurements", q: `A quantity Z = A^${p} B^${q} / C^${s}. The percentage errors in A, B and C are ${ea}%, ${eb}% and ${ec}%. Find the maximum percentage error in Z.`, a: `${total}%`, steps: ["// Percentage errors add, multiplied by the powers", `ΔZ/Z = ${p}(ΔA/A) + ${q}(ΔB/B) + ${s}(ΔC/C)`, `= ${p} × ${ea} + ${q} × ${eb} + ${s} × ${ec}`, `∴ ${total}%`], wrong: [`${ea + eb + ec}%`, `${p * ea + q * eb - s * ec}%`, `${total * 2}%`, `${Math.max(ea, eb, ec)}%`].filter(x => x !== `${total}%`), why: `Errors add with powers: ${total}%.` };
  });
  // Kinematics
  twice(b, 60, () => {
    const u = pick(r, [10, 15, 20, 25, 30, 40, 50]); const H = u * u / 20, T = 2 * u / 10;
    return { ch: "Motion in a Straight Line", q: `A ball is thrown vertically upward at ${u} m/s. Find the maximum height and the total time of flight. (g = 10 m/s²)`, a: `H = ${num(H)} m, T = ${num(T)} s`, steps: ["// At the top v = 0: v² = u² − 2gH", `H = u²/2g = ${u * u}/20 = ${num(H)} m`, "// Time up = u/g; time down is the same", `∴ T = 2u/g = ${num(T)} s`], wrong: [`H = ${num(H * 2)} m, T = ${num(T)} s`, `H = ${num(H)} m, T = ${num(T / 2)} s`, `H = ${num(u * u / 10)} m, T = ${num(T * 2)} s`, `H = ${num(u)} m, T = ${num(u / 10)} s`], why: `H = u²/2g = ${num(H)} m; T = 2u/g = ${num(T)} s.` };
  });
  // Projectiles at 30, 45, 60 degrees (exact values)
  twice(b, 80, () => {
    const u = pick(r, [10, 20, 30, 40, 50]), angle = pick(r, [30, 45, 60] as const);
    const sin = { 30: 0.5, 45: Math.SQRT1_2, 60: Math.sqrt(3) / 2 }[angle], sin2 = { 30: Math.sqrt(3) / 2, 45: 1, 60: Math.sqrt(3) / 2 }[angle];
    const R = u * u * sin2 / 10, H = u * u * sin * sin / 20, T = 2 * u * sin / 10; const ask = pick(r, ["R", "H", "T"] as const);
    if (ask === "R") return { ch: "Motion in a Plane", q: `A projectile is fired at ${u} m/s at ${angle}° to the horizontal. Find its horizontal range. (g = 10 m/s²)`, a: `${num(R, 1)} m`, steps: ["// R = u² sin 2θ / g", `R = ${u * u} × sin ${2 * angle}° / 10`, `∴ R ≈ ${num(R, 1)} m`], wrong: [`${num(R / 2, 1)} m`, `${num(u * u / 10, 1)} m`, `${num(H, 1)} m`, `${num(R * 2, 1)} m`].filter(x => x !== `${num(R, 1)} m`), why: `R = u² sin 2θ/g ≈ ${num(R, 1)} m.` };
    if (ask === "H") return { ch: "Motion in a Plane", q: `A ball is projected at ${u} m/s at ${angle}° to the horizontal. Find its maximum height. (g = 10 m/s²)`, a: `${num(H, 1)} m`, steps: ["// H = u² sin²θ / 2g", `H = ${u * u} × sin²${angle}° / 20`, `∴ H ≈ ${num(H, 1)} m`], wrong: [`${num(H * 2, 1)} m`, `${num(u * u / 20, 1)} m`, `${num(R, 1)} m`, `${num(H / 2, 1)} m`].filter(x => x !== `${num(H, 1)} m`), why: `H = u² sin²θ/2g ≈ ${num(H, 1)} m.` };
    return { ch: "Motion in a Plane", q: `A stone is thrown at ${u} m/s at ${angle}° to the horizontal. Find its time of flight. (g = 10 m/s²)`, a: `${num(T, 2)} s`, steps: ["// T = 2u sin θ / g", `T = 2 × ${u} × sin ${angle}° / 10`, `∴ T ≈ ${num(T, 2)} s`], wrong: [`${num(T / 2, 2)} s`, `${num(2 * u / 10, 2)} s`, `${num(T * 2, 2)} s`, `${num(u / 10, 2)} s`].filter(x => x !== `${num(T, 2)} s`), why: `T = 2u sin θ/g ≈ ${num(T, 2)} s.` };
  });
  twice(b, 40, () => {
    const m = pick(r, [0.5, 1, 2, 5]), v = pick(r, [2, 4, 5, 10]), rad = pick(r, [0.5, 1, 2, 4, 5]); const F = m * v * v / rad;
    return { ch: "Motion in a Plane", q: `A ${m} kg stone tied to a string moves in a horizontal circle of radius ${rad} m at ${v} m/s. Find the centripetal force.`, a: `${num(F)} N`, steps: ["// F = mv²/r", `F = ${m} × ${v}² / ${rad}`, `∴ F = ${num(F)} N`], wrong: [`${num(m * v / rad)} N`, `${num(m * v * v * rad)} N`, `${num(F / 2)} N`, `${num(m * v * v)} N`].filter(x => x !== `${num(F)} N`), why: `F = mv²/r = ${num(F)} N.` };
  });
  // Laws of motion: friction and lifts
  twice(b, 50, () => {
    const m = pick(r, [2, 5, 10, 20, 50]), mu = pick(r, [0.1, 0.2, 0.25, 0.3, 0.4, 0.5]); const f = mu * m * 10;
    return { ch: "Laws of Motion", q: `A ${m} kg block rests on a horizontal floor with μ = ${mu}. What horizontal force is needed just to start it moving? (g = 10 m/s²)`, a: `${num(f)} N`, steps: ["// Limiting friction f = μN, N = mg", `N = ${m} × 10 = ${m * 10} N`, `f = ${mu} × ${m * 10}`, `∴ F = ${num(f)} N`], wrong: [`${num(m * 10)} N`, `${num(mu * m)} N`, `${num(f * 2)} N`, `${num(m * 10 / mu)} N`], why: `F = μmg = ${num(f)} N.` };
  });
  twice(b, 40, () => {
    const m = pick(r, [40, 50, 60, 70, 80]), a = pick(r, [1, 2, 2.5, 5]), up = pick(r, [true, false]); const R = m * (10 + (up ? a : -a));
    return { ch: "Laws of Motion", q: `A ${m} kg person stands in a lift accelerating ${up ? "upward" : "downward"} at ${a} m/s². Find the reading of the weighing scale (in newtons). (g = 10 m/s²)`, a: `${num(R)} N`, steps: ["// Apparent weight R = m(g ± a)", `R = ${m}(10 ${up ? "+" : "−"} ${a})`, `∴ R = ${num(R)} N`], wrong: [`${m * 10} N`, `${num(m * (10 + (up ? -a : a)))} N`, `${num(m * a)} N`, `${num(R * 2)} N`], why: `R = m(g ${up ? "+" : "−"} a) = ${num(R)} N.` };
  });
  // Work, energy, collisions
  twice(b, 60, () => {
    const m1 = pick(r, [1, 2, 3, 4, 5]), u1 = pick(r, [2, 3, 4, 6, 10]), m2 = pick(r, [1, 2, 3, 4, 5]); const v = m1 * u1 / (m1 + m2); const loss = 0.5 * m1 * u1 * u1 - 0.5 * (m1 + m2) * v * v;
    return { ch: "Work, Energy and Power", q: `A ${m1} kg ball moving at ${u1} m/s hits a ${m2} kg ball at rest and they stick together. Find their common velocity and the loss of kinetic energy.`, a: `v = ${num(v)} m/s, loss = ${num(loss)} J`, steps: ["// Momentum is conserved in every collision", `${m1} × ${u1} = (${m1} + ${m2})v`, `v = ${num(v)} m/s`, "// Kinetic energy before and after", `KE₁ = ${num(0.5 * m1 * u1 * u1)} J, KE₂ = ${num(0.5 * (m1 + m2) * v * v)} J`, `∴ Loss = ${num(loss)} J`], wrong: [`v = ${num(u1 / 2)} m/s, loss = 0 J`, `v = ${num(v)} m/s, loss = 0 J`, `v = ${num(m2 * u1 / (m1 + m2))} m/s, loss = ${num(loss)} J`, `v = ${num(v * 2)} m/s, loss = ${num(loss / 2)} J`], why: `Momentum gives v = ${num(v)} m/s; kinetic energy falls by ${num(loss)} J in this perfectly inelastic collision.` };
  });
  twice(b, 40, () => {
    const k = pick(r, [100, 200, 400, 500, 800, 1000]), x = pick(r, [0.02, 0.05, 0.1, 0.2]); const U = k * x * x / 2;
    return { ch: "Work, Energy and Power", q: `A spring of constant ${k} N/m is stretched by ${x * 100} cm. Find the energy stored in it.`, a: `${num(U, 3)} J`, steps: ["// U = ½kx²", `U = ½ × ${k} × (${x})²`, `∴ U = ${num(U, 3)} J`], wrong: [`${num(k * x, 3)} J`, `${num(k * x * x, 3)} J`, `${num(U * 100, 3)} J`, `${num(k * x / 2, 3)} J`], why: `U = ½kx² = ${num(U, 3)} J.` };
  });
  // Rotation
  for (const [body, I, f] of [["ring", "MR²", 1], ["disc", "½MR²", 0.5], ["solid sphere", "⅖MR²", 0.4], ["hollow sphere", "⅔MR²", 2 / 3]] as const) {
    for (const [M, R] of [[2, 0.5], [4, 0.5], [5, 0.2], [10, 0.1], [2, 1]] as const) {
      const val = f * M * R * R;
      b.mcq("System of Particles and Rotational Motion", `Find the moment of inertia of a ${body} of mass ${M} kg and radius ${R} m about its ${body.includes("sphere") ? "diameter" : "central axis"}.`, `${num(val, 3)} kg m²`, [`${num(M * R * R * (f === 1 ? 0.5 : 1), 3)} kg m²`, `${num(val * 2, 3)} kg m²`, `${num(M * R, 3)} kg m²`, `${num(val / 2, 4)} kg m²`].filter(x => x !== `${num(val, 3)} kg m²`), `I = ${I} = ${num(val, 3)} kg m².`);
    }
  }
  twice(b, 30, () => {
    const I1 = pick(r, [2, 3, 4, 5, 6]), w1 = pick(r, [2, 3, 4, 5]), I2 = pick(r, [1, 2, 3]); if (I2 >= I1) return null; const w2 = I1 * w1 / I2;
    return { ch: "System of Particles and Rotational Motion", q: `A skater spins at ${w1} rad/s with moment of inertia ${I1} kg m². She pulls in her arms, reducing it to ${I2} kg m². Find her new angular speed.`, a: `${num(w2)} rad/s`, steps: ["// Conservation of angular momentum: I₁ω₁ = I₂ω₂", `${I1} × ${w1} = ${I2} × ω₂`, `∴ ω₂ = ${num(w2)} rad/s`], wrong: [`${num(w1 * I2 / I1)} rad/s`, `${w1} rad/s`, `${num(w2 * 2)} rad/s`, `${num(I1 * w1)} rad/s`], why: `ω₂ = I₁ω₁/I₂ = ${num(w2)} rad/s.` };
  });
  // Gravitation
  twice(b, 30, () => {
    const k = pick(r, [2, 3, 4, 5, 10]); const ask = pick(r, ["dist", "mass"] as const);
    if (ask === "dist") return { ch: "Gravitation", q: `The distance between two masses is made ${k} times. What happens to the gravitational force between them?`, a: `It becomes 1/${k * k} of its value`, steps: ["// F ∝ 1/r²", `F′ = F/${k}²`, `∴ F′ = F/${k * k}`], wrong: [`It becomes 1/${k} of its value`, `It becomes ${k * k} times`, `It becomes ${k} times`, `It does not change`], why: `F ∝ 1/r², so it becomes 1/${k * k} as large.` };
    return { ch: "Gravitation", q: `Each of two masses is made ${k} times larger at the same distance. How does the gravitational force change?`, a: `It becomes ${k * k} times`, steps: ["// F ∝ m₁m₂", `F′ = ${k} × ${k} × F`, `∴ F′ = ${k * k}F`], wrong: [`It becomes ${k} times`, `It becomes 1/${k * k} of its value`, `It becomes ${2 * k} times`, `It does not change`], why: `F ∝ m₁m₂, so it becomes ${k * k} times.` };
  });
  // Solids and fluids
  twice(b, 45, () => {
    const F = pick(r, [100, 200, 500, 1000, 2000]), A = pick(r, [1, 2, 5]), L = pick(r, [1, 2, 3]), dL = pick(r, [0.1, 0.2, 0.5, 1]); const Y = (F / (A * 1e-6)) / (dL * 1e-3 / L);
    return { ch: "Mechanical Properties of Solids", q: `A wire ${L} m long with cross-section ${A} mm² stretches by ${dL} mm under a load of ${F} N. Find Young's modulus.`, a: `${sci(Y)} N/m²`, steps: ["// Y = (F/A)/(ΔL/L)", `Stress = ${F}/(${A} × 10⁻⁶) = ${sci(F / (A * 1e-6))} N/m²`, `Strain = ${dL} × 10⁻³/${L} = ${sci(dL * 1e-3 / L)}`, `∴ Y = ${sci(Y)} N/m²`], wrong: [sci(Y / 1000), sci(Y * 10), sci(F / (A * 1e-6)), sci(Y / L / L)].map(x => `${x} N/m²`), why: `Y = stress/strain = ${sci(Y)} N/m².` };
  });
  twice(b, 40, () => {
    const A1 = pick(r, [2, 4, 5, 10]), v1 = pick(r, [1, 2, 3, 4]), A2 = pick(r, [1, 2]); if (A2 >= A1) return null; const v2 = A1 * v1 / A2;
    return { ch: "Mechanical Properties of Fluids", q: `Water flows at ${v1} m/s through a pipe of cross-section ${A1} cm², which narrows to ${A2} cm². Find the speed in the narrow part.`, a: `${num(v2)} m/s`, steps: ["// Equation of continuity: A₁v₁ = A₂v₂", `${A1} × ${v1} = ${A2} × v₂`, `∴ v₂ = ${num(v2)} m/s`], wrong: [`${num(v1 * A2 / A1)} m/s`, `${v1} m/s`, `${num(v2 * 2)} m/s`, `${num(A1 + v1)} m/s`], why: `v₂ = A₁v₁/A₂ = ${num(v2)} m/s.` };
  });
  for (const h of [1.25, 5, 7.2, 20, 45, 80]) { const v = Math.sqrt(2 * 10 * h); b.mcq("Mechanical Properties of Fluids", `Water flows out of a small hole ${h} m below the surface of a tank. Find its speed of efflux. (g = 10 m/s²)`, `${num(v)} m/s`, [`${num(v * 2)} m/s`, `${num(10 * h)} m/s`, `${num(Math.sqrt(10 * h))} m/s`, `${num(v / 2)} m/s`], `Torricelli: v = √(2gh) = ${num(v)} m/s.`); }
  // Thermal properties
  twice(b, 50, () => {
    const L = pick(r, [1, 2, 5, 10, 20]), alpha = pick(r, [1.2e-5, 1.7e-5, 2.4e-5, 1.9e-5]), dT = pick(r, [20, 40, 50, 80, 100]); const dL = alpha * L * dT;
    const names = new Map([[1.2e-5, "steel"], [1.7e-5, "copper"], [2.4e-5, "aluminium"], [1.9e-5, "brass"]]);
    return { ch: "Thermal Properties of Matter", q: `A ${names.get(alpha)} rod ${L} m long (α = ${sci(alpha)} K⁻¹) is heated through ${dT} K. Find the increase in length.`, a: `${num(dL * 1000, 3)} mm`, steps: ["// ΔL = αLΔT", `ΔL = ${sci(alpha)} × ${L} × ${dT}`, `ΔL = ${sci(dL)} m`, `∴ ΔL = ${num(dL * 1000, 3)} mm`], wrong: [`${num(dL * 100, 3)} mm`, `${num(dL * 10000, 3)} mm`, `${num(dL * 3000, 3)} mm`, `${num(dL * 2000, 3)} mm`], why: `ΔL = αLΔT = ${num(dL * 1000, 3)} mm.` };
  });
  twice(b, 45, () => {
    const m = pick(r, [0.1, 0.2, 0.5, 1, 2]), c = pick(r, [4200, 900, 390, 130]), dT = pick(r, [10, 20, 25, 40, 50]); const Q = m * c * dT;
    const names = new Map([[4200, "water"], [900, "aluminium"], [390, "copper"], [130, "lead"]]);
    return { ch: "Thermal Properties of Matter", q: `How much heat raises ${m} kg of ${names.get(c)} (c = ${c} J kg⁻¹ K⁻¹) by ${dT} K?`, a: `${num(Q)} J`, steps: ["// Q = mcΔT", `Q = ${m} × ${c} × ${dT}`, `∴ Q = ${num(Q)} J`], wrong: [`${num(Q / 10)} J`, `${num(m * c)} J`, `${num(Q * 2)} J`, `${num(c * dT)} J`], why: `Q = mcΔT = ${num(Q)} J.` };
  });
  for (const c of [-40, 0, 10, 25, 37, 50, 100, 200]) b.mcq("Thermal Properties of Matter", `Convert ${c} °C to degrees Fahrenheit.`, `${num(c * 9 / 5 + 32)} °F`, [`${num(c * 5 / 9 + 32)} °F`, `${num(c + 32)} °F`, `${num(c * 9 / 5)} °F`, `${num(c * 9 / 5 + 32 + 10)} °F`].filter(x => x !== `${num(c * 9 / 5 + 32)} °F`), `F = (9/5)C + 32 = ${num(c * 9 / 5 + 32)} °F.`);
  // Thermodynamics: Carnot engine
  twice(b, 50, () => {
    const T1 = pick(r, [400, 500, 600, 800, 1000]), T2 = pick(r, [200, 250, 300, 400]); if (T2 >= T1) return null; const eta = 1 - T2 / T1; const Q = pick(r, [500, 1000, 2000]);
    return { ch: "Thermodynamics", q: `A Carnot engine works between ${T1} K and ${T2} K and absorbs ${Q} J of heat in each cycle. Find its efficiency and the work done per cycle.`, a: `${num(eta * 100, 1)}%, ${num(eta * Q)} J`, steps: ["// η = 1 − T₂/T₁", `η = 1 − ${T2}/${T1} = ${num(eta, 3)}`, "// W = ηQ₁", `∴ η = ${num(eta * 100, 1)}%, W = ${num(eta * Q)} J`], wrong: [`${num(T2 / T1 * 100, 1)}%, ${num(T2 / T1 * Q)} J`, `${num(eta * 100, 1)}%, ${Q} J`, `${num((1 - T1 / (T1 + T2)) * 100, 1)}%, ${num(eta * Q / 2)} J`, `100%, ${Q} J`], why: `η = 1 − T₂/T₁ = ${num(eta * 100, 1)}%; W = ${num(eta * Q)} J.` };
  });
  twice(b, 35, () => {
    const Q = pick(r, [200, 300, 500, 800, 1000]), W = pick(r, [50, 100, 150, 200, 300]); const dU = Q - W;
    return { ch: "Thermodynamics", q: `A gas absorbs ${Q} J of heat and does ${W} J of work. Find the change in its internal energy.`, a: `${dU} J`, steps: ["// First law: ΔU = Q − W", `ΔU = ${Q} − ${W}`, `∴ ΔU = ${dU} J`], wrong: [`${Q + W} J`, `${W - Q} J`, `${Q} J`, `${W} J`], why: `ΔU = Q − W = ${dU} J.` };
  });
  // Kinetic theory
  for (const k of [2, 3, 4, 9, 16]) b.mcq("Kinetic Theory", `The absolute temperature of a gas is made ${k} times. By what factor does its rms speed change?`, `√${k} ${Number.isInteger(Math.sqrt(k)) ? `= ${Math.sqrt(k)}` : `≈ ${num(Math.sqrt(k))}`}`, [`${k}`, `${k * k}`, `1/${k}`, `${k / 2}`], `v_rms ∝ √T.`);
  twice(b, 30, () => {
    const n = pick(r, [0.5, 1, 2, 3]), T = pick(r, [273, 300, 400, 500]), V = pick(r, [0.01, 0.02, 0.05]); const P = n * 8.314 * T / V;
    return { ch: "Kinetic Theory", q: `Find the pressure of ${n} mol of an ideal gas at ${T} K in a volume of ${V} m³. (R = 8.314 J mol⁻¹ K⁻¹)`, a: `${sci(P)} Pa`, steps: ["// PV = nRT", `P = nRT/V = ${n} × 8.314 × ${T}/${V}`, `∴ P = ${sci(P)} Pa`], wrong: [sci(P / 10), sci(P * V * V), sci(n * T / V), sci(P * 2)].map(x => `${x} Pa`), why: `P = nRT/V = ${sci(P)} Pa.` };
  });
  // Oscillations and waves
  twice(b, 50, () => {
    const l = pick(r, [0.1, 0.25, 0.4, 0.9, 1, 1.6, 2.5]); const T = 2 * Math.PI * Math.sqrt(l / 9.8);
    return { ch: "Oscillations", q: `Find the time period of a simple pendulum of length ${l} m. (g = 9.8 m/s²)`, a: `${num(T, 2)} s`, steps: ["// T = 2π√(l/g)", `T = 2 × 3.142 × √(${l}/9.8)`, `∴ T ≈ ${num(T, 2)} s`], wrong: [`${num(T / 2, 2)} s`, `${num(T * 2, 2)} s`, `${num(2 * Math.PI * Math.sqrt(9.8 / l), 2)} s`, `${num(Math.sqrt(l / 9.8), 2)} s`], why: `T = 2π√(l/g) ≈ ${num(T, 2)} s.` };
  });
  twice(b, 40, () => {
    const m = pick(r, [0.1, 0.2, 0.5, 1, 2]), k = pick(r, [10, 20, 50, 80, 100, 200]); const T = 2 * Math.PI * Math.sqrt(m / k);
    return { ch: "Oscillations", q: `A mass of ${m} kg hangs from a spring of constant ${k} N/m. Find its time period of oscillation.`, a: `${num(T, 3)} s`, steps: ["// T = 2π√(m/k)", `T = 2 × 3.142 × √(${m}/${k})`, `∴ T ≈ ${num(T, 3)} s`], wrong: [`${num(2 * Math.PI * Math.sqrt(k / m), 3)} s`, `${num(T * 2, 3)} s`, `${num(Math.sqrt(m / k), 3)} s`, `${num(T / 2, 3)} s`], why: `T = 2π√(m/k) ≈ ${num(T, 3)} s.` };
  });
  twice(b, 60, () => {
    const L = pick(r, [0.25, 0.5, 0.8, 1, 1.25, 2]), v = pick(r, [200, 320, 340, 400]); const closed = pick(r, [true, false]); const f = closed ? v / (4 * L) : v / (2 * L);
    return { ch: "Waves", q: `Find the fundamental frequency of a pipe ${L} m long, ${closed ? "closed at one end" : "open at both ends"}. (Speed of sound ${v} m/s)`, a: `${num(f)} Hz`, steps: [`// ${closed ? "Closed pipe: f = v/4L" : "Open pipe: f = v/2L"}`, `f = ${v}/(${closed ? 4 : 2} × ${L})`, `∴ f = ${num(f)} Hz`], wrong: [`${num(closed ? v / (2 * L) : v / (4 * L))} Hz`, `${num(v / L)} Hz`, `${num(f * 3)} Hz`, `${num(f / 2)} Hz`], why: `${closed ? "f = v/4L" : "f = v/2L"} = ${num(f)} Hz.` };
  });
  for (const [f1, f2] of [[256, 260], [512, 508], [440, 444], [300, 305], [384, 380], [480, 486]] as const) b.mcq("Waves", `Two tuning forks of ${f1} Hz and ${f2} Hz are sounded together. How many beats are heard per second?`, String(Math.abs(f1 - f2)), [String(f1 + f2), String(Math.abs(f1 - f2) * 2), String((f1 + f2) / 2), String(Math.abs(f1 - f2) + 1)], `Beat frequency = |f₁ − f₂| = ${Math.abs(f1 - f2)}.`);
}
