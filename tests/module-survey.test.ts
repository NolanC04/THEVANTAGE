import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

test("module survey ids are unique and stay storable", () => {
  const data = JSON.parse(readFileSync("content/aapex/module-surveys.json", "utf8")) as Record<string, { growth: { id: string; q: string }[]; faqs: unknown[] }>;
  for (const m of Object.values(data)) {
    const ids = m.growth.map((g) => g.id);
    assert.equal(new Set(ids).size, ids.length);
    assert.ok(ids.every((id) => /^[a-z_]+$/.test(id) && !["goals_now", "motivations_now", "question"].includes(id)));
    assert.ok(m.faqs.length > 0);
  }
});
