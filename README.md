# Brucos+

Everything a student in Sarajevo needs in one place: dormitories, student life guides,
scholarships and peer tutoring. Course project, demo runs locally.

## Requirements
Node.js 20+, PostgreSQL 15+, Git. Full step-by-step instructions: **`docs/setup-guide.md`**.

## Quick start
```bash
# Backend (terminal 1)
cd server
cp .env.example .env          # set DATABASE_URL and JWT_SECRET
npm install
npx prisma migrate dev        # creates the database and tables
npx prisma db seed            # demo data
npm run dev                   # http://localhost:3000

# Frontend (terminal 2)
cd client
cp .env.example .env
npm install
npm run dev                   # http://localhost:5173
```

Reset to a clean demo state at any time: `npx prisma migrate reset` (re-runs the seed).

## Demo accounts
| Role | Email | Password |
|---|---|---|
| Admin | admin@unsa.ba | value of `SEED_ADMIN_PASSWORD` (default `Admin12345`) |

Student accounts are added to the seed later (NFR-06).

## Project docs
- `CLAUDE.md` — project context for Claude Code and conventions for the team
- `docs/requirements.md` — requirements with IDs
- `docs/decisions.md` — decisions and open questions
- `docs/team-workflow.md` — how we work with Git and Claude
- `docs/setup-guide.md` — install and run, step by step

## Credits
Map style: _<style name>_ by _<author>_, Snazzy Maps.
