import { renderMarkdown } from "./markdown";
import { CLOSING_LAWS, FIGURES, plate } from "./lesson-figures";

/** Painting shown where a lesson names a plate, matched on the plate's name. */
const PLATES: [RegExp, string, string][] = [
  [/undug well/i, "ridge-first-light.jpg", "Oil painting: a figure on a ridge at first light"],
  [/scales/i, "brass-scales-candlelight.jpg", "Oil painting: brass scales by candlelight"],
  [/key/i, "iron-key-on-marble.jpg", "Oil painting: an iron key on dark marble"],
  [/compass/i, "brass-compass-on-stone.jpg", "Oil painting: a brass compass on stone"],
  [/lit from one side/i, "candle-on-stone.jpg", "Oil painting: a single candle on stone"],
  [/circle/i, "hands-cupped-warm-glow.jpg", "Oil painting: hands cupped around a warm light"],
  [/blank page/i, "open-book-blank-pages.jpg", "Oil painting: an open book with blank pages"],
];

/** Keeps the author's name out of a reading. The stored lesson is untouched. */
export function withoutAuthorName(md: string): string {
  const [body, sources] = md.split(/^## Sources$/m);
  let s = body
    // The "where I stand" section goes whole, up to the closing instruction or next heading.
    .replace(/^\*\*Where Nolan stands\.\*\*[\s\S]*?(?=\n\n(?:\*Mark|## )|(?![\s\S]))/m, "")
    .replace(/Nolan teaches gratitude as a ledger/g, "Gratitude works as a ledger")
    .replace(/ In his words: (\w)/g, (_, c: string) => ` ${c.toUpperCase()}`)
    .replace(/Nolan wrote it plainly in his notes/g, "The course notes put it plainly")
    .replace(/Nolan writes,/g, "The course notes say,")
    .replace(/Nolan Brain Notes/g, "course notes")
    .replace(/\b(in|from) his (own )?notes\b/g, "$1 the course notes")
    .replace(/Nolan's/g, "this course's")
    .replace(/\bNolan\b(?!:)/g, "this course");
  s = s.replace(/(^|[.!?]["”]?\s+|\*\*\s*|\n)this course/g, "$1This course");
  if (sources === undefined) return s;
  // Sources list published research; internal deck and note references stay with the author.
  const cited = sources.split("\n").filter((l) => !/^- .*(Nolan|AAPEX|Brain Notes|Brand Notes|story bank)/.test(l)).join("\n");
  return `${s}## Sources${cited}`;
}

/**
 * The reading template for program lessons. It changes how a stored lesson is shown, never
 * the stored text: front matter becomes plates, the author's name stays out of the reading,
 * and cited claims get their figures.
 */
export function renderLesson(md: string, key: string, title: string): string {
  let s = md.replace(/\r/g, "").replace(/\[PLATE PROMPT:[^\]]*\]/g, "");

  // Title page: the page header already carries module and title.
  s = s.replace(/^## Frontispiece$/m, "").replace(/^\*\*MODULE \d+\*\*$/m, "").replace(new RegExp(`^\\*\\*${title.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\*\\*$`, "m"), "").replace(/^The Vantage by Langford$/m, "");

  // Primers become a single question for the reader.
  s = s.replace(/^## Primer · .*$/gm, "").replace(/^\*\*A QUESTION\*\*$/gm, "**A question for you**").replace(/^\*\*A (STATEMENT|DESCRIPTION)\*\*$/gm, "**A thought for you**").replace(/^\*\*DISCUSS\*\* · /gm, "**Talk it over:** ");

  s = s.replace(/^## The story$/m, "");

  s = withoutAuthorName(s);

  const law = CLOSING_LAWS[key];
  if (law) s = s.replace(/\[NOLAN: Closing Law[^\]]*\]/, law);

  // Answers stay closed until the reader chooses.
  let answer = "";
  s = s.replace(/^\*Answer: (.+)\*$/m, (_, a: string) => { answer = a; return "%%ANSWER%%"; });

  let html = renderMarkdown(s);

  html = html.replace(/<p>PLATE(?: [IVX]+)? — ([^<]*?)(?:<br>)?<\/p>/g, (_, name: string) => {
    const hit = PLATES.find(([re]) => re.test(name));
    return hit ? plate(hit[1], hit[2]) : "";
  });
  html = html.replace(/<h3>The principle · ([^<]+)<\/h3>/g, '<h3 class="principle"><span>The principle</span>$1</h3>');
  html = html.replace(/<h3>Closing Law<\/h3>\n<p>([\s\S]*?)<\/p>/, '<h3>Closing Law</h3>\n<p class="law">$1</p>');
  if (answer) html = html.replace("<p>%%ANSWER%%</p>", `<details class="answer"><summary>Show the answer</summary>${renderMarkdown(answer)}</details>`);

  for (const [marker, figure] of FIGURES[key] ?? []) {
    const blocks = html.split(/(?<=<\/(?:p|blockquote|ul|h2|h3|h4)>)\n/);
    const i = blocks.findIndex((b) => b.includes(marker));
    if (i >= 0) blocks.splice(i + 1, 0, figure);
    html = blocks.join("\n");
  }
  return html;
}
