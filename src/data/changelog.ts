export interface ChangelogEntry {
  date: string;
  isoDate: string;
  title: string;
  items: string[];
}

// Plain-language release notes for visitors. Developer detail lives in CHANGELOG.md.
export const CHANGELOG: ChangelogEntry[] = [
  {
    date: "December 31, 2026",
    isoDate: "2026-12-31",
    title: "Creator Library",
    items: [
      "Browse software, video gear and websites alongside the skills. Select What I use now to see my current setup.",
      "Find the library in the navigation or search for a tool by name.",
    ],
  },
  {
    date: "December 9, 2026",
    isoDate: "2026-12-09",
    title: "Four new skills and readable prompts",
    items: [
      "Added four skills: That's Interesting, Pyramid Principle, Theory of Constraints, and Augustin Review Agent.",
      "Every skill page now shows the full skill prompt, so you can read it before you copy or install it.",
      "The terminal install command now uses a fixed, tested version of the installer: npx skills@1.9.0.",
      "Scaffold Project now links to Jake Van Clief's YouTube channel and the ICM paper it builds on.",
      "Added this changelog and an llms.txt file so AI tools can read the catalog.",
      "Tightened site security and the checks every skill must pass before it ships.",
    ],
  },
  {
    date: "December 7, 2026",
    isoDate: "2026-12-07",
    title: "First release",
    items: [
      "Launched the catalog with 10 skills for Catholic writers, speakers, podcasters, and educators.",
      "Every skill works offline: no web scraping and no hidden API calls.",
    ],
  },
];
