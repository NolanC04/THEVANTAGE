// The Paideia Almanac No. 3: Rare Value. Written 28 Nov 2026 for the launch ads.
// Every "why it works" citation was checked against the original study on 28 Nov 2026.
import type { Workbook } from "./types.ts";

export const RARE_VALUE: Workbook = {
  slug: "rare-value",
  number: 3,
  title: "Rare Value",
  promise: "Find what people need from you that they can't get elsewhere, and produce more of it.",
  definition: "Your value is what people want from you, plus how hard it is to get anywhere else.",
  definitionCredit: "Adapted, with credit, from Alex M H Smith's “value is desirability plus scarcity.”",
  skills: ["Your Strengths", "Unique Value", "Cross-Domain Integration"],
  pdf: "paideia-almanac-03-rare-value.pdf",
  steps: [
    {
      id: "s1",
      kicker: "Step 1 of 7 · Start here",
      title: "Why rare matters now",
      intro: [
        "AI is getting very good at the parts of work that can be written down. That turns a lot of what used to be scarce into something anyone can get for free.",
        "What stays scarce is harder to copy: the mix of strengths, judgment and trust that only you bring. This workbook helps you find it, check it against reality, and make more of it.",
        "Seven steps. Do them in order. Plan on a weekend.",
      ],
      items: [
        { type: "text", id: "s1_q1", label: "1.1 What do people already come to you for, even when it isn't your job?", lines: 4 },
        { type: "text", id: "s1_q2", label: "1.2 What part of your work could a free AI tool already do about as well as you?", lines: 3 },
      ],
      why: {
        text: "When researchers rated the tasks in U.S. jobs, about 80% of workers had at least a tenth of their tasks exposed to language models, and about 19% had at least half. What's left over is where your value will sit.",
        cite: "Eloundou, Manning, Mishkin & Rock (2023), “GPTs are GPTs,” arXiv:2303.10130.",
      },
    },
    {
      id: "s2",
      kicker: "Step 2 of 7 · Shield · Your Strengths",
      title: "Where you stand",
      intro: [
        "Take three things from your answer to 1.1 and score each out of 5. Want: how much do people actually want it? Rarity: how hard is it to get elsewhere, counting a quick search, a coworker or an AI tool? Be harsh. Most people overrate Want and underrate how easy they are to replace.",
      ],
      items: [
        { type: "scores", id: "s2_scores", label: "2.1 Score three things people come to you for.", rows: 3, cols: ["What people come to you for", "Want /5", "Rarity /5"] },
        { type: "chart", id: "s2_chart", label: "2.2 Where each one sits", from: "s2_scores", quadrants: { tr: "Rare value", tl: "Replaceable", br: "Hidden", bl: "Background" }, x: "Rarity: how hard it is to get elsewhere", y: "Want" },
        { type: "text", id: "s2_q3", label: "2.3 Which one sits closest to Rare value? What is keeping it from scoring higher?", lines: 2 },
      ],
      why: {
        text: "People who used a top strength in a new way every day for a week were happier six months later than a placebo group. Naming their strengths without using them made no lasting difference.",
        cite: "Seligman, Steen, Park & Peterson (2005), American Psychologist 60(5), 410-421.",
      },
    },
    {
      id: "s3",
      kicker: "Step 3 of 7 · Shield · Check your view",
      title: "What others see",
      intro: [
        "You are not the best judge of your own value. This weekend, ask three people who see you work one question, and write down their exact words: “What do you come to me for that you wouldn't bring to anyone else?”",
      ],
      items: [
        { type: "pairs", id: "s3_people", label: "3.1 Their answers", rows: 3, cols: ["Who", "What they said, word for word"] },
        { type: "text", id: "s3_q2", label: "3.2 Where do their answers match yours from Step 2? Where do they surprise you?", lines: 3 },
        { type: "text", id: "s3_q3", label: "3.3 Rescore your strongest item now. Did Want or Rarity change, and why?", lines: 2 },
      ],
      why: {
        text: "Across many studies, people's ratings of their own skill relate only modestly to how they actually perform. Other people's predictions of a person's outcomes are sometimes more accurate than that person's own.",
        cite: "Dunning, Heath & Suls (2004), Psychological Science in the Public Interest 5(3).",
      },
    },
    {
      id: "s4",
      kicker: "Step 4 of 7 · Sword · Unique Value",
      title: "Put it to work",
      intro: [
        "Pick the one item closest to Rare value. Now plan when you will use it, not just that you will. Write each plan as: If (a situation that will happen), then I will (a specific action).",
      ],
      items: [
        { type: "ifthen", id: "s4_plans", label: "4.1 Three if-then plans for this month", rows: 3 },
        { type: "text", id: "s4_q2", label: "4.2 Who needs this most and isn't getting it from you yet?", lines: 2 },
        { type: "text", id: "s4_q3", label: "4.3 What would make it rarer: a skill to add, a result you can show, or a person to serve?", lines: 3 },
      ],
      why: {
        text: "A review of 94 studies with more than 8,000 people found that if-then plans had a medium-to-large effect on reaching goals, on top of simply intending to.",
        cite: "Gollwitzer & Sheeran (2006), Advances in Experimental Social Psychology 38, 69-119.",
      },
    },
    {
      id: "s5",
      kicker: "Step 5 of 7 · The traps",
      title: "Five ways to fool yourself",
      intro: ["Before you build on it, make sure it's real. Tick any trap you recognize, and write where it shows up."],
      items: [
        {
          type: "traps",
          id: "s5_traps",
          traps: [
            { name: "The title trap", why: "Confusing what you hold (a rank, a degree, a certificate) with what people get.", test: "If you kept the title and stopped doing the work, would anyone notice?" },
            { name: "The busy trap", why: "Hours are not value.", test: "What did someone get from your last ten hours that they couldn't get elsewhere?" },
            { name: "The liked trap", why: "Being liked is not being needed.", test: "Has anyone gone out of their way, paid, or waited for it?" },
            { name: "The tool trap", why: "A skill a free tool does in seconds is no longer rare on its own.", test: "Try it with an AI tool. Is the result good enough for most people?" },
            { name: "The different trap", why: "Unusual is not the same as wanted.", test: "Who has asked for it in the last month?" },
          ],
        },
      ],
      why: {
        text: "When a call center gave agents an AI assistant, productivity rose 14% on average and 34% for the newest workers, with little gain for the most skilled. The tool spread the best workers' know-how to everyone, so what can be written down and copied stops being rare.",
        cite: "Brynjolfsson, Li & Raymond (2025), Quarterly Journal of Economics 140(2), 889-942.",
      },
    },
    {
      id: "s6",
      kicker: "Step 6 of 7 · Star · Cross-Domain Integration",
      title: "The stack game",
      intro: [
        "Rare value often lives where two ordinary things meet. Neither one is rare alone; the combination is.",
        "List five skills or areas of knowledge from different parts of your life: work, hobbies, how you grew up, service, faith, a trade. Then pair them up.",
      ],
      items: [
        { type: "list", id: "s6_skills", label: "6.1 Five things you know or can do, from different parts of your life", rows: 5 },
        { type: "stack", id: "s6_pairs", label: "6.2 Pick three pairs nobody around you has. For each, who needs it and what could it look like?", rows: 3, cols: ["Pair (A + B)", "Who would need this?", "What could it look like?"] },
        { type: "text", id: "s6_q3", label: "6.3 Which pair could you test in the next 30 days, and how?", lines: 3 },
      ],
      why: {
        text: "In a study of 17.9 million scientific papers, work grounded mostly in familiar ideas with a dash of unusual combinations was about twice as likely to become a hit.",
        cite: "Uzzi, Mukherjee, Stringer & Jones (2013), Science 342(6157), 468-472.",
      },
    },
    {
      id: "s7",
      kicker: "Step 7 of 7 · Your life on one page",
      title: "Where your value is building",
      intro: [
        "Rate each area of your life from 1 to 5 on how much your rare value is building each of the four Rs right now. Revenue: what comes in. Reputation: what people say when you're not in the room. Resources: skills, knowledge, tools. Relationships: who you can call.",
      ],
      items: [
        { type: "grid", id: "s7_grid", rows: ["Work", "Family", "Health", "Faith", "Community", "Learning"], cols: ["Revenue", "Reputation", "Resources", "Relationships"] },
        { type: "text", id: "s7_q2", label: "7.2 Where is it building fastest? Where is it leaking?", lines: 2 },
        { type: "text", id: "s7_q3", label: "7.3 One step this week. Be specific: what, when, and with whom.", lines: 2 },
      ],
      why: {
        text: "Across decades of research, specific, challenging goals led to better performance than vague goals like “do your best.”",
        cite: "Locke & Latham (2002), American Psychologist 57(9), 705-717.",
      },
    },
  ],
};
