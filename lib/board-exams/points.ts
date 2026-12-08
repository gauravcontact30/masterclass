/**
 * An answer as points (user request 2026-12-08: "each answer inside the quiz must be pointwise"): a numbered answer
 * ("1. … 2. …", "(i) … (ii) …") splits at its numbers, any other at its sentence ends (". ", "; ", "। "), keeping
 * abbreviations ("conc.", "Dr.", "e.g.") and decimals ("3.6") whole. One sentence stays a single line.
 */
const ABBREVIATIONS = /(?:^|[\s(])(?:conc|dil|Mr|Mrs|Ms|Dr|Cr|St|No|vs|approx|viz|Fig|Eq|Co|Ltd|Pvt|e\.g|i\.e|p\.a|Rs|etc)\.$/i;
export function toPoints(text: string): string[] {
  const value = text.trim();
  const numbered = value.split(/\s+(?=(?:\d{1,2}\.|\((?:i{1,3}|iv|vi{0,3}|ix|x|[a-h])\))\s)/);
  if (numbered.length > 1) {
    const [head, ...rest] = numbered;
    const items = rest.map(part => part.replace(/^(?:\d{1,2}\.|\([a-z]+\))\s+/, "").trim());
    // A lead-in before "1." ("Ions: …") stays the first point unless it is itself the first numbered item.
    return (/^(?:\d{1,2}\.|\([a-z]+\))\s/.test(head) ? [head.replace(/^(?:\d{1,2}\.|\([a-z]+\))\s+/, ""), ...items] : [head, ...items]).filter(Boolean);
  }
  const points: string[] = [];
  let start = 0;
  const boundary = /([.;।!?])\s+(?=[A-Z\u0900-\u097F(“"'0-9₹])/g;
  for (let match = boundary.exec(value); match; match = boundary.exec(value)) {
    const end = match.index + 1;
    if (ABBREVIATIONS.test(value.slice(Math.max(0, start), end))) continue;
    points.push(value.slice(start, match[1] === ";" ? match.index : end).trim());
    start = match.index + match[0].length;
  }
  points.push(value.slice(start).trim());
  return points.filter(Boolean);
}
