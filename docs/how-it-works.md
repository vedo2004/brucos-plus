# How it works

A guide to the code for the three of us — what each part does and how to add new features
the same way. File-by-file map: `CLAUDE.md` → "Repository layout".

## 1. The big picture
```
Browser (React, :5173)          Vite dev server             Express (:3000)          PostgreSQL
 page calls api.get('/x')  →  /api/* forwarded (proxy)  →  route handler        →  Prisma query
 setState(data) ← JSON     ←                           ←  res.json(...)        ←  rows
```
- **The frontend can't be trusted.** Anyone can send requests from DevTools. Every real check
  (logged in? admin? valid input? slot free?) happens on the server. The frontend repeats some
  checks only for quick feedback.
- **One error format:** the server always answers errors as `{ "error": "message" }` with a
  status code (400 bad input, 401 not logged in, 403 not allowed, 404 not found, 409 conflict,
  500 bug). `client/src/api.ts` turns that into a thrown `ApiError` you can show.

## 2. Backend
- `src/index.ts` builds the app: `express.json()` (parses request bodies into `req.body`),
  `express.static` for `/uploads` (AUTH-04, see "File uploads" below), then one
  `app.use('/api/<module>', <module>Routes)` per module, then `notFound` (404) and
  `errorHandler` **last** — order matters.
- **Middleware** = a function `(req, res, next)` that runs before a route. It either answers
  or throws (and stops), or calls `next()`. Express runs them left to right:
  `router.get('/', requireAuth, handler)`. `requireAuth` sets `req.user` from the JWT (401
  without a valid token); `requireAdmin` comes **after** it and answers 403 unless
  `req.user.role` is `ADMIN` (ADM-02). See "Recipe: an admin-only endpoint" below.
- **Errors:** `throw new HttpError(404, 'Dormitory not found')` anywhere in a route. Express 5
  sends it to `errorHandler`, which answers `{ error }`. Any other thrown error is a bug: it's
  logged in the server terminal and the user only sees "Something went wrong" (500).
  One exception (NFR-03, PR #22): a body that isn't valid JSON makes `express.json()` throw a
  `SyntaxError` before any route runs; `errorHandler` answers that with 400 "The request body
  is not valid JSON" and doesn't log it (it's bad input, not a bug). At request time nothing
  else in our server throws a SyntaxError (a typo in our code stops `tsx` from starting).
- **Each route starts at the left edge.** `router.put(...)` is just a function call, so pasted
  *inside* another handler it still compiles — but then it's only registered when that other
  route runs (until then: 404). Happened once with `/me/password` inside `/me`. If the lines
  around a pasted route are indented, you're inside something; ⇧⌥F (Format Document) shows it.
- `src/config.ts` reads `.env` values once; a missing required value stops the server at start.

### Recipe: a new endpoint
1. Create or open `src/routes/<module>.ts`:
   ```ts
   import { Router } from 'express'
   import prisma from '../prisma'
   import { HttpError } from '../middleware/errors'

   const router = Router()

   // DORM-02
   router.get('/:id', async (req, res) => {
     const id = Number(req.params.id)
     if (!Number.isInteger(id)) throw new HttpError(400, 'Invalid id')

     const dorm = await prisma.dormitory.findUnique({ where: { id } })
     if (!dorm) throw new HttpError(404, 'Dormitory not found')

     res.json(dorm)
   })

   export default router
   ```
2. Mount it once in `src/index.ts` (above `notFound`): `app.use('/api/dormitories', dormRoutes)`.
3. Test in the browser (GET) or DevTools/`curl` (POST etc.), then `npm run typecheck`.
4. Make sure it's in `docs/requirements.md` §10 with the right access level.

Where input comes from: `req.params` (`/:id` in the path — always strings, convert with
`Number`), `req.query` (`?programId=3`), `req.body` (JSON sent with POST/PUT/PATCH).
**Validate all of it on the server** (NFR-02).

## 3. Login and protected routes
```
LoginPage → POST /api/auth/login { email, password }
          ← { token, user, firstLogin }  → saveLogin(): token to localStorage, user to AuthContext
Every later request: api.ts adds  Authorization: Bearer <token>
Server: requireAuth verifies the token's signature + expiry → req.user = { id, role }
Page refresh: AuthContext calls GET /api/auth/me with the saved token → user back in state
Logout: token removed + user = null (nothing to do on the server)
```
- A JWT has three parts: header.payload.signature. The payload (`{ userId, role, exp }`) is
  readable by anyone — never put secrets in it. The signature (made with `JWT_SECRET`) is
  what makes it impossible to change `STUDENT` to `ADMIN`.
- In a protected handler, read the user from `req.user`. TypeScript marks it optional, so
  narrow first: `if (!req.user) throw new HttpError(401, 'Please log in')`, then use
  `req.user.id` / `req.user.role`. Never trust a user id sent in the request body.
- To send a user to the browser, always use `select: publicUserFields`.
- **After login** LoginPage only calls `saveLogin(...)`; its guard (`if (user) { … }`) then
  sends the student on. Don't add a `navigate(...)` after `saveLogin` as well: React Router runs
  navigations as transitions, the page re-renders with the user set first, and the guard wins
  anyway (that was the jump through `/dormitories`, fixed in PR #17). To change where login
  leads, change the guard. Today (AUTH-04 + AUTH-07):
  ```tsx
  const location = useLocation()                     // a hook: above the early return
  const from = (location.state as { from?: string } | null)?.from
  const backTo = from && from.startsWith('/') && !from.startsWith('//') ? from : '/'

  if (user) {
    if (firstLogin && !user.avatarUrl) return <Navigate to="/welcome/photo" state={{ from: backTo }} replace />
    return <Navigate to={backTo} replace />
  }
  ```
  `from` is the address an intro page's Log in sent (see "Logged-out visitors" in section 5). Only
  an address inside the app is followed (one leading `/`): otherwise the login page would be an
  *open redirect* (`//evil.com` is read by browsers as another site). `firstLogin` comes from the
  login answer: the server reads `User.lastLoginAt` **before** setting it to now, and `null` means
  this is the first successful login. LoginPage keeps it in a `useState`, set right before
  `saveLogin`, so the guard already knows it on the next render. The welcome page reads the same
  `state.from` for its Continue / Skip link (`?? '/'`).

### Recipe: a protected endpoint
```ts
import { requireAuth } from '../middleware/auth'

// INS-09: my appointments
router.get('/mine', requireAuth, async (req, res) => {
  if (!req.user) throw new HttpError(401, 'Please log in')
  const appointments = await prisma.appointment.findMany({
    where: { studentId: req.user.id },
    orderBy: { startTime: 'asc' },
  })
  res.json(appointments)
})
```
On the frontend nothing extra is needed: `api.get(...)` already sends the token, and the page
goes into its section's routes file (`client/src/routes/`), which `App.tsx` already wraps in
`<ProtectedRoute>` — see "Routes: one file per section" in section 5.

### The "me" routes: profile, password, delete account (AUTH-08, AUTH-09, AUTH-14)
All in `src/routes/users.ts`, mounted at `/api/users`, each with `requireAuth`:

| Endpoint | Body | Does | Answers |
|---|---|---|---|
| `PUT /me` | `firstName, lastName, placeOfBirth, studyProgramId` | Saves only these 4 fields | `{ user }` (`publicUserFields`, same shape as `/auth/me`) |
| `PUT /me/password` | `currentPassword, newPassword` | bcrypt-compares the current one, checks AUTH-03, saves the new hash | `{ message }` |
| `POST /me/avatar` | `multipart/form-data`, file in the field `avatar` | AUTH-04: checks it's a JPG/PNG ≤ 2 MB, saves it under a new name, deletes the old file | `{ user }` |
| `DELETE /me/avatar` | — | Sets `avatarUrl` to `null`, deletes the file (200 also without a picture) | `{ user }` |
| `DELETE /me` | `password` | AUTH-14: bcrypt-compares the password, deletes the user (cascade, like ADM-06), then the picture file. 403 for admins | `{ message }` |

- **Whose data = `req.user.id` from the token.** Never read an id, `email` or `role` from the
  body — they aren't in `data`, so they can't change, even when sent from DevTools.
- **Re-check the rules that register checks:** `requireString`/`optionalString` for names, and
  the new program must be at the university of the student's email (`emailMatchesDomain` with
  the email **from the database**), otherwise a UNSA student could switch to an IUS program.
- **Loading the user with its hash** (`findUnique` without `select`) is fine when you need
  `passwordHash` to compare — as long as that object is never sent; answer with a message or
  with `select: publicUserFields`.
- **Wrong current password → 400**, not 401: 401 means "not logged in", and the student is.
  The current password is checked before the new password's rule.

### File uploads (AUTH-04, `POST /api/users/me/avatar`)
```
AvatarUpload: FormData { avatar: file } → api.post('/users/me/avatar', formData)
Server: requireAuth → multer reads the file into req.file.buffer (memory, max 2 MB)
      → pictureExtension(buffer): first bytes say PNG or JPG?   no → 400
      → writeFile(server/uploads/avatar-<userId>-<Date.now()>.png)
      → user.avatarUrl = '/uploads/avatar-…png'  → delete the old file → { user }
Browser: <img src="/uploads/avatar-…png">  (Vite forwards /uploads to :3000, express.static sends it)
```
- **Why multer:** a file can't be JSON. The browser sends `multipart/form-data` (`FormData` in
  the page; `api.ts` leaves `Content-Type` alone for FormData), which `express.json()` ignores.
  `upload.single('avatar')` puts the file in `req.file` (one file, from the field `avatar`).
- **Middleware order:** `router.post('/me/avatar', requireAuth, avatarUpload.single('avatar'), handler)`
  — the token check runs first, so a request without a token never gets its file read.
- **Never trust the name or type** the browser sends (`req.file.originalname`, `mimetype`):
  both are chosen by the sender. `pictureExtension` checks the "magic numbers" at the start of
  the bytes, and the saved file gets **our** name and extension.
- **multer's errors** (too big, wrong field name, two files) are thrown before the handler
  runs; `errorHandler` turns any `MulterError` into 400.
- **Paths:** `UPLOADS_DIR` (config.ts) is built from the code file's own location, so it's
  right whichever folder the server was started from. Store the **URL** (`/uploads/…`) in the
  database, never the disk path.
- **Every upload gets a new file name** — the browser caches `/uploads` files for a year
  without asking again (`maxAge: '1y', immutable: true`), which is only safe if the file behind
  a URL never changes. Replacing = new file + `avatarUrl` updated, **then** the old file deleted
  (`deleteAvatarFile`).
- Need another upload later (e.g. images in admin forms)? Same steps: a multer instance with
  `memoryStorage` + `limits`, check the bytes, write with a new name into `UPLOADS_DIR`, store
  the URL, delete the old file.

### Recipe: an admin-only endpoint (ADM-02)
```
request → requireAuth → requireAdmin → handler
             ↓ 401         ↓ 403
       not logged in    student
```
Two ways to use it — pick by **where the route lives**:

1. **Under `/api/admin`** (e.g. ADM-06 users, built in PR #31): add the route to `src/routes/admin.ts`.
   That file starts with `router.use(requireAuth, requireAdmin)`, which runs both checks
   before every route in it, so you don't add anything per route:
   ```ts
   // ADM-06
   router.get('/users', async (req, res) => { ... })
   ```
2. **In a module file where students can also read** (e.g. dormitories): put the guards on
   each admin route only:
   ```ts
   router.get('/', requireAuth, handler)                 // students and admins
   router.post('/', requireAuth, requireAdmin, handler)  // ADM-03: admins only
   ```
   Never `router.use(requireAuth, requireAdmin)` in such a file — it would lock students out
   of the GETs too.

Notes:
- The role comes from the signed JWT, so no database query is needed, and a student can't
  change it (editing the token breaks the signature → 401).
- Order matters: `requireAdmin` before `requireAuth` would see no `req.user` and answer 401.
- Under `/api/admin`, a path with no route answers 403 to students and 404 to admins (the
  admin passes both checks, then nothing matches and `notFound` answers).
- On the frontend: admin pages use `<ProtectedRoute adminOnly>` (sends students home), and
  the Navbar shows the Admin link only when `user.role === 'ADMIN'`. That's UX only; the
  server check above is the real protection.

### Email verification and sending email (AUTH-10–13)
```
Register → user saved (emailVerified false) → createEmailToken(user.id, 'VERIFY')
         → sendEmail(...)  link: http://localhost:5173/verify-email?token=<64 hex chars>
Student opens the link → VerifyEmailPage reads ?token= → POST /api/auth/verify-email { token }
Server: token exists? type VERIFY? not expired?  no → 400 "invalid or has expired"
        yes → $transaction [ user.emailVerified = true, delete token ] → 200 → page: "Log in"
```
- **`sendEmail({ to, subject, text })`** (`utils/mailer.ts`) is the only way to send email.
  With `SMTP_USER` + `SMTP_PASS` in `server/.env` it sends through the team Gmail
  (`service: 'gmail'`, app password). Without them it **prints the email in the server
  terminal** — that's how you test links without the Gmail password. If Gmail refuses (wrong
  app password, no internet) `sendEmail` **throws**; decide in the route what happens then.
- **`createEmailToken(userId, type)`** (`utils/emailTokens.ts`) makes the token: 32 random
  bytes from `crypto` as 64 hex characters, expiry 24 h (`VERIFY`) or 1 h (`RESET`), and it
  **deletes the user's older token of the same type first** — so a new link always kills the
  old one (AUTH-11 needs exactly that).
- **Why the link opens a React page that POSTs**, not a GET straight to the API: email
  scanners pre-open links, and a GET would verify the account without the student.
- **One error message** for unknown, used, expired and wrong-type tokens: nothing to gain for
  an attacker, nothing different for the student to do.
- **`prisma.$transaction([a, b])`** runs both writes as one: if one fails, neither happens.
  Used here because "token deleted but user not verified" would leave the student stuck.
- Register: if sending fails, the new user is deleted (`onDelete: Cascade` removes its token)
  and the answer is 500 "please try again".

### The four email endpoints (all in `routes/auth.ts`, all public)
| Endpoint | Sends / does | Answers |
|---|---|---|
| `POST /verify-email { token }` | VERIFY token → `emailVerified = true`, token deleted | 200, or 400 "invalid or has expired" |
| `POST /resend-verification { email }` | Email only if the account exists **and** is unverified (`sendVerificationEmail`) | Always the same 200 message |
| `POST /forgot-password { email }` | Email to any existing account (`sendPasswordResetEmail`, RESET, 1 h) | Always "If an account exists, we sent a reset link" |
| `POST /reset-password { token, password }` | RESET token → new bcrypt hash + `emailVerified = true`, **all** the user's tokens deleted | 200, or 400 (link first, then the AUTH-03 password rule) |

- **Same answer always** for resend and forgot: otherwise anyone could type emails and learn
  who has an account (*account enumeration*). Same idea as login's "Invalid email or password".
- **Using a token** = `findUnique({ where: { token } })` → check `type` and
  `expiresAt < new Date()` → do the change and delete the token(s) in one `$transaction`.
  Each token type works only for its own endpoint.
- **New email with a link?** Write a `sendXxxEmail(user)` helper next to the two in
  `auth.ts`: `createEmailToken(user.id, type)` + `sendEmail({ to, subject, text })` with
  `${CLIENT_URL}/page?token=${token}`. Email text lines start at the left edge (a template
  string keeps the spaces).

### Validation helpers (server/src/utils/validation.ts)
`requireString(value, 'Field name')` (400 if missing/empty, returns trimmed text),
`optionalString(value)` (empty → null), `isValidEmail`, `isStrongPassword` (AUTH-03, also for
AUTH-09/13), `emailMatchesDomain`. Read input from `const body = req.body ?? {}` so a request
without a body gives 400, not 500. **Passwords never go through `requireString`** (it trims,
and spaces can be part of a password): check them by hand,
`typeof password !== 'string' || password === ''` (login, AUTH-09).
`isWebUrl(text)` (ADM-04) is true only for `http://` / `https://` addresses — use it for every
link a student will click (`new URL()` + protocol check, so `javascript:alert(1)` is refused).
`requireNumber(value, 'Field name')` (ADM-03) reads a required number sent as `154` or `"154"`:
missing, `null` or empty → 400 "… is required", `"abc"` → 400 "… must be a number". It only checks
"is this a number"; whole numbers and ranges are checked where it's used.

Call the check functions with their argument: `if (!isValidEmail(email))`. Writing
`if (!isValidEmail)` tests whether the function *exists* (always true), so the check never
runs — and TypeScript warns about `if (fn)` but **not** about `if (!fn)`. This bug was in
register until PR #11.

## 4. Database (Prisma)
- `prisma/schema.prisma` describes every table. A **relation** has a real `…Id` column plus a
  `@relation(...)` line on the "belongs to" side, and a list (`Faculty[]`) on the other side.
  `@unique` on a foreign key makes it one-to-one. `@@unique([studentId, instructorId])` makes a
  *pair* unique (Rating: one per student per instructor). Lists on both sides
  with no `…Id` make many-to-many (Scholarship ↔ StudyProgram).
- Queries: `findMany`, `findUnique` (by id / unique field), `findFirst`, `create`, `update`,
  `delete`, `count`. Use `include` to bring related rows, `where` to filter, `orderBy` to sort,
  `select` to pick fields (e.g. never send `passwordHash` to the client).
- `findUnique` / `findFirst` return `null` when nothing matches — TypeScript makes you handle it.
- **Deleting rows that others point to:** PostgreSQL refuses unless the relation says what to do.
  Ours say `onDelete: Cascade` (posts → owner, appointments → post and student, ratings →
  student and instructor, email tokens → user), so one `prisma.user.delete` also deletes the user's posts,
  all appointments on them (other students' bookings too), their own bookings, the ratings and
  their tokens (ADM-06; tested on a real database).
- **Search across fields** (ADM-06): every word must match one of the fields —
  ```ts
  where: { AND: words.map((word) => ({ OR: [
    { firstName: { contains: word, mode: 'insensitive' } },
    { email: { contains: word, mode: 'insensitive' } },
  ] })) }
  ```
  `AND: []` (no words) matches everything, so an empty search needs no extra `if`.

### Recipe: change the schema
1. Edit `prisma/schema.prisma`, run `npx prisma format`.
2. `npx prisma migrate dev --name what_changed` → creates a migration, updates the DB,
   regenerates the client in `src/generated/prisma`.
3. Update `prisma/seed.ts` if needed; `npx prisma db seed`.
4. Commit the new `prisma/migrations/...` folder. Teammates run `npx prisma migrate dev`
   after pulling.

### Recipe: add data to the seed (NFR-06)
Content added in the admin panel is only in **your** database: teammates don't get it, and the next
seed deletes it. Anything everyone should have goes into the seed:

| What | File | Watch out for |
|---|---|---|
| Faculty or study program | `prisma/universities.ts` | Scholarships and demo students find a program by university + **exact name**, so a renamed program must be renamed there too (otherwise the seed stops) |
| Scholarship | `prisma/scholarships.ts` | `openToAll: true`, or `programs: [{ domain, names }]`; without `names` = every program of that university |
| Guide | `guides` in `prisma/seed.ts` | `''` = empty line = new section; the section's first line is its heading; `- ` = bullet. Logo in `client/public/images/guides/` |
| Place on a guide's map | `guideLocations` in `prisma/seed.ts` | The key is exactly the guide's title |

The two data files only `export` a list; `seed.ts` imports it and writes it to the database. Then
`npx prisma db seed` — it wipes **everything** first, also registered users.

## 5. Frontend
- `main.tsx` wraps the app: `BrowserRouter` (routing) → `AuthProvider` (logged-in user) → `App`.
- `App.tsx` is the map of the site: public pages one by one, **one line per section**, a few
  single pages, and `*`. `<Navbar />` and `<Footer />` are outside `<Routes>`, so they're on every
  page; they sit with `<main className="flex-grow-1">` in a `d-flex flex-column min-vh-100` column,
  so the footer stays at the window's bottom on short pages (UI-02). Protected: `<ProtectedRoute>`
  (`section="…"` on the four sections, AUTH-07); admin: `<ProtectedRoute adminOnly>`.
- `api.ts` is the **only** place that calls `fetch`: `api.get<Type>('/path')`,
  `api.post<Type>('/path', body)`. It adds the token and throws `ApiError` with the server's
  message. The `<Type>` is a generic: you tell it what comes back, and TypeScript checks the rest.
- `useAuth()` gives `{ user, loading, saveLogin, updateUser, logout }` anywhere. After a
  successful login, call `saveLogin(token, user)`; the Navbar updates by itself. After the
  server changed the user (profile save), call `updateUser(data.user)` with the user **the
  server sent back** (trimmed, `null` for an empty place of birth) — the token stays the same.
  The picture routes answer `{ user }` too, so `AvatarUpload` calls `updateUser` the same way.
- `types.ts` holds types for backend data. When a route's response changes, change its type.
- Styling: Bootstrap classes only (`container`, `row`/`col-md-6`, `card`, `btn btn-primary`,
  `alert alert-danger`, spacing like `py-5`, `mb-3`, `me-2`).

### Routes: one file per section (NFR-07)
`App.tsx` gives each section **one** line; the `/*` sends every address that starts with it to
the section's file in `client/src/routes/` (React Router calls these *descendant routes*):
```tsx
// App.tsx
<Route path="/dormitories/*" element={<ProtectedRoute section="dormitories"><DormitoryRoutes /></ProtectedRoute>} />

// routes/DormitoryRoutes.tsx
export default function DormitoryRoutes() {
  return (
    <Routes>
      <Route index element={<DormitoriesPage />} />           {/* /dormitories */}
      <Route path=":id" element={<DormitoryDetailPage />} />  {/* /dormitories/3 — relative, no leading / */}
      <Route path="*" element={<NotFoundPage />} />           {/* /dormitories/3/xyz */}
    </Routes>
  )
}
```
- Forget the `/*` in `App.tsx` and only the list works; every detail page is "Page not found".
- Every section file needs its own `path="*"`: `App.tsx` already handed the whole `/dormitories/*`
  to the file, so its own `*` never sees `/dormitories/3/xyz` — without it the page is empty.
- Order inside a file doesn't decide the match: React Router ranks routes, and a fixed word like
  `new` beats a placeholder like `:id`. Still list `new` before `:id` for the reader.
- `?tab=`, `?all=true` and link `state` work as before: the `?…` part isn't route matching.
- Admin: `AdminRoutes.tsx` wraps its tabs in a **pathless** layout route `<Route element={<AdminLayout />}>`
  (draws the frame, adds nothing to the URL); its `*` sits outside the layout.

**Recipe: a new page in a section** — add one line to that section's file, path relative to the
section (`<Route path=":id/book" element={<BookPage />} />` in `InstructionRoutes.tsx`), import the
page there with `../pages/...`. `App.tsx` doesn't change. Add the route to `docs/requirements.md` §10.

**Recipe: a new section** — a routes file in `client/src/routes/`, one line in `App.tsx`
(`path="/x/*"`, `<ProtectedRoute section="x">`), an entry in `SECTION_INFO` (`client/src/sections.ts`,
also add `'x'` to `SectionKey`), a `NavLink` in `Navbar.tsx`. The intro page and the footer link
then work by themselves.

### Logged-out visitors: section intro pages (AUTH-07)
`ProtectedRoute` decides what a guest gets:
```tsx
if (!user) return section ? <SectionIntroPage section={section} /> : <Navigate to="/login" replace />
```
`SectionIntroPage` looks up `SECTION_INFO[section]` (title, description, points) and shows Log in
/ Register. Log in passes the wanted address along —
`<Link to="/login" state={{ from: location.pathname + location.search }}>` — and LoginPage's guard
goes back there after logging in (section 3). Because the guard wraps the whole section line, the
address stays in the browser (`/scholarships/3`) while the intro shows. The texts are in
`client/src/sections.ts`; the footer reads the same object (`Object.values(SECTION_INFO)` keeps the
written order).

### Forms (see RegisterPage / LoginPage)
- Controlled inputs: `value={form.x}` + `onChange={handleChange}`; every input's `name` matches
  a field of the form state, and one handler updates it:
  `setForm((previous) => ({ ...previous, [name]: value }))`.
- Submit: `onSubmit={handleSubmit}` on `<form>`, `event.preventDefault()`, then
  `try { await api.post(...) } catch (err) { setError(err instanceof Error ? err.message : '...') }
  finally { setSubmitting(false) }`. Disable the button while `submitting`.
- Lists that depend on other choices (faculties of the selected university) are calculated
  from state on each render, not stored in state.
- Browser checks (`required`, `type="email"`, `minLength`) are only for convenience; the
  server checks everything again.
- **Confirm password** is compared only in the form (`if (form.password !== form.confirmPassword)`)
  before sending; the server gets just the password (RegisterPage, ResetPasswordPage).
- **One field?** A plain `useState('')` + inline `onChange={(event) => setEmail(event.target.value)}`
  is simpler than a form object (ForgotPasswordPage).
- **React to a specific status code**, not just the message: `ApiError` carries it.
  ```tsx
  import { api, ApiError } from '../../api'   // a normal import: instanceof needs the class
  // in catch:
  if (err instanceof ApiError && err.status === 403) setNeedsVerification(true)
  ```
  (LoginPage shows "Resend verification link" only for 403, not for 401.)
- Extra buttons in or near a form get `type="button"`, otherwise they submit the form.

### Tabs (ProfilePage, StudentLifePage)
Bootstrap draws the tabs (`ul.nav.nav-tabs` > `li.nav-item` > `button.nav-link`, plus `active`
on the open one); **React** decides which panel shows — no Bootstrap JavaScript. The open tab
lives in the URL so a refresh keeps it:
```tsx
const [searchParams, setSearchParams] = useSearchParams()
const activeTab = searchParams.get('tab') === 'password' ? 'password' : 'profile' // unknown → first tab

function selectTab(tab: 'profile' | 'password') {
  setSearchParams(tab === 'profile' ? {} : { tab }, { replace: true }) // replace: no Back-button trail
}
// ...
{activeTab === 'password' && <ChangePasswordForm />}
```
`useSearchParams` is a hook → above any early `return`. A panel that isn't shown is removed, so a
component inside it (e.g. `ChangePasswordForm`) loses its state — the password fields are empty
when you come back. State kept in the page itself (the Edit profile form) survives tab switches.
On small screens StudentLifePage swaps its 5 tabs for a `<select>`; ProfilePage's 2 tabs fit.

**Tabs that are separate pages** (the admin panel): when each tab has its own URL
(`/admin/users`, `/admin/dormitories`), use a **layout route** instead of `?tab=`. The parent
route has children between its tags; the parent's component draws what all tabs share and puts
`<Outlet />` where the open child goes. In `routes/AdminRoutes.tsx` (since NFR-07; `App.tsx` has
`<Route path="/admin/*" element={<ProtectedRoute adminOnly><AdminRoutes /></ProtectedRoute>} />`):
```tsx
<Routes>
  <Route element={<AdminLayout />}>                                   {/* pathless: frame only */}
    <Route index element={<Navigate to="/admin/users" replace />} />  {/* exactly /admin */}
    <Route path="users" element={<AdminUsersPage />} />                {/* no leading / */}
    <Route path="scholarships" element={<AdminScholarshipsPage />} />
  </Route>
  <Route path="*" element={<NotFoundPage />} />
</Routes>
```
The tabs in `AdminLayout` are `<NavLink to=... className="tab-switch-btn">` — NavLink adds `active` by
itself, also on pages below the tab (`/admin/guides/new`). Phones get our `<Dropdown>` (UI-10) whose
value is the section the URL **starts with**
(`SECTIONS.find((section) => pathname.startsWith(section.path))`) — with the exact `pathname`, a
sub-page would match no option. Both are always drawn; CSS shows one: `d-none d-md-grid` on the pill,
`d-md-none` on the dropdown. Both read `SECTIONS`, so a new tab is one line there.

### Recipe: an admin page in the admin panel (ADM-03–07)
1. Write the page in `src/pages/admin/` (e.g. `AdminDormitoriesPage.tsx`). It's shown **inside**
   `AdminLayout`, which already has the `container`, the "Admin" PageHeader and the tabs — so
   the page returns its content directly, wrapped in a Fragment `<>…</>`, no container, no
   PageHeader (see `AdminUsersPage`).
2. In `routes/AdminRoutes.tsx`, add a `<Route>` for your page inside the `AdminLayout` route, and
   for a new tab one line in `SECTIONS` in `AdminLayout.tsx`. Nothing else: `ProtectedRoute adminOnly` on the `/admin/*` line in `App.tsx` already protects every tab.
3. The server routes need `requireAuth, requireAdmin` (see the admin recipe in section 3).
4. Destructive buttons: ask first inside the page (see ADM-06's "Are you sure?" in the card),
   first button `btn-outline-danger`, only the final confirm the filled `btn-danger`.

### Recipe: admin CRUD for a module (copy ADM-03 dormitories, ADM-04 guides or ADM-05 scholarships)
Three finished examples. **ADM-03** is the closer one when the module has numbers or many fields:
`server/src/routes/dormitories.ts` (bottom of the file), `client/src/pages/admin/AdminDormitoriesPage.tsx`,
`client/src/pages/admin/AdminDormitoryFormPage.tsx`. **ADM-04** (text only, plus a category filter):
`server/src/routes/guides.ts`, `client/src/pages/admin/AdminGuidesPage.tsx`,
`client/src/pages/admin/AdminGuideFormPage.tsx`. **ADM-05** (a date and a list of linked rows, see
"Dates and linked rows" below): `server/src/routes/scholarships.ts`,
`client/src/pages/admin/AdminScholarshipsPage.tsx`, `client/src/pages/admin/AdminScholarshipFormPage.tsx`.

**Server** — in the module's own file, next to the students' GETs. If a teammate owns that file,
add your code **at the bottom** (below their routes) so you don't edit the same lines. Shortened
from `routes/dormitories.ts`:
```ts
// One check for create and edit; returns ONLY the fields an admin may set
function readDormInput(body: Record<string, unknown>) {
  const name = requireString(body.name, 'Name')
  const applicationUrl = requireString(body.applicationUrl, 'Application link')
  if (!isWebUrl(applicationUrl)) throw new HttpError(400, 'Application link must start with http:// or https://')
  const pricePerMonth = requireNumber(body.pricePerMonth, 'Price per month')     // "154" or 154
  if (!Number.isInteger(pricePerMonth) || pricePerMonth < 0) throw new HttpError(400, 'Price … whole KM')
  // ... every field the form sends
  return { name, applicationUrl, pricePerMonth /* , ... */ }
}

router.post('/', requireAuth, requireAdmin, async (req, res) => {          // 201 + the new row
  const data = readDormInput(req.body ?? {})
  res.status(201).json(await prisma.dormitory.create({ data }))
})
router.put('/:id', requireAuth, requireAdmin, async (req, res) => {        // 200 + the updated row
  const id = parseId(req.params.id)                                        // 400
  const existing = await prisma.dormitory.findUnique({ where: { id }, select: { id: true } })
  if (!existing) throw new HttpError(404, 'Dormitory not found')           // 404 before the body
  const data = readDormInput(req.body ?? {})                               // 400
  res.json(await prisma.dormitory.update({ where: { id }, data }))
})
router.delete('/:id', requireAuth, requireAdmin, async (req, res) => {    // { message }
  // parseId → findUnique → 404 → prisma.dormitory.delete → res.json({ message: 'Dormitory deleted' })
})
```
- Guards **per route** (never `router.use(requireAuth, requireAdmin)` here — students use the GETs).
- `findUnique` first: Prisma's `update`/`delete` **throw** on a missing row, which would be a 500.
- PUT gets **all** fields again (the form sends everything), so it reuses the same check.
- Fixed lists (categories) need the same list on the server. **Numbers** can arrive as text or as
  numbers: read them with `requireNumber(body.x, 'Field')` (never plain `Number()` — `Number('')`
  is 0, so an empty price would be saved as 0 KM), then check the field's own rule, e.g.
  `Number.isInteger(price) && price >= 0` (NFR-02). ADM-03 also puts coordinates in a box around
  BiH, which catches latitude and longitude swapped.

**Client**
1. `AdminDormitoriesPage.tsx` (the tab): load the list once (`useEffect` + `api.get`), cards in
   `row g-3`, **View / Edit / Delete**, a **New** button (`btn btn-primary`, the one filled
   button). Delete = "Are you sure?" in the card with `confirmingId`; remove the card with
   `setX((previous) => previous.filter(...))`; show a failed delete's error **inside the card**
   (at the top it's off-screen when the admin has scrolled down). Filters on data that is already
   loaded: `.filter(...)` during render, the choice in the URL (`?category=`, `replace: true`).
2. `AdminDormitoryFormPage.tsx`: one form for both. `const { id } = useParams()`,
   `const isEdit = id !== undefined`; edit loads the row first and copies **only** the editable
   fields into the form state. The form state is **all text** (inputs hold text): numbers from the
   database go in with `String(dorm.pricePerMonth)`, and the server's `requireNumber` converts them
   back. Submit: `isEdit ? api.put(...) : api.post(...)`, then
   `navigate('/admin/dormitories', { replace: true, state: { savedTitle: saved.name } })` —
   `replace` so Back doesn't reopen the form; the list shows "… was saved" from
   `useLocation().state` (type it like `LocationState` in CheckEmailPage) — read it **once** into
   `useState` and clear it from the history, see "A message from navigate state" below.
3. `routes/AdminRoutes.tsx`, inside the `AdminLayout` route — **add** new lines, don't type over
   an existing one (a replaced `guides/new` line once broke New guide, and `npm run build` can't
   notice a missing route):
   ```tsx
   <Route path="dormitories" element={<AdminDormitoriesPage />} />
   <Route path="dormitories/new" element={<AdminDormitoryFormPage />} />
   <Route path="dormitories/:id/edit" element={<AdminDormitoryFormPage />} />
   ```
   (a fixed word like `new` wins over `:id`; `ProtectedRoute adminOnly` on `/admin/*` protects all).
4. Add the new client routes to `docs/requirements.md` §10 and the type to `types.ts` if needed.

### Dates and linked rows (ADM-05 form)
- **A day:** `<input type="date">` gives the text `"2027-01-15"`. The server checks it with `readDate`
  and stores the end of that day in Sarajevo: `sarajevoToUtc(day, 23 * 60 + 59)`. For Edit,
  `toDateInput(isoDate)` (`utils/dates.ts`) turns the stored moment back into that text.
- **Many-to-many (scholarship ↔ study programs):** the form keeps only ids (`programIds: [3, 8]`).
  `ProgramPicker` shows them as checkboxes per university: `selected` + `onChange`, like `value` +
  `onChange` on an input, and every change gives a **new** array. On the server `connect` adds links
  (POST) and `set` replaces all of them (PUT), so an unticked program is unlinked. First check that
  every id exists (`count`), because `connect` throws on a missing row, which would be a 500.
- **A checkbox** keeps its answer in `event.target.checked`, not in `value`.

### Number inputs and pasting (ADM-03 form)
`<input type="number">` still gives **text** (`event.target.value` is `"185"`), and it quietly
drops characters it doesn't accept: pasting Google Maps' `43.85636, 18.41309` gave
`43.856361841309`. When people paste a known format, catch the paste and handle it yourself:
```tsx
function handleCoordinatesPaste(event: ClipboardEvent<HTMLInputElement>) {
  const parts = event.clipboardData.getData('text').split(',')
  if (parts.length !== 2) return            // one number: the browser pastes normally
  event.preventDefault()                    // stop the browser's own paste
  setForm((previous) => ({ ...previous, latitude: parts[0].trim(), longitude: parts[1].trim() }))
}
// <input type="number" step="any" ... onPaste={handleCoordinatesPaste} />
```
`step="any"` allows decimals (without it the browser only accepts whole numbers); `step={1}` +
`min`/`max` repeat the server's price rule for a quick message.

### Reloading data when the URL changes (search, Show all)
When a page's data depends on something in the URL (`?search=` on admin users, `?all=true` on
scholarships), load in a `useEffect` with that value as the dependency, and **store the answer
together with the value it was for**:
```tsx
const [result, setResult] = useState<{ search: string; users: AdminUser[]; error: string | null } | null>(null)
useEffect(() => {
  let ignore = false
  api.get<AdminUser[]>(path)
    .then((data) => { if (!ignore) setResult({ search, users: data, error: null }) })
    .catch((err: Error) => { if (!ignore) setResult({ search, users: [], error: err.message }) })
  return () => { ignore = true }   // a newer search started: drop this answer
}, [search])
const current = result !== null && result.search === search ? result : null
const loading = current === null   // calculated, no setLoading(true) needed
```
Put user text into a URL with `encodeURIComponent(search)`. Change the list after an action
with the updater form, e.g. `setResult((previous) => previous && { ...previous, users: previous.users.filter(...) })`
— always a **new** array, never edit the old one.

### Profile pictures: `Avatar` and `AvatarUpload` (AUTH-04)
- **Show** someone's picture: `<Avatar user={person} size={40} />`. It takes anything with
  `firstName`, `lastName`, `avatarUrl` (`Pick<User, ...>`), and shows the initials in a circle
  when `avatarUrl` is `null`. For post owners (INS-03/05), select exactly those three fields of
  the owner on the server.
- **Change** your own picture: `<AvatarUpload />` (Profile page; the welcome page uses
  `<AvatarUpload centered />` — picture above the buttons, all centered). The
  `<input type="file">` is hidden (`d-none`); our themed button opens it with
  `fileInput.current?.click()` — `useRef` gives a handle on the real element. After choosing,
  `event.target.value = ''` so the same file can be chosen again.
- **Welcome page** (`/welcome/photo`): only after the first login of a user without a picture
  (see "After login" in section 3). After an upload the student stays and the button says
  Continue.

### Splitting a page into components
When part of a page has its own fields, messages and request and shares nothing with the rest
(the Change password form), give it its own file in `components/` with its own `useState`s and
render it with one line (`<ChangePasswordForm />`). Keeps the page short enough to explain.

### Profile page notes (AUTH-08)
- The user only stores `studyProgramId`; `findStudyPlace(universities, id)` in ProfilePage walks
  the `/api/universities` tree to get program, faculty and university names.
- Edit profile: university and email are shown **disabled** (not changeable); the faculty
  dropdown lists only the student's own university. The form state is `ProfileForm | null`,
  filled when Edit is clicked (`startEditing`).

### A pop-up window (AUTH-14, `DeleteAccount`)
`<dialog ref={popup} className="popup" onClose={…}>` next to the button that opens it with
`popup.current?.showModal()`. The browser puts it above everything, darkens the page (`::backdrop`), closes it on
Escape and puts the cursor in the first field. `onClose` runs after every way of closing: empty the fields there.
- **After deleting:** `navigate('/login', { state: { message } })` and `startTransition(() => logout())`. React
  Router changes pages in a *transition* (React may do it a moment later). A plain `logout()` would be faster, so
  ProtectedRoute would redirect to `/login` by itself, without the message.

### Remembering something in the browser (UI-12, ticked documents)
`StudentGuideDetailPage` saves the ticks in `localStorage`, which holds only text: `JSON.stringify` when saving,
`JSON.parse` when reading. The key has the user's and the guide's id, so students on one laptop don't share a list.
Only documents that are still in the guide are counted. Use this for small personal things only: it stays in one
browser, and the server never sees it.

### One-time actions when a page opens (StrictMode)
`main.tsx` wraps the app in `<StrictMode>`, which in **development** runs every `useEffect`
twice. Harmless for loading data, wrong for something that may happen only once (using an
email token). Guard it with a ref — see `VerifyEmailPage`:
```tsx
const alreadySent = useRef(false)

useEffect(() => {
  if (!token || alreadySent.current) return
  alreadySent.current = true
  api.post('/auth/verify-email', { token }) // ...then/catch
}, [token])
```
`useRef` keeps a value between renders without re-rendering, and React keeps it through
StrictMode's double run. Tested without the guard: the account got verified, but the second
request failed and the page showed the error. Read query parameters (`?token=`) with
`const [searchParams] = useSearchParams()` and `searchParams.get('token')` (from
`'react-router'`; `null` if missing).

**Blank page with only the background?** A component threw while rendering, so React removed
everything. Open the browser console (Chrome on Mac: ⌥⌘J) — the red error names the problem.
TypeScript doesn't catch all of these (e.g. a `<Route>` placed inside another route's
`element`).

### Recipe: a page that loads data (the pattern every list/detail page uses)
```tsx
import { useEffect, useState } from 'react'
import { api } from '../api'
import type { Dormitory } from '../types'
import Loading from '../components/Loading'
import ErrorMessage from '../components/ErrorMessage'
import EmptyState from '../components/EmptyState'

export default function DormitoriesPage() {
  const [dorms, setDorms] = useState<Dormitory[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    api
      .get<Dormitory[]>('/dormitories')
      .then((data) => setDorms(data))
      .catch((err: Error) => setError(err.message))
      .finally(() => setLoading(false))
  }, [])

  if (loading) return <Loading />

  return (
    <div className="container py-4">
      <h1>Dormitories</h1>
      <ErrorMessage message={error} />
      {!error && dorms.length === 0 && <EmptyState text="No dormitories yet" />}
      <div className="row g-3">
        {dorms.map((dorm) => (
          <div className="col-md-6 col-lg-4" key={dorm.id}>
            {/* card */}
          </div>
        ))}
      </div>
    </div>
  )
}
```
Then: put the page in `src/pages/`, add or replace its line in the section's file in
`src/routes/` (e.g. INS-06's `BookingPage` replaced the `ComingSoonPage` for `:id/book` in
`InstructionRoutes.tsx`), add the type to
`types.ts`. Lists need a `key` (use the database `id`). For a detail page, read the id with
`const { id } = useParams()` from `'react-router'` and use `[id]` as the `useEffect` dependency.

### Home page (UI-01)
`HomePage.tsx` has three parts; the small helpers (`VisitorHero`, `StudentHero`,
`SectionPoints`, `bandContent`) live in the same file.
- **Hero** (`<section className="hero">`): `<SarajevoSkyline />` behind the text, then
  `user ? <StudentHero user={user} /> : <VisitorHero />`. While `useAuth()` is still `loading`
  the page returns `<Loading />`, so a logged-in student never sees the visitor version flash.
  Logged-in students also get `<SectionStack />` next to the greeting (UI-09, see "Card stack").
- **One band per section:** `(Object.keys(SECTION_INFO) as SectionKey[]).map(...)` →
  `<SectionBand number section>{bandContent(key, user !== null)}</SectionBand>`. `bandContent`
  returns the section's points for visitors and a highlight component for students
  (`ClosestDorms`, `GuideHighlights`, `NextDeadlines`, `NewestTutors`). A new section in
  `sections.ts` gets a band automatically; give it a highlight in `bandContent`.
- **Highlights** each load their own data (the recipe below: loading / error / empty) from the
  section's normal endpoint and show the first three (`.slice(0, 3)`): the server already sorts
  them (dorms closest first, scholarships by deadline). `NewestTutors` asks
  `/posts?programId=<the student's program>`; `GuideHighlights` picks one guide per category with
  `GUIDE_CATEGORIES.map(c => guides.find(...)).filter(g => g !== undefined)`.
- **Days left** (`NextDeadlines`): `daysLeft(deadline)` in `utils/dates.ts` sets both dates to
  midnight and rounds, so it counts calendar days and the summer-time change (a 23 h day) doesn't
  make it one short. 0 → "Last day".
- **Skyline animation** (CSS in `index.css`): the SVG paths have `pathLength={1}`, so the whole
  line counts as length 1. `stroke-dasharray: 1 1` + `stroke-dashoffset` animated from 1 to 0
  draws it; a second path (`.skyline-glow`, a short dash with `drop-shadow`) is the glowing tip.
  `forwards` keeps the finished drawing; "Reduce motion" shows it finished, without the glow.
  On phones the drawing is wider than the screen (`.hero` has `overflow: hidden`) and starts
  near Sebilj.

### Tilt cards (UI-06)
`<Tilt className="card h-100">…</Tilt>` takes the place of a card's own `<div>`.
- **Two boxes:** the outer one stays still and measures the mouse, only the inner one turns. If the
  same box did both, its size would change while turning and the card would shake at its edges.
- `getBoundingClientRect()` gives the box's position; the mouse position becomes −1…1 (0 = middle),
  times `MAX_ANGLE` (6°). JavaScript only sets `--tilt-x` / `--tilt-y`; `.tilt` in `index.css` turns the
  card (`perspective` + `rotateX` / `rotateY`) and makes it smooth.
- `useRef`, not `useState`: the mouse moves many times a second, and state would re-render the card
  every time. Touch is ignored (`pointerType !== 'mouse'`).
- Not for forms and maps: they shouldn't move while someone types or drags.
- **`flat`:** a card where a text box can open gets e.g. `flat={decliningId === request.id}`. While it's true
  the mouse is ignored and the class `tilt-flat` (`transform: none`) lays the card down. It stands below
  `.tilt` in `index.css`, because both rules are equally strong and the later one wins.

### Scroll reveal (UI-07)
Three parts: the hook `useReveal(ref)` says if the element has been scrolled into view, `Reveal` / `Tilt`
put the class `waiting` on it until then, and `index.css` hides and animates.
- **`IntersectionObserver`** (built into the browser) calls us when the element enters the window, so no
  positions are calculated on scroll. After the first time it's disconnected: nothing hides again.
- **`.reveal-list`** animates its children one after the other (`nth-child` delays of 0.12 s);
  **`.reveal-card`** (set by `Tilt`) animates the element itself, left to right in a row.
- **A list in a list:** `.reveal-list > .reveal-list` doesn't move itself, only its children do.
  `reveal-later` (0.45 s) and `reveal-last` (0.9 s) make it start after the rest.
- **At the top of a page** the class alone is enough; further down use `<Reveal>`, or the animation
  is over before anyone sees it. Content that loads later is animated when it appears.
- **Why the card fades itself:** while a box around a glass card is half transparent, the browser
  can't blur the page behind the card, so the glass would jump at the end.
- **`translate` for the reveal, `transform` for the tilt:** two separate CSS properties, so they
  don't overwrite each other.
- **Tab key:** a link that gets the focus must be visible even if it's still `waiting`, so there is a
  `:focus-within` rule. "Reduce motion" shows everything at once.
- The order of the rules in that section matters: some are equally strong and the later one wins.

### Card stack (UI-09)
`SectionStack` draws one link per entry in `SECTION_INFO`; a new section needs only a drawing in
`SectionIcon`. Everything else is CSS (`.section-stack`, `.stack-card`).
- **Phones:** a column; a negative `margin-top` pulls every card over the one before it. All titles
  stay visible, because a phone has no hover.
- **From 768 px:** a row with a negative `margin-left`; `nth-child` gives each card its angle.
  `--stack-step` = how much of a card you see, `--stack-width` = its width.
- **Hover / Tab:** the card straightens, rises and shows its text; `~` moves all cards after it aside.
- **No flicker:** the open card gets an invisible frame (`::after`). Without it the card's edge
  moves away from under the mouse, it closes, and opens again.
- **Clear glass:** only `blur(2px)` (other cards have 24px), so the skyline shows through.
  `--brucos-stack-glass` = how solid the glass is, `-gloss` = the band of light, `-edge` = the bright line.

### Small one-card pages: `CenteredCard` and `StatusIcon` (UI-03)
Login, register, check email, verify email, forgot / reset password, welcome photo, 404 and
Coming soon all use one component, so they have the same width and header:
```tsx
<CenteredCard
  title="Check your inbox"
  icon={<StatusIcon name="mail" />}               // optional; any ReactNode (404 passes a big "404")
  subtitle={<>We sent a link to <strong className="text-body">{email}</strong>.</>}  // optional
  footer={<>No account yet? <Link to="/register">Register</Link></>}               // optional
>
  …the form, text or buttons (children)…
</CenteredCard>
```
- `CenteredCard` has the `container`, the column (`col-sm-10 col-md-8 col-lg-6 col-xl-5`) and
  the `h1`, so these pages have **no** PageHeader (design rules). `subtitle` and `footer` are
  `ReactNode`, so they can hold bold text or a `<Link>`; `{footer && …}` draws nothing (not even
  the divider) when it's `undefined`.
- **Several screens on one page** (VerifyEmailPage, ForgotPasswordPage, ResetPasswordPage): one
  `if (…) return <CenteredCard …>` per screen, the form last — easier to read than `? :` inside
  one card.
- **`StatusIcon`** draws an inline SVG (`viewBox="0 0 56 56"`, `aria-hidden`): a ring, then
  the inside — `mail` (envelope, then flap), `check` (tick), `alert` ("!" line, then the dot
  pops in, then the whole icon shakes once: class `status-icon-alert`), `wait` (three dots that
  keep pulsing). The `name` type is a union (`'mail' | 'check' | 'alert' | 'wait'`), so a typo
  fails the build.
- **How it draws:** every line has `pathLength={1}` and the class `icon-line`; the CSS sets
  `stroke-dasharray: 1 1` and animates `stroke-dashoffset` from 1 (hidden) to 0 (drawn) — the
  skyline's trick. `icon-mark` / `icon-mark-2` delay the inside until the ring is (almost) done;
  `both` keeps a part hidden during its delay.
- **A new icon:** add its name to the union, add its `<path className="icon-line icon-mark" …
  pathLength={1} />` under `{name === '…' && …}`. Lines need no new CSS; anything else (a filled
  dot, a shake) gets a rule in the UI-03 section of `index.css` **and** a line in its
  reduce-motion rule, with the same selector.

### Navbar on phones: the menu is React state
Bootstrap's `data-bs-toggle="collapse"` opened the menu by adding the `show` class itself, and
nothing took it away when a React Router link changed the page (no reload), so the menu stayed
open. Now `Navbar.tsx` owns it:
```tsx
const [menuOpen, setMenuOpen] = useState(false)
function closeMenu() { setMenuOpen(false) }

<button className="navbar-toggler" aria-controls="mainNav" aria-expanded={menuOpen}
  onClick={() => setMenuOpen(!menuOpen)}>…</button>
<div className={menuOpen ? 'collapse navbar-collapse show' : 'collapse navbar-collapse'} id="mainNav">
  <NavLink to="/dormitories" onClick={closeMenu}>…</NavLink>
```
**A new link in the navbar needs `onClick={closeMenu}`** (the logo and Log out have it too; the
theme toggle doesn't, so the menu stays open while switching). No `data-bs-*` attributes on the
toggler, or Bootstrap's JS and React would both toggle it. From 992 px (`navbar-expand-lg`) the
links always show, whatever `menuOpen` is.

**The slide (UI-04)** is only CSS: below 992 px the collapse box is a grid whose one row grows from
`0fr` (no height) to `1fr` (as high as the menu) when React adds `show`. A height of `auto` can't be
animated, a grid row can. Both lists sit in one `<div className="navbar-menu">`, because the grid
needs a single item. `visibility: hidden` keeps the Tab key out of the closed menu.

**The links in the middle (UI-04):** from 992 px the collapse box and `.navbar-menu` get
`display: contents`, so they don't count for the layout, and the logo, the links and the account are
three items in one row. Logo and account have `flex: 1 1 0` (equal shares of the free space), which
leaves the links in the exact middle.

### A message from navigate state ("… was saved")
`navigate(path, { state })` stores `state` in the browser's **history entry**, not in React, so
a page refresh gives it back and the message would show again forever. The admin Dormitories and
Guides tabs read it once and then clear the entry:
```tsx
const location = useLocation()
const navigate = useNavigate()
const [savedName] = useState((location.state as LocationState)?.savedName) // first value only

useEffect(() => {
  if (location.state) {
    navigate(location.pathname + location.search, { replace: true, state: null })
  }
}, [location.state, location.pathname, location.search, navigate])
```
`useState` keeps the first value, so the message stays on screen after `location.state` becomes
`null`. `replace` swaps the entry (Back doesn't land on the same page twice); `location.search`
keeps `?category=`. The effect runs again once `state` is `null` and does nothing, so no loop.
List every value the effect uses in its dependencies — with `[]` oxlint warns
(`react-hooks/exhaustive-deps`). `CheckEmailPage` and `LoginPage`'s `from` still keep their state
on purpose.

## 6. Design and theme
- **All colors live in `client/src/index.css`.** Two blocks define the same `--brucos-*`
  variables: `:root, [data-bs-theme='light']` and `[data-bs-theme='dark']`. Each block also
  points Bootstrap's variables (`--bs-body-bg`, `--bs-primary`, `--bs-secondary-color`, link
  colors…) at ours, so Bootstrap classes follow the palette.
- **Dark mode** = the attribute `<html data-bs-theme="dark">`. `theme/theme.ts` sets it
  (`applyTheme`) and remembers the choice in localStorage (`brucos_theme`); without a saved
  choice it follows the computer's setting. `main.tsx` applies it before React renders (no
  white flash); `ThemeToggle` in the navbar switches it with `switchTheme`.
- **The theme fade** (UI-04): `switchTheme` hands `applyTheme` to `document.startViewTransition`. The
  browser takes a picture of the old page, runs the function and fades the picture into the new page
  (0.5 s, `::view-transition-old/new(root)` in `index.css`). Without that feature it just switches.
  The theme button has its own `view-transition-name`, so it's not part of the fade. It always holds
  both icons; CSS shows one and turns the other away, depending on `data-bs-theme`.
- **Navbar** (UI-04): `.navbar.glass` is a pill: a bit narrower than the page, `top: 0.75rem` with
  `sticky-top`, round ends. It gives `--brucos-glass` a denser value (`--brucos-nav-glass`) only for
  itself.
- **Buttons** (UI-05) need their own rules because Bootstrap's button colors are fixed in its CSS;
  they set `--bs-btn-*` variables. The main button uses `--brucos-btn` / `--brucos-btn-text` (navy with
  white text; white with black text in dark mode), all outline buttons `--brucos-btn-soft*` (white with
  black text; see-through in dark mode), `btn-outline-danger` adds the red `--brucos-danger`.
  Every kind stores its glow color in `--btn-glow`, so one hover rule (rise 2 px + `box-shadow`) works
  for all. It's inside `@media (hover: hover)`: on a phone the hover look would stay on after a tap.
- **Logo** (UI-08): `<Logo />` always contains both images (`public/images/logo/`), and CSS hides the
  wrong one by `data-bs-theme`, so it swaps with the theme without any React code. Only the height is
  set (`.logo`, `.logo-footer`, `.logo-hero`). The icon in the browser tab follows the browser's own light
  or dark mode (`media="(prefers-color-scheme: …)"` in `index.html`), not our theme button.
- **Fonts:** Oswald (`'Oswald Variable'`) for `h1`–`h6`, `.h1`–`.h6`, `.display-3`, `.display-5`
  and `.navbar-brand`; Manrope (`'Manrope Variable'`) for everything else (`body`). Both come from
  npm (`@fontsource-variable/...`, imported in `main.tsx`), so no request to Google Fonts.
- **Glass** (`.glass` and every `.card`): see-through color + `backdrop-filter: blur(24px)
  saturate(180%)` + a sheen gradient + `inset` top-edge highlight + soft shadow, rounded
  `1.5rem`. Glass only looks like glass when something colorful is behind it — that's the job
  of `AnimatedBackground`.
- **`.avatar`** (index.css): circle with `object-fit: cover` (photos fill it without
  stretching) and the initials on `--brucos-primary`. `background-clip: padding-box` keeps that
  blue out of the semi-transparent ring (it showed in dark mode). `Avatar` sets only the size
  inline — the one exception to "no inline styles" (`Tilt` sets two angles from JavaScript, no colors).
- **Footer** (UI-02): `.footer.glass` keeps only the **top** border and casts its shadow upwards
  (the mirror of `.navbar.glass`); `.footer ul a` makes the
  section links muted grey with the brand color on hover — through `--brucos-*` variables, so dark
  mode needs nothing extra. It sits at the window's bottom via the `App.tsx` column (section 5).
- **Home page classes** (UI-01): `.eyebrow` (small uppercase muted label above a title),
  `.step-number` (filled circle with a number), `.check-circle` (outlined circle for the visitor
  points), `.hero` (relative, `overflow: hidden`, `min-height: 30rem`), `.skyline`,
  `.skyline-line`, `.skyline-glow` + their keyframes, `.band.glass` (a full-width glass band: top
  and bottom border only, no shadow), `.guide-logo-sm`, `.deadline-date`. Colour of the drawing:
  `--brucos-skyline` (in both mode blocks, kept faint so it never competes with the text).
- **Status icon classes** (UI-03, end of `index.css`, before the Booking section): `.status-icon`
  (block, 3.5 rem, centered, `color: var(--brucos-primary)`), `.icon-line` (no fill,
  `stroke: currentColor`, round ends, the draw animation), `.icon-mark` / `.icon-mark-2` (delays),
  `.icon-dot` (pops in; `transform-box: fill-box` + `transform-origin: center` so it grows from
  its own middle, not from the drawing's corner), `.status-icon-alert` (one shake),
  `.icon-wait` / `-2` / `-3` (pulsing dots, `infinite`). Keyframes: `icon-draw`, `icon-pop`,
  `icon-shake`, `icon-wait`. "Reduce motion": no animation, the icon shows finished.
- **Animated background:** three `.cloud` divs (radial gradients) in a fixed layer behind the
  page (`z-index: -1`, `pointer-events: none`), each moved by a `@keyframes` animation on
  `transform` only (GPU, cheap), 26/32/38 s, `alternate`. Turned off for users with
  "Reduce motion" (`@media (prefers-reduced-motion: reduce)`).

### Recipe: a new page that looks right
```tsx
import PageHeader from '../components/PageHeader'
import Tilt from '../components/Tilt'

export default function ScholarshipsPage() {
  return (
    <div className="container py-4">
      <PageHeader
        title="Scholarships"
        subtitle="For your study program"
        actions={<button className="btn btn-outline-primary">Show all</button>}
      />
      <div className="row g-3">
        <div className="col-md-6 col-lg-4">
          <Tilt className="card h-100">
            <div className="card-body">…</div>
          </Tilt>
        </div>
      </div>
    </div>
  )
}
```
`PageHeader` and `Tilt` bring the scroll reveal with them. Then look at it in light **and** dark mode and at phone width. A **small one-card page** (a
message, a short form) uses `<CenteredCard>` instead of this (see "Small one-card pages" in
section 5).

## 7. TypeScript habits in this project
- Props: `type Props = { title: string; reqIds?: string }` (`?` = optional).
- Type-only imports: `import type { User } from '../types'` (required by `verbatimModuleSyntax`).
- Unused parameter: prefix with `_` (`_req`).
- Narrowing: after `if (!x) throw …` or `if (err instanceof HttpError)`, TypeScript knows more.
  It does **not** carry that into a function that runs later (a click handler declared in the
  component): `startEditing` needs its own `if (!user || !studyPlace) return`.
- `!` ("this isn't null") only when truly certain — e.g. `getElementById('root')!`.
- Errors show as red underlines in VS Code; `npm run typecheck` (server) and `npm run build`
  (client) check the whole project.
