// The Paideia Almanac No. 3: Rare Value. Written 28 Nov 2026 for the launch ads; revised the same night
// (outcome-first headline, fictional worked example, Blueprint finish, tighter research claims).
// Every "why it works" citation was checked against the original study on 28 Nov 2026. Each box says
// what the study measured and where it stops, so no claim reaches further than its evidence.
import type { Workbook } from "./types.ts";

export const RARE_VALUE: Workbook = {
  slug: "rare-value",
  number: 3,
  title: "Rare Value",
  promise: "Discover what makes you difficult to replace.",
  pitch: "A research-informed weekend workbook to find your most valuable strengths, build your advantage, and create opportunities as AI changes work.",
  definition: "Your value is what people want from you, plus how hard it is to get anywhere else.",
  definitionCredit: "Adapted, with credit, from Alex M H Smith's “value is desirability plus scarcity.”",
  skills: ["Your Strengths", "Unique Value", "Cross-Domain Integration"],
  worthNote: "This workbook looks at your professional and practical value: what you offer other people and how hard it is to find elsewhere. It says nothing about your worth as a person, which isn't up for scoring.",
  author: {
    name: "Nolan Langford",
    credentials: "Master Resilience Trainer · Resiliency instructor · Builder of 27 programs",
    paragraphs: [
      "I'm Nolan Langford. I'm serving in the U.S. Air Force, where I teach resilience, and I build programs for people in transition who intend to build something.",
      "Twice, turbulence took my structure and I drifted. Twice, structure gave me back my direction. Every program here is the system I needed and didn't have.",
      "The Vantage rests on one idea: as technology makes the world faster, it should also return people to themselves. This workbook is a small piece of that structure: a few honest questions, real research, and a plan you can act on this week.",
    ],
  },
  examplePerson: "Jordan, 28, a warehouse shift lead who coaches youth wrestling and fixes older diesel trucks on weekends. Jordan is fictional, written to show how ordinary skills can combine into something rare.",
  pdf: "paideia-almanac-03-rare-value.pdf",
  steps: [
    {
      id: "s1",
      kicker: "Step 1 of 7 · Start here",
      title: "Why rare matters now",
      intro: [
        "AI is getting very good at the parts of work that can be written down. That turns a lot of what used to be scarce into something anyone can get for free.",
        "What stays scarce is harder to copy: the mix of strengths, judgment and trust that only you bring. This workbook helps you find it, check it against reality, and turn it into a plan.",
        "Seven steps, a one-page Blueprint, and a check-in 30 days later. Do them in order. Plan on a weekend.",
      ],
      items: [
        { type: "text", id: "s1_q1", label: "1.1 What do people already come to you for, even when it isn't your job?", lines: 4 },
        { type: "text", id: "s1_q2", label: "1.2 What part of your work could a free AI tool already do about as well as you?", lines: 3 },
      ],
      example: [
        "1.1 People come to me to settle schedule fights, to explain new equipment to new hires, and to look at their trucks when something sounds wrong.",
        "1.2 The schedule itself, and the training sheets. A tool can write both in a minute.",
      ],
      why: {
        text: "Researchers estimated that about 80% of U.S. workers have at least a tenth of their tasks exposed to language models. Exposure measures what the tools could touch, not a forecast of lost jobs, but it is a good reason to know which part of your work sits outside that list.",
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
        { type: "scores", id: "s2_scores", label: "2.1 Score three things people come to you for.", rows: 3, cols: ["What people come to you for", "Want /5", "Rarity /5"],
          anchors: [
            { name: "Want", levels: ["Almost nobody asks for it.", "A few people ask now and then.", "People ask often, wait for it, or would pay for it."] },
            { name: "Rarity", levels: ["Anyone nearby, or a free tool, does it as well.", "A few people you know could do it about as well.", "You'd struggle to name anyone else who does it this way."] },
          ] },
        { type: "chart", id: "s2_chart", label: "2.2 Where each one sits", from: "s2_scores", quadrants: { tr: "Rare value", tl: "Replaceable", br: "Hidden", bl: "Background" }, x: "Rarity: how hard it is to get elsewhere", y: "Want" },
        { type: "text", id: "s2_q3", label: "2.3 Which one sits closest to Rare value? What is keeping it from scoring higher?", lines: 2 },
      ],
      example: [
        "2.1 Settling schedule conflicts: Want 4, Rarity 3. Explaining equipment to new hires: Want 4, Rarity 2. Fixing older diesel trucks: Want 3, Rarity 4.",
        "2.3 The trucks are rarest, but not many people want them fixed badly enough to pay. Training is wanted, but I scored it as easy to replace.",
      ],
      why: {
        text: "In one study, people who used a top strength in a new way every day for a week reported more happiness than a placebo group for up to six months; naming strengths alone did not. It measured well-being, not career value, so take one lesson: use a strength, don't just name it.",
        cite: "Seligman, Steen, Park & Peterson (2005), American Psychologist 60(5), 410-421.",
      },
    },
    {
      id: "s3",
      kicker: "Step 3 of 7 · Shield · Check your view",
      title: "What others see",
      intro: [
        "You are not the best judge of your own value. This weekend, ask three people who see you work one question, and write down their exact words: “What do you come to me for that you wouldn't bring to anyone else?”",
        "Keep two kinds of evidence apart. What people say (thanks, praise) is a signal. What people do (ask again, wait, pay, refer someone, a result you can count) is proof of demand.",
      ],
      items: [
        { type: "pairs", id: "s3_people", label: "3.1 Their answers", rows: 3, cols: ["Who", "What they said, word for word"] },
        { type: "text", id: "s3_q2", label: "3.2 Where do their answers match yours from Step 2? Where do they surprise you?", lines: 3 },
        { type: "text", id: "s3_q3", label: "3.3 Rescore your strongest item now. Did Want or Rarity change, and why?", lines: 2 },
        { type: "text", id: "s3_q4", label: "3.4 What have people done, not just said? Asked again, waited, paid, referred someone, or a result you can count.", lines: 2 },
      ],
      example: [
        "3.1 A new hire: “You make it okay to ask dumb questions.” My supervisor: “You stay calm when a shift falls apart.” A wrestler's parent: “My kid listens to you.”",
        "3.3 Nobody mentioned the training sheets. They meant how I teach under pressure. That isn't easy to replace, so training goes from Rarity 2 to 4.",
        "3.4 Said: all three of the quotes above. Did: my supervisor asked me to train the next new hire too. Nobody has done anything about the trucks.",
      ],
      why: {
        text: "Across many studies, people's ratings of their own skill relate only modestly to how they actually perform, and other people sometimes predict a person's outcomes better than that person does. That's why this step asks others instead of trusting your own score.",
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
      example: [
        "4.1 If a new hire starts on my shift, then I'll walk their first two hours with them myself. If a shift falls apart, then afterward I'll write down what I said that settled it.",
        "4.2 The other shift leads, whose new people quit in the first month.",
        "4.3 A result I can show: how many of my new hires are still here after 90 days.",
      ],
      why: {
        text: "Across 94 studies with more than 8,000 people, those who wrote if-then plans reached their goals more often than those who only set the goal, with an average effect in the medium-to-large range. Results varied by goal and setting, so treat the plans as a strong habit, not a guarantee.",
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
      example: [
        "The tool trap: my training sheets. A tool writes them fine. The sheets were never the value.",
        "The liked trap: truck repair. Friends love it, but nobody has paid or waited for it.",
      ],
      why: {
        text: "At one company, an AI assistant raised customer-support agents' issues resolved per hour by 14% on average and 34% for novice workers, with minimal effect for the most experienced. The authors suggest the tool spread top workers' practices to everyone. It's one workplace, but it shows how fast know-how that can be written down gets shared.",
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
      example: [
        "6.1 A: Running a warehouse floor. B: Coaching youth wrestling. C: Diesel repair. D: Staying calm under pressure. E: Explaining things simply.",
        "6.2 A and B: an onboarding routine that keeps new hires past their first month, for warehouse managers. C and E: short how-to videos, for owners of older trucks.",
        "6.3 A and B. I'll ask to run onboarding for the next two hires and track who stays.",
      ],
      why: {
        text: "Across 17.9 million scientific papers, those built mostly on familiar combinations of prior work, with a small share of unusual ones, were about twice as likely to be among the most cited. That's science, not careers, so read it as a reason to test pairings, not a promise that they pay.",
        cite: "Uzzi, Mukherjee, Stringer & Jones (2013), Science 342(6157), 468-472.",
      },
    },
    {
      id: "s7",
      kicker: "Step 7 of 7 · Your life on one page",
      title: "Where your value is building",
      intro: [
        "Rate each area of your life from 1 to 5 on how much your rare value is building each of the four Rs right now. Revenue: what comes in. Reputation: what people say when you're not in the room. Resources: skills, knowledge, tools. Relationships: who you can call.",
        "Not every R fits every area. Revenue from your faith or your family may make no sense, so mark those N/A and leave them out of the totals.",
      ],
      items: [
        { type: "grid", id: "s7_grid", rows: ["Work", "Family", "Health", "Faith", "Community", "Learning"], cols: ["Revenue", "Reputation", "Resources", "Relationships"], allowNA: true },
        { type: "text", id: "s7_q2", label: "7.2 Where is it building fastest? Where is it leaking?", lines: 2 },
        { type: "text", id: "s7_q3", label: "7.3 One step this week. Be specific: what, when, and with whom.", lines: 2 },
      ],
      example: [
        "7.2 Building fastest in Work, through Reputation and Relationships. Leaking in Revenue: I do the training for free and nobody above me sees it.",
        "7.3 Thursday, ask my operations manager for 20 minutes to pitch running new-hire onboarding.",
      ],
      why: {
        text: "Across decades of lab and field studies, specific, challenging goals led to higher performance than vague goals like “do your best,” especially when people were committed and got feedback. The grid itself is a self-check, not a validated test; its job is to point you to one specific step.",
        cite: "Locke & Latham (2002), American Psychologist 57(9), 705-717.",
      },
    },
    {
      id: "s8",
      kicker: "Finish · Your Rare Value Blueprint",
      title: "Your Rare Value Blueprint",
      intro: [
        "Pull everything onto one page. This is what you walk away with: a clear statement of your value, who it's for, why it's hard to copy, and what you'll do with it in the next 30 days. Keep it where you'll see it, and show it to one person who will hold you to it.",
      ],
      items: [
        { type: "sentence", id: "s8_value", label: "Your value, in one sentence", parts: ["I help", "to", "by"] },
        { type: "text", id: "s8_who", label: "Who it's for: the people who need it most, as specifically as you can name them", lines: 2 },
        { type: "text", id: "s8_edge", label: "Your advantage: the pairing or experience that makes it hard to copy (from Step 6)", lines: 2 },
        { type: "text", id: "s8_said", label: "What people say: praise and thanks (a signal)", lines: 2 },
        { type: "text", id: "s8_did", label: "What people do: asked again, waited, paid, referred, or a result you can count (proof)", lines: 2 },
        { type: "list", id: "s8_plan", label: "Your 30-day plan", rows: 4, labels: ["Week 1", "Week 2", "Week 3", "Week 4"] },
      ],
      example: [
        "Value: I help warehouse managers to keep new hires past their first month by training them calmly on the floor, the way a coach teaches a nervous athlete.",
        "Who: managers at the two distribution centers in town, starting with my own operations manager.",
        "Advantage: floor experience plus years of coaching kids under pressure.",
        "Said: “You make it okay to ask dumb questions,” from a new hire.",
        "Did: my supervisor asked me to train the next hire too.",
        "30 days: Week 1, pitch onboarding. Week 2, run it for the next two hires. Week 3, write down what works. Week 4, show the results to my manager.",
      ],
      why: {
        text: "No study validates this page. It gathers your answers into one place so you can act on them, and so someone else can hold you to them.",
        cite: "",
      },
    },
    {
      id: "s9",
      kicker: "Day 30 · Check back",
      title: "Your 30-day check-in",
      intro: [
        "Come back 30 days after you finish the Blueprint. Put a date in your calendar now. Answer from what happened, not from what you meant to do.",
      ],
      items: [
        { type: "scores", id: "s9_rescore", label: "Rescore your strongest item from Step 2", rows: 1, cols: ["Your strongest item", "Want /5", "Rarity /5"] },
        { type: "text", id: "s9_done", label: "Which weeks of your 30-day plan did you actually do? What got in the way of the rest?", lines: 2 },
        { type: "text", id: "s9_did", label: "What did people do this month, not just say? Count it where you can.", lines: 2 },
        { type: "text", id: "s9_learned", label: "What did you learn about your value that you didn't know 30 days ago?", lines: 2 },
        { type: "text", id: "s9_next", label: "Your next 30 days, in one sentence", lines: 1 },
      ],
      example: [
        "Rescore: training new hires, Want 5, Rarity 4.",
        "Done: weeks 1, 2 and 4. Week 3 slipped when we went short-staffed.",
        "Did: my manager asked me to write the onboarding down for the other shift.",
        "Next 30 days: train the other shift's leads to run it.",
      ],
      why: {
        text: "Goal research finds that goals work best when people get feedback on their progress. This page is your feedback: the same questions, 30 days later, answered from what actually happened.",
        cite: "Locke & Latham (2002), American Psychologist 57(9), 705-717.",
      },
    },
  ],
};
