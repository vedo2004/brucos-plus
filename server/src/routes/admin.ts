import { Router } from 'express'
import prisma from '../prisma'
import { requireAdmin, requireAuth } from '../middleware/auth'
import { HttpError } from '../middleware/errors'
import { parseId } from '../utils/validation'
import { deleteAvatarFile } from '../utils/avatars'

const router = Router()

// ADM-02: every route in this file is admin-only.
// router.use runs both checks before any route below, so no admin route can forget them.
router.use(requireAuth, requireAdmin)

// ADM-06: list all users, or search them by name or email (?search=ana kovac)
router.get('/users', async (req, res) => {
  // 1. Read the search text. Anything that isn't text (missing, or sent twice) counts as empty.
  const search = typeof req.query.search === 'string' ? req.query.search.trim() : ''

  // 2. Split it into words: "ana kovac" → ['ana', 'kovac']. Empty search → no words.
  const words = search.split(' ').filter((word) => word !== '')

  // 3. Every word must appear in the first name, last name or email (case doesn't matter).
  //    With no words, AND is empty, so every user matches.
  const users = await prisma.user.findMany({
    where: {
      AND: words.map((word) => ({
        OR: [
          { firstName: { contains: word, mode: 'insensitive' } },
          { lastName: { contains: word, mode: 'insensitive' } },
          { email: { contains: word, mode: 'insensitive' } },
        ],
      })),
    },
    // 4. Only what the admin table shows (never passwordHash)
    select: {
      id: true,
      firstName: true,
      lastName: true,
      email: true,
      role: true,
      emailVerified: true,
      createdAt: true,
      studyProgram: {
        select: {
          name: true,
          faculty: { select: { university: { select: { name: true } } } },
        },
      },
    },
    orderBy: [{ lastName: 'asc' }, { firstName: 'asc' }],
  })

  res.json(users)
})

// ADM-06: delete a user. The database also deletes everything that belongs to them
// (their posts, appointments, ratings and email tokens) because of onDelete: Cascade.
router.delete('/users/:id', async (req, res) => {
  // 1. Read the id from the URL (/api/admin/users/7 → 7); a bad id answers 400
  const id = parseId(req.params.id)

  // 2. Does this user exist?
  const user = await prisma.user.findUnique({
    where: { id },
    select: { role: true, avatarUrl: true},
  })
  if (!user) {
    throw new HttpError(404, 'User not found')
  }

  // 3. Admin accounts can't be deleted (ADM-01: they only come from the seed).
  //    This also stops an admin from deleting their own account.
  if (user.role === 'ADMIN') {
    throw new HttpError(403, 'Admin accounts cannot be deleted')
  }

  // 4. Delete the user (and, through the cascade, everything that belongs to them)
  await prisma.user.delete({ where: { id } })

  // 5. Delete their profile picture file from server/uploads (the database can't do that).
  //    After the delete: if it failed, the user still exists and still needs the picture.
  await deleteAvatarFile(user.avatarUrl)

  res.json({ message: 'User deleted' })
})


// ADM-07: every instruction post, newest first, or search them (?search=python amina).
// Not GET /api/posts: that one hides paused posts and the admin's own. Deleting uses
// DELETE /api/posts/:id, which already lets admins through.
router.get('/posts', async (req, res) => {
  // 1. The search text, split into words (same as /users above)
  const search = typeof req.query.search === 'string' ? req.query.search.trim() : ''
  const words = search.split(' ').filter((word) => word !== '')

  // 2. Every word must appear in the title, the course or the owner's name
  const posts = await prisma.lecturePost.findMany({
    where: {
      AND: words.map((word) => ({
        OR: [
          { title: { contains: word, mode: 'insensitive' } },
          { course: { contains: word, mode: 'insensitive' } },
          { owner: { firstName: { contains: word, mode: 'insensitive' } } },
          { owner: { lastName: { contains: word, mode: 'insensitive' } } },
        ],
      })),
    },
    orderBy: { createdAt: 'desc' },
    include: {
      studyProgram: { select: { name: true } },
      owner: { select: { id: true, firstName: true, lastName: true, avatarUrl: true } },
    },
  })

  res.json(posts)
})

export default router