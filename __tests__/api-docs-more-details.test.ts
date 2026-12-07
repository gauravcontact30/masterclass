import fs from "node:fs";
import path from "node:path";
import { API_PACKAGES } from "@/lib/api-docs";
import { API_DETAILS } from "@/lib/api-docs-details";
import { MORE_AUTHORED_DETAILS, MORE_AUTHORED_ROWS } from "@/lib/api-docs-more-details";
import { FIELD_GUIDES } from "@/lib/api-field-guides";
import { MORE_FIELD_GUIDES } from "@/lib/api-field-guides-more";

const officialCards = (id: string): Record<string, unknown> => {
  const file = path.join(process.cwd(), "content/official/api", `${id}.json`);
  return fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, "utf8")) : {};
};

describe("API Docs: more detail for sixteen technologies", () => {
  it("adds every new member to its technology, once", () => {
    for (const [id, rows] of Object.entries(MORE_AUTHORED_ROWS)) {
      const pkg = API_PACKAGES.find(item => item.id === id);
      expect(pkg).toBeDefined();
      for (const row of rows) expect(pkg!.entries.filter(entry => entry.name === row.name)).toHaveLength(1);
    }
  });

  it("writes pages only for members that exist, without shadowing a curated page or an official card", () => {
    for (const [key, detail] of Object.entries(MORE_AUTHORED_DETAILS)) {
      const [id, ...rest] = key.split(":"); const name = rest.join(":");
      expect(API_PACKAGES.find(item => item.id === id)?.entries.some(entry => entry.name === name)).toBe(true);
      expect(API_DETAILS[key]).toBe(detail);
      expect(officialCards(id)).not.toHaveProperty([name]);
      expect(detail.description.length).toBeGreaterThan(20);
      expect(detail.code.trim()).not.toBe("");
      expect(detail.source).toMatch(/^https:\/\//);
    }
  });

  it("gives the eight new field guides five essentials that exist in their libraries", () => {
    for (const guide of MORE_FIELD_GUIDES) {
      const names = new Set(API_PACKAGES.find(item => item.id === guide.id)!.entries.map(entry => entry.name));
      expect(guide.essentials).toHaveLength(5);
      for (const essential of guide.essentials) expect(names.has(essential.name)).toBe(true);
      expect(FIELD_GUIDES.filter(item => item.id === guide.id)).toHaveLength(1);
    }
  });
});
