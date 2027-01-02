# Mixlog — repo rules for agents

Music version manager for one artist per deployment (TanStack Start SPA on Cloudflare Workers, D1, private R2, Cloudflare Access). `MANIFESTO.md` holds the golden rules; read it before any breaking or user-visible change, and stop if a request conflicts with it.

## Where to go

| Task | Read first |
| --- | --- |
| Browser app (UI, audio, components) | `src/AGENTS.md` |
| Worker, D1, R2, Access, `migrations/` | `src/server/AGENTS.md` |
| Rust/Wasm loudness meter | `meter/AGENTS.md` |
| Plans, design, releasing | `developer-docs/AGENTS.md` |

## Terms

- Release = `releases` row (_Avoid_: project, collection). A single, EP or album.
- Track = `tracks` row (_Avoid_: item, asset). The song.
- Version = `versions` row (_Avoid_: revision, upload). One immutable file of a track or release.
- Final = a track's lossless master pin (_Avoid_: current, default). What would ship.
- Upcoming / Releases = `releasedAt` unset / set (_Avoid_: draft, archive). The two places a release lives.

## Principles

- **Symmetry:** anything side by side lines up to the pixel, because a misaligned pair reads as two different things.
- No Hono, SSR, hand-rolled auth or second service, because every added layer is more for one person to secure; prefer native bindings (`env.FILES`, `env.DB` via Drizzle).

## Gotchas

- **Dates:** days only (except version landing time). Shown/typed days are LocalDate `YYYY-MM-DD`; `created_at`/`released_at`/`pruned_at` are Instants via `stamp()`, read in artist's zone. Only `src/lib/time.ts` converts; server-judged days carry client zone (`pnpm check:time`).

## Commands and gates

- `pnpm dev`: local Worker + Vite dev server. Deploy: a push to `main` ships to production (Workers Builds); `pnpm run deploy` does it by hand.
- Gates: `pnpm typecheck`, `pnpm lint`, `pnpm test`, `pnpm check:time`, `pnpm build`, and the tori-repo `scan.mjs --fail-on major`.
- Tests sit in root `tests/unit/` or `tests/integration/`, mirroring `src/` (helpers in `tests/support/`), imported via `#/`.
- After `meter/` changes: `pnpm lint:rust`, `pnpm meter:test`, then `pnpm meter:build` and commit `meter/pkg`; binding changes: `pnpm cf-typegen`; migrations: `pnpm db:generate`.
- Version: root `package.json`. Release: `pnpm release`.

## Working rules

- **Autonomy:** decide, act, and report it as `Assumed: …`; needless questions tire people. Ask once, only before deploying, publishing, spending, messaging outsiders, loosening permissions or losing what git can't restore, or when no source settles product direction. One yes covers the job.
- **Smallest change:** reuse the repo, then the platform, then an installed dependency; write new code last, because one person maintains it. Never cut validation, error handling, security or accessibility.
- **Commits:** commit each concern alone; undo with `git revert` or a new commit. Never force-push or discard uncommitted work.
- **Proof:** prove each change works: a deterministic test where one gives a clear yes or no (reuse one, or add it in `<area>/tests/`, mirroring the source), else real-surface output. Trivial changes need none; a fresh reviewer judges design work.
- **Outside facts:** check library and platform behavior in the installed version's docs or source before coding on it, because training data is older than the lockfile.
- **Gates:** fix lint, `jscpd` and complexity failures by splitting or extracting code; limits only ever tighten.
- **Comments:** let types and contracts explain the code. Comment only an unchangeable external constraint, a legal header, or `shortcut: <limit>, <when to upgrade>`; encode internal rules in types, tests or lint.
- **Report:** end with one or two lines: what you assumed, skipped or couldn't check, and any user risk.

## Agent files and docs

- **Waterfall:** before editing a file, read every unloaded `AGENTS.md` from the root down to its folder, because only Claude Code loads them all.
- **Truth:** `AGENTS.md` describes the code now. Take rules from it, never from `README.md`; never link them. Edit a README only when asked or when your change makes a line wrong.
- **Pointers:** each `AGENTS.md` has a `CLAUDE.md` beside it holding `@AGENTS.md`.
- **Edits:** fix any `AGENTS.md` line your change makes wrong, in that change. History and plans go in `CHANGELOG.md` and `developer-docs/`.
- **Private docs:** `developer-docs/` is git-ignored, so search skips it: open `developer-docs/AGENTS.md` by path. Cite its files in backticks, never as links.

## Versions and changelog

- **Version:** lives in the file named under Commands and gates. Change or tag it only with the release command, when asked.
- **Changelog:** one plain bullet (≤ 120 chars) under `## [Unreleased]` in root `CHANGELOG.md` per user-visible change; none for internal work, and security fixes stay vague until shipped.
