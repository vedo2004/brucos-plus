# CLAUDE.md — Brucos+

Context for Claude Code. Read this first in every session. Keep it short and current;
detailed specs live in `docs/`.

## What we are building

Brucos+ is a course-project web app (CS412 Web Application Development) for students in
Sarajevo: dormitories, student life guides, scholarships and peer tutoring
(instructions/lectures) with appointments and ratings. Admins manage content. It runs on our
laptops for the demo; it is **not** production software.

- Full spec with requirement IDs: `docs/requirements.md` (source: `docs/Requirements.pdf`)
- How the code fits together, and recipes for new endpoints/pages: `docs/how-it-works.md`
- Decisions and open questions: `docs/decisions.md`
- Setup on a new laptop: `docs/setup-guide.md`
- How the three of us work together: `docs/team-workflow.md`

**Deadlines:** submission **Sunday 27 Dec 2026** (was 24 Dec, with the defense). The 18 Dec feature freeze was **dropped**
(team decision, 18 Dec): new features are allowed until the submission.

## Team

| Person         | Area                          | GitHub      | Works with Claude Code how                                                      |
| -------------- | ----------------------------- | ----------- | ------------------------------------------------------------------------------- |
| Vedad          | Auth, profile, admin panel    | vedo2004    | **Writes code by hand** (learning). Claude explains, reviews, and updates docs. |
| Husein         | Student life and Dormitories  | huseinjasic | Claude explains and generates code, I review and approve code.                  |
| Ahmed Behaudin | Scholarships and Instructions | Musan37     | Claude writes and explains, I review and approve code.                          |

## Tech stack (fixed — do not add libraries without a decision in docs/decisions.md)

- **TypeScript everywhere** (`.tsx` for components, `.ts` otherwise), like the CS412 lectures.
  TypeScript 7, strict. Code style: single quotes, no semicolons, imports without file
  extensions (`'./App'`, not `'./App.tsx'`), `import type` for type-only imports.
- **Frontend** (`client/`): React 19 + Vite 8 (created from the `react-ts` template),
  **React Router 8 — package `react-router`** (not `react-router-dom`; import everything from
  `'react-router'`), `useState`/`useEffect`/Context (no Redux), Bootstrap 5 npm package
  imported once in `main.tsx` with plain class names (no React-Bootstrap), linter: oxlint.
- **Design**: our own theme on top of Bootstrap in `client/src/index.css` (light + dark mode via
  Bootstrap's `data-bs-theme`, "Liquid Glass" cards/navbar, animated color clouds behind the
  page). Fonts: **Oswald** for headings, `.display-*` and the navbar brand, **Manrope** for
  all other text (`@fontsource-variable/oswald` + `@fontsource-variable/manrope`, imported in
  `main.tsx`, applied in `index.css`). See "Design rules" below and `docs/how-it-works.md` →
  Design.
- **Backend** (`server/`): Node + Express 5 (errors thrown in async handlers reach the error
  handler automatically), run with `tsx` (no build step), dotenv, bcrypt (10 rounds),
  jsonwebtoken (JWT, 24 h, payload `{ userId, role }`), Nodemailer 10 (Gmail SMTP; ships its
  own types, no `@types/nodemailer`), multer 2 (file uploads, kept in memory; types from
  `@types/multer`).
- **Database**: PostgreSQL + **Prisma 6** (pinned with `@6`; Prisma 7/8 work differently).
  Generator `prisma-client` → generated TypeScript in `server/src/generated/prisma`
  (git-ignored; import from `'./generated/prisma/client'`). Settings in
  `server/prisma.config.ts` (datasource URL, migrations path, seed command).
- **Maps:** `@vis.gl/react-google-maps` (classic `Marker`; Snazzy style for light, our own for dark (UI-11), in `client/src/mapStyle.ts`),
  personal Maps Demo Key in `client/.env` as `VITE_GOOGLE_MAPS_KEY` (100 loads/day).
- **Calendarific** (INS-15, done): used by the server only, no package. Google Calendar
  links (INS-14, done) need no package. No `react-calendar`: the booking page draws its own day strip /
  calendar (INS-06). Distance = Haversine in `server/src/utils/distance.ts` (DORM-06, done).

## Repository layout (what exists now)

```
client/                      React app, dev server http://localhost:5173
  vite.config.ts             proxy: /api and /uploads → :3000 (so no CORS setup)
  tsconfig.app.json          TS rules for src/ (verbatimModuleSyntax, noUnused*)
  src/main.tsx               Bootstrap CSS+JS, Manrope + Oswald, index.css, applyTheme() before
                             render, <BrowserRouter>, <AuthProvider>, <App>
  src/index.css              THE theme: --brucos-* palette for light and dark, Bootstrap
                             variables pointed at it, .glass/.card, buttons (UI-05), .tab-switch, logo
                             (UI-08), card stack (UI-09), tilt (UI-06), scroll reveal (UI-07),
                             helpers, animated .cloud background (stills for reduced motion)
  public/                    images/ (logo/, dorms/, guides/), favicon-light.png and
                             favicon-dark.png (UI-08, chosen in index.html by the browser's mode)
  src/theme/theme.ts         getInitialTheme() (saved choice or OS setting), applyTheme()
                             (sets <html data-bs-theme>, saves to localStorage brucos_theme),
                             switchTheme() (UI-04: applyTheme inside a View Transition = page fade)
  src/App.tsx                AnimatedBackground, then a `d-flex flex-column min-vh-100` column:
                             Navbar, <main className="flex-grow-1"> with the routes, Footer
                             (UI-02: footer at the window's bottom on short pages). Routes:
                             public pages one by one; **one line per section** (NFR-07),
                             e.g. `/dormitories/*` → <ProtectedRoute section="dormitories">
                             <DormitoryRoutes/>; `/admin/*` → <ProtectedRoute adminOnly>
                             <AdminRoutes/>; single pages (/appointments → /tutoring?tab=upcoming,
                             /profile, /welcome/photo); `*` → NotFoundPage
  src/routes/                NFR-07: one file per section, each a <Routes> with paths relative
                             to the section and its own `path="*"` → NotFoundPage:
                             DormitoryRoutes, StudentLifeRoutes, ScholarshipRoutes,
                             InstructionRoutes (/:id/book = BookingPage, INS-06),
                             AdminRoutes (pathless <Route element={<AdminLayout/>}> around the
                             tabs, `*` outside it). **New pages go here, not in App.tsx.**
  src/sections.ts            AUTH-07: SectionKey ('dormitories' | 'student-life' | 'scholarships'
                             | 'instructions', same as the URLs), SECTION_INFO: Record<SectionKey,
                             Section> with path, title, description, points — read by
                             SectionIntroPage, Footer and HomePage (bands + visitor points)
  src/api.ts                 ONLY place that calls fetch: api.get<T>(path), post, put,
                             patch, delete. Adds /api prefix + Bearer token, throws
                             ApiError(message, status) using the server's { error }
  src/types.ts               shared types for backend data: Role, User, University,
                             Faculty, StudyProgram, StudentGuide, Scholarship, ScholarshipDetail
                             (+ programs, ADM-05), AdminUser,
                             Dormitory (one row of the table, used by DORM-01/02 and ADM-03)
                             + INS: SESSION_LENGTHS, LecturePost, MyPost, InstructorRating,
                             PublicPost (card), PostDetail (detail: + availability, ownerEmail),
                             AvailabilitySlot, WEEKDAYS, WEEKDAYS_SHORT, MAX_SLOTS, PostInput
                             + INS-06: MAX_SESSIONS, StartTime, DaySlot, DaySlots, BookingInput,
                             AppointmentStatus, Appointment + INS-07: ReceivedRequest
                             + INS-09: MyAppointment + INS-10: Rating (add new ones here)
  src/utils/dates.ts         formatDate (dd/mm/yyyy), isClosed(deadline) (SCH-04),
                             getDeadlineStatus(deadline) (SCH-06: active/closingSoon/closed),
                             DAY_MS, daysLeft(deadline) (UI-01: calendar days, both dates at
                             midnight + Math.round, so the summer-time change doesn't break it),
                             toDateInput(isoDate) (ADM-05: → "2027-01-15" for type="date")
  src/utils/posts.ts         formatPrice (null → "Free", 15 → "15 KM"), formatRating
                             ("4.3 (12)" or "No ratings yet"), formatAvailability ("Mon
                             20:00–21:00 · Thu 18:15–20:15") (INS-01/03/05/11)
  src/context/AuthContext.tsx  useAuth() → { user, loading, saveLogin, updateUser, logout };
                             on start calls GET /api/auth/me if a token is saved;
                             updateUser(user) after a profile save (navbar name updates)
  src/context/PendingRequestsContext.tsx  usePendingRequests() → { pendingCount,
                             refreshPendingCount } (INS-13)
  src/hooks/useReveal.ts     UI-07: useReveal(ref) → false until the element is scrolled into view,
                             then true for good (IntersectionObserver); used by Reveal and Tilt
  src/hooks/useTheme.ts      UI-11: useTheme() → 'light' | 'dark', follows the theme button; used by PlacesMap
  src/utils/cardTransition.ts UI-12: moveCard(oldBox, openPage, findNewBox), canMoveCard()
  src/components/            Navbar (UI-04: floating glass pill, sticky; middle: sections
                             (pending number on Tutoring), Admin; right: picture + name, Log out / Log in,
                             Register, ThemeToggle; full from 992 px, only the picture below
                             1200 px; phone menu: a panel from the right over a dark layer, opened/closed by
                             React state `menuOpen`, not Bootstrap's JS, slides with CSS — X, Escape,
                             a tap on the dark layer, every link, the logo and Log out close it, the
                             theme toggle doesn't; below 992 px the navbar's glass is on `::before`,
                             or the fixed panel would be stuck inside the pill; 1rem between the
                             section links from 992 px), ScrollToTop (in App.tsx: a new path starts at the top;
                             tabs and filters don't scroll), ProtectedRoute (adminOnly prop; section prop →
                             logged out shows that section's SectionIntroPage instead of
                             redirecting to /login, AUTH-07), Loading,
                             ErrorMessage, EmptyState, PageHeader (title, gold accent bar,
                             optional subtitle and actions), ThemeToggle (UI-04: SVG moon and sun that
                             turn in and out),
                             AnimatedBackground (3 drifting color clouds),
                             ChangePasswordForm (AUTH-09: current/new/confirm, own state),
                             DeleteAccount (AUTH-14: button + pop-up; for another pop-up use <dialog className="popup">),
                             Avatar (AUTH-04: picture or initials in a circle, size prop;
                             takes any { firstName, lastName, avatarUrl }), AvatarUpload
                             (picture + Upload/Replace/Remove; used on Profile + welcome page;
                             `centered` prop = picture above the buttons, for the welcome page),
                             DeadlineBadge (SCH-06: Active / Closes soon / Closed after a deadline),
                             AppointmentStatusBadge (INS-09: Waiting for answer / Approved /
                             Declined / Cancelled / Completed / Expired),
                             StarPicker (INS-10: five clickable stars to choose a score),
                             StarRating (INS-11: the average as stars, on post cards and detail),
                             PostForm (INS-01/02: one form for New and Edit post),
                             StudyProgramSelect (INS-01/04, UI-10: universities fold open, search
                             box; gives the value, not an event; post form and All posts filter),
                             Dropdown (UI-10: use it instead of <select>), DropdownShell (field +
                             panel, a <dialog>), DropdownRow,
                             PasswordInput (UI-11: use it instead of <input type="password">; has the eye),
                             UI-12: DetailSection (one part of a detail page), BackLink (← on detail pages),
                             CardLink (use it instead of <Link> on a card in a list), WeekStrip (a tutor's week),
                             ProgramPicker (ADM-05: choose several programs, checkboxes per
                             university, Choose all / Clear all; the form keeps the ids),
                             PlacesMap (DORM-03/07, later LIFE-06: styled map, place markers
                             with popups, faculty marker, zoom to fit), Footer (UI-02: glass,
                             logo + one sentence, Sections links from SECTION_INFO, About with
                             CS412, team and the Snazzy Maps credit, © YEAR — worked out above
                             the component, oxlint react/purity),
                             UI-01 home page parts: SarajevoSkyline (faint SVG line drawing of
                             Vijećnica, čaršija, Sahat-kula, Gazi Husrev-beg, Sebilj, Cathedral,
                             pigeons, drawn once by a glowing line; CSS in index.css),
                             SectionBand (one band per section: title, description, "Open … →",
                             children on the other side; both sides are a Reveal; even bands are
                             glass and mirrored), and the logged-in highlights ClosestDorms (3 closest
                             dorms), GuideHighlights (one guide per category), NextDeadlines
                             (3 open scholarships, date block + DeadlineBadge + days left),
                             NewestTutors (3 posts for the student's program) — each loads its
                             own data with loading / error / empty states (NFR-04),
                             AvailabilityEditor (INS-01: the post form's weekly slot rows, 1 to
                             MAX_SLOTS, add/remove), TimePicker (INS-01: hour + minute dropdowns
                             like a phone alarm, quarter hours only, no state of its own),
                             INS-06 booking parts (no state of their own; BookingPage keeps it):
                             BookingStepBar (1 Day — 2 Time — 3 Confirm), DayPicker (strip on a
                             phone, 7-column calendar from 768 px), TimeSlotPicker (Morning /
                             Afternoon / Evening, taken crossed out, dashed = can be added),
                             BookingConfirm (summary boxes + note, max 500),
                             UI-03 small pages: CenteredCard (one card, ~450 px on desktop, full
                             width on phones; centered header: optional icon, h1, accent bar,
                             subtitle; children; optional footer line under a divider — used by
                             the login flow, 404 and Coming soon), StatusIcon (name mail | check |
                             alert | wait: round SVG icon that draws itself once, alert then shakes
                             once, wait's three dots keep pulsing; CSS `.status-icon` in index.css),
                             UI-05 to UI-09 design parts: Tilt (a card that leans up to 6° with the
                             mouse and rises in on scroll; takes the place of the card's own div:
                             <Tilt className="card h-100">), Reveal (a box whose children rise and
                             fade in one by one when scrolled into view), Logo (both logo versions,
                             CSS shows the one for the theme; className = size: none = navbar,
                             logo-footer, logo-hero), SectionStack (the logged-in home page's
                             sections as a card stack: a fan from 768 px, one over the other on
                             phones), SectionIcon (line drawing per SectionKey)
  src/pages/                 HomePage (UI-01: hero with SarajevoSkyline — visitors: intro,
                             Register / Log in, "How to become a member" steps; students: "Hi,
                             <name>" + SectionStack (UI-09; + Admin panel button for admins) —
                             then one SectionBand per section: visitors see the section's
                             points, students its highlight component; visitors also get a
                             closing Register / Log in band),
                             ComingSoonPage and NotFoundPage (UI-03: CenteredCard; Coming soon
                             shows "Planned: <IDs>", 404 a big "404"),
                             SectionIntroPage (AUTH-07: a section's title, description and
                             points from sections.ts + Log in (passes state.from = path +
                             search) / Register),
                             DormitoriesPage (DORM-01/06/07: map above the cards, cards with
                             photo, address, distance, "from … KM / month"), DormitoryDetailPage
                             (DORM-02/03/04: rooms and amenities as lists, map + Show route,
                             Apply opens the official page in a new tab),
                             StudentLifePage (category tabs / dropdown, ?tab= in URL),
                             StudentGuideDetailPage (UI-12: known headings look different, documents can be ticked off),
                             ScholarshipsPage (SCH-01/02/04/06: cards, Show all switch
                             ?all=true, DeadlineBadge), ScholarshipDetailPage (SCH-03/06:
                             description, eligibility list, back link keeps Show all),
                             ProfilePage (AUTH-08/09: glass pill tabs Profile | Change password,
                             open tab in the URL ?tab=password; Profile = details +
                             Edit profile form; names found in the /api/universities tree;
                             AvatarUpload at the top of the Profile card; INS-11: your rating
                             as instructor in the details)
  src/pages/admin/           AdminLayout (ADM-02: header + tabs Users / Dormitories / Student
                             life guides / Scholarships / Tutoring as NavLinks in a glass pill,
                             below 768 px a Dropdown; the open tab is the one the URL starts
                             with, so sub-pages like /admin/guides/new work too; <Outlet /> for
                             the open tab; /admin → /admin/users),
                             AdminPostsPage (ADM-07: the Tutoring tab: every post, paused
                             too; search ?search=, View, Delete with the question in the card),
                             AdminUsersPage (ADM-06: search in the URL ?search=, user cards,
                             Delete with "Are you sure?" and its error in the card),
                             AdminDormitoriesPage (ADM-03: dorm cards with photo, sorted by
                             name in the browser — the API sends them closest first (DORM-08) —,
                             New dormitory, View / Edit / Delete with the question and its error
                             in the card, "… was saved" from navigate state — read once into
                             useState, then the history entry is replaced without state, so a
                             refresh doesn't show it again),
                             AdminDormitoryFormPage (ADM-03: one form for
                             /admin/dormitories/new and /admin/dormitories/:id/edit, photo
                             preview, "Check on Google Maps" link, a pasted coordinate pair
                             fills both fields),
                             AdminGuidesPage (ADM-04: guide cards sorted by category,
                             filter ?category=, New guide, View / Edit / Delete with the
                             question and its error in the card, "… was saved" from navigate
                             state, cleared like in the Dormitories tab), AdminGuideFormPage (ADM-04: one form for
                             /admin/guides/new and /admin/guides/:id/edit, image preview),
                             AdminScholarshipsPage (ADM-05: cards in the API's order — open first,
                             nearest deadline on top; loads ?all=true; View / Edit / Delete like
                             the Dormitories tab), AdminScholarshipFormPage (ADM-05: one form for
                             /admin/scholarships/new and /admin/scholarships/:id/edit; deadline
                             as a day with its badge, "Open to all" or ProgramPicker)
  src/pages/instructions/    InstructionsPage ("Tutoring" on the page; INS-02/03: tabs Find a tutor | My offers | Upcoming |
                             Requests | History in a glass pill, a dropdown below 768 px; ?tab=mine, upcoming,
                             received, history),
                             AllPostsList (INS-03/04: cards, the whole card opens the post;
                             program filter ?program= — default own program, "all" = All
                             programs; INS-17: search ?q= and "Free only" ?free=true), MyPostsList (INS-02: own posts incl. paused, View /
                             Edit / Pause or Resume (INS-16) / Delete), NewPostPage + EditPostPage (both use PostForm),
                             PostDetailPage (INS-05: full post, Availability line, "Email
                             <first name>" link when allowed, Book or Edit, "Paused" note),
                             BookingPage (INS-06: /tutoring/:id/book, Day → Time → Confirm
                             → "Request sent"; loads the post, the day's slots and holidays, sends
                             POST /appointments, on 409/400 reloads the times and goes back)
  src/pages/appointments/    The lists of three /tutoring tabs (no page of its own): RequestsReceivedList
                             (INS-07: pending requests on your posts, Approve / Decline with an
                             optional reason; on 409 shows the message and reloads; INS-12: cancelled ones below),
                             MyAppointmentsList (INS-09: Upcoming and History, one
                             component with view="upcoming" | "history"; INS-10: rate the
                             instructor on completed lessons; INS-14: Google Calendar link on approved ones; INS-12: cancel),
                             TeachingList (INS-19: the lessons I teach, above MyAppointmentsList)
  src/pages/auth/            RegisterPage (linked university → faculty → program dropdowns), CheckEmailPage (reads email from
                             navigate state), LoginPage (after saveLogin its "already
                             logged in" guard is the only redirect: to `state.from` if an intro
                             page sent one (AUTH-07; only addresses starting with a single "/"),
                             otherwise / — and after the first login first /welcome/photo
                             (AUTH-04), passing `from` along; on 403 shows "Resend verification
                             link"; "Forgot password?" link),
                             VerifyEmailPage (reads ?token=, POSTs it once — useRef guard
                             for StrictMode), ForgotPasswordPage (email → neutral message),
                             ResetPasswordPage (?token= + new/confirm password),
                             WelcomePhotoPage (AUTH-04: AvatarUpload + Skip for now /
                             Continue, which go to `state.from` from LoginPage or /)
server/                      Express API, http://localhost:3000
  prisma/schema.prisma       all 13 tables + 3 enums (single source of truth)
  prisma/migrations/         20261205..._universities, 20261205..._all_tables,
                             20261212..._user_last_login_at (AUTH-04),
                             20261212..._ins_requirements_update (INS-08 removed, ratings
                             per instructor, LecturePost.isActive)
                             20261219..._guide_locations (LIFE-06)
  prisma/universities.ts     seed data (NFR-06): 4 universities, 41 faculties, 197 bachelor and
                             integrated programs, each faculty with its address and coordinates
  prisma/scholarships.ts     seed data (NFR-06): 13 real scholarships with real deadlines (12 open on
                             26 Dec 2026, ZIRA closed), programs linked by university domain + name;
                             exports the type ProgramPick, which seed.ts uses
  prisma/seed.ts             wipes and refills: the two files above,
                             1 admin (admin@unsa.ba / SEED_ADMIN_PASSWORD, first name
                             "Brucoš"), 11 student guides (logos in client/public/images/guides/),
                             30 guide places (LIFE-06)
                             6 dorms with coordinates (photos in client/public/images/dorms/)
                             INS demo data: students amina / kenan / lejla (.demo@unsa.ba,
                             SEED_DEMO_PASSWORD), 6 posts (1 paused; each with weekly slots,
                             2 open to other times by email), 6 appointments, 2 ratings
  prisma.config.ts           Prisma settings + seed command (tsx prisma/seed.ts)
  requests/posts.http        REST Client tests for INS-01–05, INS-16, INS-17 (send request 0, the login, first;
                             availability 48–63, ownerEmail 64–70, pause 71–85, search 86–99, place 100–106)
  requests/appointments.http REST Client tests for INS-06 to INS-12, INS-15 (send 0 and 1 first; slots
                             2–15, booking 16–34, clean-up 35, received 36–38, approve 39–45,
                             decline 46–53, mine 54–58, rating 59–75, cancel 76–91, holidays 92–97; seed again
                             before repeating 39–53 or 85–89)
  src/index.ts               app setup: express.json(), /uploads (express.static, browser
                             cache 1 year), route mounts, notFound, errorHandler
  src/config.ts              reads .env once: PORT, JWT_SECRET (required → fails fast),
                             SMTP_USER/SMTP_PASS, CALENDARIFIC_API_KEY (optional); CLIENT_URL;
                             UPLOADS_DIR (server/uploads, found from the file's own location),
                             MAX_AVATAR_BYTES (2 MB)
  src/prisma.ts              the one shared PrismaClient
  src/middleware/errors.ts   HttpError(status, message), notFound, errorHandler (HttpError →
                             its status; SyntaxError from express.json() → 400 "not valid
                             JSON" (NFR-03); multer's MulterError → 400 (AUTH-04, e.g.
                             "The picture must be 2 MB or smaller"); anything else → logged + 500)
  src/middleware/auth.ts     signToken(user) → JWT; requireAuth → checks Bearer token,
                             sets req.user = { id, role } or throws 401; requireAdmin
                             (ADM-02, after requireAuth) → 403 unless role is ADMIN
  src/types/express.d.ts     adds the optional req.user to Express's Request type
  src/utils/validation.ts    requireString, optionalString, isValidEmail,
                             isStrongPassword (AUTH-03), emailMatchesDomain (AUTH-02),
                             parseId (route :id → number or 400), isWebUrl (ADM-04: only
                             http:// or https://, so no javascript: links); INS: optionalId
                             (?programId=), SESSION_LENGTHS, requireSessionLength, optionalPrice;
                             requireNumber (ADM-03: 154 or "154"; empty/missing → 400 "… is
                             required", because Number('') would be 0); INS-01: readAvailability
                             (1–10 weekly slots, 07:00–22:00, quarter hours, no overlaps →
                             sorted AvailabilityInput[]), minutesToTime (1095 → "18:15"),
                             optionalBoolean (a checkbox; missing → false), requireBoolean (must be sent, INS-16)
  src/utils/users.ts         publicUserFields — Prisma select for user data that is safe
                             to send (never passwordHash); matches client User type
  src/utils/avatars.ts       pictureExtension(buffer) → 'png' | 'jpg' | null (checks the first
                             bytes), deleteAvatarFile(avatarUrl) (only inside server/uploads)
  src/utils/mailer.ts        sendEmail({ to, subject, text }) — Gmail via Nodemailer, or
                             prints the email in the server terminal if SMTP isn't set
  src/utils/emailTokens.ts   createEmailToken(userId, 'VERIFY' | 'RESET') → 64-char token,
                             24 h / 1 h, deletes the user's older token of that type
  src/utils/ratings.ts       getInstructorRatings(ids) → Map instructorId → { average (1
                             decimal), count }, all in one groupBy (INS-03/05/11)
  src/utils/time.ts          INS-06: Sarajevo time ↔ UTC: readDate (?date=), todaySarajevo,
                             addDays, isInBookingWindow (today → +30), weekdayOf (1 = Mon),
                             sarajevoToUtc(date, minutes), utcToSarajevo(moment)
  src/utils/slots.ts         INS-06: buildDaySlots (start times free / taken / past),
                             sarajevoDayRange, readSessions (1–3), checkPick (400 / 409)
  src/utils/places.ts        INS-18: requirePlace (link or place), publicPlace (hides meeting links)
  src/utils/holidays.ts      INS-15: getHolidays(from, to), checkNotHoliday(date)
  src/routes/health.ts       GET /api/health → { server, database }
  src/routes/universities.ts GET /api/universities (public) → universities → faculties →
                             programs, all sorted by name
  src/routes/auth.ts         POST /register (+ sends verification email), POST /login,
                             POST /verify-email, /resend-verification, /forgot-password,
                             /reset-password, GET /me (requireAuth); helpers
                             sendVerificationEmail(user), sendPasswordResetEmail(user)
  src/routes/guides.ts       GET /api/guides, GET /api/guides/:id (requireAuth); ADM-04:
                             POST /, PUT /:id, DELETE /:id (requireAuth, requireAdmin per
                             route); readGuideInput checks the six fields for POST and PUT;
                             GUIDE_CATEGORIES (same list as client/src/types.ts)
  src/routes/dormitories.ts  GET /api/dormitories (with distanceKm, closest first — DORM-06/08),
                             GET /faculty (the user's faculty for the map marker; must stay
                             above /:id), GET /:id (requireAuth; DORM-01/02/03/07, Husein);
                             ADM-03 at the bottom of the file:
                             POST /, PUT /:id, DELETE /:id (requireAuth, requireAdmin per route);
                             readDormInput checks the 12 fields for POST and PUT
  src/routes/scholarships.ts GET /api/scholarships (?all=true; open first by deadline, closed
                             last), GET /api/scholarships/:id (+ programs) (requireAuth);
                             ADM-05 at the bottom: POST /, PUT /:id, DELETE /:id (requireAuth,
                             requireAdmin per route); readScholarshipInput checks the fields,
                             checkProgramsExist the program ids
  src/routes/users.ts        /api/users (requireAuth per route): PUT /me (AUTH-08 profile),
                             PUT /me/password (AUTH-09), POST /me/avatar (AUTH-04 upload or
                             replace, multer field "avatar"), DELETE /me/avatar (remove)
                             + AUTH-14: DELETE /me (delete my account, needs the password)
  src/routes/admin.ts        /api/admin router: router.use(requireAuth, requireAdmin) guards
                             every route in it; GET /users?search=, DELETE /users/:id (ADM-06,
                             also deletes the user's picture file)
                             + ADM-07: GET /posts?search= (every post, paused too, newest first)
  src/routes/posts.ts        INS-01–05 (requireAuth per route): POST /, GET / (?programId=, ?q=, ?free=true (INS-17);
                             others' active posts + owner + rating), GET /mine (must stay
                             above /:id), GET /:id (owner + rating + availability + ownerEmail
                             only when contactByEmail), PUT /:id (owner; replaces all slots),
                             DELETE /:id (owner or admin, ADM-07); readPostInput,
                             + INS-06: GET /:id/slots?date= (start times of one day, free /
                             taken / past; 400 outside today → +30, 403 own post, 409 paused)
                             + INS-15: /slots refuses a holiday (400)
                             + INS-16: PATCH /:id/active (owner only; pause / resume)
  src/routes/appointments.ts INS-06: POST /api/appointments (1–3 back-to-back sessions → one
                             PENDING appointment; lock + checks + insert in one transaction)
                             + INS-07: GET /received (PENDING, not started, soonest first),
                             PATCH /:id/approve and /:id/decline (optional reason, max 500);
                             both use findPendingForOwner + updateMany only while PENDING
                             + INS-09: GET /mine (everything you booked, soonest first, with
                             the post and its owner's public info; INS-10: and myRating)
                             + INS-12: PATCH /:id/cancel (requester; PENDING or APPROVED, not
                             started; optional reason); /received also lists CANCELLED ones
                             + INS-19: GET /teaching (approved lessons on my posts, with the student's email)
  src/routes/holidays.ts     INS-15: GET /api/holidays (today → +30 days)
  src/routes/instructors.ts  INS-10: PUT /api/instructors/:id/rating (create or change your score;
                             403 without a completed lesson with them)
                             + INS-11: GET /api/instructors/me/rating (your own, or rating: null)
uploads/ (in server/)        uploaded profile pictures, git-ignored except .gitkeep
docs/                        requirements, how-it-works, decisions, setup, workflow
```

## Rules Claude must follow in this repo

1. **Respect who writes what.** Check the Team table. For a teammate who writes code by hand,
   explain and review — don't rewrite or "fix" their files unless they ask.
2. **Cite requirement IDs.** Every task, branch, commit and PR names the ID it implements
   (e.g. `INS-06`). Add a short comment like `// INS-06` above the main handler.
3. **Must before Should.** Don't build a _Should_ item unless asked; never build anything
   in "Out of scope" (roommate posts, study materials, Q&A forum, messaging).
4. **Security is enforced on the server.** `requireAuth` on every protected route
   (`router.get('/', requireAuth, handler)`), `requireAuth, requireAdmin` on admin routes
   (`router.post('/', requireAuth, requireAdmin, handler)`). Admin routes under `/api/admin`
   go in `routes/admin.ts`, which is already guarded as a whole. Never put
   `router.use(requireAuth, requireAdmin)` in a module file whose GETs students use.
   `ProtectedRoute` in React is only UX. Never send `passwordHash`: use
   `select: publicUserFields`.
5. **Server re-validates every input** even if the form already did (NFR-02).
6. **One error format:** `throw new HttpError(409, 'message')` from `middleware/errors.ts`;
   the error handler sends `{ error: "message" }` (NFR-03). Use 400/401/403/404/409/500.
   Prisma `findUnique`/`findFirst` can return null → `if (!x) throw new HttpError(404, ...)`.
7. **Every data page** has loading, error and empty states (NFR-04) — use `Loading`,
   `ErrorMessage`, `EmptyState` — and works at phone width with the Bootstrap grid (NFR-05).
8. **Secrets only in `.env`** (never committed). Update the matching `.env.example` when you
   add a variable.
9. **Schema changes:** edit `schema.prisma`, run `npx prisma migrate dev --name <what>`,
   commit the migration, update `prisma/seed.ts` if needed. Tell teammates in the PR.
10. **API contract:** the endpoint list in `docs/requirements.md` §10 is the contract between
    frontend and backend. If you change a path or response shape, update that section and
    the matching type in `client/src/types.ts` in the same PR.
11. **Keep it explainable.** We must defend every line at the exam. Prefer simple, readable
    code over clever code; no new dependencies without recording why in `docs/decisions.md`.
12. **Record decisions** in `docs/decisions.md` (date, decision, reason).
13. **Follow the design rules** below.
14. **Client routes live per section** (NFR-07, professor's request). A new page in a section goes
    into that section's file in `client/src/routes/` with a path relative to the section — **not**
    into `App.tsx`. `App.tsx` keeps one line per section; it only changes for a new section (one
    line with `/x/*` and `ProtectedRoute section="x"`, plus an entry in `sections.ts`) or a new
    single page. Recipe: `docs/how-it-works.md` → "Routes: one file per section".

## Design rules

- **Colors only through the theme.** No hex/rgb colors and no inline `style={{...}}` in
  components (one exception: `Avatar` sets its width/height/font size from its `size` prop —
  sizes only, never colors; `Tilt` sets its two angles as CSS variables from JavaScript). Use
  Bootstrap classes (`btn-primary`, `btn-outline-primary`,
  `text-body-secondary`, `card`, `alert-*`) and our classes: `btn-accent` (gold, dark text — use rarely),
  `text-brand`, `badge-accent`, `accent-bar`, `glass`. Need a new color? Add a `--brucos-*`
  variable to **both** mode blocks in `index.css`.
- **Every page starts with `<PageHeader title subtitle? actions? />`** inside a
  `container py-4`/`py-5`. Lists use cards in a `row g-3` grid, each one a
  `<Tilt className="card h-100">` (UI-06). Exceptions: the
  **small one-card pages** — the login flow (login, register, check email, verify email, forgot
  and reset password, welcome photo), 404 and Coming soon — use
  `<CenteredCard title subtitle? icon? footer?>` (UI-03: it has the container, the width and the
  `h1`; no PageHeader); the section intro page (`SectionIntroPage`) uses an `h1` inside its card;
  and **admin tab pages** (shown inside `AdminLayout`) have **no** container and no
  PageHeader — the layout has them; start directly with the content (see `AdminUsersPage`).
  Admin sub-pages (a New/Edit form) are child routes of `/admin` too: a "← Back" link, then a
  card with an `h2` title (see `AdminGuideFormPage`).
- **Cards are glass automatically.** Don't add `shadow-*` or `bg-*` utility classes to cards
  or `.glass` elements — Bootstrap utilities are `!important` and break the glass effect.
- **Contrast:** never white text on the gold accent; don't use gold (`text-accent`) for small
  text in light mode. A first "Delete" is `btn-outline-danger` (readable since UI-05: our own
  `--brucos-danger`), the filled `btn-danger` is only for the final "Yes, delete". Check new pages in **both** light and dark mode (🌙/☀️ in the navbar).
- **Buttons (UI-05):** the look comes from `index.css` alone, so use only Bootstrap's classes (no
  `rounded-pill`, no shadows). `btn-primary` = the main button (navy; logo blue with white text in dark
  mode), `btn-outline-primary` / `btn-outline-secondary` = the second one (white with black text;
  see-through in dark mode). Colors: `--brucos-btn-*`.
- **Tilt (UI-06):** for cards in lists. **Not** for forms and maps. A list card with a text box that opens
  in it (the appointment cards) gets `flat={…}`: it lies still while the box is open.
- **Scroll reveal (UI-07):** `className="reveal-list"` = the children rise in one by one when the page
  opens; `<Reveal>` = the same, but only once scrolled into view. `reveal-later` / `reveal-last` start
  a list later. `PageHeader`, `CenteredCard` and `Tilt` already do it. Don't fade a box *around* a
  glass card (its blur jumps at the end): the card must fade itself, like `Tilt`. Move with
  `translate`, because `transform` belongs to the tilt.
- **Logo (UI-08):** always `<Logo />`, never the name as styled text or an `<img>` of your own.
- **Display name is "Brucoš+"** (with š) in everything users see: page text, titles, emails.
  Internal names stay `brucos` without š: localStorage keys `brucos_token` /
  `brucos_theme` (renaming them would log everyone out), `--brucos-*` CSS variables, the
  database name.
- **Status icons and animations (UI-03):** a message card's icon is `<StatusIcon name="…" />` in
  `CenteredCard`'s `icon` slot — no icon library. New CSS animations follow the same pattern as
  the skyline and the status icons: the **finished look is the normal CSS**, `@keyframes` only say
  where it starts (`from`), `both` keeps it hidden during an `animation-delay`, and every
  animation gets a line in the `prefers-reduced-motion` rule **with the same selector** (a weaker
  one like `.status-icon *` loses on specificity, and the icon keeps moving).
- **Navbar (UI-04):** a new link goes into the middle list, needs `onClick={closeMenu}`, and must
  still fit at 992 px as admin with pending requests (the row is almost full there).
- **Polish (19–25 Dec):** the footer (UI-02), the home page (UI-01), the auth pages + 404 +
  Coming soon (UI-03), the navbar (UI-04), buttons (UI-05), tilt cards (UI-06), scroll reveal
  (UI-07), logo (UI-08) and the section card stack (UI-09) are done. Still possible: redesigns of
  Vedad's admin panel and profile page, each agreed from a mockup before code. The intro pages, the footer and the home
  page read the section texts from `client/src/sections.ts` — change a section's title or text
  there, once.

## Key domain rules (easy to get wrong)

- Email domain must match the chosen university, subdomains allowed
  (UNSA `unsa.ba`, IUS `student.ius.edu.ba`, SSST `stu.ssst.edu.ba`, IBU `stu.ibu.edu.ba`).
- Password: ≥ 8 chars, at least one letter and one digit.
- Unverified users cannot log in. Login error never says which field was wrong.
- Forgot-password always answers "If an account exists, we sent a reset link".
- Email tokens: 32 random bytes (`crypto`), single use; verify 24 h, reset 1 h; new link
  deletes the older token of the same type. Use `createEmailToken` — don't write this again.
- If the verification email can't be sent, register deletes the new user and answers 500
  ("please try again"), so the student is never stuck with an unverifiable account.
- Resend verification and forgot-password **always give the same answer**, whether the email
  has an account or not (no account enumeration).
- A password reset also **verifies** the account (opening the link proves inbox ownership) and
  deletes all of the user's email tokens.
- Logged out (AUTH-07, changed 18 Dec): any address inside a **section** (Dormitories, Student
  life, Scholarships, Instructions) shows that section's **intro page** with Log in / Register;
  Profile, the welcome page and Admin still redirect to `/login`.
- After login (LoginPage's guard is the only redirect) the app goes back to `state.from` — the
  address an intro page's Log in sent, e.g. `/scholarships?all=true` — or to `/` without one. Only
  an address starting with a single `/` is followed (no open redirect: `//evil.com` and
  `https://…` go to `/`). The **first** login (`firstLogin: true` from the server, based on
  `User.lastLoginAt` being null) of a user without a picture goes to `/welcome/photo` first
  (AUTH-04), which then continues to `from`. It doesn't come back. Register doesn't carry `from`.
- Profile picture (AUTH-04): JPG or PNG decided by the file's **first bytes** (never the name or
  the browser's type), max 2 MB. Every upload gets a **new file name**
  (`avatar-<userId>-<timestamp>.jpg|png`) and the old file is deleted — required, because
  `/uploads` is cached by browsers for a year. Pictures are public by URL (an `<img>` can't send
  the token).
- Admin users (ADM-06): admin accounts can't be deleted (403; this also stops self-delete).
  Deleting a user deletes their posts, appointments (also others' bookings on their posts),
  ratings and email tokens (`onDelete: Cascade`), then their picture file
  (`deleteAvatarFile`, after the database delete).
- Delete my account (AUTH-14): needs the password (wrong → 400); deletes the same things as ADM-06. Admins get 403.
- Dormitories (ADM-03): all 12 fields required. `pricePerMonth` = the **cheapest** room, whole KM
  0–2000 (0 is allowed, NFR-02), shown as "from … KM / month". Latitude 42.5–45.3 and longitude
  15.7–19.7 (roughly Bosnia and Herzegovina; also catches the two swapped — Sarajevo is 43.8,
  18.4). Photo is a path under `/images/` (files in `client/public/images/dorms/`) or an http(s)
  address; application link must be http(s) (`isWebUrl`). Numbers may arrive as text: read them with
  `requireNumber`, never plain `Number()` (`Number('')` is 0). Nothing in the schema points to
  `Dormitory`, so deleting one deletes nothing else; its photo file stays. Husein's maps
  (DORM-03/06/07) read `latitude`/`longitude` from this table, so admin edits show up there.
- Guides (ADM-04): category must be exactly one of the 5 tabs (`GUIDE_CATEGORIES` exists in
  `client/src/types.ts` **and** `server/src/routes/guides.ts` — change both). `content` is plain
  text: sections separated by one empty line, first line = heading, `- ` lines = list; the server
  cleans it on save (`\r\n`, spaces at line ends, extra empty lines). Official link must be
  http(s); image is a path under `/images/` (files in `client/public/images/guides/`) or an
  http(s) address — no image upload. Deleting a guide never deletes its image file.
- Profile (AUTH-08): email and role are never editable (the server doesn't read them). The study
  program can only change **within the student's own university** — the email domain decides
  it (AUTH-02), checked again on the server.
- Change password (AUTH-09) needs the current password; wrong current → **400** (not 401: the
  student is logged in, the form input is wrong). The current session stays logged in.
- Appointment statuses stored: `PENDING`, `APPROVED`, `DECLINED`, `CANCELLED` (no rescheduling —
  INS-08 removed 12 Dec). "Completed" is **calculated** (APPROVED and endTime passed), never stored.
- Slots (INS-06): only inside the post's weekly availability (`AvailabilitySlot`: weekday
  1 = Mon … 7 = Sun, start/end in minutes after midnight, multiples of 15). In each slot: start
  at the slot's start, step = session length, last session ends by the slot's end (ending
  exactly then is allowed); booking window today → +30 days. A request books 1–3 back-to-back
  sessions as one appointment (`endTime` = start + sessions × length), all in the same slot.
  Server rejects overlaps of the whole span with the
  instructor's PENDING/APPROVED appointments on any of their posts (overlap = each starts before
  the other ends) → 409. Check + insert run in one `prisma.$transaction` that first locks the
  instructor's `User` row (`SELECT … FOR UPDATE`), so two students can't get the same slot.
- Times (INS-06): every booking time is **Sarajevo time**; the database stores UTC moments.
  Convert only with `server/src/utils/time.ts` (`sarajevoToUtc`, `utcToSarajevo`, `todaySarajevo`),
  never `setHours` / `getHours`, which use the computer's own zone. The slots route sends each
  start time's exact moment (`startTime`); the page sends it back unchanged when booking.
  `GET /slots` and `POST /appointments` share `buildDaySlots`, so they can't disagree.
- Can't book your own post or a paused post (`LecturePost.isActive = false`, INS-16). One PENDING
  request per student per post (409). Only the owner approves/declines (decline reason in
  `ownerMessage`); only the requester cancels.
- Ratings (INS-10): the student rates the **instructor**, not the lesson — one rating per student
  per instructor (`@@unique([studentId, instructorId])`), needs at least one completed lesson;
  rating again replaces the score. No comment.
- Average rating is per **instructor**, calculated not stored. Post cards and detail show 5 stars
  filled to the average plus `4.3 (12)` (home list and booking header: text only); with none,
  "No ratings yet".
- Prices are whole KM (`Int`). Empty post price (`null`) shows "Free".
- Guide categories (exact spelling, tab order): Transport, Banking, Telecom plans, Health, Other.
- Guide places (LIFE-06): table `GuideLocation`, deleted with their guide (cascade). Only
  `GET /api/guides/:id` returns them (`locations`). In the seed they are linked by guide **title** —
  renaming a seed guide means renaming its key in `guideLocations` too.

## Commands

Run backend commands in `server/`, frontend commands in `client/`, git from the repo root.

```
# server (terminal 1)
npm install
npx prisma migrate dev      # apply migrations + regenerate the client
npx prisma db seed          # wipe + demo data
npm run dev                 # tsx watch → http://localhost:3000
npm run typecheck           # tsc, no output = OK

# client (terminal 2)
npm install
npm run dev                 # http://localhost:5173
npm run build               # type check + production build
npm run lint                # oxlint: 4 known warnings — AuthContext.tsx and
                            # PendingRequestsContext.tsx (accepted), two in AllPostsList.tsx
                            # (set-state-in-effect, INS, not fixed)

# useful (server/)
npx prisma studio           # browse the database at http://localhost:5555
npx prisma generate         # regenerate src/generated/prisma after schema changes
npx prisma migrate reset    # wipe DB, re-run all migrations + seed
```

## Current status

_Keep this short. Update it when merging._

**Done (merged to `main`):**

- Foundation (5–6 Dec): TypeScript client + server, Prisma with all 11 tables, seed
  (4 universities, 9 faculties, 16 programs, admin `admin@unsa.ba` / `SEED_ADMIN_PASSWORD`).
- AUTH-01, AUTH-02, AUTH-03 register: `POST /api/auth/register` + RegisterPage + CheckEmailPage.
  New users are created with `emailVerified: false`.
- AUTH-05 login, AUTH-06 logout, AUTH-07 protected pages: `POST /api/auth/login` (JWT),
  `GET /api/auth/me`, `requireAuth`, LoginPage. Login survives a page refresh.
- Design (8 Dec): theme with light/dark toggle, glass cards and navbar, animated background,
  PageHeader. Register/Login/ComingSoon pages already use it. Fonts: Oswald headings +
  Manrope text (replaced DM Sans, PR #9).
- ADM-01: admins exist only from the seed; register never sets `role`, so new users get the
  schema default `STUDENT`.
- ADM-02 (PR #10): `requireAdmin` in `middleware/auth.ts` (403 for students) and the guarded
  `/api/admin` router in `routes/admin.ts`. The React side (`ProtectedRoute adminOnly`, Admin
  link only for admins) already existed. (`/admin` page: see ADM-06 below.)
- Fix (PR #11): register's email format check now actually runs (`isValidEmail(email)`;
  before, the function was never called, so `@unsa.ba` was accepted).
- AUTH-10 email verification (PR #13): register creates a VERIFY token and emails
  `http://localhost:5173/verify-email?token=…` from the team Gmail (`brucos.plus.team@gmail.com`,
  owner Vedad; app password shared privately). `/verify-email` page →
  `POST /api/auth/verify-email` (checks type + expiry, sets `emailVerified`, deletes the token in
  one transaction). Without `SMTP_USER`/`SMTP_PASS` in `.env` the email is printed in the
  server terminal.
- LIFE-01, LIFE-02 (incl. LIFE-03 as tabs): `GET /api/guides`, `GET /api/guides/:id`
  (`requireAuth`), `parseId` helper in `utils/validation.ts`. StudentLifePage: category tabs
  (≥ 768 px) / dropdown (smaller), selected tab kept in the URL (`?tab=`). Detail page splits
  content into headings and lists. Seed: 10 guides with logos in `client/public/images/guides/`.
- AUTH-11 resend verification (PR #16): `POST /api/auth/resend-verification` (new link, old one
  dies, same answer always) + "Resend verification link" button on login when it answers 403.
- AUTH-12 forgot password (PR #18): `POST /api/auth/forgot-password` (1 h RESET link, same
  answer always) + `/forgot-password` page + "Forgot password?" link under the password field.
- AUTH-13 reset password (PR #20): `POST /api/auth/reset-password` (RESET token, AUTH-03 rule,
  bcrypt) + `/reset-password` page (new + confirm). Also verifies the account.
- Fixes: display name "Brucoš+" everywhere users see it (PR #15); after login go straight to
  home, no jump through `/dormitories` (PR #17).
- NFR-03 fix (PR #22): a request with broken JSON answers 400 "The request body is not valid
  JSON" instead of 500 (`errorHandler` recognises the `SyntaxError` from `express.json()`).
- AUTH-08 profile (PR #23, without the picture part): `PUT /api/users/me` (new
  `routes/users.ts`) + `/profile` page (details, Edit profile form, centered card). The picture
  (upload/replace/remove) comes with AUTH-04.
- AUTH-09 change password (PR #24): `PUT /api/users/me/password` + `ChangePasswordForm`; the
  profile page has two tabs, Profile and Change password (`?tab=password`).
- SCH-01–04 scholarships (one PR): `GET /api/scholarships` (default: own program + open to all;
  `?all=true` for all; open first by nearest deadline, closed last) + `GET /api/scholarships/:id`.
  `/scholarships` cards with Details and Apply, Show all switch, Closed badge and disabled
  button; `/scholarships/:id` detail page. (Seed: real calls since PR #85, see NFR-06.)
- SCH-05–07 added to the requirements (PR #30, Should; code not merged yet).
- ADM-06 admin users (PR #31): `GET /api/admin/users?search=` (every word must match first
  name, last name or email, case-insensitive) and `DELETE /api/admin/users/:id` (403 for admins,
  cascade). The admin panel is now **tabs** (`AdminLayout`, a layout route): Users is built,
  Dormitories / Student life guides / Scholarships show "Not built yet (ADM-03/04/05)".
- AUTH-04 profile picture (PR #32), incl. AUTH-08's picture part: multer installed,
  `POST`/`DELETE /api/users/me/avatar`, files in `server/uploads/` served at `/uploads`,
  `Avatar` + `AvatarUpload` components, picture on the Profile page, `/welcome/photo` after the
  first login. Migration `user_last_login_at` adds `User.lastLoginAt`; login answers `firstLogin`.
- SCH-06 status badge: `DeadlineBadge` after "Deadline: <date>" on cards and the detail page —
  Active (green, more than 7 days left), Closes soon (yellow, 7 days or less), Closed (red).
  Worked out in the browser by `getDeadlineStatus()` in `utils/dates.ts`, nothing stored.
- Fixes (12 Dec): deleting a user (ADM-06) now also deletes their picture file from
  `server/uploads/`; `ComingSoonPage` had `className="containter"` (typo), so every unbuilt page
  had no container — fixed (NFR-05).
- INS requirements update (12 Dec): INS-08 removed, ratings per instructor, My posts tab,
  INS-16/17 added (Should). Migration `ins_requirements_update` — run `npx prisma migrate dev`
  after pulling. (Requirements and schema; the code is INS-01–05 below.)
- ADM-04 student life guides admin (Vedad, agreed with Husein): `POST /api/guides`,
  `PUT`/`DELETE /api/guides/:id` (admin only, per route) + admin tab **Student life guides**
  (cards by category, `?category=` filter, View / Edit / Delete) + one New/Edit form at
  `/admin/guides/new` and `/admin/guides/:id/edit`. **The pattern to copy for ADM-03 and ADM-05**
  — see `docs/how-it-works.md` → "Recipe: admin CRUD for a module".
- INS-01–05 posts (Phase A, branch `INS-01-05-posts`): `routes/posts.ts` — `POST /api/posts`,
  `GET /api/posts?programId=` (others' active posts + owner + average rating), `GET /mine`,
  `GET /:id` (owner + rating; paused posts are readable), `PUT`/`DELETE /:id` (owner; delete also
  admin, ADM-07). `utils/ratings.ts` → `getInstructorRatings(ids)` (one `groupBy`, Map id →
  `{ average, count }`). `/tutoring` tabs All posts | My posts (`?tab=mine`), program filter
  (`?program=`, default own program), New / Edit post (`PostForm`), `/tutoring/:id` detail
  (Book or Edit, "Paused" note). Seed: demo students amina / kenan / lejla `.demo@unsa.ba`
  (`SEED_DEMO_PASSWORD`), 6 posts (1 paused), 5 appointments, 2 ratings. REST Client tests:
  `server/requests/posts.http`.
- INS-01/05 weekly availability (branch `INS-06-15-booking`): new table `AvailabilitySlot`
  (migration `ins_availability`) and `LecturePost.contactByEmail`. Post form: `AvailabilityEditor`
  (1–10 rows: weekday + From/Until with `TimePicker`, quarter hours, 07:00–22:00) and the "Also
  open to other times by email" checkbox; the server checks it all in `readAvailability`.
  `GET /api/posts/:id` also sends `availability` and `ownerEmail` (the owner's email only when
  `contactByEmail`, never inside `owner`). Detail page: Availability line ("Mon 20:00–21:00 ·
  Thu 18:15–20:15", `formatAvailability`) and "Need another time? Email <first name>" (`mailto:`
  with the post title as subject; hidden on your own post). REST Client tests 48–70.
- INS-06 booking (branch `INS-06-15-booking`): server `utils/time.ts` (Sarajevo day + minutes ↔
  UTC moment, `Intl` only, no library), `utils/slots.ts` (`buildDaySlots` marks each start time
  free / taken / past; `checkPick` checks 1–3 back-to-back times in one slot), `GET
  /api/posts/:id/slots?date=` in `routes/posts.ts`, new `routes/appointments.ts` with `POST
  /api/appointments` (lock + checks + insert in one transaction). Client: `/tutoring/:id/book`
  = `BookingPage` (Day → Time → Confirm → "Request sent") with `BookingStepBar`, `DayPicker`
  (strip on a phone, 7-column calendar on a laptop), `TimeSlotPicker` (Morning / Afternoon /
  Evening, dashed = can be added), `BookingConfirm`; helpers in `client/src/utils/booking.ts`.
  REST Client tests: `server/requests/appointments.http` (slots 0–15, booking 16–35).
- INS-07 Requests received (branch `INS-07-requests-received`): server `GET /api/appointments/received`
  (PENDING requests on your posts that haven't started, soonest first, with the post's title and
  session length and the student's public info), `PATCH /:id/approve` and `PATCH /:id/decline`
  (optional `reason` → `ownerMessage`, max 500). Both use `findPendingForOwner` (404 / 403 / 409
  answered or expired) and a conditional `updateMany` (only while PENDING, else 409). Client:
  `/appointments` = `AppointmentsPage` (tabs My appointments | Requests received | History,
  `?tab=`), `RequestsReceivedList` (cards, Approve,
  Decline with a reason box, reloads on 409), navbar "Appointments" link, `ReceivedRequest` type,
  `formatAppointmentTime` + `sessionCount` in `utils/booking.ts`. REST Client tests 36–53.
- INS-09 My appointments (branch `INS-09-my-appointments`): server `GET /api/appointments/mine`
  (every appointment you booked, any status, soonest first, with the post's title, session length,
  price and `owner` = the instructor's public info). Client: `MyAppointmentsList` (one component,
  `view="upcoming" | "history"`; History = end time passed or request expired, newest first; cards
  with instructor, time, sessions, total price, your note, decline reason), `AppointmentStatusBadge`
  (Waiting for answer / Approved / Declined / Cancelled / Completed / Expired), `MyAppointment`
  type. REST Client tests 54–58.
- INS-10 Rate the instructor (branch `INS-10-rate-instructor`): server `PUT
  /api/instructors/:id/rating` (`requireScore`, completed lesson needed, `upsert`), `myRating` in
  `GET /appointments/mine`, one unrated completed lesson in the seed. Client: `StarPicker`, `Rating`
  type, Rate instructor / Change rating on completed History cards. REST Client tests 59–72.
- INS-11 Rating stars (branch `INS-11-rating-stars`): `StarRating` (grey stars with a gold copy cut
  to the average) on All posts cards and the post detail page; `--brucos-star-empty` in `index.css`.
  Server `GET /api/instructors/me/rating` for "Your rating as instructor" in ProfilePage. REST
  Client tests 73–75.
- INS-14 Add to Google Calendar (branch `INS-14-google-calendar`): `googleCalendarUrl` in
  `utils/booking.ts` builds a link to Google's new event page (title, start, end in UTC); "Add to
  Google Calendar ↗" on approved, not yet ended cards in `MyAppointmentsList`. Client only: no
  server change, no package.
- INS-12 Cancel an appointment (branch `INS-12-cancel-appointment`): migration `ins_cancel_reason`
  (`Appointment.cancelReason`), server `PATCH /api/appointments/:id/cancel`. Client: `canCancel`,
  Cancel button with an optional reason in `MyAppointmentsList`, cancelled cards go to History at
  once, "Cancelled by students" in `RequestsReceivedList`. REST Client tests 76–91.
- INS-13 Navbar count (branch `INS-13-navbar-count`): `PendingRequestsContext` counts `PENDING`
  requests from `GET /appointments/received`; gold badge next to Appointments and a dot on the
  phone menu button in `Navbar`; `RequestsReceivedList` refreshes the number after an answer.
  Client only: no server change, no package.
- INS-15 Holidays (branch `INS-15-holidays`): `utils/holidays.ts` loads them from Calendarific and
  caches them for a day; `GET /api/holidays`; `checkNotHoliday` in the slots and booking routes;
  `DayPicker` greys the days and lists them; footer credit. REST Client tests 92–97. No package.
- INS-16 Pause a post (branch `INS-16-pause-post`): `PATCH /api/posts/:id/active` (owner only;
  `requireBoolean`), Pause / Resume button in `MyPostsList`. REST Client tests 71–85 in
  `posts.http`. No migration, no package.
- INS-17 Search and "Free only" (branch `INS-17-search-free-only`): `GET /api/posts?q=&free=true`;
  search box and "Free only" checkbox in `AllPostsList`, filters kept in the URL. REST Client tests
  86–99 in `posts.http`. No migration, no package.
- Appointments design (branch `INS-my-appointments-design`): the tabs of `/appointments` are one glass pill
  (`.tab-switch` in `index.css`, open tab in the main button's colors) named Upcoming | Requests | History,
  with the navbar's pending number on Requests. URL keys unchanged. Client only: no migration, no package.
- Appointments inside Instructions (branch `INS-merge-appointments`, 26 Dec): `AppointmentsPage` is gone; Upcoming |
  Requests | History are tabs of `/tutoring` (`?tab=upcoming`, `received`, `history`), the pending number is next
  to Instructions in the navbar, `/appointments` redirects to Upcoming. Client only: no migration, no package.
- One tab design (branch `UI-tabs-one-design`): Instructions, Profile, Student life and Admin use the
  glass pill (`.tab-switch-sm` for two tabs, `.tab-switch-lg` for four or five; below 768 px a dropdown,
  Admin too since ADM-07), logo blue in dark mode. Client only.
- DORM-01, DORM-02, DORM-04: `GET /api/dormitories`, `GET /api/dormitories/:id` (`requireAuth`,
  reuses `parseId`). DormitoriesPage (cards with photo, price "from … KM", address) and
  DormitoryDetailPage (description, room types and amenities as lists, Apply opens the official
  page in a new tab). Seed: 6 dorms with coordinates and photos in `client/public/images/dorms/`.
  No distance or maps yet.
- ADM-06 fix (PR #41): in the Users tab a failed delete shows its error **inside the card** that
  asked (like guides); `askToDelete(id)` opens/closes the question and clears an old error.
- ADM-03 dormitories admin (Vedad, PRs #42 + #43): `POST /api/dormitories`, `PUT`/`DELETE
  /api/dormitories/:id` (admin only, per route, at the bottom of `routes/dormitories.ts`),
  `readDormInput` + new `requireNumber` helper. Admin tab **Dormitories** (cards with photo, View /
  Edit / Delete, New dormitory) and one New/Edit form at `/admin/dormitories/new` and
  `/admin/dormitories/:id/edit`. PR #43 also brought back `/admin/guides/new` (overwritten by
  mistake in #42). No schema change.
- Server dependency (commit `46caf41`, pushed straight to `main`): `"overrides": { "effect":
  "^3.22.6" }` in `server/package.json` — patched `effect` inside the Prisma CLI. Run
  `cd server && npm install` after pulling. `npm audit` still shows 3 high warnings, all inside the
  Prisma CLI and not reachable from the app (decisions.md, 17 Dec). Don't run `npm audit fix --force`.
- NFR-06: the seed has everything the requirement lists (1 admin, 3 verified demo students,
  41 faculties, 197 programs, 6 dorms, 11 guides, 13 scholarships, 6 posts, 6 appointments,
  2 ratings). See PRs #84–#86 at the end of this list.
- DORM-06, DORM-08: `distanceKm` on both dorm endpoints, calculated on the server with
  `haversineKm` (`utils/distance.ts`) from the user's faculty (user → study program →
  faculty, `getUserFaculty` in `routes/dormitories.ts`). Shown on cards and detail page. The
  list is sorted closest first. Seed: campus constants with checked coordinates; all bachelor
  programmes of IUS, SSST, IBU.
- ADM-03 fix (PR #46): the admin Dormitories tab sorts by name again (`[...dorms].sort((a, b) =>
  a.name.localeCompare(b.name))` during render) — since DORM-08 the shared GET sends them closest
  to the admin's own faculty. Client only; Husein's route unchanged.
- NFR-07 routes (PR #47, professor's request): `client/src/routes/` with one file per section;
  `App.tsx` has one line per section (`/dormitories/*` …) and grouped imports (95 → 62 lines).
  URLs unchanged. **Ahmed:** new Instructions pages go into `InstructionRoutes.tsx` (the booking
  page replaced the `:id/book` ComingSoonPage in INS-06).
- AUTH-07 intro pages (PR #48, professor's request): `sections.ts`, `SectionIntroPage`,
  `ProtectedRoute section`, LoginPage goes back to `state.from`, WelcomePhotoPage continues there.
- DORM-03, DORM-07 maps (PR #49): `PlacesMap` component (APIProvider + Map + classic Markers, zoom
  to fit all points, info window per place); `GET /api/dormitories/faculty` for the faculty marker
  (above `/:id`). Detail page: map under the price box + "Show route" (Google Maps walking link, no
  API). List page: map above the cards, popup with name, price, distance, Details link. Needs
  `npm install` in `client/` and a key in `client/.env` (see `docs/setup-guide.md`).
- UI-02 footer (PR #50): `Footer` replaces the one-line footer from PR #49 (the map credit moved
  into its About column); `App.tsx` column layout keeps it at the window's bottom on short pages.
- UI-01 home page (PR #53, agreed from a mockup): hero over a faint Sarajevo skyline that a
  glowing line draws once (`SarajevoSkyline`, finished drawing for "Reduce motion"), then one
  `SectionBand` per section from `SECTION_INFO`. Visitors: intro, Register / Log in, three
  steps, the sections' points, a closing Register band. Logged-in students: "Hi, <name>",
  buttons into the sections (+ Admin panel), and per band a highlight — `ClosestDorms`,
  `GuideHighlights`, `NextDeadlines` (`daysLeft` in `utils/dates.ts`), `NewestTutors`. The old
  server-status box and university cards are gone. No server change.
- Fixes (19 Dec, PRs #55–#57, client only): the phone navbar menu now closes after tapping a link
  (#55 + #56 for Log in / Register: React state `menuOpen` in `Navbar.tsx`; the toggler no
  longer uses `data-bs-toggle`); "… was saved" in the admin Dormitories and Guides tabs no longer
  comes back after a page refresh (#57). **A teammate still has to click through #55–#57** (they
  were merged by their author).
- Polish check (19 Dec): 39 pages at phone and desktop width, light and dark, as visitor, student
  and admin — no sideways scrolling, no broken images, no console errors, no bugs in Vedad's areas.
  Inconsistencies found: auth card widths and title alignment differed, check-email / 404 /
  Coming soon had no card (fixed by UI-03); the admin Scholarships tab said "Not built yet"
  (fixed by ADM-05) and the admin panel is all card grids (next: admin redesign).
- UI-03 auth pages (PR #61, agreed from a mockup): `CenteredCard` for login, register (three
  `fieldset` groups: Where you study / About you / Your login), check email, verify email, forgot
  and reset password, welcome photo (`AvatarUpload centered`), 404 and Coming soon — one width,
  one centered header. `StatusIcon`: envelope (check email, forgot sent), tick (verified, password
  changed), "!" that shakes once (verify failed, reset link without token), pulsing dots (Coming
  soon); finished for "Reduce motion". Pages with several screens have one `return` per screen.
  Client only, no logic change.
- DORM-05: search by name + max price on /dormitories (in the browser, filters in the URL ?search= / ?maxPrice=); filter card next to the map
- LIFE-06 guide map: `GuideLocation` table + migration `guide_locations`, 29 seed places,
  `GET /api/guides/:id` includes `locations`. Guide page: "On the map" section with `PlacesMap`
  (no faculty marker), popup with name, address and a Directions link.
- UI-04 navbar (PR #69, agreed from a mockup): floating glass pill, links centered, picture + name on
  the right, Log in / Register as buttons, sliding phone menu, animated moon / sun, page fade between
  the themes (`switchTheme`). Full navbar from 992 px, which fixed sideways scrolling at 768 px.
  Client only, no package. **A teammate still has to click through it** (merged by its author).
- ADM-05 scholarships admin (Vedad, PR #72): `POST /api/scholarships`, `PUT`/`DELETE
  /api/scholarships/:id` (admin only, per route, at the bottom of `routes/scholarships.ts`); `GET
  /:id` also sends `programs`. Admin tab **Scholarships** and one New/Edit form with `ProgramPicker`.
  No schema change. **A teammate still has to click through it** (merged by its author).
- UI-05 buttons (PR #74): every button is a pill that rises and glows on hover; new colors for the main
  and the second button; main buttons outside cards glow softly all the time; red Delete in the admin tabs.
- UI-06 tilt cards (PR #75): `Tilt`, used for the cards on Dormitories, Student life, Scholarships,
  Instructions (all tabs), the admin tabs and the home page's closest dorms. PR #92 (26 Dec) added the
  appointment cards and the `flat` prop.
- UI-07 scroll reveal (PR #76): `useReveal` + `Reveal`; home page bands, page titles, small one-card pages
  and all tilt cards rise in. This also covers LIFE-04.
- UI-08 official logo (PR #77): `Logo` in the navbar, footer and visitors' home page, our own icon in the
  browser tab (Vite's default `favicon.svg` is gone).
- UI-09 section card stack (PR #78, 25 Dec): `SectionStack` + `SectionIcon` replace the section buttons
  on the logged-in home page. The bands no longer show a number (01–04).
- UI-05 to UI-09 are client only (no server change, no package, no migration) and were agreed from
  mockups. Tested in Chrome, **not in Safari**. **A teammate still has to click through #74–#78** (they
  were merged by their author).
- NFR-06 all faculties and programs (PR #84, 26 Dec): new `server/prisma/universities.ts`, 17 → 41
  faculties and 52 → 197 programs; UNSA now has all 26 faculties and academies. Demo student Lejla studies
  Management (UNSA has no program called "Finance").
- NFR-06 real scholarships (PR #85, 26 Dec): new `server/prisma/scholarships.ts`. Every program has at
  least 7 open calls on 26 Dec, but some are only for students from one city or municipality. There was no
  open call only for medicine, arts or languages.
- LIFE-01 Cineplexx guide (PR #86, 26 Dec): "Cineplexx Student Ticket", the first guide in the category
  Other, with its place on the map.
- Guide page (PR #87, 26 Dec): the section headings are no longer underlined.
- After pulling #84–#86 run `npx prisma db seed` (it deletes registered users and content added in the
  admin panel). No migration, no package.
- UI-10 dropdowns (branch `UI-10-dropdowns`, 26 Dec): `DropdownShell`, `Dropdown`, `DropdownRow` and a new
  `StudyProgramSelect` replace every `<select>` (`.dd-…` in `index.css`); text fields and form buttons are
  48 px pills; "From" in time slots stops at 21. Client only: no migration, no package.
- UI bug fixes (branch `UI-bug-fixes`, 26 Dec): new `ScrollToTop`; the phone menu closes on a tap outside it;
  an empty required field is scrolled to the middle so its popup shows (`main.tsx`). Client only: no
  migration, no package.
- ADM-07 delete any post (Vedad, branch `ADM-07-delete-posts`, 26 Dec): new `GET /api/admin/posts?search=` in
  `routes/admin.ts` (paused posts and the admin's own too) and the admin tab **Instructions**
  (`AdminPostsPage`); deleting uses the existing `DELETE /api/posts/:id`. The admin sections are a dropdown
  on phones; the hook `useOpenTabInView` and the swipe CSS are gone. No migration, no package.
- UI-04 phone menu from the right (branch `UI-phone-menu`, 27 Dec): `.menu-backdrop` replaces
  `.navbar-backdrop`; the panel reuses `--brucos-panel`. Client only: no migration, no package.

**Not done yet:** import of scholarships from stipendije.ba (only a plan, decisions.md 24 Dec; the
RSS question to the professor is still open, but ADM-05 doesn't depend on it).
All INS tasks are done (Ahmed). Also open: ADM-08, SCH-05 and SCH-07
(Should), LIFE-05 (hover lift on guide cards; Husein: the cards already tilt since UI-06, so he
decides if it's still needed), place fields in the ADM-04 form
(LIFE-06 places are seed-only until then). In the New scholarship form an open UNSA box is very tall
now (146 programs): foldable faculties are an idea for the admin redesign.

Known limitations (accepted, in decisions.md): JWTs from before a password reset stay valid
until they expire (24 h); forgot-password answers a bit slower when the account exists; the
picture check only looks at the file's first bytes; `npx prisma db seed` wipes users but not
their files in `server/uploads/` (delete `server/uploads/avatar-*` by hand, keep `.gitkeep`).
- Design review (branch `UI-design-review`, 27 Dec): Instructions is **Tutoring** on the page (Find a tutor, My
  offers, Offer tutoring; tutor / lesson / offer everywhere), at `/tutoring` (old `/instructions` links redirect); files, API, tables and IDs keep the old
  names. INS-18: `LecturePost.isOnline` + `place`, "Message tutor" (`tutorEmail` in `GET /appointments/mine`).
  UI-11: `--brucos-field-border`, `DARK_MAP_STYLE` + `useTheme`, `PasswordInput`, `scrollbar-gutter`. New wording in
  the seed. **Migration `ins_lesson_place`; seed again.** No package.
- UI-12 Detail pages (branch `UI-detail-pages`, 27 Dec): DormitoryDetailPage, StudentGuideDetailPage,
  ScholarshipDetailPage and PostDetailPage share one layout: `.detail-hero`, `.detail-main` (made of `DetailSection`),
  `.detail-side`, `.detail-dock` (phones). `CardLink` / `BackLink` + `cardTransition.ts` move the card (View
  Transitions). `daysLeftText` is in `dates.ts` now. Client only: no migration, no package.
- UI-12 saved ticks (PR #98, 27 Dec): ticked documents on a guide page stay in `localStorage`
  (`brucos_documents_<userId>_<guideId>`). Client only.
- INS-19 Tutor's lessons (PR #99, 27 Dec): `GET /api/appointments/teaching`, `TeachingList` on top of Upcoming and
  History, a message after Approve. No migration, no package.
- AUTH-14 Delete account (PR #100, 27 Dec): `DELETE /api/users/me` with the password, `DeleteAccount` (button and
  pop-up) on the profile page, `.popup` in `index.css`. No migration, no package.

**Testing tip:** to verify a student you registered, open the link from the email — or, without
SMTP settings in `server/.env`, copy it from the server terminal. No Prisma Studio needed.
University mail may put Brucoš+ emails in Junk/quarantine: add `brucos.plus.team@gmail.com` to
Safe senders. **Demo plan B:** comment out the two `SMTP_` lines → every link is printed in the
server terminal.

**Next:** the submission is Sunday 27 Dec. All auth requirements, ADM-01–07, all INS and UI-01 to UI-12 are done. Ideas for
later: a redesign of the admin panel (mockup first), ADM-08, fields for a guide's places in the ADM-04 form (table
`GuideLocation` exists, seed-only so far). Not tested in Safari: PRs #98–#100. Show a person's picture with
`<Avatar user={...} />` (select `firstName`, `lastName`, `avatarUrl`).
