/**
 * The claims ladder (Vantage Verification Engine, function 9; Decision Rule "Claims").
 * Every public statement about what The Vantage achieves says only what the results ledger supports.
 * The stage moves forward only when the ledger shows it:
 *   1 → 2 after a positive final wave (T-3) against the comparison group, on the named measure;
 *   2 → 3 after a second cohort and a second facilitator repeat the result.
 * Null results are published too. Change CURRENT_STAGE only with Nolan's sign-off.
 */
export interface ClaimStage {
  n: 1 | 2 | 3;
  name: string;
  /** What we may say publicly at this stage. */
  line: string;
}

export const CLAIM_STAGES: readonly ClaimStage[] = [
  { n: 1, name: "Being tested", line: "Measured against a comparison group, with the success thresholds locked before the first measurement." },
  { n: 2, name: "Early results", line: "Claimed only on the named measure, and only after a positive final wave." },
  { n: 3, name: "Results repeated", line: "Claimed only after a second cohort and a second facilitator get the same result." },
] as const;

export const CURRENT_STAGE: ClaimStage["n"] = 1;
