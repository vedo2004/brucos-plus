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

## Before you click Merge
1. **Everything is pushed.** On your laptop, `git status` must say *"Your branch is up to date with
   'origin/<branch>'"*. *"ahead of … by 2 commits"* = push first. On GitHub, the PR's **Commits**
   tab ends with your latest commit. (PR #42 was merged without its last two commits; they needed
   a second PR.)
2. **A teammate clicked through it** and merges it — not the author. (PRs #46–#50 were merged by
   their author; ask a teammate to click through `main` afterwards when that happens.)
3. After the merge, `git branch -d <branch>` is your check: if it says *"not fully merged"*, some
   commit didn't reach `main`. Don't force it with `-D`; push the branch and open a new PR.

**Every change goes through a branch and a PR**, even a one-line fix in `package.json`. A commit
made on `main` and pushed skips the review (it happened with `46caf41`). If you notice it before
pushing, the fix is in "Two common Git fixes" below.

## When a PR has conflicts
"This branch has conflicts that must be resolved" = a teammate merged something into `main`
after your last pull that changes the **same lines** (often imports, or route lines — since
NFR-07 those are in your section's file in `client/src/routes/`, so `client/src/App.tsx` rarely
conflicts any more). Fix it on your laptop, from the repo root:
```bash
git checkout main
git pull
git checkout <your-branch>
git merge main                 # lists the files with CONFLICT
```
In each listed file, find the blocks between `<<<<<<< HEAD` (yours), `=======` and
`>>>>>>> main` (theirs). Usually the answer is **keep both** (VS Code: "Accept Both Changes"),
then delete all three marker lines. Check `npm run build` (client) / `npm run typecheck`
(server), then:
```bash
git add <the fixed files>
git commit -m "Merge main into <your-branch> (<what you kept>)"   # -m avoids the Vim editor
git push
```
`git status` will also list teammates' files you didn't touch — that's their work arriving via
`main`, normal. To give up and start over before the commit: `git merge --abort`.
To make conflicts rarer: if a teammate merged while you worked, `git merge main` into your
branch **before** opening the PR.

## Common Git fixes
**Wrote (or `git add`-ed) code on `main` by mistake, not committed yet?** Nothing to undo —
uncommitted changes aren't tied to a branch, they move with you:
```bash
git pull                              # fresh main; your changes stay
git checkout -b <ID-what-it-is>       # new branch, your changes come along
git status                            # On branch <ID-...>, your files listed
```

**Committed on `main` by mistake, not pushed yet?** Move the commit to a new branch and put `main`
back where GitHub has it:
```bash
git branch <ID-what-it-is>            # a new branch that keeps your commit
git reset --hard origin/main          # main = GitHub's main again (your commit is safe on the branch)
git checkout <ID-what-it-is>          # continue there, then push and open a PR
```

**Last commit has a mistake and isn't pushed yet?** Fix the file, then replace the commit
instead of adding a "fix" commit:
```bash
git add <the fixed file>
git commit --amend --no-edit          # --no-edit keeps the message, no editor opens
```
Only for commits that are **not pushed**: after amending a pushed commit, `git push` refuses.

**Moving a file?** Use `git mv old/path new/path` (Git records a rename and keeps the history),
then **close the old tab** in VS Code and open the file again from the Explorer sidebar. Saving an
old tab silently re-creates the file at its old place (happened with `sections.ts`, 18 Dec).
Prefer `git add <file names>` over `git add .`, so a stray file can't slip into the commit.

**`npm install` changed `package-lock.json`, but you added no package?** Look with `git diff`: if
it only added lines like `"peer": true` (a different npm version's bookkeeping), throw it away
with `git restore client/package-lock.json` (or `server/…`). Otherwise `git checkout` to another
branch may refuse ("Your local changes … would be overwritten").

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
