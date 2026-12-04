# Setup guide (for each teammate)

One-time setup to run Brucos+ on your computer. About 20–30 minutes.

## 1. Install the tools
| Tool | Mac | Windows | Check |
|---|---|---|---|
| Git | `xcode-select --install` | git-scm.com installer | `git --version` |
| Node.js 20+ (LTS) | nodejs.org installer | nodejs.org installer | `node -v` |
| PostgreSQL | **Postgres.app** (postgresapp.com) → Initialize | postgresql.org installer (remember the password you set) | Postgres.app shows "Running" / Windows: pgAdmin opens |
| VS Code | code.visualstudio.com | same | — |
| Claude Code | `curl -fsSL https://claude.ai/install.sh \| bash` | `irm https://claude.ai/install.ps1 \| iex` (PowerShell) | `claude --version` |

## 2. Get the code
Accept the GitHub invite (check your email), then:
```bash
cd ~                      # or wherever you keep projects
git clone https://github.com/<owner>/brucos-plus.git
cd brucos-plus
```

## 3. Backend
```bash
cd server
cp .env.example .env      # Windows PowerShell: copy .env.example .env
```
Open `server/.env` and set:
- `DATABASE_URL`
  - Mac + Postgres.app: `postgresql://YOUR_MAC_USERNAME@localhost:5432/brucos` (find the name with `whoami`)
  - Windows: `postgresql://postgres:YOUR_PASSWORD@localhost:5432/brucos`
- `JWT_SECRET`: any long random string (`openssl rand -hex 32` on Mac)
- Shared secrets (Gmail app password, API keys): ask in the team chat. Never commit them.

```bash
npm install
npx prisma migrate dev    # creates the database and tables
npx prisma db seed        # demo data
npm run dev               # leave this running
```
You should see `Brucos+ server running on http://localhost:3000`.

## 4. Frontend (new terminal tab)
```bash
cd client
cp .env.example .env
npm install
npm run dev
```
Open http://localhost:5173. The home page should show a green
**"Server and database are connected."**

## 5. Claude Code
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
| Red "Can't reach the server" on the home page | The server terminal isn't running or crashed; read its error |
| Yellow "can't reach the database" | Postgres not running, or wrong `DATABASE_URL` |
| `P1001: Can't reach database server` | Start Postgres.app / the PostgreSQL service |
| `P1000: Authentication failed` | Wrong user/password in `DATABASE_URL` |
| `EADDRINUSE :3000` | Server already running in another terminal; close it |
| `claude: command not found` | Open a new terminal window after installing |
