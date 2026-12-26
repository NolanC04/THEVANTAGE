import { test } from "node:test";
import assert from "node:assert/strict";
import { DEFAULT_PRICES, programPrice, usd } from "../lib/prices.ts";

test("program price follows module count, and a program's own price wins", () => {
  assert.equal(programPrice(DEFAULT_PRICES, "craft", 7), 54);
  assert.equal(programPrice(DEFAULT_PRICES, "craft", 10), 89);
  assert.equal(programPrice(DEFAULT_PRICES, "craft", 11), 119);
  assert.equal(programPrice({ ...DEFAULT_PRICES, "program:craft": 75 }, "craft", 9), 75);
  assert.equal(programPrice(DEFAULT_PRICES, "aapex", 24), 350);
  assert.equal(usd(1200), "$1,200");
});
