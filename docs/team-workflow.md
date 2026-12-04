# How we work together (with Claude)

Claude has no shared memory between our three accounts. **This repo is the shared memory.**
Anything Claude should know in everyone's sessions must be in `CLAUDE.md` or `docs/`.

## Daily loop
1. `git checkout main && git pull` — you get teammates' code *and* their context updates.
2. Pick a task from the GitHub Projects board, e.g. `INS-06 Booking slots`.
3. `git checkout -b INS-06-booking-slots`
4. Start Claude Code in the repo root (`claude`). Prompt with the ID, e.g.
   > Implement INS-06 backend: GET /api/posts/:id/slots and POST /api/appointments
   > with the server-side overlap check. Follow CLAUDE.md.
5. Test it yourself in the browser. Commit with the ID: `INS-06: add slot generation`.
6. Before the PR, ask Claude:
   > Update CLAUDE.md "Current status" and docs/decisions.md with anything we decided.
7. `git push -u origin INS-06-booking-slots`, open a PR, a teammate clicks through it and merges.

## Rules that keep context in sync
- Long sessions lose detail. Start a fresh session per task; rely on files, not chat history.
- A good design discussion in chat? Copy its conclusion into `docs/decisions.md`. You can also
  share the chat link with the team (read-only snapshot).
- Changing an endpoint or response shape → update `docs/requirements.md` §10 in the same PR.
- Changing the schema → commit the migration; others run `npx prisma migrate dev` after pulling.
- Personal preferences for Claude go in `CLAUDE.local.md` (git-ignored), not `CLAUDE.md`.
- Never commit `.env`. Share secrets (DB password, JWT secret, Gmail app password, API keys)
  privately, e.g. in a private group chat.

## Suggested split (adjust and record in CLAUDE.md → Team)
| Person | Owns |
|---|---|
| A | Auth + profile + email (AUTH-*), auth/admin middleware, seed script |
| B | Dormitories with maps (DORM-*), Student life (LIFE-*), Scholarships (SCH-*), admin CRUD for these (ADM-03–05) |
| C | Instructions, appointments, ratings (INS-*), admin users (ADM-06) |

The shared base (`api.js`, AuthContext, Navbar, ProtectedRoute, error handler, auth/admin
middleware, schema) already exists. Review `server/prisma/schema.prisma` together before
anyone builds on it — changing tables later means migrations for everyone.

New teammate? Follow `docs/setup-guide.md` first.
