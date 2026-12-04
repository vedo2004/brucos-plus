# CLAUDE.md — Brucos+

Context for Claude Code. Read this first in every session. Keep it short and current;
detailed specs live in `docs/`.

## What we are building
Brucos+ is a course-project web app for students in Sarajevo: dormitories, student life
guides, scholarships and peer tutoring (instructions/lectures) with appointments and ratings.
Admins manage content. It runs on our laptops for the demo; it is **not** production software.

- Full spec with requirement IDs: `docs/requirements.md` (source: `docs/Requirements.pdf`)
- Decisions and open questions: `docs/decisions.md`
- How the three of us work together: `docs/team-workflow.md`

**Deadlines:** feature freeze **18 Dec 2026** · submission and defense **24 Dec 2026**.

## Team
| Person | Area | GitHub |
|---|---|---|
| Vedad | _fill in_ | _fill in_ |
| _Teammate 2_ | _fill in_ | _fill in_ |
| _Teammate 3_ | _fill in_ | _fill in_ |

## Tech stack (fixed — do not add other libraries without a decision in docs/decisions.md)
- **Plain JavaScript everywhere. No TypeScript.**
- Frontend: React + Vite, React Router, `useState`/`useEffect`/React Context (no Redux),
  `fetch` via one helper `client/src/api.js`, Bootstrap 5 npm package imported once in
  `main.jsx` with plain class names (no React-Bootstrap).
- Maps: Google Maps JavaScript API via `@vis.gl/react-google-maps`, one shared Snazzy Maps
  style. Route = plain Google Maps URL link (no Directions API). Distance = Haversine in
  `server/src/utils/distance.js`.
- Dates: `react-calendar`. Calendar export = Google Calendar event link (no OAuth).
- Backend: Node.js + Express 5 (async errors reach the error handler automatically),
  PostgreSQL, **Prisma 6** (pinned; not 7), bcrypt (10 rounds), jsonwebtoken (24 h),
  multer (uploads to `server/uploads/`), Nodemailer + Gmail SMTP, dotenv.
- Holidays (Should): Calendarific, called **from the server only**.

## Repository layout
```
client/                 React + Vite app (dev server :5173)
  vite.config.js        proxies /api and /uploads to :3000 → no CORS needed
  src/api.js            the only place that calls fetch: api.get('/dormitories') etc.
                        (adds /api prefix + Bearer token, throws Error(data.error))
  src/App.jsx           all routes; ComingSoonPage placeholders get replaced by real pages
  src/context/AuthContext.jsx   useAuth() → { user, loading, saveLogin, logout, setUser }
  src/components/       Navbar, ProtectedRoute (adminOnly prop), Loading, ErrorMessage,
                        EmptyState; later MapView
  src/pages/<module>/   public, auth, dormitories, life, scholarships, instructions,
                        appointments, profile, admin
server/                 Express API (:3000)
  prisma/schema.prisma  single source of truth for the database
  prisma/seed.js        demo data (npx prisma db seed) — wipes and refills
  src/index.js          Express app; mount new route files here
  src/prisma.js         shared PrismaClient
  src/routes/<module>.js  health.js, universities.js exist
  src/middleware/       errors.js (HttpError, errorHandler), auth.js (requireAuth,
                        signToken), admin.js (requireAdmin); later upload.js (multer)
  src/utils/            distance.js (Haversine); later email.js, tokens.js, slots.js
docs/                   requirements, decisions, workflow
```

## Rules Claude must follow in this repo
1. **Cite requirement IDs.** Every task, branch, commit and PR names the ID it implements
   (e.g. `INS-06`). Add a short comment like `// INS-06` above the main handler.
2. **Must before Should.** Don't build a *Should* item unless asked; never build anything
   in "Out of scope" (roommate posts, study materials, Q&A forum, messaging).
3. **Security is enforced on the server.** Auth middleware on every protected route, admin
   middleware on admin routes. Hiding a button in React is not security.
4. **Server re-validates every input** even if the form already did (NFR-02).
5. **One error format:** `throw new HttpError(409, 'message')` from `middleware/errors.js`;
   the error handler sends `{ error: "message" }` (NFR-03). Use 400/401/403/404/409/500.
6. **Every data page** has loading, error and empty states (NFR-04) and works at phone width
   with Bootstrap grid (NFR-05).
7. **Secrets only in `.env`** (never committed). Update the matching `.env.example` when you
   add a variable.
8. **Schema changes:** edit `schema.prisma`, run `npx prisma migrate dev --name <what>`,
   commit the migration, and update `prisma/seed.js` if needed. Tell teammates in the PR.
9. **API contract:** the endpoint list in `docs/requirements.md` §10 is the contract between
   frontend and backend. If you change a path or response shape, update that section in the
   same PR.
10. **Keep it explainable.** We must defend every line at the exam. Prefer simple, readable
    code over clever code; no new dependencies without recording why in `docs/decisions.md`.
11. **Record decisions.** When we decide something non-obvious, append it to
    `docs/decisions.md` (date, decision, reason).

## Key domain rules (easy to get wrong)
- Email domain must match the chosen university, subdomains allowed
  (UNSA `unsa.ba`, IUS `ius.edu.ba`, SSST `ssst.edu.ba`, IBU `ibu.edu.ba`).
- Password: ≥ 8 chars, at least one letter and one digit.
- Unverified users cannot log in. Login error never says which field was wrong.
- Forgot-password always answers "If an account exists, we sent a reset link".
- Email tokens: 32 random bytes (`crypto`), single use; verify 24 h, reset 1 h; new link
  deletes the older token of the same type.
- Appointment statuses stored: `PENDING`, `APPROVED`, `DECLINED`, `RESCHEDULE_PROPOSED`,
  `CANCELLED`. "Completed" is **calculated** (APPROVED and endTime passed), never stored.
- Slots: start at 07:00, step = session length, last session must end by 22:00; booking window
  today → +30 days. Server rejects overlaps with the instructor's PENDING/APPROVED
  appointments (overlap = each starts before the other ends) → 409.
- Can't book your own post. Only the owner approves/declines; only the requester
  cancels/rates. One rating per appointment.
- Average rating is per **instructor** (all their posts), calculated not stored, shown as
  `4.3 (12)` or "No ratings yet".
- Prices are whole KM. Empty post price shows "Free".

## Commands
```
# server (terminal 1)
cd server
npm install
npx prisma migrate dev      # apply migrations (also creates the DB the first time)
npx prisma db seed          # demo data; admin@unsa.ba / SEED_ADMIN_PASSWORD
npm run dev                 # http://localhost:3000, restarts on file save

# client (terminal 2)
cd client
npm install
npm run dev                 # http://localhost:5173

# useful
npx prisma studio           # browse the database in the browser
npx prisma migrate reset    # wipe DB, re-run all migrations + seed
```
_Update this section when scripts change._

## Current status
_Keep a 3–5 line summary here of what works and what's next. Update it when merging._
- Phase 0 (4 Dec): repo, docs, schema, client + server skeletons. Home page shows a
  server/database health check. All routes exist as "coming soon" placeholders.
  Working endpoints: GET /api/health, GET /api/universities. Seed: 4 universities,
  faculties, programs, 1 admin.
- Next: AUTH-01–03 register, AUTH-05 login + /auth/me, AUTH-10 email verification.
