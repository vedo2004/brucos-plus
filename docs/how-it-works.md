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
  then one `app.use('/api/<module>', <module>Routes)` per module, then `notFound` (404) and
  `errorHandler` **last** — order matters.
- **Middleware** = a function `(req, res, next)` that runs before a route. It either answers
  (and stops) or calls `next()`. Later: `requireAuth` (sets `req.user` from the JWT) and
  `requireAdmin` (403 for students), e.g. `router.post('/', requireAuth, requireAdmin, handler)`.
- **Errors:** `throw new HttpError(404, 'Dormitory not found')` anywhere in a route. Express 5
  sends it to `errorHandler`, which answers `{ error }`. Any other thrown error is a bug: it's
  logged in the server terminal and the user only sees "Something went wrong" (500).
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

## 3. Database (Prisma)
- `prisma/schema.prisma` describes every table. A **relation** has a real `…Id` column plus a
  `@relation(...)` line on the "belongs to" side, and a list (`Faculty[]`) on the other side.
  `@unique` on a foreign key makes it one-to-one (Rating ↔ Appointment). Lists on both sides
  with no `…Id` make many-to-many (Scholarship ↔ StudyProgram).
- Queries: `findMany`, `findUnique` (by id / unique field), `findFirst`, `create`, `update`,
  `delete`, `count`. Use `include` to bring related rows, `where` to filter, `orderBy` to sort,
  `select` to pick fields (e.g. never send `passwordHash` to the client).
- `findUnique` / `findFirst` return `null` when nothing matches — TypeScript makes you handle it.

### Recipe: change the schema
1. Edit `prisma/schema.prisma`, run `npx prisma format`.
2. `npx prisma migrate dev --name what_changed` → creates a migration, updates the DB,
   regenerates the client in `src/generated/prisma`.
3. Update `prisma/seed.ts` if needed; `npx prisma db seed`.
4. Commit the new `prisma/migrations/...` folder. Teammates run `npx prisma migrate dev`
   after pulling.

## 4. Frontend
- `main.tsx` wraps the app: `BrowserRouter` (routing) → `AuthProvider` (logged-in user) → `App`.
- `App.tsx` lists every route. `<Navbar />` is outside `<Routes>`, so it's on every page.
  Protected pages: `<ProtectedRoute>…</ProtectedRoute>`; admin pages: `<ProtectedRoute adminOnly>`.
- `api.ts` is the **only** place that calls `fetch`: `api.get<Type>('/path')`,
  `api.post<Type>('/path', body)`. It adds the token and throws `ApiError` with the server's
  message. The `<Type>` is a generic: you tell it what comes back, and TypeScript checks the rest.
- `useAuth()` gives `{ user, loading, saveLogin, logout }` anywhere. After a successful login,
  call `saveLogin(token, user)`; the Navbar updates by itself.
- `types.ts` holds types for backend data. When a route's response changes, change its type.
- Styling: Bootstrap classes only (`container`, `row`/`col-md-6`, `card`, `btn btn-primary`,
  `alert alert-danger`, spacing like `py-5`, `mb-3`, `me-2`).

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
Then: put the page in `src/pages/`, replace its `ComingSoonPage` in `App.tsx`, add the type to
`types.ts`. Lists need a `key` (use the database `id`). For a detail page, read the id with
`const { id } = useParams()` from `'react-router'` and use `[id]` as the `useEffect` dependency.

## 5. TypeScript habits in this project
- Props: `type Props = { title: string; reqIds?: string }` (`?` = optional).
- Type-only imports: `import type { User } from '../types'` (required by `verbatimModuleSyntax`).
- Unused parameter: prefix with `_` (`_req`).
- Narrowing: after `if (!x) throw …` or `if (err instanceof HttpError)`, TypeScript knows more.
- `!` ("this isn't null") only when truly certain — e.g. `getElementById('root')!`.
- Errors show as red underlines in VS Code; `npm run typecheck` (server) and `npm run build`
  (client) check the whole project.
