export type GlyphId =
  | "source-packet-prep"
  | "audience-angle-brief"
  | "scaffold-project"
  | "claim-outline"
  | "teaching-to-group-kit"
  | "repurpose-channel-pack"
  | "newsletter-issue-prep"
  | "citation-and-quote-audit"
  | "theology-precheck"
  | "slopmonster";

export interface SkillCategory {
  id: string;
  number: string;
  title: string;
  description: string;
}

export interface ComparisonSpec {
  prompt: string;
  beforeLabel: string;
  beforeMeta: string;
  beforeSummary: string;
  beforeLines: string[];
  afterLabel: string;
  afterMeta: string;
  afterSummary: string;
  afterLines: string[];
}

export interface Skill {
  slug: GlyphId;
  name: string;
  categoryId: string;
  glyphId: GlyphId;
  tagline: string;
  lead: string;
  installCommand: string;
  slashCommand: string;
  author: string;
  updatedAt: string;
  whatItDoes: string[];
  whenToUse: string;
  comparison: ComparisonSpec;
  examplePrompts: string[];
  pairsWith: [GlyphId, GlyphId];
  workflowRef?: {
    slug: string;
    name: string;
    stepLabel: string;
  };
  needsFolder: boolean;
  firstAsk: string;
  credit: string;
  hasPythonScript: boolean;
}

export interface SkillWorkflow {
  slug: string;
  title: string;
  description: string;
  steps: {
    slash: string;
    skillSlug: GlyphId;
  }[];
}

export const GLOBAL_INSTALL_COMMAND =
  "npx skills add bummerlazarus/skills-site";

export const SKILL_CATEGORIES: SkillCategory[] = [
  {
    id: "before-you-create",
    number: "01",
    title: "Before you create",
    description:
      "Organize primary sources, clarify your reader angle, and set up persistent project notes before drafting.",
  },
  {
    id: "building-the-work",
    number: "02",
    title: "Building the work",
    description:
      "Turn raw transcripts, rough chapters, and loose notes into structured outlines, group discussion kits, channel packs, and weekly issues.",
  },
  {
    id: "reviewing-and-publishing",
    number: "03",
    title: "Reviewing and publishing",
    description:
      "Audit quotations, separate Magisterial citations from personal opinion, and strip synthetic AI prose before publishing.",
  },
];

export const SKILLS: Skill[] = [
  {
    slug: "source-packet-prep",
    name: "Source Packet Prep",
    categoryId: "before-you-create",
    glyphId: "source-packet-prep",
    tagline:
      "Organize raw notes and pasted Church excerpts into a verification-ready source packet.",
    lead: "Turns scattered reading notes, talk transcripts, and creator-pasted Scripture or Catechism excerpts into a numbered pre-draft packet that separates verbatim text from items still needing a primary-source check.",
    installCommand:
      "npx skills add bummerlazarus/skills-site --skill source-packet-prep",
    slashCommand: "/source-packet-prep",
    author: "Edmund Mitchell",
    updatedAt: "December 2026",
    whatItDoes: [
      "Groups verbatim pasted excerpts separately from paraphrases and personal observations.",
      "Flags half-remembered saint sayings, missing paragraph numbers, and unnamed Scripture translations before drafting starts.",
      "Runs 100% offline in chat without web scraping or filling missing quotes from model memory.",
    ],
    whenToUse:
      "Use before outlining an essay, book chapter, talk, or podcast episode when you have raw research notes and pasted primary excerpts to sort.",
    examplePrompts: [
      "/source-packet-prep organize these chapter notes and pasted Catechism paragraphs before I outline",
      "/source-packet-prep separate verbatim quotes from paraphrases in this voice-memo transcript",
      "/source-packet-prep flag any citation or saint quote in my notes that still needs a primary source",
      "/source-packet-prep build a numbered source packet for my upcoming talk on conscience",
    ],
    pairsWith: ["claim-outline", "citation-and-quote-audit"],
    workflowRef: {
      slug: "notes-to-structured-draft",
      name: "Notes to Structured Draft",
      stepLabel: "Step 1 of 3",
    },
    needsFolder: false,
    firstAsk:
      "Organize these notes and pasted excerpts into a source packet: (paste your notes)",
    credit: "Original clean-room skill by Edmund Mitchell (MIT License).",
    hasPythonScript: false,
    comparison: {
      prompt: "/source-packet-prep sort my raw notes on prayer before I draft",
      beforeLabel: "Without skill",
      beforeMeta: "mixed notes · unchecked quotes",
      beforeSummary:
        "Blends paraphrased memories with direct quotes and fills gaps from model recall.",
      beforeLines: [
        "Treats a loose paraphrase of St. Teresa of Avila as a verbatim quote",
        "Mentions Catechism teaching on prayer with no paragraph number or pasted text",
        "Mixes a personal retreat story directly into doctrinal notes",
      ],
      afterLabel: "With skill",
      afterMeta: "numbered packet · explicit gaps",
      afterSummary:
        "Locks exact pasted excerpts under S-IDs and isolates missing sources for human lookup.",
      afterLines: [
        "S-01: Preserves exact pasted CCC 2559 text word for word",
        "S-02: Logs personal parish retreat observation in its own bucket",
        "S-03: Flags St. Teresa paraphrase for Interior Castle check before quoting",
      ],
    },
  },
  {
    slug: "audience-angle-brief",
    name: "Audience Angle Brief",
    categoryId: "before-you-create",
    glyphId: "audience-angle-brief",
    tagline:
      "Clarify one specific reader, steelman their real objection, and set clean boundaries before writing.",
    lead: "Narrows a broad Catholic topic down to one concrete reader scene, surfaces the sharpest pastoral or intellectual hesitation in fair language, and lists adjacent debates your piece refuses to chase.",
    installCommand:
      "npx skills add bummerlazarus/skills-site --skill audience-angle-brief",
    slashCommand: "/audience-angle-brief",
    author: "Edmund Mitchell",
    updatedAt: "December 2026",
    whatItDoes: [
      "Pins the draft to one concrete reader posture instead of writing defensively to everyone at once.",
      "States the reader's strongest objection fairly before offering two plain-spoken opening angles.",
      "Strips urgency hooks, outrage bait, and manufactured conversion timelines.",
    ],
    whenToUse:
      "Use when an essay, talk, or chapter feels too broad or defensive and you need a crisp one-page brief before outlining.",
    examplePrompts: [
      "/audience-angle-brief sharpen the reader and main objection for my essay on weekday silence",
      "/audience-angle-brief help me frame a talk on Catholic social thought without partisan cliches",
      "/audience-angle-brief list what to leave out of a 1,200-word piece on digital distraction",
      "/audience-angle-brief draft two calm opening angles for hesitant returning readers",
    ],
    pairsWith: ["source-packet-prep", "claim-outline"],
    workflowRef: {
      slug: "notes-to-structured-draft",
      name: "Notes to Structured Draft",
      stepLabel: "Step 2 of 3",
    },
    needsFolder: false,
    firstAsk:
      "Build an audience and objection brief for this topic: (describe your idea and reader)",
    credit: "Original clean-room skill by Edmund Mitchell (MIT License).",
    hasPythonScript: false,
    comparison: {
      prompt:
        "/audience-angle-brief frame an essay on silent mental prayer for busy parents",
      beforeLabel: "Without skill",
      beforeMeta: "four audiences · defensive tone",
      beforeSummary:
        "Lectures everyone at once and scolds modern distractions for three paragraphs.",
      beforeLines: [
        "Reader: All Catholics in modern culture",
        "Opener: Alarmist rant about smartphone addiction",
        "Scope: Tries to cover liturgy, monastic history, and family schedules together",
      ],
      afterLabel: "With skill",
      afterMeta: "one reader scene · fair objection",
      afterSummary:
        "Meets one tired parent honestly and fences off unrelated debates upfront.",
      afterLines: [
        "Reader: Practicing parent with fifteen quiet minutes after bedtime",
        "Fair objection: Unstructured silence feels fruitless when my mind stays noisy",
        "Non-goal: Leaves out monastic horarium history and liturgical debates",
      ],
    },
  },
  {
    slug: "scaffold-project",
    name: "Scaffold Project",
    categoryId: "before-you-create",
    glyphId: "scaffold-project",
    tagline:
      "Set up a book, newsletter series, or podcast workspace in local folders or Claude Web Projects.",
    lead: "Organizes multi-session creative projects around a one-screen routing map, focused room notes, a single plan file, and a light decision wiki so Claude loads only the context today's writing task needs.",
    installCommand:
      "npx skills add bummerlazarus/skills-site --skill scaffold-project",
    slashCommand: "/scaffold-project",
    author: "Edmund Mitchell",
    updatedAt: "December 2026",
    whatItDoes: [
      "Creates AGENTS.md, CLAUDE.md, plan.md, inbox/, archive/, and wiki/ in local folders without overwriting existing work.",
      "Outputs ready-to-paste Project Instructions and starter files for browser-only Claude Web Projects.",
      "Keeps chapter drafts, source packets, and durable style rulings separated cleanly across months of work.",
    ],
    whenToUse:
      "Use when starting or tidying a multi-chapter book manuscript, recurring Substack publication, or seasonal podcast archive.",
    examplePrompts: [
      "/scaffold-project set up a Claude Web Project for my 10-chapter book on Newman and conscience",
      "/scaffold-project organize this local folder for a weekly Catholic Substack and source archive",
      "/scaffold-project build a multi-room workspace for our seasonal interview podcast and show notes",
      "/scaffold-project add a companion study-guide room to my existing book folder without overwriting files",
    ],
    pairsWith: ["source-packet-prep", "newsletter-issue-prep"],
    needsFolder: true,
    firstAsk:
      "Set up a project workspace for my book, newsletter series, or podcast (tell me if you use local folders or Claude Web Projects).",
    credit:
      "Based on the Interpretable Context Methodology (ICM) by Jake Van Clief (MIT License).",
    hasPythonScript: false,
    comparison: {
      prompt:
        "/scaffold-project set up a workspace for my 10-chapter book manuscript",
      beforeLabel: "Without skill",
      beforeMeta: "40 flat files · repeated context",
      beforeSummary:
        "Dumps research clips, old chapter drafts, and style notes into one crowded folder.",
      beforeLines: [
        "Re-explains Scripture translation rules at the start of every chat",
        "Mixes retired chapter drafts with current revisions",
        "Loads thousands of words of unrelated research during line edits",
      ],
      afterLabel: "With skill",
      afterMeta: "one-screen map · clean rooms",
      afterSummary:
        "Routes Claude to the exact chapter room, source packet, or wiki decision needed.",
      afterLines: [
        "AGENTS.md: Routes chapters/, source-packets/, and wiki/ on one screen",
        "wiki/index.md: Stores RSV-2CE citation and capitalization decisions once",
        "Dual mode: Works on local disk or as copy-paste Claude Web Project instructions",
      ],
    },
  },
  {
    slug: "claim-outline",
    name: "Claim Outline",
    categoryId: "building-the-work",
    glyphId: "claim-outline",
    tagline:
      "Turn rambling transcripts or chapter notes into a Minto SCQA outline with explicit evidence gaps.",
    lead: "Transforms sprawling talk transcripts, homily notes, or voice memos into a load-bearing outline where every section heading states a real claim, tests the thesis by inversion, and marks missing proof instead of inventing quotes.",
    installCommand:
      "npx skills add bummerlazarus/skills-site --skill claim-outline",
    slashCommand: "/claim-outline",
    author: "Edmund Mitchell",
    updatedAt: "December 2026",
    whatItDoes: [
      "Frames the opening with Minto SCQA (Situation, Complication, Question, plus governing Answer) so drafts stop wandering.",
      "Runs a thesis-inversion test to sharpen pious truisms into real, defensible claims.",
      "Links every section to pasted notes or S-IDs and flags unsupported points as explicit evidence gaps.",
    ],
    whenToUse:
      "Use after gathering notes or recording a rough voice memo when you want a tight logical spine before drafting paragraphs.",
    examplePrompts: [
      "/claim-outline turn this 25-minute talk transcript into a four-section essay outline",
      "/claim-outline test whether my chapter thesis passes inversion or sounds like a truism",
      "/claim-outline build a claim outline from my source packet and flag any missing proof",
      "/claim-outline trim side tangents out of these homily notes and save them for later",
    ],
    pairsWith: ["source-packet-prep", "audience-angle-brief"],
    workflowRef: {
      slug: "notes-to-structured-draft",
      name: "Notes to Structured Draft",
      stepLabel: "Step 3 of 3",
    },
    needsFolder: false,
    firstAsk:
      "Turn these rough notes or transcript into a claim outline: (paste your notes)",
    credit:
      "Original clean-room skill by Edmund Mitchell applying Barbara Minto's Pyramid Principle (MIT License).",
    hasPythonScript: false,
    comparison: {
      prompt:
        "/claim-outline structure my rough notes on lay vocation and ordinary work",
      beforeLabel: "Without skill",
      beforeMeta: "topic labels · truism thesis",
      beforeSummary:
        "Lists vague section buckets and pads missing evidence with generic pious filler.",
      beforeLines: [
        "Thesis: Work is important in the Christian life",
        "Headings: Introduction, History of work, Practical tips, Conclusion",
        "Fills thin sections with unverified saint paraphrases",
      ],
      afterLabel: "With skill",
      afterMeta: "SCQA spine · tested claims",
      afterSummary:
        "Sharpens the governing claim by inversion and ties every section to pasted sources.",
      afterLines: [
        "Thesis: Treating lay work merely as fundraising for ministry hollows out craftsmanship",
        "Section 1: Ties directly to pasted Lumen Gentium 31 excerpt (S-01)",
        "Section 3: Flags [EVIDENCE GAP] where a concrete workplace example is needed",
      ],
    },
  },
  {
    slug: "teaching-to-group-kit",
    name: "Teaching to Group Kit",
    categoryId: "building-the-work",
    glyphId: "teaching-to-group-kit",
    tagline:
      "Convert a finished chapter, talk, or episode into a participant sheet and leader facilitation guide.",
    lead: "Packages one finished book chapter, recorded talk transcript, essay, or podcast episode into a printable participant discussion handout and a single-page leader sheet with clear timing cues.",
    installCommand:
      "npx skills add bummerlazarus/skills-site --skill teaching-to-group-kit",
    slashCommand: "/teaching-to-group-kit",
    author: "Edmund Mitchell",
    updatedAt: "December 2026",
    whatItDoes: [
      "Selects verbatim anchor excerpts from your pasted text so groups read your exact words at the table.",
      "Sequences four open-ended questions from text observation to honest pushback and weekday practice.",
      "Builds a 60-minute leader guide with pacing budgets, tangent redirects, and primary-source humility cues.",
    ],
    whenToUse:
      "Use when readers, parishes, or campus groups ask for a single-session discussion guide to accompany a chapter, talk, or podcast episode.",
    examplePrompts: [
      "/teaching-to-group-kit turn Chapter 3 of my manuscript into a 60-minute small-group handout and leader guide",
      "/teaching-to-group-kit create a discussion sheet and facilitator plan from this conference talk transcript",
      "/teaching-to-group-kit build a 75-minute young-adult group packet strictly from this podcast episode",
      "/teaching-to-group-kit draft text-anchored discussion questions without forced emotional oversharing",
    ],
    pairsWith: ["repurpose-channel-pack", "theology-precheck"],
    needsFolder: false,
    firstAsk:
      "Turn this finished chapter, talk transcript, or episode into a participant sheet and leader guide: (paste text)",
    credit: "Original clean-room skill by Edmund Mitchell (MIT License).",
    hasPythonScript: false,
    comparison: {
      prompt:
        "/teaching-to-group-kit build a 60-minute study packet from this talk transcript on forgiveness",
      beforeLabel: "Without skill",
      beforeMeta: "trivia + vague sharing · no pacing",
      beforeSummary:
        "Mixes shallow recall questions with awkward oversharing prompts and leaves leaders guessing.",
      beforeLines: [
        "Asks textbook recall trivia alongside intrusive personal prompts",
        "Imports unverified outside quotes absent from the author's talk",
        "Gives volunteer leaders zero timing plan or tangent redirect lines",
      ],
      afterLabel: "With skill",
      afterMeta: "2-page kit · 60-min leader plan",
      afterSummary:
        "Anchors conversation in verbatim excerpts and gives table leaders clear timing and boundaries.",
      afterLines: [
        "Page 1: Two verbatim talk excerpts + 4 progressive discussion questions",
        "Page 2: 5/10/30/10/5-minute pacing plan with gentle redirect phrasing",
        "Guardrail: Reminds leaders to check vatican.va or parish clergy on outside doctrinal questions",
      ],
    },
  },
  {
    slug: "repurpose-channel-pack",
    name: "Repurpose Channel Pack",
    categoryId: "building-the-work",
    glyphId: "repurpose-channel-pack",
    tagline:
      "Adapt one finished essay, talk, or podcast transcript into chapters, show notes, pull-quotes, and posts.",
    lead: "Turns one finished anchor essay, talk, or podcast episode transcript into timestamped chapters, show notes, verbatim guest quotes, a reference verification checklist, short social posts, and a plain email teaser.",
    installCommand:
      "npx skills add bummerlazarus/skills-site --skill repurpose-channel-pack",
    slashCommand: "/repurpose-channel-pack",
    author: "Edmund Mitchell",
    updatedAt: "December 2026",
    whatItDoes: [
      "Extracts timestamped podcast or video chapters, concise show notes, and speaker-attributed verbatim pull-quotes.",
      "Queues every book, Scripture passage, and Church document mentioned aloud for primary-source link verification.",
      "Drafts three hype-free short posts and a 120-word email teaser bounded strictly to your anchor text.",
    ],
    whenToUse:
      "Use right after finishing a podcast transcript, YouTube talk, or long essay when you need faithful companion assets without clickbait.",
    examplePrompts: [
      "/repurpose-channel-pack build podcast chapters, show notes, verified pull-quotes, and an email teaser from this episode transcript",
      "/repurpose-channel-pack extract three Substack Notes and a mentioned-books checklist from my finished essay",
      "/repurpose-channel-pack create YouTube description chapters and guest pull-quotes strictly from this interview transcript",
      "/repurpose-channel-pack write a plain 120-word newsletter teaser and two short posts for this recorded lecture",
    ],
    pairsWith: ["newsletter-issue-prep", "slopmonster"],
    needsFolder: false,
    firstAsk:
      "Build a channel and show-notes pack from this finished transcript or essay: (paste text)",
    credit: "Original clean-room skill by Edmund Mitchell (MIT License).",
    hasPythonScript: false,
    comparison: {
      prompt:
        "/repurpose-channel-pack create podcast show notes, episode chapters, and short posts from this 42-minute interview transcript",
      beforeLabel: "Without skill",
      beforeMeta: "hype hooks · paraphrased quotes",
      beforeSummary:
        "Turns a careful theological interview into viral-thread cliches and fabricated soundbites.",
      beforeLines: [
        "Invents punchy guest quotes by splicing two answers together",
        "Writes generic chapter labels like '00:00 Intro' and '12:00 Deep Dive'",
        "Omits three encyclicals and books mentioned mid-conversation",
      ],
      afterLabel: "With skill",
      afterMeta: "exact pull-quotes · verified links list",
      afterSummary:
        "Preserves exact guest wording, specific chapter turns, and a pre-publish reference checklist.",
      afterLines: [
        "Chapters: Sentence-case topic shifts tied to exact transcript timecodes",
        "Pull-quotes: 4 word-for-word guest excerpts with speaker timestamps",
        "Checklist: Flags Rerum Novarum section reference for vatican.va link check",
      ],
    },
  },
  {
    slug: "newsletter-issue-prep",
    name: "Newsletter Issue Prep",
    categoryId: "building-the-work",
    glyphId: "newsletter-issue-prep",
    tagline:
      "Structure a weekly Catholic newsletter around one observation, one distinction, and an unforced sign-off.",
    lead: "Shapes a rough notebook observation, reader question, or reading note into a calm four-beat weekly email blueprint with honest sentence-case subject lines and clean separation between reflection and housekeeping links.",
    installCommand:
      "npx skills add bummerlazarus/skills-site --skill newsletter-issue-prep",
    slashCommand: "/newsletter-issue-prep",
    author: "Edmund Mitchell",
    updatedAt: "December 2026",
    whatItDoes: [
      "Sequences four clear beats: concrete opening scene, one load-bearing distinction, weekday practice, and plain sign-off.",
      "Drafts three quiet, specific subject and preview line options free of curiosity-gap clickbait.",
      "Keeps optional book, podcast, or event announcements brief and cleanly separated below the reflection.",
    ],
    whenToUse:
      "Use when preparing a weekly or biweekly Catholic Substack or email dispatch from rough notes or a voice memo.",
    examplePrompts: [
      "/newsletter-issue-prep turn these Thursday notebook bullets into a 750-word four-beat issue blueprint",
      "/newsletter-issue-prep sharpen the core distinction and draft three plain subject lines for this week's Substack",
      "/newsletter-issue-prep structure an Advent reader-question issue with a brief podcast link at the bottom",
      "/newsletter-issue-prep trim my four-paragraph warm-up so the issue opens inside the concrete scene",
    ],
    pairsWith: ["audience-angle-brief", "slopmonster"],
    needsFolder: false,
    firstAsk:
      "Prepare a four-beat weekly newsletter blueprint from these notes: (paste your notes)",
    credit: "Original clean-room skill by Edmund Mitchell (MIT License).",
    hasPythonScript: false,
    comparison: {
      prompt:
        "/newsletter-issue-prep shape my notes on hospitality and busy family schedules into a 700-word issue",
      beforeLabel: "Without skill",
      beforeMeta: "slow warm-up · jarring CTA",
      beforeSummary:
        "Wanders through broad cultural commentary before bolting a hard sell onto a spiritual thought.",
      beforeLines: [
        "Spends 300 words lamenting modern busyness in the abstract",
        "Stacks five unrelated advice bullets at the end",
        "Blends prayer language directly into a paid-upgrade pitch",
      ],
      afterLabel: "With skill",
      afterMeta: "4-beat spine · clean postscript",
      afterSummary:
        "Opens inside one real dinner-table scene, argues one distinction, and separates the postscript.",
      afterLines: [
        "Beat 1: Opens directly on Tuesday soup with neighbors",
        "Beat 2: Distinguishes Christian hospitality from entertaining to impress",
        "Beat 4: Places one-sentence talk registration link below a clean divider",
      ],
    },
  },
  {
    slug: "citation-and-quote-audit",
    name: "Citation & Quote Audit",
    categoryId: "reviewing-and-publishing",
    glyphId: "citation-and-quote-audit",
    tagline:
      "Cross-check every quote, verse, Catechism number, saint saying, and statistic against your pasted sources.",
    lead: "Audits every direct quotation, Scripture reference, Catechism paragraph number, papal title, saint attribution, and numerical claim in a draft strictly against primary excerpts pasted in chat, isolating unverified items before publication.",
    installCommand:
      "npx skills add bummerlazarus/skills-site --skill citation-and-quote-audit",
    slashCommand: "/citation-and-quote-audit",
    author: "Edmund Mitchell",
    updatedAt: "December 2026",
    whatItDoes: [
      "Compares every quoted string and paragraph number character-for-character against your pasted source packet.",
      "Refuses to verify quotes from model memory, flagging bare-draft attributions for primary-source lookup instead.",
      "Checks Scripture translation consistency and isolates apocryphal one-line saint sayings before they reach print.",
    ],
    whenToUse:
      "Use on any finished essay, chapter, talk script, or study guide before publishing, either with your source packet attached or on a bare draft to build a lookup list.",
    examplePrompts: [
      "/citation-and-quote-audit check every quote and CCC number in this draft against my pasted source packet",
      "/citation-and-quote-audit extract every saint attribution, biblical verse, and historical date in this bare chapter that still needs primary lookup",
      "/citation-and-quote-audit verify whether my block quotes drifted from the pasted encyclical excerpts",
      "/citation-and-quote-audit check Scripture translation labels across this study guide",
    ],
    pairsWith: ["source-packet-prep", "theology-precheck"],
    workflowRef: {
      slug: "verify-before-you-publish",
      name: "Verify Before You Publish",
      stepLabel: "Step 1 of 3",
    },
    needsFolder: false,
    firstAsk:
      "Audit every quotation and source citation in this draft against my pasted sources: (paste draft and sources)",
    credit: "Original clean-room skill by Edmund Mitchell (MIT License).",
    hasPythonScript: false,
    comparison: {
      prompt:
        "/citation-and-quote-audit audit all quotes and citations in this finished essay draft",
      beforeLabel: "Without skill",
      beforeMeta: "memory check · missed misquote",
      beforeSummary:
        "Asks chat if quotes look right and gets false reassurance on a famous internet misattribution.",
      beforeLines: [
        "Approves a popular unverified St. Francis aphorism from training-data familiarity",
        "Misses a transposed Catechism paragraph digit (CCC 2595 vs 2559)",
        "Mixes two unnamed Scripture translations in the same section",
      ],
      afterLabel: "With skill",
      afterMeta: "packet diff · human lookup queue",
      afterSummary:
        "Diffs pasted excerpts word for word and routes every unbacked attribution to a lookup checklist.",
      afterLines: [
        "Q-01: Catches CCC 2595 typo against pasted CCC 2559 excerpt",
        "Q-02: Marks unbacked St. Francis saying [HUMAN / PRIMARY-SOURCE CHECK REQUIRED]",
        "Q-03: Flags unnamed verse translation for publisher credit confirmation",
      ],
    },
  },
  {
    slug: "theology-precheck",
    name: "Theology Precheck",
    categoryId: "reviewing-and-publishing",
    glyphId: "theology-precheck",
    tagline:
      "Separate cited Church teaching from personal prudential opinion using only your pasted primary excerpts.",
    lead: "Reviews a draft strictly against primary Magisterial and biblical excerpts you paste in chat, flagging uncited doctrinal assertions for primary-source lookup and keeping personal pastoral judgment clearly distinct from binding Church teaching.",
    installCommand:
      "npx skills add bummerlazarus/skills-site --skill theology-precheck",
    slashCommand: "/theology-precheck",
    author: "Edmund Mitchell",
    updatedAt: "December 2026",
    whatItDoes: [
      "Checks summaries of Church teaching strictly against the verbatim Catechism, Scripture, or papal excerpts you paste.",
      "Routes every uncited 'The Church teaches' assertion to a vatican.va and usccb.org human verification checklist.",
      "Suggests calm first-person phrasing where personal prudential advice accidentally sounds like universal Catholic obligation.",
    ],
    whenToUse:
      "Use before publishing essays, talks, or study materials that combine doctrinal sources with practical pastoral or cultural commentary.",
    examplePrompts: [
      "/theology-precheck review this essay against the three Catechism paragraphs pasted below",
      "/theology-precheck check where my draft blurs personal pastoral advice into binding Church teaching",
      "/theology-precheck scan this bare talk script and list every doctrinal claim needing a vatican.va check",
      "/theology-precheck check whether my grace analogy risks sounding like self-help willpower",
    ],
    pairsWith: ["citation-and-quote-audit", "slopmonster"],
    workflowRef: {
      slug: "verify-before-you-publish",
      name: "Verify Before You Publish",
      stepLabel: "Step 2 of 3",
    },
    needsFolder: false,
    firstAsk:
      "Run a theology precheck on this draft using only the primary Church excerpts pasted below: (paste draft and excerpts)",
    credit: "Original clean-room skill by Edmund Mitchell (MIT License).",
    hasPythonScript: false,
    comparison: {
      prompt:
        "/theology-precheck review my draft on family media habits and pasted Catechism excerpts",
      beforeLabel: "Without skill",
      beforeMeta: "blurred authority · uncited claims",
      beforeSummary:
        "Presents personal household rules in the voice of universal dogma and skips primary-text checks.",
      beforeLines: [
        "Writes 'Catholic doctrine forbids...' for a personal household screen rule",
        "Summarizes a council teaching from memory with no pasted text",
        "Uses a willpower metaphor for grace that implies Pelagian self-salvation",
      ],
      afterLabel: "With skill",
      afterMeta: "clear layers · primary-source flags",
      afterSummary:
        "Distinguishes pasted Catechism teaching from prudential family judgment without adjudicating dogma from AI weights.",
      afterLines: [
        "Layer 1: Confirms temperance summary matches pasted CCC 1809 excerpt",
        "Layer 3: Suggests first-person prudential phrasing for the household screen rule",
        "Verify list: Flags uncited council reference for vatican.va primary lookup",
      ],
    },
  },
  {
    slug: "slopmonster",
    name: "SlopMonster",
    categoryId: "reviewing-and-publishing",
    glyphId: "slopmonster",
    tagline:
      "Score any draft out of 5 for AI-writing tells while protecting quoted prayers and Scripture verses.",
    lead: "Runs a strict five-group audit across AI vocabulary, synthetic sentence flips, em dashes, reflex rule-of-three lists, and unverified headcounts via a zero-Python chat checklist or optional offline Python scorer.",
    installCommand:
      "npx skills add bummerlazarus/skills-site --skill slopmonster",
    slashCommand: "/slopmonster",
    author: "Edmund Mitchell",
    updatedAt: "December 2026",
    whatItDoes: [
      "Scores drafts out of 5 in Claude Web or Desktop with zero Python, or locally via scripts/deslop.py.",
      "Catches synthetic 'not just X, but Y' reversals, inflated model verbs, em dashes, and Title Case headings.",
      "Protects verbatim Scripture verses, creeds, traditional prayers, and cited Magisterial quotations from edits.",
    ],
    whenToUse:
      "Use right before publishing a newsletter issue, essay, landing page, or study guide to strip synthetic phrasing without flattening your argument.",
    examplePrompts: [
      "/slopmonster score this Substack draft out of 5 and list line edits without rewriting my voice",
      "/slopmonster check this landing page for AI sentence flips while keeping quoted Scripture untouched",
      "/slopmonster flag filler verbs, em dashes, and forced triads in this chapter introduction",
      "/slopmonster re-score my revised draft to confirm it reaches 5 out of 5",
    ],
    pairsWith: ["citation-and-quote-audit", "newsletter-issue-prep"],
    workflowRef: {
      slug: "verify-before-you-publish",
      name: "Verify Before You Publish",
      stepLabel: "Step 3 of 3",
    },
    needsFolder: false,
    firstAsk:
      "Run SlopMonster on this draft and list line fixes: (paste your draft)",
    credit:
      "Adapted from SlopMonster by Jack Roberts and the no-slop pattern list from Every (both MIT License).",
    hasPythonScript: true,
    comparison: {
      prompt:
        "/slopmonster score this essay opening while keeping the Gospel quote intact",
      beforeLabel: "Without skill",
      beforeMeta: "score 1/5 · synthetic cadence",
      beforeSummary:
        "Ships model cliches, em-dash pivots, and unverified reader counts alongside Scripture.",
      beforeLines: [
        "Uses 'delve into the rich tapestry' and 'It is not just prayer, it is a journey'",
        "Leans on em dashes and Title Case headings throughout",
        "Claims '10,000+ readers agree' with no cited source",
      ],
      afterLabel: "With skill",
      afterMeta: "score 5/5 · human prose",
      afterSummary:
        "Replaces synthetic flips with plain verbs and leaves verbatim Gospel text untouched.",
      afterLines: [
        "Protected quote: Keeps verbatim Luke 11:1 excerpt unchanged",
        "Line fix: Cuts 'not just X, it is Y' setup and states the plain claim",
        "Proof check: Replaces unverified reader count with [needs verified source or cut]",
      ],
    },
  },
];

export const SKILL_WORKFLOWS: SkillWorkflow[] = [
  {
    slug: "notes-to-structured-draft",
    title: "Notes to Structured Draft",
    description:
      "Sort raw notes and pasted primary excerpts first, clarify one reader objection, and build a claim-driven outline before writing.",
    steps: [
      { slash: "/source-packet-prep", skillSlug: "source-packet-prep" },
      { slash: "/audience-angle-brief", skillSlug: "audience-angle-brief" },
      { slash: "/claim-outline", skillSlug: "claim-outline" },
    ],
  },
  {
    slug: "verify-before-you-publish",
    title: "Verify Before You Publish",
    description:
      "Cross-check every quotation against pasted sources, separate Magisterial citations from prudential opinion, and strip synthetic AI prose.",
    steps: [
      {
        slash: "/citation-and-quote-audit",
        skillSlug: "citation-and-quote-audit",
      },
      { slash: "/theology-precheck", skillSlug: "theology-precheck" },
      { slash: "/slopmonster", skillSlug: "slopmonster" },
    ],
  },
];

export const HERO_STREAM_PROMPTS: {
  prompt: string;
  slash: string;
  slug: GlyphId;
}[] = [
  {
    prompt:
      "sort these chapter notes and pasted Catechism paragraphs into a source packet",
    slash: "/source-packet-prep",
    slug: "source-packet-prep",
  },
  {
    prompt: "clarify one concrete reader and steelman their main objection",
    slash: "/audience-angle-brief",
    slug: "audience-angle-brief",
  },
  {
    prompt:
      "set up a Claude Project map and wiki for my 10-chapter book manuscript",
    slash: "/scaffold-project",
    slug: "scaffold-project",
  },
  {
    prompt:
      "turn this 25-minute talk transcript into a Minto SCQA claim outline",
    slash: "/claim-outline",
    slug: "claim-outline",
  },
  {
    prompt:
      "build a 60-minute small-group handout and leader guide from Chapter 3",
    slash: "/teaching-to-group-kit",
    slug: "teaching-to-group-kit",
  },
  {
    prompt:
      "extract podcast chapters, verbatim guest pull-quotes, and show notes",
    slash: "/repurpose-channel-pack",
    slug: "repurpose-channel-pack",
  },
  {
    prompt: "shape Thursday notebook bullets into a four-beat Substack issue",
    slash: "/newsletter-issue-prep",
    slug: "newsletter-issue-prep",
  },
  {
    prompt:
      "cross-check every direct quote, biblical verse, and saint attribution against my packet",
    slash: "/citation-and-quote-audit",
    slug: "citation-and-quote-audit",
  },
  {
    prompt:
      "separate cited Magisterial teaching from personal pastoral opinion",
    slash: "/theology-precheck",
    slug: "theology-precheck",
  },
  {
    prompt: "score this essay out of 5 for AI tells while protecting Gospel quotes",
    slash: "/slopmonster",
    slug: "slopmonster",
  },
  {
    prompt:
      "flag any half-remembered saint quote missing a named book and section",
    slash: "/source-packet-prep",
    slug: "source-packet-prep",
  },
  {
    prompt: "list adjacent debates this 1,200-word essay refuses to chase",
    slash: "/audience-angle-brief",
    slug: "audience-angle-brief",
  },
  {
    prompt:
      "organize local folders for a seasonal interview podcast without overwriting files",
    slash: "/scaffold-project",
    slug: "scaffold-project",
  },
  {
    prompt: "test whether my proposed thesis passes inversion or states a truism",
    slash: "/claim-outline",
    slug: "claim-outline",
  },
  {
    prompt:
      "draft four text-anchored discussion questions with facilitator timing cues",
    slash: "/teaching-to-group-kit",
    slug: "teaching-to-group-kit",
  },
  {
    prompt:
      "list every book and encyclical mentioned aloud in this episode transcript",
    slash: "/repurpose-channel-pack",
    slug: "repurpose-channel-pack",
  },
  {
    prompt: "draft three quiet sentence-case subject lines with zero clickbait",
    slash: "/newsletter-issue-prep",
    slug: "newsletter-issue-prep",
  },
  {
    prompt:
      "verify Scripture translation labels and CCC paragraph digits before print",
    slash: "/citation-and-quote-audit",
    slug: "citation-and-quote-audit",
  },
  {
    prompt:
      "route uncited doctrinal assertions to a vatican.va verification list",
    slash: "/theology-precheck",
    slug: "theology-precheck",
  },
  {
    prompt:
      "strip 'not just X, but Y' flips and em dashes without changing my voice",
    slash: "/slopmonster",
    slug: "slopmonster",
  },
];

export function getSkillBySlug(slug: string): Skill | undefined {
  return SKILLS.find((skill) => skill.slug === slug);
}

export function getSkillsByCategory(categoryId: string): Skill[] {
  return SKILLS.filter((skill) => skill.categoryId === categoryId);
}

export function getAdjacentSkills(slug: string): {
  previous: Skill | null;
  next: Skill | null;
} {
  const index = SKILLS.findIndex((skill) => skill.slug === slug);
  if (index === -1) {
    return { previous: null, next: null };
  }
  return {
    previous: index > 0 ? (SKILLS[index - 1] ?? null) : null,
    next: index < SKILLS.length - 1 ? (SKILLS[index + 1] ?? null) : null,
  };
}

export function getPairedSkills(skill: Skill): Skill[] {
  return skill.pairsWith
    .map((targetSlug) => getSkillBySlug(targetSlug))
    .filter((entry): entry is Skill => Boolean(entry));
}
