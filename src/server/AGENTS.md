# src/server — the Worker side

Owns `src/server/`, `src/server.ts` (handler and daily cron), `src/start.ts` (middleware), `src/routes/api/`, `migrations/` and `wrangler.jsonc`. Edge-safe: no Node-only APIs, no long-lived connections. It never holds browser state.

## Shape

- One file per domain holds its server functions and the row types the UI imports; shared behaviour gets a named file (`access`, `input`, `log`), never `helpers` or `utils`.
- Server function: `createServerFn()` (`POST` for writes) → `.validator(readWith(Schema))`, a Zod schema in the artist's words. Missing row: `notFound()`; a no: `Refusal`, never a bare `Error`; `redirect()` only from loaders.
- HTTP endpoints exist only for file bytes and non-browser clients: a `routes/api/` route calls a handler that checks `allowed` first, because server routes skip function middleware.
- New binding: `wrangler.jsonc`, then `pnpm cf-typegen`. Secrets stay out of it: `.dev.vars` and `wrangler secret`.

## Requests and auth

- Every answer gets `securityHeaders` and non-`GET`/`HEAD` calls pass `sameOrigin`; never drop either from `requestMiddleware`.
- The meter host (`METER_HOST`, outside Access): `server.ts` asks `meterHostAnswer` first. It answers only the page and built files; everything else is a bare 404.
- Every server function runs the `access` middleware (function-level, since the build prerenders the shell without a token). `isAllowed` fails closed (403). No passwords, sessions, users or tenancy.
- Log with `report` only (`log.ts`). Answer failures with `SERVER_FAILED`, never the raw message, stack or SQL.

## D1

- Drizzle through `db`, bound values only; the UI's rows name their columns, never `SELECT *`.
- A correlated subquery names its outer row in full (`outer('releases', 'id')`), because Drizzle writes a single-table column bare and the subquery reads it as its own.
- A page's reads go in one `db.batch`, with `.as()` on same-named join columns.
- Instants are written only by `stamp()`. SQL never computes a day (`date('now')` is UTC).
- Schema change: `schema.ts` → `pnpm db:generate`; never edit an applied migration. A rebuild of a referenced table (`versions`) cascades on D1: set the referencing rows aside and restore them in that migration, as `0004` does. `pnpm db:migrate:remote` runs only when the user asks.

## Versions

- A version is immutable except its stamps, `analysis` and lane (`fileVersion`). Numbers are never reused: pruned versions still count.
- The final is the track's `master` pin in `current_pins`, set only by the artist. Pruned versions are never current or newest.
- Moving to Releases (`shipRelease`) needs every final and sets the rest aside with `pruned_at`; the cron's `erasePruned` deletes each file, then its row. Only artwork and a `replaces` slot replace a file, stored before the old one is deleted.

## R2

- Bucket binding only (`env.FILES`): no S3 API, tokens, CORS or signed URLs.
- Keys come from `fileKey` and, with metadata, must recover every file without D1.
- Audio is R2 multipart in 10 MB parts, because request bodies cap near 100 MB. Nothing reaches D1 until complete; a failed insert deletes the object.
- `serveFile` serves the exact upload with `nosniff` and a sandboxing CSP; no transcodes but artwork's `?preview`.
