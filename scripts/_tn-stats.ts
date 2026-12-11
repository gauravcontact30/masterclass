import { TECH_IDS } from "@/lib/tech-notes/meta";
import { loadTechBook } from "@/lib/tech-notes/notes";
(async () => {
  const rows: string[] = [];
  for (const tech of TECH_IDS) {
    const b = await loadTechBook(tech);
    const avg = (f: (t: (typeof b.topics)[number]) => number) => (b.topics.reduce((s, t) => s + f(t), 0) / b.topics.length).toFixed(1);
    rows.push([tech.padEnd(16), b.topics.length, avg(t => t.notes.length), avg(t => t.ideas.length), avg(t => t.keys.length), avg(t => t.tips.length), avg(t => t.code.length), avg(t => t.interview.length), avg(t => t.mcqs.length), b.questions.length, b.profile.features.length, b.profile.takeaways.length, b.profile.cases.length, b.profile.prep?.companies.length ?? 0, b.profile.prep?.steps.length ?? 0].join("\t"));
  }
  console.log("tech\ttopics\tnotes\tideas\tkeys\ttips\tcode\tiq\tmcq\tbank\tfeat\ttake\tcases\tcomp\tsteps");
  console.log(rows.join("\n"));
})();
