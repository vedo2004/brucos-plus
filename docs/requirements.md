# Brucos+ Requirements

Markdown copy of `docs/Requirements.pdf` (Dec 3, 2026 · Vedad). This file is the working
version: when a requirement changes, edit it here and note it in `docs/decisions.md`.

**IDs:** use them in task titles, branch names and commit messages.
**Priority:** *Must* = needed to pass, build first. *Should* = only if every Must works. (The
18 December feature freeze was dropped on 18 Dec; work continues until the submission on Sunday 27 Dec.)

## 1. Scope
In scope: (1) Accounts — registration, login, profile, admin panel; (2) Dormitories;
(3) Student life guides; (4) Scholarships; (5) Instructions/lectures (peer tutoring) with
appointments and ratings.

Out of scope (no code, but keep DB extensible): roommate search posts, uploading study
materials, public Q&A forum, private messaging.

Not a goal: production readiness, payments, real deployment, mobile app. Runs on laptops.
(Email sending *is* needed for AUTH-10–13 — see open question in decisions.md.)

## 2. Tech stack
See `CLAUDE.md`. API keys: Maps key in `client/.env` as `VITE_GOOGLE_MAPS_KEY` (restrict to
localhost + Maps JavaScript API in Google Cloud). Holiday key in `server/.env` only.
Map style credit in footer and README: "Map style: Muted Blue by Anonymous, Snazzy Maps" (chosen
18 Dec, in the footer's About column since UI-02).
Calendarific is credited in the footer and README too (INS-15).

## 3. Roles and permissions
Roles: `STUDENT`, `ADMIN`, plus guests. Every page except landing, login and register requires login.
A guest who opens a section sees only its intro page (AUTH-07), never its content.

| Action | Guest | Student | Admin |
|---|---|---|---|
| Register, log in | Yes | – | – |
| View dorms, guides, scholarships | No | Yes | Yes |
| Create instruction posts, book, rate | No | Yes | Yes |
| Edit or delete own posts | No | Yes | Yes |
| Delete own account (AUTH-14) | – | Yes | No |
| Manage dorms, guides, scholarships | No | No | Yes |
| Manage users, delete any post | No | No | Yes |

## 4. Accounts and admin (AUTH, ADM)
| ID | Requirement | Pri |
|---|---|---|
| AUTH-01 | Register: email, password, confirm, first name, last name, linked dropdowns university → faculty → study program. Place of birth optional. | Must |
| AUTH-02 | Email domain must belong to chosen university (UNSA `unsa.ba`, IUS `student.ius.edu.ba`, SSST `stu.ssst.edu.ba`, IBU `stu.ibu.edu.ba`); subdomains count (`ime@etf.unsa.ba`). Email in use is rejected. | Must |
| AUTH-03 | Password ≥ 8 chars with a letter and a digit; stored only as bcrypt hash. | Must |
| AUTH-04 | After first successful login: "Add a profile picture" with Upload / Skip. JPG or PNG, max 2 MB. | Must |
| AUTH-05 | Login returns JWT valid 24 h. Wrong details → "Invalid email or password". Unverified → "Please verify your email first" + Resend link button. | Must |
| AUTH-06 | Logout removes token, returns to login. | Must |
| AUTH-07 | Protected page while logged out: on a **section** (Dormitories, Student life, Scholarships, Tutoring) every address of the section shows that section's **intro page** — a short explanation of what it offers + Log in and Register buttons. Log in returns to the address the visitor wanted (first login: the AUTH-04 picture page first). Other protected pages (profile, welcome photo, admin) → redirect to `/login`. *Changed 18 Dec 2026 at the professor's request; was "redirect to `/login`".* | Must |
| AUTH-08 | `/profile` shows details + Edit profile: first/last name, place of birth, study program, picture (upload/replace/remove). Email not editable. | Must |
| AUTH-09 | Change password: current, new, confirm. Wrong current → error; new follows AUTH-03. | Must |
| AUTH-10 | Email verification: account starts unverified, "Check your inbox"; link `/verify-email?token=…` verifies and leads to login. Single use, expires 24 h. | Must |
| AUTH-11 | Resend verification from login page; old link stops working. | Must |
| AUTH-12 | "Forgot password?" → `/forgot-password`; always answers "If an account exists, we sent a reset link". | Must |
| AUTH-13 | `/reset-password?token=…` with new + confirm. Single use, expires 1 h. | Must |
| AUTH-14 | Delete my own account: a button next to Edit profile opens a pop-up that lists what is deleted and asks for the password. Afterwards the student is logged out and sees "Your account has been deleted." on the login page. Not for admins. | Should |
| ADM-01 | Admins only from seed script; no public admin sign-up. | Must |
| ADM-02 | `/admin` only for admins; admin API returns 403 for students. | Must |
| ADM-03 | CRUD dormitories. | Must |
| ADM-04 | CRUD student life guides. | Must |
| ADM-05 | CRUD scholarships incl. which study programs each is for. | Must |
| ADM-06 | List users, search by name/email, delete user. | Must |
| ADM-07 | Delete any instruction post (moderation): the admin tab **Tutoring** lists every offer, paused ones too, with search by title, course or owner's name, View and Delete. Admins can't edit posts. | Should |
| ADM-08 | Manage universities/faculties/programs in panel (until then: seed). | Should |

## 5. Dormitories (DORM)
Seed 3–5 real Sarajevo dorms (details from official pages, coordinates from Google Maps).

| ID | Requirement | Pri |
|---|---|---|
| DORM-01 | `/dormitories`: card per dorm — photo, name, short description, monthly price (KM), address. | Must |
| DORM-02 | `/dormitories/:id`: full description, price, room types, amenities, contact, photo. | Must |
| DORM-03 | Detail page: styled map with dorm + student's faculty markers, zoomed to fit both. "Show route" opens Google Maps walking route faculty → dorm in new tab. | Must |
| DORM-04 | Apply button opens official application page in new tab. | Must |
| DORM-05 | Search by name, filter by max price. | Should |
| DORM-06 | Cards and detail show straight-line distance from student's faculty ("2.4 km from your faculty"), computed on server with Haversine. | Must |
| DORM-07 | Styled map above cards: marker per dorm + distinct faculty marker; clicking a dorm marker shows name, price, distance, link. | Must |
| DORM-08 | Sort by distance from faculty. | Should |

Route link format: `https://www.google.com/maps/dir/?api=1&origin=LAT,LNG&destination=LAT,LNG&travelmode=walking`

## 6. Student life (LIFE)
Admin-written guides; plain text with line breaks edited in a `<textarea>`. Categories, in tab
order: Transport, Banking, Telecom plans, Health, Other. Starting guides: GRAS student pass,
UniCredit student card, student healthcare.

| ID | Requirement | Pri |
|---|---|---|
| LIFE-01 | `/student-life`: tabbed panel, one tab per category (one glass pill on screens ≥ 768 px, a dropdown on smaller screens). The selected category shows its guides as cards — title, image, one-line summary. Empty category → "No guides in this category yet". | Must |
| LIFE-02 | `/student-life/:id`: what it is, who can get it, documents, where to go, cost, official link. | Must |
| LIFE-03 | *Merged into LIFE-01 (category tabs), 8 Dec 2026.* | – |
| LIFE-04 | Guide cards fade/slide in when the page or a tab loads (short, staggered). No animation when the user's system has "Reduce motion" on. *Done with UI-07.* | Should |
| LIFE-05 | Hovering a guide card lifts it slightly (move up + stronger shadow), so it's clear the card is clickable. Same reduce-motion rule. | Should |
| LIFE-06 | Guide detail page: map of the guide's places (e.g. GRAS card offices, bank branches, the student clinic). Clicking a marker shows name, address and a Directions link (Google Maps, new tab). Guides without places show no map. | Should |

## 7. Scholarships (SCH)
| ID | Requirement | Pri |
|---|---|---|
| SCH-01 | `/scholarships`: card — name, provider, short description, amount, deadline, Apply (new tab). | Must |
| SCH-02 | Default: scholarships linked to user's program + "open to all programs". "Show all" toggle removes filter. | Must |
| SCH-03 | Detail: full description and eligibility. | Must |
| SCH-04 | Sort by nearest deadline; past deadline shows "Closed". | Should |
| SCH-05 | Detail page shows the full application details. Next to Amount and Deadline: **Scholarships given** (how many students get it) and **Duration** (how long it lasts). Below "Who can apply": **Documents you need**, **How to apply** (steps) and **Contact**. All plain text, one item per line; lines starting with "- " show as a list, like eligibility. | Should |
| SCH-06 | Card and detail page show a status badge right after "Deadline: <date>": **Active** (green) when the deadline is more than 7 days away, **Closes soon** (yellow) within the last 7 days, **Closed** (red) after it. Calculated from the deadline, not stored. Extends the SCH-04 Closed badge. | Should |
| SCH-07 | Every scholarship card shows the provider's logo at the top, the same way guide cards do (LIFE-01). Images in `client/public/images/scholarships/`. | Should |

## 8. Tutoring (INS)
*Updated 12, 19 and 27 Dec 2026 — see `docs/decisions.md`. Since 27 Dec the section is called Tutoring on the page; the
address is `/tutoring` (old `/instructions` links redirect); the code and the IDs keep the old names (posts, appointments, instructor).*

| ID | Requirement | Pri |
|---|---|---|
| INS-01 | Create post: title, course/topic, study program, description, experience, skills, session length (30/45/60/90/120), price per session KM (optional; empty = "Free"), **weekly availability**: 1–10 time slots, each a weekday + from/until time between 07:00 and 22:00 with minutes 00, 15, 30 or 45, at least one session long and not overlapping another slot on the same day (e.g. Mon 20:00–21:00, Thu 18:15–20:15), and an optional **"Also open to other times by email"** checkbox. | Must |
| INS-02 | `/tutoring` has five tabs: **Find a tutor**, **My offers**, **Upcoming**, **Requests** and **History** (the last three were the Appointments page until 26 Dec 2026). My offers lists the user's own posts (paused ones too, INS-16) with Edit and Delete. Only the owner edits/deletes. | Must |
| INS-03 | Find a tutor tab: cards — title, course, lesson length, price, online or in person (INS-18), owner name + picture, owner's average rating. The user's own posts and paused posts are not shown here. | Must |
| INS-04 | Filter by study program; default = user's program, plus "All programs". | Must |
| INS-05 | `/tutoring/:id`: full post, its weekly availability ("Mon 20:00–21:00 · Thu 18:15–20:15") and "Book appointment" (hidden on own post). If the owner ticked "other times by email": "Need another time? Email <first name>" opens an email to the owner's account email with the post title as subject. | Must |
| INS-06 | Booking: date today → +30 days; only days whose weekday has an availability slot can be picked (others greyed, like holidays). In each slot, start times begin at the slot's start, step = session length, and the last session must end by the slot's end (ending exactly then is allowed; Thu 18:00–20:00 at 60 min: 18:00, 19:00; at 45 min: 18:00, 18:45). The student picks **1–3 back-to-back times** in the same slot (11:00 + 12:00 = one appointment 11:00–13:00); the total price = sessions × price. Past and overlapping times disabled. Optional note → `PENDING`. A student can have only one `PENDING` request per post (409). | Must |
| INS-07 | Owner's "Requests" tab: pending requests with Approve / Decline. Decline has an optional reason, shown to the student next to `DECLINED`. No rescheduling: the student books a new slot themselves. | Must |
| INS-08 | *Removed 12 Dec 2026 (owner rescheduling dropped). ID kept, not reused.* | – |
| INS-09 | Student's "Upcoming" tab: upcoming by date with status label; past under History. | Must |
| INS-10 | Student rates the **instructor** 1–5 after at least one completed lesson with them, from History ("Rate tutor" next to a completed appointment). One rating per student per instructor; rating again replaces the old score. No comment. | Must |
| INS-11 | Post card and detail show the instructor's average as **5 stars filled exactly to the average** (4.3 → 4 full stars and the fifth 30% filled), followed by the number to 1 decimal and the count ("4.3 (12)"). With no ratings: only the text "No ratings yet", no stars. You also see your own average in your profile details (`/profile`). | Must |
| INS-12 | Student can cancel pending/approved appointment before it starts, with an optional reason (max 500). It moves to History at once; the instructor sees it in the "Requests" tab, marked Cancelled, with the reason, until its start time. | Should |
| INS-13 | Navbar count of pending requests next to Tutoring (loaded with the page, no live updates). No number at 0; with requests waiting, the link opens the Requests tab. | Should |
| INS-14 | Approved appointments: "Add to Google Calendar" link with title, start, end. | Must |
| INS-15 | BiH public holidays, both Christmases, both Easters and both Eids (not local days such as 9 January) are greyed out in the booking calendar, with their names below, and can't be booked (400). The server fetches them from Calendarific; if that fails, booking works without them. | Should |
| INS-16 | Pause a post: in My offers the owner pauses/resumes each post ("Paused" label). Paused posts are hidden from Find a tutor and can't be booked (409). Existing pending/approved appointments and ratings stay; the owner can still answer waiting requests while the post is paused. | Should |
| INS-17 | Search + "Free only": a search box on Find a tutor matches title and course (case-insensitive); a "Free only" checkbox shows posts without a price. Every word must match; the text is applied on Search or Enter. Both combine with the program filter (INS-04). | Should |
| INS-18 | Every post is **Online** (with a meeting link) or **In person** (with a place); one of the two is required, max 300 characters. A place shows on the card, the detail page, in the last booking step and on the lesson. The meeting link shows only to the owner, and to a student with an approved lesson (on the lesson and on the detail page); before that the student sees "Online". An approved lesson also has **Message tutor**, an email to the tutor's address. | Should |
| INS-19 | A tutor sees the lessons they approved: **Lessons you teach** on top of Upcoming, **Lessons you taught** on top of History, with the student, time, place, price and note. Lessons that aren't over have Add to Google Calendar and **Message student** (an email). After Approve, a message links to Upcoming. | Should |

**Server-side rules:** can't book own post, a paused post or a holiday (INS-15); max one PENDING request per
student per post; the start time must be one of the post's start times for that day, all
picked sessions (1–3, back to back) must fit inside the same availability slot, and the whole
span must not overlap the instructor's
PENDING/APPROVED appointments on any of their posts (overlap = each starts before the other
ends). The overlap check and the insert run in one transaction that first locks the
instructor's `User` row (`SELECT … FOR UPDATE`), so two simultaneous requests can't both get
the slot — the second gets 409. Only the owner approves/declines/pauses; only the requester
cancels; only a student with a completed lesson with that instructor can rate them.
"Completed" = APPROVED and end time passed (not stored).

**Status flow (4 stored):** PENDING → APPROVED (owner approves) | DECLINED (owner declines,
optional reason) | CANCELLED (student cancels).
APPROVED → CANCELLED (student cancels before start) | *Completed* (calculated; student can rate the instructor).
Editing a post's availability never changes existing appointments.

## 8a. Site-wide pages (UI)
*Added 18 Dec 2026 at the professor's request — see `docs/decisions.md`.*

| ID | Requirement | Pri |
|---|---|---|
| UI-01 | Home page `/` presents Brucoš+ and its four sections (texts from `client/src/sections.ts`) with links; visitors get Register / Log in, logged-in students quick links into the sections. No server status box. Design agreed from a mockup before code. | Should |
| UI-02 | Footer on every page: logo + one sentence, links to the four sections, About (CS412 course, team), the Snazzy Maps credit (§2), © year. On short pages it sits at the bottom of the window. | Should |
| UI-03 | The small one-card pages (log in, register, check email, verify email, forgot and reset password, welcome photo, 404, coming soon) look the same: one card width and a centered header (title, accent bar, short explanation). Message pages show an icon that draws itself once (shown finished when the computer asks for reduced motion). Design agreed from a mockup before code. | Should |
| UI-04 | The navbar is a floating frosted glass pill that stays on top while scrolling. Section links and Admin are centered; on the right: profile picture + first name (link to `/profile`), Log out and the theme button. Visitors get Log in and Register as buttons. Below 992 px a menu button opens a panel that slides in from the right over the darkened page, with the account at the bottom; it closes with X, a tap next to it, Escape or a link. From 992 px there is extra space between the section links. Opening another page starts at the top; changing a tab or filter doesn't scroll. The theme button has animated moon / sun icons, and the page fades between light and dark mode. No animations when the computer asks for reduced motion. Design agreed from a mockup before code. | Should |
| UI-05 | All buttons are pills that rise a little and glow in their own color on hover. The main button is navy with white text, in dark mode the logo's blue with white text; the second button is white with black text, in dark mode see-through. Main buttons outside cards glow softly all the time. A first "Delete" has red text. Text on buttons has a contrast of at least 4.5:1. Phones have no hover effect; nothing moves with reduced motion. | Should |
| UI-06 | Cards in lists (dormitories, guides, scholarships, instruction posts, admin tabs, appointments, closest dorms on the home page) lean gently with the mouse, at most 6°, and settle back when it leaves. A card lies flat while a text or rating box is open in it. Not for forms and maps. No tilt on phones and with reduced motion. | Should |
| UI-07 | Scroll reveal: home page bands, page titles, the small one-card pages, the section intro pages and list cards rise and fade in once, one part after the other, when they are scrolled into view. Links reached with the Tab key are always visible. With reduced motion everything is there at once. | Should |
| UI-08 | The official logo (a light and a dark version) in the navbar, in the footer and on the visitors' home page, matching the theme; our icon in the browser tab. | Should |
| UI-09 | Logged-in home page: the four sections are a stack of cards with an icon and a title. From 768 px a fan: the card under the mouse (or focused with Tab) straightens, rises and shows its text. On phones the cards lie on top of each other with all titles visible, and one tap opens a section. | Should |
| UI-10 | Every dropdown has the app's own design: a glass pill; on a computer the list drops down under it, on phones it slides up from the bottom. Study programs: universities fold open and closed, with a search box. Text fields and form buttons are pills of a matching size. When a required field is empty, the page scrolls it to the middle of the screen, so the browser's message shows on it. | Should |
| UI-11 | From the design review (27 Dec 2026): form fields have a clearly visible border in dark mode (at least 3:1), the maps are dark in dark mode, every password field has an eye button inside, all page titles are at the same height, and pages don't move sideways when the scrollbar appears. | Should |
| UI-12 | One design for the detail pages of a dorm, a guide, a scholarship and an offer: what it is on top, the text on the left, the price and the main button on the right (they stay in view). On phones the button is in a bar at the bottom. A card grows into the page it opens and the page shrinks back into it. A guide's documents can be ticked off (saved in the browser). | Should |

## 9. Data model (13 tables)
Every table also has `id` and `createdAt`. `?` = optional. See `server/prisma/schema.prisma`.

| Table | Fields |
|---|---|
| University | name, emailDomain |
| Faculty | name, universityId, address, latitude, longitude |
| StudyProgram | name, facultyId |
| User | email (unique), passwordHash, emailVerified, firstName, lastName, role, placeOfBirth?, avatarUrl?, studyProgramId, lastLoginAt? (AUTH-04: null = never logged in) |
| Dormitory | name, shortDescription, description, pricePerMonth (KM), address, latitude, longitude, roomTypes, amenities, contact, imageUrl, applicationUrl |
| StudentGuide | title, category, summary, content, officialUrl, imageUrl |
| GuideLocation | guideId (→ StudentGuide, deleted with the guide), name, address, latitude, longitude |
| Scholarship | name, provider, shortDescription, description, eligibility, requiredDocuments, howToApply, contact, amount, numberOfAwards, duration, deadline, applicationUrl, imageUrl, openToAll, programs (many-to-many) |
| LecturePost | title, course, description, experience, skills, sessionLength, pricePerSession? (KM), isActive (default true, INS-16), contactByEmail (default false, INS-01/05), isOnline (default false) and place? (the link or the place, INS-18), ownerId, studyProgramId |
| AvailabilitySlot | postId, weekday (1 = Monday … 7 = Sunday), startMinute, endMinute (minutes after midnight, multiples of 15: 1095 = 18:15); deleted with its post (INS-01, 06) |
| Appointment | postId, studentId, startTime, endTime (= start + sessions × sessionLength, INS-06), status, studentNote?, ownerMessage? (decline reason), cancelReason? (the student's reason, INS-12) |
| Rating | studentId, instructorId, score 1–5; unique (studentId, instructorId) |
| EmailToken | token (unique), type (VERIFY/RESET), expiresAt, userId — deleted once used |

Average rating = average score of all ratings whose `instructorId` is that user.

## 10. Pages and API (the frontend ↔ backend contract)
### Pages
In `client/src/App.tsx` each section is one route (`/dormitories/*` …); its pages are listed in
`client/src/routes/<Section>Routes.tsx` (NFR-07). Logged out, a section's addresses show its
intro page (AUTH-07).

| Area | Routes |
|---|---|
| Public | `/`, `/login`, `/register`, `/check-email`, `/verify-email`, `/forgot-password`, `/reset-password` |
| Dormitories | `/dormitories`, `/dormitories/:id` |
| Student life | `/student-life`, `/student-life/:id` |
| Scholarships | `/scholarships`, `/scholarships/:id` |
| Tutoring | `/tutoring` (tabs: Find a tutor, My offers, Upcoming, Requests, History), `/tutoring/new`, `/tutoring/:id`, `/tutoring/:id/edit`, `/tutoring/:id/book` |
| Profile | `/profile`, `/welcome/photo` |
| Admin | `/admin`, `/admin/dormitories`, `/admin/dormitories/new`, `/admin/dormitories/:id/edit` (ADM-03), `/admin/guides`, `/admin/guides/new`, `/admin/guides/:id/edit` (ADM-04), `/admin/scholarships`, `/admin/scholarships/new`, `/admin/scholarships/:id/edit` (ADM-05), `/admin/users` (ADM-06), `/admin/tutoring` (ADM-07) |

### Endpoints (all under `/api`)
| Method | Path | Access | Purpose |
|---|---|---|---|
| POST | /auth/register | Public | AUTH-01–03 |
| POST | /auth/login | Public | JWT + user + `firstLogin` (AUTH-05, AUTH-04) |
| GET | /auth/me | Login | Current user on refresh |
| POST | /auth/verify-email | Public | AUTH-10 |
| POST | /auth/resend-verification | Public | AUTH-11 |
| POST | /auth/forgot-password | Public | AUTH-12 |
| POST | /auth/reset-password | Public | AUTH-13 |
| GET | /universities | Public | With faculties + programs (register dropdowns) |
| PUT | /users/me | Login | AUTH-08 |
| POST | /users/me/avatar | Login | AUTH-04 upload/replace (form field `avatar`, JPG/PNG ≤ 2 MB) → `{ user }` |
| DELETE | /users/me/avatar | Login | AUTH-04, AUTH-08 remove picture → `{ user }` |
| PUT | /users/me/password | Login | AUTH-09 |
| DELETE | /users/me | Login | AUTH-14; body `{ password }`; 400 password missing or wrong, 403 admin account. Deletes everything that belongs to the user, and the picture file |
| GET | /dormitories, /dormitories/:id | Login | Includes `distanceKm` (DORM-06) |
| GET | /dormitories/faculty | Login | The user's faculty `{ name, latitude, longitude }` for the map marker (DORM-03, DORM-07) |
| POST/PUT/DELETE | /dormitories(/:id) | Admin | ADM-03 |
| GET | /guides, /guides/:id | Login | `/:id` also returns `locations` (LIFE-06) |
| POST/PUT/DELETE | /guides(/:id) | Admin | ADM-04 |
| GET | /scholarships?all=true | Login | SCH-02 |
| GET | /scholarships/:id | Login | SCH-03; also returns `programs: [{ id, name }]` (ADM-05, empty when open to all) |
| POST/PUT/DELETE | /scholarships(/:id) | Admin | ADM-05; body `{ name, provider, shortDescription, description, eligibility, amount, deadline: "2027-01-15", applicationUrl, openToAll, programIds: [3, 8] }`; 400 missing field, a day that doesn't exist, link not http(s), no or unknown programs when not open to all; 404 no such scholarship |
| GET | /posts?programId=&q=&free=true | Login | All posts without own and paused, newest first; with average rating (INS-03, 04, 17). `q`: every word must be in the title or course; `free=true`: only posts without a price; missing or empty = no filter |
| GET | /posts/mine | Login | Own posts, paused included (INS-02, 16) |
| GET | /posts/:id | Login | INS-05: post detail with owner, average rating and `availability` (paused posts too); `ownerEmail` only when `contactByEmail`; `place` is `null` for an online post unless it's yours or you have an approved lesson on it that isn't over (INS-18) |
| POST | /posts | Login | INS-01; body also has `availability: [{ weekday, start: "18:15", end: "20:15" }]` `contactByEmail`, `isOnline` and `place` (INS-18; 400 if `place` is missing, too long, or not http(s) for online) |
| PUT/DELETE | /posts/:id | Owner (delete: also Admin) | INS-02, ADM-07; PUT replaces the whole availability list |
| PATCH | /posts/:id/active | Owner | INS-16: pause/resume, body `{ isActive: true or false }`, answers with the post; 400 missing or not true/false, 403 not your post (admins too), 404 no post |
| GET | /posts/:id/slots?date=YYYY-MM-DD | Login | INS-06: the day's start times per availability slot, each `free` / `taken` / `past` with its exact moment (`startTime`, ISO); 400 outside today → +30 days or on a holiday (INS-15), 403 own post, 409 paused |
| POST | /appointments | Login | INS-06; body `{ postId, startTime, sessions (1–3), studentNote? }` (`startTime` = a moment from `/slots`; note max 500); 400 bad pick (not a start time, past the slot's end, already passed, holiday), 403 own post, 409 if a time is taken, the post is paused or already pending |
| GET | /appointments/mine | Login | INS-09: every appointment you booked, any status, soonest first, each with `post` (id, title, sessionLength, pricePerSession, `owner`: id, firstName, lastName, avatarUrl; no email) and `myRating` (your 1–5 for that instructor, or `null`, INS-10). `post` also has `isOnline` and `place`, and there is `tutorEmail`; the meeting link and `tutorEmail` only when `APPROVED`, otherwise `null` (INS-18). The client splits it: end time passed or request expired → History, the rest → My appointments |
| GET | /appointments/received | Login | INS-07: PENDING requests on your posts, and INS-12: CANCELLED ones, that haven't started yet, soonest first, each with `post` (id, title, sessionLength) and `student` (id, firstName, lastName, avatarUrl, studyProgram.name; no email) |
| GET | /appointments/teaching | Login | INS-19: APPROVED lessons on your posts, past ones too, soonest first, each with `post` (id, title, sessionLength, pricePerSession, isOnline, place) and `student` (id, firstName, lastName, avatarUrl, email, studyProgram.name). The client splits it into Upcoming and History like `/mine` |
| PATCH | /appointments/:id/approve | Post owner | INS-07 → `APPROVED`; 403 not your post, 404 no request, 409 already answered / cancelled / start time passed |
| PATCH | /appointments/:id/decline | Post owner | INS-07 → `DECLINED`; body `{ reason? }` (max 500, trimmed, empty → none) saved as `ownerMessage`; 400 reason too long, 403 / 404 / 409 as approve |
| PATCH | /appointments/:id/cancel | Requester | INS-12 → `CANCELLED`, from `PENDING` or `APPROVED`; body `{ reason? }` (max 500, trimmed, empty → none) saved as `cancelReason`; 400 reason too long, 403 not your booking, 404 no appointment, 409 already declined / cancelled / started |
| PUT | /instructors/:id/rating | Login | INS-10: create or replace own rating `{ score }` (whole number 1–5), returns the rating; 400 bad id or score, 403 without a completed lesson, 404 no such user |
| GET | /instructors/me/rating | Login | INS-11: your own rating as instructor → `{ "rating": { average, count } }`, or `{ "rating": null }` with no ratings |
| GET | /holidays | Login | INS-15: holidays from today → +30 days, `[{ date, name }]`; `[]` when there are none, there's no key or Calendarific doesn't answer |
| GET | /admin/users?search= | Admin | ADM-06 |
| DELETE | /admin/users/:id | Admin | ADM-06 |
| GET | /admin/posts?search= | Admin | ADM-07: every post, paused ones and the admin's own too, newest first, each with `studyProgram.name` and `owner` (id, firstName, lastName, avatarUrl; no email). `search`: every word must be in the title, the course or the owner's name. Deleting: DELETE /posts/:id |

Uploaded pictures are plain files at `/uploads/<file name>` (not under `/api`, no login
needed, cached by the browser for a year); `avatarUrl` holds that path.

## 11. Non-functional (NFR)
- **NFR-01** bcrypt 10 rounds; secrets in `.env`; auth middleware on protected routes, admin middleware on admin routes.
- **NFR-02** Server re-validates every input (required, email domain, price ≥ 0, rating 1–5). Prisma queries are parameterised.
- **NFR-03** Errors: `{ "error": "message" }` with 400 / 401 / 403 / 404 / 409 / 500.
- **NFR-04** Every data page: loading, error, and empty state.
- **NFR-05** Responsive with Bootstrap grid and collapsing navbar.
- **NFR-06** `npx prisma db seed`: universities, programs, 1 admin, 3 students, dorms, guides, scholarships, posts, ratings.
- **NFR-07** Same folder structure and naming in every module; README explains install and run.
  Client routes: one file per section in `client/src/routes/`, one line per section in `App.tsx`
  (18 Dec, professor's request).
- **NFR-08** Email tokens: 32 random bytes, single use, expire (24 h / 1 h); no email or password in links.
