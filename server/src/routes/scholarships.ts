import { Router } from 'express'
import prisma from '../prisma'
import { requireAuth, requireAdmin } from '../middleware/auth'
import { HttpError } from '../middleware/errors'
import { parseId, isWebUrl, optionalBoolean, requireString } from '../utils/validation'
import { readDate, sarajevoToUtc } from '../utils/time'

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
    include: { programs: { select: { id: true, name: true } } }, // ADM-05: the edit form needs them
  })

  // 3. No scholarship with that id → 404
  if (!scholarship) {
    throw new HttpError(404, 'Scholarship not found')
  }

  // 4. Send it as JSON
  res.json(scholarship)
})

// ADM-05: read and check a scholarship sent by the admin form, for POST (create) and PUT (edit).
// Returns the fields to save and, separately, the ids of the study programs it is for.
function readScholarshipInput(body: Record<string, unknown>) {
  const name = requireString(body.name, 'Name')
  const provider = requireString(body.provider, 'Provider')
  const shortDescription = requireString(body.shortDescription, 'Short description')
  const description = requireString(body.description, 'Description')
  const eligibility = requireString(body.eligibility, 'Who can apply')
  const amount = requireString(body.amount, 'Amount')

  // The form sends a day ("2027-01-15"). It stays open that whole day: until 23:59 in Sarajevo.
  const day = readDate(requireString(body.deadline, 'Deadline'))
  const deadline = sarajevoToUtc(day, 23 * 60 + 59)

  const applicationUrl = requireString(body.applicationUrl, 'Application link')
  if (!isWebUrl(applicationUrl)) {
    throw new HttpError(400, 'Application link must start with http:// or https://')
  }

  // Open to all programs → no list needed. Otherwise at least one program.
  const openToAll = optionalBoolean(body.openToAll, 'Open to all programs')
  const programIds = openToAll ? [] : readProgramIds(body.programIds)

  const data = { name, provider, shortDescription, description, eligibility, amount, deadline, applicationUrl, openToAll }
  return { data, programIds }
}

// ADM-05: the chosen programs' ids, e.g. [3, 8]. A Set drops ids that were sent twice.
function readProgramIds(value: unknown): number[] {
  if (!Array.isArray(value) || value.length === 0) {
    throw new HttpError(400, 'Choose at least one study program, or open it to all programs')
  }
  return [...new Set(value.map(parseId))]
}

// ADM-05: do all these programs exist? Otherwise Prisma's connect would fail with a 500.
async function checkProgramsExist(ids: number[]): Promise<void> {
  const found = await prisma.studyProgram.count({ where: { id: { in: ids } } })
  if (found !== ids.length) {
    throw new HttpError(400, 'One of the study programs does not exist')
  }
}

// ADM-05: create a scholarship (admins only)
router.post('/', requireAuth, requireAdmin, async (req, res) => {
  const { data, programIds } = readScholarshipInput(req.body ?? {})
  await checkProgramsExist(programIds)

  // connect = link the new scholarship to programs that already exist
  const scholarship = await prisma.scholarship.create({
    data: { ...data, programs: { connect: programIds.map((id) => ({ id })) } },
  })
  res.status(201).json(scholarship)
})

// ADM-05: edit a scholarship (admins only). The form sends every field again.
router.put('/:id', requireAuth, requireAdmin, async (req, res) => {
  const id = parseId(req.params.id)

  // It may have been deleted in another tab
  const existing = await prisma.scholarship.findUnique({ where: { id }, select: { id: true } })
  if (!existing) {
    throw new HttpError(404, 'Scholarship not found')
  }

  const { data, programIds } = readScholarshipInput(req.body ?? {})
  await checkProgramsExist(programIds)

  // set = replace the whole list: programs that aren't in it any more are unlinked
  const scholarship = await prisma.scholarship.update({
    where: { id },
    data: { ...data, programs: { set: programIds.map((programId) => ({ id: programId })) } },
  })
  res.json(scholarship)
})

// ADM-05: delete a scholarship (admins only). Its links to programs go too, the programs stay.
router.delete('/:id', requireAuth, requireAdmin, async (req, res) => {
  const id = parseId(req.params.id)

  const existing = await prisma.scholarship.findUnique({ where: { id }, select: { id: true } })
  if (!existing) {
    throw new HttpError(404, 'Scholarship not found')
  }

  await prisma.scholarship.delete({ where: { id } })
  res.json({ message: 'Scholarship deleted' })
})

export default router