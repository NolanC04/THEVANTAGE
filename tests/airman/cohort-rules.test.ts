import { test } from "node:test";
import assert from "node:assert/strict";
import { PASSPHRASE, normalizePassphrase, parseLineups, lineupOfModule, materialAllowed, PASSPHRASE_ROLES } from "../../lib/airman/cohort-rules.ts";

test("passphrases: 4–12 letters, digits, dashes; spaces become dashes; uppercased", () => {
  assert.equal(normalizePassphrase(" frost a "), "FROST-A");
  for (const ok of ["TEST", "FROST-A", "MALM-2027-A", "TEST-01"]) assert.ok(PASSPHRASE.test(normalizePassphrase(ok)), ok);
  for (const bad of ["ABC", "-ABCD", "ABCD-", "AB!CD", ""]) assert.ok(!PASSPHRASE.test(normalizePassphrase(bad)), bad);
  assert.equal(normalizePassphrase("ABCDEFGHIJKLMNOP").length, 12);
});

test("a shared passphrase never grants admin or rater", () => {
  assert.ok(!(PASSPHRASE_ROLES as readonly string[]).includes("admin"));
  assert.ok(!(PASSPHRASE_ROLES as readonly string[]).includes("rater"));
});

test("lineups parse from lists, comma strings and ranges, clamped to 1–8", () => {
  assert.deepEqual(parseLineups([3, 1, 1]), [1, 3]);
  assert.deepEqual(parseLineups("1, 2 ,5"), [1, 2, 5]);
  assert.deepEqual(parseLineups("3-1, 8, 9, 0, x"), [1, 2, 3, 8]);
  assert.deepEqual(parseLineups(""), []);
});

test("modules map to lineups: M01/M09/M17 are L1, M24 is L8", () => {
  assert.deepEqual([1, 9, 17, 8, 24].map(lineupOfModule), [1, 1, 1, 8, 8]);
});

test("material set gates what a facilitator opens; empty set means unrestricted", () => {
  assert.deepEqual(materialAllowed([], [1, 9, 17]), { ok: true });
  assert.deepEqual(materialAllowed(null, [5]), { ok: true });
  assert.deepEqual(materialAllowed([1, 2], [1, 9, 17]), { ok: true });
  assert.deepEqual(materialAllowed([1], [1, 2, 10]), { ok: false, outside: [2, 10] });
});
