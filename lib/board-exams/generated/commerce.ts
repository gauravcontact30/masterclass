import type { ClassId } from "../types";
import { Bank, gcd, inr, int, num, pick, rng, shuffle, twice, type Generated, type Rand } from "./util";

/*
 * Generated Commerce and Accountancy for Classes 9 to 12 (2026-12-07). Every answer is computed from the
 * question's own numbers; chapter names match lib/board-exams/syllabus.ts.
 */

/** Transaction → account debited, account credited (golden rules; hand-checked). `basic` entries suit Class 9. */
const JOURNAL: [string, string, string, boolean][] = [
  ["Started business with cash", "Cash", "Capital", true],
  ["Bought goods for cash", "Purchases", "Cash", true],
  ["Bought goods on credit from Ravi", "Purchases", "Ravi", true],
  ["Sold goods for cash", "Cash", "Sales", true],
  ["Sold goods on credit to Meena", "Meena", "Sales", true],
  ["Paid rent in cash", "Rent", "Cash", true],
  ["Paid salaries in cash", "Salaries", "Cash", true],
  ["Withdrew cash for personal use", "Drawings", "Cash", true],
  ["Bought furniture for cash", "Furniture", "Cash", true],
  ["Deposited cash into the bank", "Bank", "Cash", true],
  ["Withdrew cash from the bank for office use", "Cash", "Bank", true],
  ["Received commission in cash", "Cash", "Commission received", true],
  ["Paid Ravi in cash on account", "Ravi", "Cash", true],
  ["Received cash from Meena on account", "Cash", "Meena", true],
  ["Meena returned goods", "Sales returns", "Meena", true],
  ["Returned goods to Ravi", "Ravi", "Purchase returns", true],
  ["Paid wages in cash", "Wages", "Cash", true],
  ["Bought machinery on credit from Sharma & Co.", "Machinery", "Sharma & Co.", true],
  ["Received a bank loan credited to the bank account", "Bank", "Bank loan", false],
  ["Proprietor took goods for personal use", "Drawings", "Purchases", false],
  ["Goods destroyed by fire (uninsured)", "Loss by fire", "Purchases", false],
  ["Goods distributed as free samples", "Advertisement", "Purchases", false],
  ["Paid interest on the bank loan by cheque", "Interest on loan", "Bank", false],
  ["Charged depreciation on machinery", "Depreciation", "Machinery", false],
  ["Meena became insolvent and nothing was recovered", "Bad debts", "Meena", false],
  ["Paid the electricity bill by cheque", "Electricity charges", "Bank", false],
  ["Allowed interest on the proprietor's capital", "Interest on capital", "Capital", false],
  ["Received a dividend directly in the bank", "Bank", "Dividend received", false],
  ["Salaries outstanding at the year end", "Salaries", "Outstanding salaries", false],
  ["Insurance paid in advance at the year end", "Prepaid insurance", "Insurance", false],
  ["Interest accrued but not yet received", "Accrued interest", "Interest received", false],
  ["Bank charged a fee directly to the account", "Bank charges", "Bank", false],
  ["Paid the proprietor's life insurance premium from business cash", "Drawings", "Cash", false],
];

/** Capital or revenue (hand-checked). */
const CAP_REV: [string, string][] = [
  ["Purchase of machinery", "Capital expenditure"], ["Wages paid to install new machinery", "Capital expenditure"], ["Legal fees on buying land", "Capital expenditure"], ["Cost of a new building", "Capital expenditure"], ["Freight paid on a new machine", "Capital expenditure"],
  ["Repairs to existing machinery", "Revenue expenditure"], ["Salaries of office staff", "Revenue expenditure"], ["Rent of the shop", "Revenue expenditure"], ["Carriage on goods purchased", "Revenue expenditure"], ["Insurance premium on stock", "Revenue expenditure"], ["Depreciation on furniture", "Revenue expenditure"],
  ["Sale of old furniture", "Capital receipt"], ["Loan taken from a bank", "Capital receipt"], ["Additional capital brought in by the owner", "Capital receipt"], ["Sale of an old machine", "Capital receipt"],
  ["Sale of goods", "Revenue receipt"], ["Interest received on investments", "Revenue receipt"], ["Commission received", "Revenue receipt"], ["Rent received from a sub-tenant", "Revenue receipt"], ["Discount received from a supplier", "Revenue receipt"],
  ["Heavy advertising to launch a new product", "Deferred revenue expenditure"], ["Large preliminary expenses of setting up", "Deferred revenue expenditure"],
];
const CAP_REV_KINDS = ["Capital expenditure", "Revenue expenditure", "Capital receipt", "Revenue receipt", "Deferred revenue expenditure"];

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const fmtDate = (d: Date) => `${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]} ${d.getUTCFullYear()}`;
/** Due date of a bill: tenure in months (clamped to the month end), plus three days of grace. */
function dueDate(day: number, month: number, year: number, months: number): Date {
  const target = new Date(Date.UTC(year, month + months, 1));
  const last = new Date(Date.UTC(target.getUTCFullYear(), target.getUTCMonth() + 1, 0)).getUTCDate();
  return new Date(Date.UTC(target.getUTCFullYear(), target.getUTCMonth(), Math.min(day, last) + 3));
}
const ratio = (...xs: number[]) => { const g = xs.reduce((a, x) => gcd(a, x)); return xs.map(x => x / g).join(" : "); };

function equation(b: Bank, r: Rand, chapter: string) {
  twice(b, 45, () => {
    const L = int(r, 2, 40) * 5000, C = int(r, 4, 60) * 5000, A = L + C; const ask = pick(r, ["capital", "assets", "liabilities"] as const);
    const [given, answer] = ask === "capital" ? [`assets are ${inr(A)} and liabilities are ${inr(L)}`, C] : ask === "assets" ? [`capital is ${inr(C)} and liabilities are ${inr(L)}`, A] : [`assets are ${inr(A)} and capital is ${inr(C)}`, L];
    const step = ask === "capital" ? `Capital = ${inr(A)} − ${inr(L)}` : ask === "assets" ? `Assets = ${inr(L)} + ${inr(C)}` : `Liabilities = ${inr(A)} − ${inr(C)}`;
    return { ch: chapter, q: `A trader's ${given}. Find the ${ask}.`, a: inr(answer), steps: ["// Accounting equation: Assets = Liabilities + Capital", step, `∴ ${ask[0].toUpperCase()}${ask.slice(1)} = ${inr(answer)}`], wrong: [inr(A + L), inr(answer + 5000), inr(Math.abs(C - L) || 5000), inr(A + C)].filter(x => x !== inr(answer)), why: `Assets = Liabilities + Capital, so the ${ask} is ${inr(answer)}.`, marks: 2 };
  });
  twice(b, 30, () => {
    const C = int(r, 10, 40) * 10000, profit = int(r, 1, 15) * 2000, drawings = int(r, 1, 10) * 1000, extra = pick(r, [0, 0, 10000, 20000]); const closing = C + extra + profit - drawings;
    return { ch: chapter, q: `Capital at the start of the year was ${inr(C)}. During the year ${extra ? `the owner brought in ${inr(extra)} more, ` : "the owner "}withdrew ${inr(drawings)} and the business earned a profit of ${inr(profit)}. Find the closing capital.`, a: inr(closing), steps: ["// Closing capital = Opening capital + Additional capital + Profit − Drawings", `${inr(C)}${extra ? ` + ${inr(extra)}` : ""} + ${inr(profit)} − ${inr(drawings)}`, `∴ ${inr(closing)}`], wrong: [inr(C + extra + profit + drawings), inr(C + profit), inr(C + extra - profit - drawings), inr(closing - extra)].filter(x => x !== inr(closing)), why: `${inr(C)}${extra ? ` + ${inr(extra)}` : ""} + ${inr(profit)} − ${inr(drawings)} = ${inr(closing)}.` };
  });
}

function journal(b: Bank, r: Rand, chapter: string, basicOnly: boolean) {
  const list = JOURNAL.filter(j => !basicOnly || j[3]);
  const accounts = [...new Set(JOURNAL.flatMap(j => [j[1], j[2]]))];
  for (const [t, dr, cr] of list) {
    const amount = inr(int(r, 1, 50) * 1000);
    b.mcq(chapter, `${t}, ${amount}. Which journal entry is correct?`, `${dr} A/c Dr. To ${cr} A/c`, [`${cr} A/c Dr. To ${dr} A/c`, `${dr} A/c Dr. To ${pick(r, accounts.filter(a => a !== cr && a !== dr))} A/c`, `${pick(r, accounts.filter(a => a !== dr && a !== cr))} A/c Dr. To ${cr} A/c`, `${dr} A/c Dr. To ${dr === "Cash" ? "Bank" : "Cash"} A/c`], `${dr} is debited and ${cr} is credited.`);
    b.mcq(chapter, `${t}. Which account is debited?`, `${dr} A/c`, shuffle(r, accounts.filter(a => a !== dr)).slice(0, 4).concat(cr).map(a => `${a} A/c`), `${dr} A/c is debited; ${cr} A/c is credited.`);
    b.bank(chapter, `Pass the journal entry: ${t}, ${amount}.`, `${dr} A/c Dr. ${amount}; To ${cr} A/c ${amount}.`, 1);
  }
}

function ledger(b: Bank, r: Rand, chapter: string) {
  twice(b, 40, () => {
    const dr = Array.from({ length: 3 }, () => int(r, 1, 40) * 500), cr = Array.from({ length: 2 }, () => int(r, 1, 40) * 500);
    const D = dr.reduce((a, x) => a + x), C = cr.reduce((a, x) => a + x); if (D === C) return null; const bal = Math.abs(D - C); const side = D > C ? "debit" : "credit";
    const ans = `${inr(bal)} ${side} balance`;
    return { ch: chapter, q: `An account has debit entries of ${dr.map(inr).join(", ")} and credit entries of ${cr.map(inr).join(" and ")}. What is its balance?`, a: ans, steps: [`// Total each side`, `Debit side = ${inr(D)}; credit side = ${inr(C)}`, `// The larger side gives the balance`, `Difference = ${inr(bal)} (${side} side larger)`, `∴ ${ans} (written as "By/To Balance c/d" on the smaller side)`], wrong: [`${inr(bal)} ${side === "debit" ? "credit" : "debit"} balance`, `${inr(D + C)} ${side} balance`, `${inr(D)} debit balance`, `${inr(C)} credit balance`].filter(x => x !== ans), why: `${inr(D)} − ${inr(C)} gives a ${side} balance of ${inr(bal)}.`, marks: 2 };
  });
}

function discounts(b: Bank, r: Rand, chapter: string) {
  twice(b, 45, () => {
    const L = int(r, 2, 50) * 1000, t = pick(r, [5, 10, 15, 20, 25]), c = pick(r, [2, 2.5, 4, 5]); const net = L * (100 - t) / 100; const cd = net * c / 100; const paid = net - cd;
    return { ch: chapter, q: `Goods with a list price of ${inr(L)} are sold at ${t}% trade discount and ${c}% cash discount for prompt payment. How much does the buyer pay if paying at once?`, a: inr(paid), steps: ["// Trade discount first, on the list price", `Trade discount = ${t}% of ${inr(L)} = ${inr(L * t / 100)}; invoice value = ${inr(net)}`, "// Cash discount on the invoice value", `Cash discount = ${c}% of ${inr(net)} = ${inr(cd)}`, `∴ Amount paid = ${inr(paid)}`], wrong: [inr(L * (100 - t - c) / 100), inr(net), inr(L - L * c / 100), inr(paid - 100)].filter(x => x !== inr(paid)), why: `Trade discount is not recorded; cash discount is on ${inr(net)}, leaving ${inr(paid)}.` };
  });
}

function profitLoss(b: Bank, r: Rand, chapter: string) {
  twice(b, 30, () => {
    const cp = int(r, 2, 40) * 500, p = pick(r, [5, 8, 10, 12, 15, 20, 25, -5, -10, -20]); const sp = cp * (100 + p) / 100;
    return { ch: chapter, q: `A trader buys an article for ${inr(cp)} and sells it at a ${p >= 0 ? "profit" : "loss"} of ${Math.abs(p)}%. Find the selling price.`, a: inr(sp), steps: [`// SP = CP × (100 ${p >= 0 ? "+" : "−"} ${Math.abs(p)})/100`, `SP = ${inr(cp)} × ${100 + p}/100`, `∴ SP = ${inr(sp)}`], wrong: [inr(cp * (100 - p) / 100), inr(cp * (100 + 2 * p) / 100), inr(cp * Math.abs(p) / 100), inr(sp + 100)].filter(x => x !== inr(sp)), why: `SP = CP × ${100 + p}/100 = ${inr(sp)}.`, marks: 2 };
  });
}

function capitalRevenue(b: Bank, chapter: string) {
  for (const [item, kind] of CAP_REV) {
    b.mcq(chapter, `Classify: ${item}.`, kind, CAP_REV_KINDS.filter(k => k !== kind), `${item} is a ${kind.toLowerCase()}.`);
    b.bank(chapter, `Is "${item.toLowerCase()}" a capital or revenue item? Give a reason.`, `${kind}. ${kind.startsWith("Capital") ? "It affects the business over many years or the structure of its assets and liabilities." : kind.startsWith("Deferred") ? "The benefit lasts several years, so it is written off over them." : "It is part of the normal day-to-day running of the business."}`, 1);
  }
}

function depreciation(b: Bank, r: Rand, chapter: string) {
  twice(b, 50, () => {
    const n = pick(r, [4, 5, 8, 10]), D = int(r, 2, 40) * 1000, S = pick(r, [0, 2000, 5000, 10000, 20000]); const C = D * n + S;
    return { ch: chapter, q: `A machine costs ${inr(C)}. Its estimated scrap value is ${inr(S)} after ${n} years. Find the annual depreciation by the straight line method.`, a: inr(D), steps: ["// SLM: (Cost − Scrap) ÷ Useful life", `(${inr(C)} − ${inr(S)}) ÷ ${n}`, `∴ ${inr(D)} a year`], wrong: [inr(C / n), inr(D + S / n), inr((C + S) / n), inr(D * 2)].filter(x => x !== inr(D)), why: `(${inr(C)} − ${inr(S)})/${n} = ${inr(D)}.` };
  });
  twice(b, 45, () => {
    const C = int(r, 5, 60) * 10000, p = pick(r, [10, 15, 20, 25]), k = pick(r, [1, 2, 3]); let v = C; const lines: string[] = [];
    for (let y = 1; y <= k; y++) { const d = v * p / 100; lines.push(`Year ${y}: depreciation ${inr(d)}, book value ${inr(v - d)}`); v -= d; }
    return { ch: chapter, q: `A machine is bought for ${inr(C)} and depreciated at ${p}% a year on the written down value method. Find its book value after ${k} year${k > 1 ? "s" : ""} (to the nearest rupee).`, a: inr(v), steps: ["// WDV: depreciation is charged on the opening book value each year", ...lines, `∴ Book value = ${inr(v)}`], wrong: [inr(C - C * p / 100 * k), inr(C * p / 100), inr(v - C * p / 100), inr(C * (1 - p / 100) ** (k + 1))].filter(x => x !== inr(v)), why: `${inr(C)} × (1 − ${p / 100})^${k} = ${inr(v)}.` };
  });
}

function finalAccounts(b: Bank, r: Rand, chapter: string) {
  twice(b, 50, () => {
    const os = int(r, 2, 20) * 1000, pur = int(r, 20, 120) * 1000, wages = int(r, 1, 10) * 1000, cs = int(r, 2, 20) * 1000; const cogs = os + pur + wages - cs; const sales = cogs + int(r, -2, 40) * 1000; const gp = sales - cogs;
    if (gp === 0) return null; const word = gp > 0 ? "gross profit" : "gross loss";
    return { ch: chapter, q: `Opening stock ${inr(os)}, purchases ${inr(pur)}, wages ${inr(wages)}, closing stock ${inr(cs)} and sales ${inr(sales)}. Find the gross profit or gross loss.`, a: `${inr(Math.abs(gp))} ${word}`, steps: ["// Cost of goods sold = Opening stock + Purchases + Direct expenses − Closing stock", `${inr(os)} + ${inr(pur)} + ${inr(wages)} − ${inr(cs)} = ${inr(cogs)}`, `// Sales − Cost of goods sold`, `${inr(sales)} − ${inr(cogs)} = ${gp < 0 ? "−" : ""}${inr(Math.abs(gp))}`, `∴ ${inr(Math.abs(gp))} ${word}`], wrong: [`${inr(Math.abs(sales - (os + pur + wages + cs)))} ${word}`, `${inr(Math.abs(gp))} ${gp > 0 ? "gross loss" : "gross profit"}`, `${inr(Math.abs(sales - os - pur + cs))} ${word}`, `${inr(Math.abs(gp) + wages)} ${word}`].filter(x => x !== `${inr(Math.abs(gp))} ${word}`), why: `Cost of goods sold is ${inr(cogs)}, so the result is ${inr(Math.abs(gp))} ${word}.` };
  });
  twice(b, 35, () => {
    const gp = int(r, 20, 100) * 1000, sal = int(r, 2, 15) * 1000, rent = int(r, 1, 8) * 1000, other = int(r, 0, 5) * 1000, inc = int(r, 0, 6) * 500; const np = gp + inc - sal - rent - other;
    const word = np >= 0 ? "net profit" : "net loss";
    return { ch: chapter, q: `Gross profit is ${inr(gp)}. Salaries ${inr(sal)}, rent ${inr(rent)}, other office expenses ${inr(other)} and commission received ${inr(inc)}. Find the net profit or loss.`, a: `${inr(Math.abs(np))} ${word}`, steps: ["// Net profit = Gross profit + Other income − Indirect expenses", `${inr(gp)} + ${inr(inc)} − (${inr(sal)} + ${inr(rent)} + ${inr(other)})`, `∴ ${inr(Math.abs(np))} ${word}`], wrong: [`${inr(gp - sal - rent - other - inc)} ${word}`, `${inr(gp + sal + rent + other)} ${word}`, `${inr(gp)} ${word}`, `${inr(Math.abs(np) + inc)} ${word}`].filter(x => x !== `${inr(Math.abs(np))} ${word}`), why: `${inr(gp)} + ${inr(inc)} − ${inr(sal + rent + other)} = ${inr(np)}.` };
  });
}

function brs(b: Bank, r: Rand, chapter: string) {
  twice(b, 50, () => {
    const B = int(r, 10, 80) * 1000, X = int(r, 1, 20) * 500, Y = int(r, 1, 20) * 500, Z = pick(r, [0, 150, 200, 250, 500]), I = pick(r, [0, 300, 450, 600, 800]); const P = B + X - Y - Z + I;
    const lines = [`Add: cheques issued but not yet presented ${inr(X)}`, `Less: cheques deposited but not yet credited ${inr(Y)}`];
    if (Z) lines.push(`Less: bank charges not in the cash book ${inr(Z)}`); if (I) lines.push(`Add: interest credited by the bank ${inr(I)}`);
    const extras = [Z ? `bank charges of ${inr(Z)}` : "", I ? `interest of ${inr(I)} credited by the bank` : ""].filter(Boolean).join(" and ");
    return { ch: chapter, q: `The cash book shows a bank balance of ${inr(B)}. Cheques of ${inr(X)} issued have not been presented, cheques of ${inr(Y)} deposited have not been credited${extras ? `, and the pass book shows ${extras}` : ""}. Find the balance as per the pass book.`, a: inr(P), steps: [`// Start from the cash book balance ${inr(B)}`, ...lines, `∴ Balance as per pass book = ${inr(P)}`], wrong: [inr(B - X + Y + Z - I), inr(B + X + Y), inr(B - X - Y), inr(P + 2 * Z || P + 500)].filter(x => x !== inr(P)), why: `${inr(B)} + ${inr(X)} − ${inr(Y)}${Z ? ` − ${inr(Z)}` : ""}${I ? ` + ${inr(I)}` : ""} = ${inr(P)}.`, marks: 4 };
  });
}

function bills(b: Bank, r: Rand, chapter: string) {
  twice(b, 45, () => {
    const day = int(r, 1, 31), month = int(r, 0, 11), year = 2026, months = pick(r, [1, 2, 3, 4, 6]);
    const last = new Date(Date.UTC(year, month + 1, 0)).getUTCDate(); if (day > last) return null;
    const due = dueDate(day, month, year, months); const drawn = fmtDate(new Date(Date.UTC(year, month, day))); const nominal = new Date(due.getTime() - 3 * 864e5);
    return { ch: chapter, q: `A bill dated ${drawn} is drawn for ${months} month${months > 1 ? "s" : ""}. Find its date of maturity.`, a: fmtDate(due), steps: ["// Add the tenure in months (if that date does not exist, use the month's last day)", `${drawn} + ${months} month${months > 1 ? "s" : ""} = ${fmtDate(nominal)}`, "// Add 3 days of grace", `∴ Due date = ${fmtDate(due)}`], wrong: [fmtDate(nominal), fmtDate(new Date(due.getTime() + 864e5)), fmtDate(dueDate(day, month, year, months + 1)), fmtDate(new Date(due.getTime() - 864e5))], why: `${months} month(s) after ${drawn} plus 3 days of grace is ${fmtDate(due)}.`, marks: 2 };
  });
}

function partnership(b: Bank, r: Rand) {
  const F = "Partnership: Fundamentals";
  twice(b, 45, () => {
    const D = pick(r, [1000, 1500, 2000, 2500, 3000, 4000, 5000]), p = pick(r, [6, 8, 9, 10, 12]); const [when, m] = pick(r, [["beginning", 6.5], ["middle", 6], ["end", 5.5]] as const); const I = D * 12 * p / 100 * m / 12;
    return { ch: F, q: `A partner withdrew ${inr(D)} at the ${when} of every month during the year. Interest on drawings is ${p}% a year. Find the interest on drawings.`, a: inr(I), steps: ["// Total drawings", `${inr(D)} × 12 = ${inr(D * 12)}`, `// Average period for drawings at the ${when} of each month = ${m} months`, `Interest = ${inr(D * 12)} × ${p}/100 × ${m}/12`, `∴ ${inr(I)}`], wrong: [6.5, 6, 5.5, 12].filter(x => x !== m).map(x => inr(D * 12 * p / 100 * x / 12)).concat(inr(D * p / 100)), why: `Average period is ${m} months: ${inr(D * 12)} × ${p}% × ${m}/12 = ${inr(I)}.` };
  });
  twice(b, 35, () => {
    const C = int(r, 5, 50) * 10000, p = pick(r, [5, 6, 8, 10, 12]), months = pick(r, [12, 9, 6, 3]); const I = C * p / 100 * months / 12;
    return { ch: F, q: `A partner's capital is ${inr(C)} and interest on capital is allowed at ${p}% a year. Find the interest for ${months} months.`, a: inr(I), steps: ["// Interest = Capital × rate × time", `${inr(C)} × ${p}/100 × ${months}/12`, `∴ ${inr(I)}`], wrong: [inr(C * p / 100), inr(I * 2), inr(C * p / 100 / 12), inr(I + 1000)].filter(x => x !== inr(I)), why: `${inr(C)} × ${p}% × ${months}/12 = ${inr(I)}.`, marks: 2 };
  });
  twice(b, 30, () => {
    const [a, c] = pick(r, [[3, 2], [2, 1], [1, 1], [3, 1], [5, 3], [4, 3], [2, 3]] as const); const P = (a + c) * int(r, 2, 30) * 1000;
    return { ch: F, q: `A and B share profits in the ratio ${a} : ${c}. The firm's profit is ${inr(P)}. Find each partner's share.`, a: `A ${inr(P * a / (a + c))}, B ${inr(P * c / (a + c))}`, steps: [`// Total parts = ${a} + ${c} = ${a + c}`, `A = ${inr(P)} × ${a}/${a + c} = ${inr(P * a / (a + c))}`, `B = ${inr(P)} × ${c}/${a + c} = ${inr(P * c / (a + c))}`], wrong: [`A ${inr(P * c / (a + c))}, B ${inr(P * a / (a + c))}`, `A ${inr(P / 2)}, B ${inr(P / 2)}`, `A ${inr(P * a / 10)}, B ${inr(P * c / 10)}`, `A ${inr(P * a / (a + c) + 1000)}, B ${inr(P * c / (a + c) - 1000)}`], why: `Divide ${inr(P)} in ${a} : ${c}.`, marks: 2 };
  });
}

function goodwill(b: Bank, r: Rand) {
  const G = "Goodwill: Nature and Valuation";
  twice(b, 45, () => {
    const n = pick(r, [3, 4, 5]), profits = Array.from({ length: n }, () => int(r, 2, 15) * 6000); const avg = profits.reduce((s, x) => s + x) / n; const y = pick(r, [2, 2.5, 3, 4]); const g = avg * y;
    return { ch: G, q: `Profits for the last ${n} years were ${profits.map(inr).join(", ")}. Find goodwill at ${y} years' purchase of average profits.`, a: inr(g), steps: ["// Average profit", `(${profits.map(inr).join(" + ")}) ÷ ${n} = ${inr(avg)}`, `// Goodwill = Average profit × Years' purchase`, `${inr(avg)} × ${y}`, `∴ ${inr(g)}`], wrong: [inr(avg), inr(profits.reduce((s, x) => s + x) * y), inr(avg * (y + 1)), inr(g / 2)].filter(x => x !== inr(g)), why: `Average ${inr(avg)} × ${y} = ${inr(g)}.` };
  });
  twice(b, 35, () => {
    const CE = int(r, 2, 20) * 100000, nrr = pick(r, [8, 10, 12, 15]), normal = CE * nrr / 100; const avg = normal + int(r, 1, 20) * 2000; const y = pick(r, [2, 3, 4]); const g = (avg - normal) * y;
    return { ch: G, q: `Capital employed is ${inr(CE)}, the normal rate of return is ${nrr}% and the average profit is ${inr(avg)}. Find goodwill at ${y} years' purchase of super profit.`, a: inr(g), steps: [`// Normal profit = ${inr(CE)} × ${nrr}% = ${inr(normal)}`, `// Super profit = Average − Normal = ${inr(avg)} − ${inr(normal)} = ${inr(avg - normal)}`, `Goodwill = ${inr(avg - normal)} × ${y}`, `∴ ${inr(g)}`], wrong: [inr(avg * y), inr(avg - normal), inr(normal * y), inr((avg + normal) * y)].filter(x => x !== inr(g)), why: `Super profit ${inr(avg - normal)} × ${y} = ${inr(g)}.`, marks: 4 };
  });
}

function admission(b: Bank, r: Rand) {
  const A = "Admission of a Partner", R = "Retirement and Death of a Partner";
  for (const [a, c] of [[3, 2], [2, 1], [1, 1], [3, 1], [5, 3], [4, 3], [2, 3], [7, 3], [3, 5]] as const) for (const k of [3, 4, 5, 6]) {
    const total = a + c; const na = a * (k - 1), nb = c * (k - 1), nc = total; const ans = ratio(na, nb, nc);
    b.mcq(A, `A and B share profits ${a} : ${c}. C is admitted for a 1/${k} share, which A and B give up in their old ratio. What is the new profit-sharing ratio?`, ans, [ratio(a, c, 1), ratio(a * k, c * k, total), ratio(a, c, total), ratio(na, nb, total * 2), ratio(1, 1, 1)], `A and B keep ${k - 1}/${k} of their shares: new ratio ${ans}; sacrificing ratio ${a} : ${c}.`);
    if (k <= 4) b.solved(A, `A and B share profits ${a} : ${c}. C is admitted for a 1/${k} share taken from A and B in their old ratio. Find the new profit-sharing ratio.`, ans, [`// Remaining share for A and B = 1 − 1/${k} = ${k - 1}/${k}`, `A = ${a}/${total} × ${k - 1}/${k} = ${na}/${total * k}`, `B = ${c}/${total} × ${k - 1}/${k} = ${nb}/${total * k}`, `C = 1/${k} = ${nc}/${total * k}`, `∴ New ratio = ${ans}`], 4);
  }
  twice(b, 30, () => {
    const [a, c, d] = pick(r, [[3, 2, 1], [2, 2, 1], [4, 3, 2], [5, 3, 2], [1, 1, 1], [3, 3, 2]] as const); const T = a + c + d; const G = T * (a + c) * int(r, 1, 10) * 1000; const share = G * d / T;
    return { ch: R, q: `A, B and C share profits ${a} : ${c} : ${d}. C retires. Goodwill of the firm is valued at ${inr(G)}, and A and B continue in their old ratio. How much do A and B each pay C for goodwill?`, a: `A ${inr(share * a / (a + c))}, B ${inr(share * c / (a + c))}`, steps: [`// C's share of goodwill = ${inr(G)} × ${d}/${T} = ${inr(share)}`, `// Gaining ratio = old ratio of A and B = ${a} : ${c}`, `A pays ${inr(share)} × ${a}/${a + c} = ${inr(share * a / (a + c))}`, `B pays ${inr(share)} × ${c}/${a + c} = ${inr(share * c / (a + c))}`], wrong: [`A ${inr(share / 2)}, B ${inr(share / 2)}`, `A ${inr(G * a / T)}, B ${inr(G * c / T)}`, `A ${inr(share * c / (a + c))}, B ${inr(share * a / (a + c))}`, `A ${inr(share)}, B ${inr(share)}`].filter(x => x !== `A ${inr(share * a / (a + c))}, B ${inr(share * c / (a + c))}`), why: `C's share ${inr(share)} is borne by A and B in their gaining ratio ${a} : ${c}.`, marks: 4 };
  });
}

function companies(b: Bank, r: Rand) {
  const S = "Accounting for Share Capital", D = "Issue of Debentures";
  twice(b, 40, () => {
    const n = int(r, 1, 50) * 1000, face = pick(r, [10, 100]), prem = face === 10 ? pick(r, [2, 3, 5, 10]) : pick(r, [10, 20, 25, 50]);
    return { ch: S, q: `A company issues ${n.toLocaleString("en-IN")} equity shares of ${inr(face)} each at a premium of ${inr(prem)} per share. How much is credited to the Securities Premium account?`, a: inr(n * prem), steps: ["// Premium per share × number of shares", `${inr(prem)} × ${n.toLocaleString("en-IN")}`, `∴ ${inr(n * prem)}; share capital is credited with ${inr(n * face)}`], wrong: [inr(n * (face + prem)), inr(n * face), inr(prem * face), inr(n * prem * 2)].filter(x => x !== inr(n * prem)), why: `${inr(prem)} × ${n.toLocaleString("en-IN")} = ${inr(n * prem)}.`, marks: 2 };
  });
  twice(b, 30, () => {
    const n = int(r, 1, 20) * 100, forfeitedPaid = pick(r, [2, 3, 5, 6]), reissue = pick(r, [6, 7, 8, 9]); if (forfeitedPaid >= 10 || reissue > 10) return null; const gain = n * forfeitedPaid - n * (10 - reissue); if (gain < 0) return null;
    return { ch: S, q: `${n} shares of ₹10 each, on which ₹${forfeitedPaid} per share had been paid, were forfeited and then reissued at ₹${reissue} per share fully paid. Find the amount transferred to Capital Reserve.`, a: inr(gain), steps: [`// Forfeited amount = ${n} × ₹${forfeitedPaid} = ${inr(n * forfeitedPaid)}`, `// Discount on reissue = ${n} × ₹${10 - reissue} = ${inr(n * (10 - reissue))}`, `Capital Reserve = ${inr(n * forfeitedPaid)} − ${inr(n * (10 - reissue))}`, `∴ ${inr(gain)}`], wrong: [inr(n * forfeitedPaid), inr(n * reissue), inr(n * (10 - reissue)), inr(gain + n)].filter(x => x !== inr(gain)), why: `Forfeited money less the reissue discount: ${inr(gain)}.`, marks: 4 };
  });
  twice(b, 35, () => {
    const F = int(r, 1, 50) * 100000, p = pick(r, [8, 9, 10, 12]), d = pick(r, [0, 2, 5, 10]);
    if (pick(r, [true, false])) return { ch: D, q: `A company has ${inr(F)} of ${p}% debentures. Find the annual interest payable.`, a: inr(F * p / 100), steps: ["// Interest is on the face value", `${inr(F)} × ${p}/100`, `∴ ${inr(F * p / 100)}`], wrong: [inr(F * p / 1000), inr(F * (p + 2) / 100), inr(F * p / 100 / 2), inr(F * (100 - d) / 100 * p / 100 + 1000)].filter(x => x !== inr(F * p / 100)), why: `Interest is always on the face value: ${inr(F * p / 100)}.`, marks: 2 };
    if (!d) return null;
    return { ch: D, q: `Debentures of face value ${inr(F)} are issued at a ${d}% discount. Find the discount on issue and the cash received.`, a: `Discount ${inr(F * d / 100)}, cash ${inr(F * (100 - d) / 100)}`, steps: [`// Discount = ${d}% of ${inr(F)} = ${inr(F * d / 100)}`, `Cash received = ${inr(F)} − ${inr(F * d / 100)}`, `∴ ${inr(F * (100 - d) / 100)}`], wrong: [`Discount ${inr(F * d / 1000)}, cash ${inr(F - F * d / 1000)}`, `Discount ${inr(F * d / 100)}, cash ${inr(F)}`, `Discount ${inr(F * d / 100)}, cash ${inr(F + F * d / 100)}`, `Discount ${inr(F * 2 * d / 100)}, cash ${inr(F - F * 2 * d / 100)}`], why: `Cash = face value − discount = ${inr(F * (100 - d) / 100)}.`, marks: 2 };
  });
}

function ratios(b: Bank, r: Rand) {
  const R = "Accounting Ratios";
  twice(b, 40, () => {
    const CL = int(r, 2, 30) * 10000, cr = pick(r, [1.5, 2, 2.5, 3, 1.25]); const CA = CL * cr; const inv = Math.round(CA * pick(r, [0.2, 0.25, 0.3, 0.4]) / 1000) * 1000; const qr = (CA - inv) / CL;
    if (pick(r, [true, false])) return { ch: R, q: `Current assets are ${inr(CA)} and current liabilities are ${inr(CL)}. Find the current ratio.`, a: `${num(cr, 2)} : 1`, steps: ["// Current ratio = Current assets ÷ Current liabilities", `${inr(CA)} ÷ ${inr(CL)}`, `∴ ${num(cr, 2)} : 1`], wrong: [`${num(1 / cr, 2)} : 1`, `${num(cr + 0.5, 2)} : 1`, `${num(cr * 2, 2)} : 1`, `${num(qr, 2)} : 1`].filter(x => x !== `${num(cr, 2)} : 1`), why: `${inr(CA)}/${inr(CL)} = ${num(cr, 2)}.`, marks: 2 };
    return { ch: R, q: `Current assets are ${inr(CA)} including inventory of ${inr(inv)}, and current liabilities are ${inr(CL)}. Find the quick (liquid) ratio.`, a: `${num(qr, 2)} : 1`, steps: [`// Quick assets = Current assets − Inventory = ${inr(CA - inv)}`, `Quick ratio = ${inr(CA - inv)} ÷ ${inr(CL)}`, `∴ ${num(qr, 2)} : 1`], wrong: [`${num(cr, 2)} : 1`, `${num((CA + inv) / CL, 2)} : 1`, `${num(inv / CL, 2)} : 1`, `${num(qr + 0.5, 2)} : 1`].filter(x => x !== `${num(qr, 2)} : 1`), why: `(${inr(CA)} − ${inr(inv)})/${inr(CL)} = ${num(qr, 2)}.`, marks: 2 };
  });
  twice(b, 35, () => {
    const sales = int(r, 10, 100) * 10000, gpPct = pick(r, [20, 25, 30, 40]); const cogs = sales * (100 - gpPct) / 100; const open = int(r, 2, 20) * 5000, close = int(r, 2, 20) * 5000; const avg = (open + close) / 2; const t = cogs / avg;
    if (pick(r, [true, false])) return { ch: R, q: `Revenue from operations is ${inr(sales)} and the cost of revenue from operations is ${inr(cogs)}. Find the gross profit ratio.`, a: `${gpPct}%`, steps: [`// Gross profit = ${inr(sales)} − ${inr(cogs)} = ${inr(sales - cogs)}`, `GP ratio = ${inr(sales - cogs)} ÷ ${inr(sales)} × 100`, `∴ ${gpPct}%`], wrong: [`${100 - gpPct}%`, `${num((sales - cogs) / cogs * 100, 2)}%`, `${gpPct + 5}%`, `${gpPct / 2}%`].filter(x => x !== `${gpPct}%`), why: `GP/Revenue × 100 = ${gpPct}%.`, marks: 2 };
    return { ch: R, q: `Cost of revenue from operations is ${inr(cogs)}, opening inventory ${inr(open)} and closing inventory ${inr(close)}. Find the inventory turnover ratio.`, a: `${num(t, 2)} times`, steps: [`// Average inventory = (${inr(open)} + ${inr(close)}) ÷ 2 = ${inr(avg)}`, `Inventory turnover = ${inr(cogs)} ÷ ${inr(avg)}`, `∴ ${num(t, 2)} times`], wrong: [`${num(cogs / close, 2)} times`, `${num(cogs / (open + close), 2)} times`, `${num(sales / avg, 2)} times`, `${num(t * 2, 2)} times`].filter(x => x !== `${num(t, 2)} times`), why: `${inr(cogs)}/${inr(avg)} = ${num(t, 2)} times.`, marks: 2 };
  });
  twice(b, 25, () => {
    const E = int(r, 4, 40) * 50000, de = pick(r, [0.5, 1, 1.5, 2, 0.25]); const Dt = E * de;
    return { ch: R, q: `Long-term debts are ${inr(Dt)} and shareholders' funds are ${inr(E)}. Find the debt-equity ratio.`, a: `${num(de, 2)} : 1`, steps: ["// Debt-equity ratio = Long-term debts ÷ Shareholders' funds", `${inr(Dt)} ÷ ${inr(E)}`, `∴ ${num(de, 2)} : 1`], wrong: [`${num(1 / de, 2)} : 1`, `${num(Dt / (Dt + E), 2)} : 1`, `${num(de + 1, 2)} : 1`, `${num(de * 2, 2)} : 1`].filter(x => x !== `${num(de, 2)} : 1`), why: `${inr(Dt)}/${inr(E)} = ${num(de, 2)}.`, marks: 2 };
  });
}

function cashFlow(b: Bank, r: Rand) {
  const C = "Cash Flow Statement";
  twice(b, 45, () => {
    const P = int(r, 5, 60) * 10000, Dp = int(r, 1, 10) * 5000, tr = int(r, -10, 10) * 2000, tp = int(r, -10, 10) * 2000; const cfo = P + Dp - tr + tp;
    const trText = tr >= 0 ? `trade receivables increased by ${inr(tr)}` : `trade receivables decreased by ${inr(-tr)}`, tpText = tp >= 0 ? `trade payables increased by ${inr(tp)}` : `trade payables decreased by ${inr(-tp)}`;
    return { ch: C, q: `Net profit before tax is ${inr(P)} and depreciation charged is ${inr(Dp)}. During the year ${trText} and ${tpText}. Find the cash flow from operating activities (ignore tax).`, a: inr(cfo), steps: [`// Start with net profit ${inr(P)}, add back non-cash depreciation ${inr(Dp)}`, `${tr >= 0 ? "Less" : "Add"}: ${tr >= 0 ? "increase" : "decrease"} in trade receivables ${inr(Math.abs(tr))}`, `${tp >= 0 ? "Add" : "Less"}: ${tp >= 0 ? "increase" : "decrease"} in trade payables ${inr(Math.abs(tp))}`, `∴ Cash from operating activities = ${inr(cfo)}`], wrong: [inr(P + Dp + tr - tp), inr(P - Dp - tr + tp), inr(P + Dp), inr(P + tr + tp)].filter(x => x !== inr(cfo)), why: `${inr(P)} + ${inr(Dp)} ${tr >= 0 ? "−" : "+"} ${inr(Math.abs(tr))} ${tp >= 0 ? "+" : "−"} ${inr(Math.abs(tp))} = ${inr(cfo)}.`, marks: 4 };
  });
}

export function generateCommerce(cls: ClassId): Generated {
  const r = rng({ "9": 6009, "10": 6010, "11": 6211, "12": 6212 }[cls]);
  const b = new Bank(`g${cls}-commerce`, r);
  if (cls === "9") {
    equation(b, r, "Accounting Equation"); journal(b, r, "Journal and Rules of Debit and Credit", true); ledger(b, r, "Ledger and Trial Balance"); discounts(b, r, "Trade and Aids to Trade"); profitLoss(b, r, "Trade and Aids to Trade");
    // A second round of the computed sets (new numbers; repeats are skipped) so Class 9 matches the other classes' volume.
    equation(b, r, "Accounting Equation"); ledger(b, r, "Ledger and Trial Balance"); profitLoss(b, r, "Trade and Aids to Trade");
  } else if (cls === "10") {
    discounts(b, r, "Cash Book and Subsidiary Books"); ledger(b, r, "Trial Balance and Errors"); finalAccounts(b, r, "Final Accounts of a Sole Trader"); depreciation(b, r, "Depreciation"); brs(b, r, "Bank Reconciliation Statement"); capitalRevenue(b, "Capital and Revenue Items"); equation(b, r, "Final Accounts of a Sole Trader");
  } else if (cls === "11") {
    equation(b, r, "Introduction to Accounting"); journal(b, r, "Recording of Transactions: Journal", false); discounts(b, r, "Recording of Transactions: Journal"); ledger(b, r, "Ledger and Trial Balance"); brs(b, r, "Bank Reconciliation Statement"); depreciation(b, r, "Depreciation, Provisions and Reserves"); bills(b, r, "Bills of Exchange"); finalAccounts(b, r, "Financial Statements"); capitalRevenue(b, "Financial Statements");
  } else {
    partnership(b, r); goodwill(b, r); admission(b, r); companies(b, r); ratios(b, r); cashFlow(b, r);
  }
  return { items: b.items, mcqs: b.mcqs };
}
