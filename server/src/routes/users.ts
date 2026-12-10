import { Router } from 'express'
import prisma from '../prisma'
import { HttpError } from '../middleware/errors'
import { requireAuth } from '../middleware/auth'
import { emailMatchesDomain, optionalString, requireString } from '../utils/validation'
import { publicUserFields } from '../utils/users'

const router = Router()

// AUTH-08: edit my profile. Email is not editable, so it isn't read from the body.
router.put('/me', requireAuth, async (req, res) => {
  if (!req.user) {
    throw new HttpError(401, 'Please log in')
  }

  const body = req.body ?? {}
  const firstName = requireString(body.firstName, 'First name')
  const lastName = requireString(body.lastName, 'Last name')
  const placeOfBirth = optionalString(body.placeOfBirth)
  const studyProgramId = Number(body.studyProgramId)

  if (!Number.isInteger(studyProgramId)) {
    throw new HttpError(400, 'Study program is required')
  }

  const program = await prisma.studyProgram.findUnique({
    where: { id: studyProgramId },
    include: { faculty: { include: { university: true } } },
  })
  if (!program) {
    throw new HttpError(400, 'Study program not found')
  }

  const me = await prisma.user.findUnique({ where: { id: req.user.id } })
  if (!me) {
    throw new HttpError(401, 'Please log in')
  }

  // AUTH-02 still holds: the new program must be at the university of the student's email
  if (!emailMatchesDomain(me.email, program.faculty.university.emailDomain)) {
    throw new HttpError(400, 'Choose a study program at your own university')
  }

  const user = await prisma.user.update({
    where: { id: req.user.id },
    data: { firstName, lastName, placeOfBirth, studyProgramId },
    select: publicUserFields,
  })

  res.json({ user })
})

export default router