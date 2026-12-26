import GUIDES from "@/content/aapex/module-guides.json";

/** One module's place in its slide deck, plus the deck's checkpoints, review questions and field work. */
export interface Quiz { q: string; options: string[]; answer: number; why: string }
export interface ModuleGuide {
  slides: { opening: string; principles: string[]; turn: string; check: string; booklet: string; scenarios: string; almanac: string; closing: string };
  checkpoints?: (Quiz & { point: number; slide: number })[][];
  review?: { slide: number; questions: string[] };
  fieldWork?: { title: string; standard: string; prompts: { q: string; note: string }[]; slides: string };
}

export function guideFor(slug: string, n: number): ModuleGuide | null {
  return slug === "aapex" ? ((GUIDES as unknown as Record<string, ModuleGuide>)[String(n)] ?? null) : null;
}

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const tag = (text: string) => `<p class="slide-tag">${text}</p>`;

/** A question answered in place: radios and CSS, nothing stored or sent. Options and why are already HTML. */
function quiz(id: string, label: string, q: string, options: string[], answer: number, why: string) {
  const rows = options
    .map((o, i) => `<label class="${i === answer ? "right" : "wrong"}"><input type="radio" name="${id}"><span><b>${"ABCD"[i]}</b> ${o}</span></label>`)
    .join("");
  return `<fieldset class="quiz"><legend>${label}</legend><p class="quiz-q">${q}</p>${rows}<p class="why"><b>Answer: ${"ABCD"[answer]}.</b> ${why}</p></fieldset>`;
}

/** The lesson's own "Check" list becomes the same kind of question as the checkpoints. */
function lessonCheck(html: string) {
  return html.replace(
    /(<h3>Check<\/h3>)\n<p>([\s\S]*?)<\/p>\n<ul>([\s\S]*?)<\/ul>\n<details class="answer"><summary>Show the answer<\/summary><p>([A-D])\. ([\s\S]*?)<\/p><\/details>/,
    (_, head: string, q: string, list: string, letter: string, why: string) => {
      const options = [...list.matchAll(/<li>[A-D]\. ([\s\S]*?)<\/li>/g)].map((m) => m[1]);
      return `${head}\n${quiz("check", "Check yourself", q, options, "ABCD".indexOf(letter), why)}`;
    },
  );
}

/** Marks each part of the reading with its slides and puts the deck's checkpoints under the principle they test. */
export function applyGuide(html: string, guide: ModuleGuide | null): string {
  let s = lessonCheck(html);
  if (!guide) return s;
  const t = guide.slides;
  let principle = -1;
  let scenarioSeen = false;
  // One chunk per heading, so a checkpoint lands at the end of its section.
  const parts = s.split(/(?=<h3[ >])/);
  s = parts
    .map((part, i) => {
      const head = /^<h3[^>]*>([\s\S]*?)<\/h3>/.exec(part);
      if (i === 0 || !head) return part.replace(/<\/h2>/, `</h2>\n${tag(t.opening)}`);
      const after = (text: string) => part.replace(head[0], `${head[0]}\n${tag(text)}`);
      if (head[0].includes('class="principle"')) {
        principle++;
        const cps = (guide.checkpoints?.[principle] ?? [])
          .map((c) => quiz(`cp${c.point}`, `Checkpoint ${c.point} · Slide ${c.slide}`, esc(c.q), c.options.map(esc), c.answer, esc(c.why)))
          .join("\n");
        return `${after(t.principles[principle] ?? t.turn)}\n${cps}`;
      }
      const name = head[1];
      if (name === "The turn") return after(t.turn);
      if (name === "Check") return after(t.check);
      if (name === "The booklet") return after(t.booklet);
      if (name.startsWith("Scenario") && !scenarioSeen) {
        scenarioSeen = true;
        return after(t.scenarios);
      }
      if (name.startsWith("Almanac")) return after(t.almanac);
      if (name === "Closing Law") return after(t.closing);
      return part;
    })
    .join("");
  return s;
}
