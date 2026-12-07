import { loadNotes } from "../lib/board-exams/notes";
async function main() {
  for (const [b, c, s] of [["cbse", "10", "math"], ["up", "12", "chemistry"], ["icse", "9", "commerce"], ["cbse", "11", "english"], ["up", "11", "physics"]] as const) {
    const book = await loadNotes(b, c, s);
    const ch = book.chapters;
    console.log("==", b, c, s, ch.length, "chapters; units:", book.units.join(" | "));
    const few = ch.filter(x => x.mcqs.length < 10).map(x => `${x.title}(${x.mcqs.length})`);
    console.log("  <10 mcqs:", few.join(", ") || "none", "| no questions:", ch.filter(x => !x.questions.length).map(x => x.title).join(", ") || "none", "| own formulas:", ch.filter(x => !x.formulasShared).length);
    const x = ch[0]; console.log("  sample:", x.title, x.branch, x.concepts.slice(0, 2), "remember", x.remember.length, "tips", x.tips.length, "worked", x.worked.length, "qs", x.questions.map(q => q.marks).join(","), "quick", x.quick.length, "min", x.minutes);
    console.log("  branches:", [...new Set(ch.map(c => c.branch))].join(", "));
  }
}
main();
