/**
 * Splits a rendered lesson into pages: story, principles, practice and evidence,
 * scenarios, Almanac. A lesson without those headings stays one page.
 */
export interface LessonPage { title: string; html: string }

const BREAKS: { title: string; heading: RegExp }[] = [
  { title: "The principle", heading: /<h3 class="principle">/ },
  { title: "Evidence and practice", heading: /<h3>(The evidence|Check)<\/h3>/ },
  { title: "Scenarios", heading: /<h3>Scenario/ },
  { title: "Your Almanac", heading: /<h3>Almanac/ },
];

export function lessonPages(html: string): LessonPage[] {
  const cuts: { at: number; title: string }[] = [];
  let from = 0;
  for (const b of BREAKS) {
    const hit = b.heading.exec(html.slice(from));
    if (!hit) continue;
    let at = from + hit.index;
    // The question that introduces a section, and its painting, travel with it.
    const lead = /(?:<p><strong>A (?:question|thought) for you<\/strong><\/p>(?:(?!<h[2-4])[\s\S])*)$/.exec(html.slice(from, at));
    if (lead) at = from + lead.index;
    cuts.push({ at, title: b.title });
    from += hit.index + hit[0].length;
  }
  const starts = [{ at: 0, title: "The story" }, ...cuts];
  return starts.map((s, i) => ({ title: s.title, html: html.slice(s.at, starts[i + 1]?.at) })).filter((p) => p.html.trim());
}
