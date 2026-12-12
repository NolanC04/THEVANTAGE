import "server-only";
import { lineupName } from "./launchpad";
import { trio, code } from "./program";
import type { LineupOpt } from "@/components/airman/AdminCohortTools";

/** The eight lineups as the admin picks them: name plus the three modules each covers. */
export const lineupOptions = (): LineupOpt[] =>
  Array.from({ length: 8 }, (_, i) => i + 1).map((k) => ({ k, name: lineupName(k), modules: trio(k).map(code).join(" · ") }));

export const setLabel = (set: number[] | null | undefined) =>
  set && set.length ? set.map((k) => `L${k}`).join(" ") : "Not assigned";
