import { Router } from 'express'
import prisma from '../prisma'
import { requireAuth } from '../middleware/auth'
import { HttpError } from '../middleware/errors'
import { parseId } from '../utils/validation'

const router = Router()

// SCH-01, SCH-02, SCH-04: scholarships for the cards on /scholarships.
// Default: the ones linked to the user's study program + the ones open to all programs.
// With ?all=true ("Show all" switch): every scholarship.
// Order (SCH-04): open ones first, nearest deadline at the top; closed ones last, most recently closed first.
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

  // 3. Ask the database, with or without the filter, earliest deadline first
  const scholarships = await prisma.scholarship.findMany({
    where: showAll
      ? {}
      : {
          OR: [
            { openToAll: true },
            { programs: { some: { id: me.studyProgramId } } },
          ],
        },
    orderBy: [{ deadline: 'asc' }, { name: 'asc' }],
  })

  // 4. Split into open and closed (SCH-04). The deadline is 23:59 on the last day,
  //    so a scholarship stays open for that whole day.
  const now = new Date()
  const open = scholarships.filter((s) => s.deadline >= now)
  const closed = scholarships.filter((s) => s.deadline < now).reverse()

  // 5. Open ones first (nearest deadline at the top), then closed ones
  res.json([...open, ...closed])
})

// SCH-03: one scholarship for the detail page (full description + eligibility rules)
router.get('/:id', requireAuth, async (req, res) => {
  // 1. Read the id from the URL (/api/scholarships/3 → 3); a bad id answers 400
  const id = parseId(req.params.id)

  // 2. Ask the database for the scholarship with that id
  const scholarship = await prisma.scholarship.findUnique({
    where: { id },
  })

  // 3. No scholarship with that id → 404
  if (!scholarship) {
    throw new HttpError(404, 'Scholarship not found')
  }

  // 4. Send it as JSON
  res.json(scholarship)
})

export default router
