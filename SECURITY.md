# Security Policy

## Scope and trust guarantees

### 1. Zero-network catalog skills

Every skill published under `skills/` runs completely offline inside Claude Web, Claude Desktop, or Claude Code. Scripts and skill instructions must not invoke network APIs, web scrapers, or shell fetch tools (`curl`, `wget`, `Invoke-WebRequest`), and `.github/workflows/ci.yml` (`pnpm check`) gates releases with `scripts/validate_skills.py` across every text and Python file. During `next build`, `src/lib/installPrompts.ts` also verifies path safety and fails if `skills/slopmonster/scripts/deslop.py` is missing from the build bundle.

### 2. Symlink and prompt-delimiter containment

`src/lib/installPrompts.ts` validates every path segment under `skills/` with `fs.lstatSync` and `fs.realpathSync`, rejecting symlinks, directory escapes, CRLF spoofing, or embedded file-boundary markers (`===== FILE:` / `===== END FILE =====`).

### 3. Static Next.js App Router CSP

`next.config.ts` sets `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy`, and a Content Security Policy restricting framing (`frame-ancestors 'none'`), plugins (`object-src 'none'`), form targets (`form-action 'none'`), base tags (`base-uri 'self'`), and outbound connections (`connect-src 'self'`). Because static Next.js 16 App Router pre-renders inline Flight payload scripts, `script-src` and `style-src` currently permit `'unsafe-inline'` on static HTML responses while rejecting external script origins. Switching to per-request nonces later requires enabling dynamic SSR middleware.

### 4. Prompt-paste and external CLI trust boundary

- The `Copy for Claude App` button copies plain-text skill installation instructions containing raw `SKILL.md` files for you to review or paste into your own Claude session or Project. Inspect any third-party additions in a diff before enabling file writes or code execution.
- The terminal command `npx skills@1.9.0 add bummerlazarus/skills-site` invokes the external npm `skills` package. If you prefer zero npm package resolution on your workstation, copy folders directly from `skills/<slug>/` into `~/.claude/skills/<slug>/` after cloning this repository.

## Reporting a security issue

Please do not open a public GitHub issue for suspected security vulnerabilities, prompt-injection bypasses, or leaked internal files. Report it privately through [GitHub private vulnerability reporting](https://github.com/bummerlazarus/skills-site/security/advisories/new) so it can be checked and patched before public disclosure.
