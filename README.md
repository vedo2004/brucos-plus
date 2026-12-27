# Brucos+

Everything a student in Sarajevo needs in one place: dormitories, student life guides,
scholarships and peer tutoring. CS412 course project; the demo runs locally.

**Stack:** React 19 + TypeScript + Vite + React Router + Bootstrap 5 · Node + Express 5 +
TypeScript (tsx) · PostgreSQL + Prisma 6

## Screenshots
| Home page | Dormitories |
|---|---|
| ![Home page](docs/images/home.png) | ![Dormitories with the map](docs/images/dormitories.png) |

| Student life guide | Tutoring |
|---|---|
| ![A student life guide](docs/images/guide.png) | ![Tutoring offers](docs/images/tutoring.png) |

## Quick start
Requires Node.js 20+, PostgreSQL, Git. Full step-by-step instructions: **`docs/setup-guide.md`**.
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
cp .env.example .env          # optional: your Google Maps key, for the maps
npm install
npm run dev                   # http://localhost:5173
```
Reset to a clean demo state any time (in `server/`): `npx prisma migrate reset`.

## Demo accounts
| Role | Email | Password |
|---|---|---|
| Admin | admin@unsa.ba | value of `SEED_ADMIN_PASSWORD` (default `Admin12345`) |
| Student | amina.demo@unsa.ba | value of `SEED_DEMO_PASSWORD` (default `Student12345`) |
| Student | kenan.demo@unsa.ba | same as above |
| Student | lejla.demo@unsa.ba | same as above |

The demo students have tutoring offers, lessons and ratings. A student you register yourself
(with a student email of UNSA, IUS, SSST or IBU) gets a verification link by email — or, without `SMTP_USER`/`SMTP_PASS` in `server/.env`,
printed in the server terminal. Open it, then log in.

## Project docs
- `CLAUDE.md` — one-page project context (for Claude Code and for us)
- `docs/requirements.md` — requirements with IDs
- `docs/how-it-works.md` — how the code fits together + recipes for new features
- `docs/decisions.md` — decisions and open questions
- `docs/setup-guide.md` — install and run, step by step, plus common problems
- `docs/team-workflow.md` — how we work with Git and Claude

## Credits
Map style: _Muted Blue_ by _Anonymous_, Snazzy Maps.

Holidays: [Calendarific](https://calendarific.com).
