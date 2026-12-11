import { TECH_IDS } from "@/lib/tech-notes/meta";
import { loadTechBook } from "@/lib/tech-notes/notes";
(async () => {
  for (const tech of TECH_IDS) {
    const b = await loadTechBook(tech);
    if (b.topics.length > 24) { console.log(`## ${tech} (${b.topics.length}) units: ${b.units.join(" | ")}`); continue; }
    console.log(`## ${tech} units: ${b.units.join(" | ")}\n  ${b.topics.map(t => t.title).join(" ; ")}`);
  }
})();
