# Setup guide (for each teammate)

One-time setup to run Brucos+ on your computer. About 30 minutes.
**Run backend commands in `server/`, frontend commands in `client/`.** Check the folder name
in your terminal prompt before running anything.

## 1. Install the tools
| Tool | Mac | Windows | Check |
|---|---|---|---|
| Git | `xcode-select --install` | git-scm.com installer | `git --version` |
| Node.js 20+ (LTS) | nodejs.org installer | nodejs.org installer | `node -v` |
| PostgreSQL | **Postgres.app** (postgresapp.com) → Initialize | postgresql.org installer (remember the password) | Postgres.app says "Running" |
| VS Code + **Prisma** extension | code.visualstudio.com | same | — |
| Claude Code (optional) | `curl -fsSL https://claude.ai/install.sh \| bash` | `irm https://claude.ai/install.ps1 \| iex` | `claude --version` |

If `claude` is "command not found" after installing, open a new terminal window; on Mac, if it
still fails: `echo 'export PATH="$HOME/.local/bin:$PATH"' >> ~/.zshrc && source ~/.zshrc`.

## 2. Get the code
Accept the GitHub invite (check your email), then:
```bash
cd ~                      # or wherever you keep projects
git clone https://github.com/vedo2004/brucos-plus.git
cd brucos-plus
```

## 3. Backend
```bash
cd server
cp .env.example .env      # Windows PowerShell: copy .env.example .env
```
Open `server/.env` and set:
- `DATABASE_URL`
  - Mac + Postgres.app: `postgresql://YOUR_MAC_USERNAME@localhost:5432/brucos` (`whoami`
    prints the username). If Postgres.app says port 5432 is in use, another PostgreSQL is
    running: set Postgres.app to port 5433 (Server Settings) and use `:5433` here.
  - Windows: `postgresql://postgres:YOUR_PASSWORD@localhost:5432/brucos`
- `JWT_SECRET`: any long random string (`openssl rand -hex 32` on Mac)
- `SMTP_USER` / `SMTP_PASS` (optional): the team Gmail address and its app password — ask
  in the team chat. Leave them empty and verification emails are printed in the server
  terminal instead, which is enough for development.
- `CALENDARIFIC_API_KEY` (optional): free key from calendarific.com. Leave it empty and no holidays are greyed out in the booking calendar.

```bash
npm install
npx prisma migrate dev    # creates the "brucos" database + tables, generates the client
npx prisma db seed        # prints "Seed finished: { universities: 4, ... }"
npm run dev               # "Brucoš+ server running on http://localhost:3000" — leave running
```
Check: http://localhost:3000/api/universities shows JSON.

## 4. Frontend (new terminal tab)
```bash
cd client
cp .env.example .env      # Windows PowerShell: copy .env.example .env
npm install
npm run dev
```
Open `client/.env` and set `VITE_GOOGLE_MAPS_KEY` to your own free **Maps Demo Key** (link in
`client/.env.example`; personal Gmail account, no billing; 100 map loads per day). Without it the
dorm pages show a yellow "The map is not available" box instead of the map — everything else works.
Restart `npm run dev` after editing `.env`: Vite reads it only when it starts. Never commit `.env`
(the root `.gitignore` already ignores it).
Open http://localhost:5173. You should see the Brucoš+ home page. Click **Register**: if the list shows four
universities, the server and the database work.

## 5. Claude Code (optional)
In the repo root, run `claude`. It reads `CLAUDE.md` automatically. Try:
> Summarize the project status and tell me which Must requirements in my area are not done yet.

## After every `git pull`
```bash
cd server && npm install && npx prisma migrate dev   # new packages / tables from teammates
cd ../client && npm install
```

## Common problems
| Problem | Fix |
|---|---|
| "Request failed (502)" when logging in or on a page that loads data | The server terminal isn't running or crashed; read its error (the home page no longer has a server-status box, UI-01) |
| "Something went wrong" (500) everywhere, server terminal shows a Prisma error | Postgres not running, or wrong `DATABASE_URL` |
| `Missing JWT_SECRET in server/.env` | Set it in `server/.env` |
| `P1001: Can't reach database server` | Start Postgres.app; check the port in `DATABASE_URL` |
| `P1000` / `P1010` access denied, or database "mydb" | Wrong `DATABASE_URL`, or you ran a prisma command outside `server/` |
| Prisma message mentions Prisma 7/8 commands (`contract emit`…) | You're not in `server/` or ran `npm install` elsewhere; `cd server && npm install`, `npx prisma --version` must say 6.x |
| "Drift detected … reset the public schema" | Your DB has tables from an old version: `npx prisma migrate reset` (deletes local data), then `npx prisma db seed` |
| `Cannot find module './generated/prisma/client'` | `npx prisma generate`; then in VS Code: Cmd+Shift+P → "TypeScript: Restart TS Server" |
| `npm error Missing script: "dev"` / `"build"` | You're in the repo root; `cd server` or `cd client` |
| `ENOENT … uv_cwd` | The terminal is inside a folder that was deleted/recreated; `cd` into the path again |
| `EADDRINUSE :3000` | The server is already running in another tab; close it |
| "Cannot GET /" | You opened http://localhost:3000 (the API). The app is at http://localhost:5173 |
| Login says "Please verify your email first" | Open the verification link from the email. Without SMTP settings the email (with the link) is printed in the server terminal |
| Register says "We could not send the verification email" | Gmail refused: check `SMTP_USER`/`SMTP_PASS` in `server/.env` (app password without spaces); the real reason is in the server terminal. Or remove both lines to print emails instead |
| Verification or reset email doesn't arrive | Look in the team Gmail's **Sent** folder: if it's there, our side worked and your university's filter has it. Search your mailbox for "Brucoš", check Junk, the "Other" tab and Microsoft's quarantine notice; wait a few minutes. Then add `brucos.plus.team@gmail.com` to **Safe senders** (Outlook web: Settings → Mail → Junk email). Until then: comment out the `SMTP_` lines and take the link from the terminal |
| GitHub PR says "This branch has conflicts" | See `docs/team-workflow.md` → "When a PR has conflicts" |
| Page shows only the background, no navbar | A React component crashed: open the browser console (Chrome on Mac ⌥⌘J) and read the red error |
| Logged out after editing `JWT_SECRET` | Expected: old tokens were signed with the old secret. Log in again |
| `Cannot find module 'multer'` (server won't start after a pull) | `cd server && npm install` (multer came with AUTH-04) |
| `npm install` in `server/` says "3 high severity vulnerabilities" | Known and accepted: all inside the Prisma CLI, not reachable from the app (decisions.md, 17 Dec). **Don't** run `npm audit fix --force` — it installs Prisma 7, which breaks the project |
| `npm run lint` (client) shows 4 warnings | Known: `AuthContext.tsx` and `PendingRequestsContext.tsx` (accepted), and two in `AllPostsList.tsx` (set-state-in-effect, not fixed). New warnings beyond these are yours |
| Login answers 500, server terminal says column `lastLoginAt` does not exist | You pulled a migration but didn't apply it: `cd server && npx prisma migrate dev` |
| Picture upload answers 500 with `ENOENT … uploads` | The `server/uploads/` folder is missing (it comes with `.gitkeep` from git): pull again, or `mkdir server/uploads` |
| `npm run build` (client): `Cannot find type definition file for 'google.maps'`, or `npm run dev`: `Failed to resolve import "@vis.gl/react-google-maps"` | The maps package (PR #49) isn't installed yet: `cd client && npm install` |
| Dorm pages: yellow "The map is not available: VITE_GOOGLE_MAPS_KEY is missing in client/.env" | Create `client/.env` with your key (step 4), then **restart** `npm run dev` in `client/` |
| You added the Maps key, but nothing changes | It must be in `client/.env`, not in `server/.env` or `.env.example`. Restart `npm run dev` in `client/` afterwards. If the maps worked before, the key's 100 loads a day may be used up |
| After `npm install`, `git status` shows `package-lock.json` modified | If `git diff` shows only `"peer": true` lines: `git restore client/package-lock.json` (see `docs/team-workflow.md` → "Common Git fixes") |
| Logged out, a section shows a short intro page instead of the login form | Expected since 18 Dec (AUTH-07). Log in there and you come back to the same address |
