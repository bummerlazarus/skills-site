// Product marks are local copies from the vendors and The SVG.
// Keep ordinary destinations usable when a separate offer expires.
export interface Resource {
  id: string;
  name: string;
  type: "Gear" | "SaaS" | "App" | "Website";
  tag: string;
  note: string;
  url: `https://${string}`;
  current?: boolean;
  aliases?: string;
  offer?: {
    kind: "gift" | "affiliate" | "referral";
    url: `https://${string}`;
    label: string;
    disclosure: string;
  };
}

export const RESOURCE_CATEGORIES = {
  Skill: "Skills", App: "Software", SaaS: "Software", Gear: "Video gear", Website: "Websites",
} as const;

export const RESOURCES: Resource[] = [
  {
    id: "monologue",
    name: "Monologue",
    type: "SaaS",
    tag: "Dictation",
    note: "I talk through an idea while it’s fresh and save it as a voice note.",
    url: "https://www.monologue.to/",
    current: true,
    offer: {
      kind: "gift",
      label: "Gift Monologue Pro",
      url: "https://www.monologue.to/gift",
      disclosure: "Paid gift",
    },
  },
  {
    id: "canon",
    name: "Canon EOS R",
    type: "Gear",
    tag: "Camera",
    note: "My main camera for filming videos.",
    url: "https://global.canon/en/c-museum/product/dslr877.html",
    current: true,
  },
  {
    id: "vercel",
    name: "Vercel",
    type: "SaaS",
    tag: "Hosting",
    note: "I host my website here. A preview link lets me check a change before it goes live.",
    url: "https://vercel.com/",
    current: true,
  },
  {
    id: "zernio",
    name: "Zernio",
    type: "SaaS",
    tag: "Social",
    note: "I use one calendar to schedule posts across my social channels.",
    url: "https://zernio.com/",
    current: true,
  },
  {
    id: "rode",
    name: "RØDE Wireless GO II",
    type: "Gear",
    tag: "Audio",
    note: "Two clip-on mics for recording an interview without running cables to the camera.",
    url: "https://rode.com/en-us/products/wirelessgoii",
    current: true,
    aliases: "rode microphone mic wireless",
  },
  {
    id: "descript",
    name: "Descript",
    type: "SaaS",
    tag: "Editing",
    note: "Cut a sentence from the transcript to remove it from the video.",
    url: "https://www.descript.com/",
  },
  {
    id: "refero",
    name: "Refero",
    type: "Website",
    tag: "Design",
    note: "See how real apps handle signup, search and checkout, one screen at a time.",
    url: "https://refero.design/",
  },
  {
    id: "claude",
    name: "Claude",
    type: "SaaS",
    tag: "Writing",
    note: "I use Claude to work through ideas and build software.",
    url: "https://claude.com/",
    current: true,
  },
  {
    id: "obs-studio",
    name: "OBS Studio",
    type: "App",
    tag: "Recording",
    note: "I use scenes to switch between my screen and camera while recording.",
    url: "https://obsproject.com/",
    current: true,
  },
  {
    id: "atem",
    name: "Blackmagic ATEM Mini",
    type: "Gear",
    tag: "Switching",
    note: "I’ve used this to switch camera angles during live podcasts.",
    url: "https://www.blackmagicdesign.com/products/atemmini",
  },
  {
    id: "supabase",
    name: "Supabase",
    type: "SaaS",
    tag: "Database",
    note: "This runs the database and account sign-in for my website.",
    url: "https://supabase.com/",
    current: true,
  },
  {
    id: "riverside",
    name: "Riverside",
    type: "SaaS",
    tag: "Podcasting",
    note: "Record a remote interview with a separate track for each speaker.",
    url: "https://riverside.com/",
  },
  {
    id: "grok",
    name: "Grok",
    type: "SaaS",
    tag: "Research",
    note: "A second perspective on an argument before you commit to an angle.",
    url: "https://grok.com/",
    aliases: "Grok Bot",
  },
  {
    id: "dev21",
    name: "21st.dev",
    type: "Website",
    tag: "Design",
    note: "Find interface examples and save the details you want your agent to use.",
    url: "https://21st.dev/",
  },
  {
    id: "paper",
    name: "Paper",
    type: "SaaS",
    tag: "Design",
    note: "Compare page layouts side by side before writing the code.",
    url: "https://paper.design/",
  },
  {
    id: "resend",
    name: "Resend",
    type: "SaaS",
    tag: "Email",
    note: "I send my Field Notes newsletter through Resend.",
    url: "https://resend.com/",
    current: true,
  },
  {
    id: "granola",
    name: "Granola",
    type: "SaaS",
    tag: "Meetings",
    note: "Look up what you agreed to in a meeting without replaying the call.",
    url: "https://www.granola.ai/",
  },
  {
    id: "firecrawl",
    name: "Firecrawl",
    type: "SaaS",
    tag: "Research",
    note: "I pull the text out of web pages so I can work with the sources.",
    url: "https://www.firecrawl.dev/",
    current: true,
  },
];
