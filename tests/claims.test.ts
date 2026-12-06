import { test } from "node:test";
import assert from "node:assert/strict";
import { CLAIM_STAGES, CURRENT_STAGE } from "../lib/claims.ts";

test("claims ladder has the three locked stages, in order", () => {
  assert.deepEqual(CLAIM_STAGES.map((s) => s.name), ["Being tested", "Early results", "Results repeated"]);
});

test("public claim stays at 'being tested' until the results ledger supports more", () => {
  assert.equal(CURRENT_STAGE, 1);
});
