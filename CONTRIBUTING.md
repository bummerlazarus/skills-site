# Contributing

Thank you for helping Catholic writers, speakers, podcasters, and educators. This catalog is curated: every skill is reviewed by the maintainer before it ships, and not every idea will be accepted.

## Ways to help

- **Suggest a skill:** open a [skill idea issue](https://github.com/bummerlazarus/skills-site/issues/new?template=skill-idea.yml). Describe the job it does and who it is for. Please do not paste copyrighted book text.
- **Report a problem:** open a [bug report](https://github.com/bummerlazarus/skills-site/issues/new?template=bug-report.yml) for a broken page, a wrong install command, or a skill that gives poor output.
- **Security issues:** never open a public issue. Use [private vulnerability reporting](https://github.com/bummerlazarus/skills-site/security/advisories/new). See [SECURITY.md](SECURITY.md).
- **Pull requests:** small fixes (typos, broken links, clearer wording) are welcome. For a new skill, open an issue first so we can agree on scope before you write it.

## Rules every skill must follow

Read [`skills/CONTEXT.md`](skills/CONTEXT.md) before you edit anything in `skills/`. The short version:

1. **Offline only.** No network libraries, web scraping, shell fetch tools, or external API calls in skill instructions or scripts.
2. **No invented sources.** Skills must never make up quotations, citations, Catechism numbers, or statistics. Church teaching is quoted only from text the user supplies.
3. **Clean-room and credited.** Write your own words. When a skill adapts a published method, credit the author in `catalog.json` (`credit`, optional `creditLinks`) and in `SKILL.md`.
4. **MIT License.** By contributing you agree your work is released under the [MIT License](LICENSE).
5. **No private data.** No local file paths, credentials, client names, or personal email addresses.
6. **No em dashes** in skill Markdown or catalog strings (`slopmonster` test fixtures excepted).

## Adding a new skill

1. Create `skills/<slug>/SKILL.md` with frontmatter: `name: <slug>`, a `description` of 15 to 420 characters, and `license: MIT. See LICENSE.`
2. Register it in `skills/catalog.json` (copy an existing entry and edit every field).
3. Add a matching glyph case in `src/components/SkillGlyph.tsx` and the slug to `GlyphId` in `src/data/skills.ts`.
4. Run the checks below. All must pass.

## Checks

```
pnpm install --frozen-lockfile
pnpm check
```

`pnpm check` runs the catalog, leak, and UI-parity validator, the Python and Node tests, the typecheck, and a production build. CI runs the same command on every pull request.
