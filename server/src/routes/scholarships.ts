import { Router } from 'express'
import prisma from '../prisma'
import { requireAuth } from '../middleware/auth'
import { HttpError } from '../middleware/errors'

const router = Router()

// SCH-01, SCH-02: scholarships for the cards on /scholarships.
// Default: the ones linked to the user's study program + the ones open to all programs.
// With ?all=true ("Show all" switch): every scholarship.
router.get('/', requireAuth, async (req, res) => {
  if (!req.user) {
    throw new HttpError(401, 'Please log in')
  }

  // 1. Did the page ask for all of them?
  const showAll = req.query.all === 'true'

  // 2. The token only has the user's id and role, so get the study program from the database
  const me = await prisma.user.findUnique({
    where: { id: req.user.id },
    select: { studyProgramId: true },
  })
  if (!me) {
    throw new HttpError(401, 'Please log in')
  }

  // 3. Ask the database, with or without the filter
  const scholarships = await prisma.scholarship.findMany({
    where: showAll
      ? {}
      : {
          OR: [
            { openToAll: true },
            { programs: { some: { id: me.studyProgramId } } },
          ],
        },
    orderBy: { name: 'asc' },
  })

  res.json(scholarships)
})

export default router
