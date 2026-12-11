import { Router } from 'express'
import prisma from '../prisma'
import { requireAdmin, requireAuth } from '../middleware/auth'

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

export default router