# How we work together (with Claude)

Claude has no shared memory between our three accounts. **This repo is the shared memory.**
Anything Claude should know in everyone's sessions must be in `CLAUDE.md` or `docs/`.

## Daily loop
1. `git checkout main && git pull`, then the "after every pull" commands from
   `docs/setup-guide.md` — you get teammates' code *and* their context updates.
2. Pick a requirement ID from `docs/requirements.md`, e.g. `AUTH-01`.
3. `git checkout -b AUTH-01-register`
4. Build it. Two ways, both fine — say which you use in the Team table of `CLAUDE.md`:
   - **By hand, with Claude as teacher/reviewer** (Vedad): ask Claude for step-by-step
     guidance and explanations, write the code yourself.
   - **With Claude Code writing code:** start `claude` in the repo root and prompt with the ID:
     > Implement AUTH-01 backend: POST /api/auth/register with server-side validation.
     > Follow CLAUDE.md and docs/how-it-works.md.
5. Test it yourself in the browser. Run `npm run typecheck` (server) / `npm run build` (client).
6. Commit with the ID: `git commit -m "AUTH-01: register endpoint"`.
7. Before the PR, update `CLAUDE.md` "Current status" and `docs/decisions.md` (or ask Claude to).
8. `git push -u origin AUTH-01-register`, open a PR, a teammate clicks through it and merges,
   then click **Delete branch**.
9. Clean up your laptop after the merge (from the repo root):
   ```bash
   git checkout main
   git pull
   git branch -d AUTH-01-register   # -d refuses if the work isn't in main yet; don't force with -D
   git fetch --prune                # forget branches that were deleted on GitHub
   ```

Run git commands from the **repo root** (`brucos-plus`): paths like `server/src/...` are
relative to the folder you're in. Before `git add .`, run `git status` and check that only
this feature's files are listed.

## Rules that keep context in sync
- Long chats lose detail. Start a fresh session per task; rely on files, not chat history.
- A good design discussion in chat? Copy its conclusion into `docs/decisions.md`. You can also
  share the chat link with the team (read-only snapshot).
- Changing an endpoint or response shape → update `docs/requirements.md` §10 and
  `client/src/types.ts` in the same PR.
- Changing the schema → commit the migration; others run `npx prisma migrate dev` after pulling.
- Personal preferences for Claude go in `CLAUDE.local.md` (git-ignored), not `CLAUDE.md`.
- Never commit `.env`. Share secrets privately, e.g. in a private group chat.
- Don't build on someone else's unmerged branch; wait for the merge or agree first.

## Suggested split (adjust and record in CLAUDE.md → Team)
| Person | Owns |
|---|---|
| A | Auth + profile + email (AUTH-*), JWT/admin middleware, seed users |
| B | Dormitories with maps (DORM-*), Student life (LIFE-*), Scholarships (SCH-*), admin CRUD for these (ADM-03–05) |
| C | Instructions, appointments, ratings (INS-*), admin users (ADM-06) |

Auth comes first: everything else needs logged-in users. Until AUTH-05 (login) and
`requireAuth` exist, others can build read-only list/detail endpoints and pages, and add
`requireAuth` once it's merged.
