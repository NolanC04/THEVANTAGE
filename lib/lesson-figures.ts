/**
 * Figures for lesson claims. Every number here is from the study named in its caption;
 * pictures of ideas carry no numbers. Server-rendered HTML, styled by .lesson in globals.css.
 */
const fig = (title: string, body: string, source: string) =>
  `<figure class="fig"><p class="fig-title">${title}</p>${body}<figcaption>${source}</figcaption></figure>`;

const P = "/images/paintings/";
export const plate = (file: string, alt: string) => `<figure class="lesson-plate"><img src="${P}${file}" alt="${alt}" loading="lazy"></figure>`;

const bar = (label: string, value: string, width: number) =>
  `<div class="bar"><span>${label}</span><i style="width:${width}%"></i><b>${value}</b></div>`;

const badHeavier = fig(
  "Ten things went right. Which one do you replay?",
  `<div class="dots" role="img" aria-label="Nine small dots and one large one">${'<i></i>'.repeat(9)}<i class="big"></i></div><p>Nine that went right · one that went wrong</p>`,
  "Illustration of the idea, not data. Baumeister et al., 2001.",
);

const weekly = fig(
  "What students wrote about, week by week",
  `<div class="cols"><div class="hi"><b>Gratitude</b><span>Rated life as a whole higher · more hopeful about the week ahead · fewer physical complaints</span></div><div><b>Hassles</b><span>The comparison group for those results</span></div></div>`,
  "Emmons & McCullough, 2003, Study 1: 192 students, weekly reports.",
);

const dose = fig(
  "How often, over six weeks",
  `<div class="cols"><div class="hi"><b>Once a week</b><span>Grew happier</span></div><div><b>Three times a week</b><span>Did not</span></div></div>`,
  "Lyubomirsky, Sheldon & Schkade, 2005.",
);

const reviews = fig(
  "The effect shrinks as the comparison gets stronger",
  bar("Against doing nothing", "d = .31", 100) + bar("Against another activity", "d = .17", 55) + bar("Against another helpful activity", "d = −.03", 2),
  "Well-being. Davis et al., 2016. d is the size of the difference; about .2 is small.",
);

const mood = fig(
  "Low mood and worry, 27 studies",
  bar("Right after", "g = −0.29", 29) + bar("At follow-up", "g = −0.23", 23),
  "Cregg & Cheavens, 2021. Negative means lower. Bars are drawn on a scale where 1.0 is full width.",
);

const ledgers = fig(
  "Three ledgers",
  `<div class="cols three"><div class="hi"><b>Baseline</b><span>What you have that would astonish someone a century ago</span></div><div><b>Trend</b><span>What is actually getting better or worse, by data</span></div><div><b>Agency</b><span>What is still yours to fix</span></div></div>`,
  "Gratitude is the first ledger. Honest critique lives in the other two.",
);

const loop = fig(
  "The loop you are training",
  `<ol class="chain"><li>Perception</li><li>Attention</li><li>Rewiring</li><li>Resilience</li></ol>`,
  "The AAPEX frame for this module.",
);

/** Figures placed after the first block containing the marker, per lesson. */
export const FIGURES: Record<string, [marker: string, html: string][]> = {
  "aapex/1": [
    ["The reflex outlived its use", badHeavier],
    ["(Emmons &amp; McCullough, 2003)", weekly],
    ["(Lyubomirsky, Sheldon &amp; Schkade, 2005)", dose],
    ["A practice is done on purpose", loop],
    ["<strong>What the larger reviews say.</strong>", reviews + mood],
    ["<strong>Three ledgers.</strong>", ledgers],
  ],
};

/** Closing Laws Nolan has written that are not yet in the stored lesson. His words only. */
export const CLOSING_LAWS: Record<string, string> = {
  "aapex/1":
    "Discerning the differentiation of your actions, your life, your perspective, or your circumstances can transcend your understanding of where you stand in relation to the world around you and your abilities in the world to come.",
};
