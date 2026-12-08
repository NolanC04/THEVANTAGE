// Operating Model v1.0 (5 Dec 2026): builds an import bundle from content/aapex/*.json.
// The bundle goes through Admin → Import content: every module shows a diff and needs approval before it saves.
// Lineup content (name, hook, field set) rides on each lineup's Phase 1 module (modules 1-8).
import { readFileSync, writeFileSync } from "fs";

const read = (f) => JSON.parse(readFileSync(`content/aapex/${f}`, "utf8"));
const mods = ["phase1-shield.json", "phase2-sword.json", "phase3-star.json"].flatMap((f) => read(f).modules);
const lineups = read("lineups.json").lineups;
const booklets = new Map(read("booklets.json").booklets.map((b) => [b.n, b]));
const recall = new Map(lineups.flatMap((l) => l.recall.map((r) => [r.module, r.prompt])));
const out = mods.map((m) => {
  const l = lineups.find((x) => x.n === m.n);
  return {
    n: m.n,
    dilemmas: m.dilemmas,
    framework: m.framework,
    check: m.check,
    recall_prompt: recall.get(m.n),
    ...(booklets.has(m.n) ? { hook: booklets.get(m.n).hook, booklet: { objective: booklets.get(m.n).objective, chapters: booklets.get(m.n).chapters, closing_law: booklets.get(m.n).closing_law, sources: booklets.get(m.n).sources } } : {}),
    ...(l ? { lineup: { name: l.name, hook: l.hook, name_status: l.name_status, field_set: l.field_set } } : {}),
  };
});
writeFileSync("operating-model-bundle.json", JSON.stringify({ source: "Operating Model v1.0 content (5 Dec 2026, draft for review)", modules: out }, null, 2));
console.log(`operating-model-bundle.json: ${out.length} modules`);
