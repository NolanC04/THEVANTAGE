import { test } from "node:test";
import assert from "node:assert/strict";
import { isPrivatePath } from "../lib/observe/private-paths.ts";

test("analytics never records the pilot segment, the Almanac, admin or API", () => {
  for (const p of ["/airman", "/airman/app/launchpad/1/3", "/account", "/account/almanac", "/admin", "/api/dome"]) assert.equal(isPrivatePath(p), true, p);
});

test("public pages are recorded, and look-alike paths are not swept in", () => {
  for (const p of ["/", "/nocturnes", "/organizations", "/library", "/airmanship", "/accounting"]) assert.equal(isPrivatePath(p), false, p);
});
