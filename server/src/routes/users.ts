import { Router } from 'express'
import bcrypt from 'bcrypt'
import prisma from '../prisma'
import { HttpError } from '../middleware/errors'
import { requireAuth } from '../middleware/auth'
import { emailMatchesDomain, isStrongPassword, optionalString, requireString } from '../utils/validation'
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

// AUTH-09: change my password. The current password proves it's really the student.
router.put('/me/password', requireAuth, async (req, res) => {
  if (!req.user) {
    throw new HttpError(401, 'Please log in')
  }

  const body = req.body ?? {}
  const currentPassword = body.currentPassword
  const newPassword = body.newPassword

  if (typeof currentPassword !== 'string' || currentPassword === '') {
    throw new HttpError(400, 'Current password is required')
  }

  const me = await prisma.user.findUnique({ where: { id: req.user.id } })
  if (!me) {
    throw new HttpError(401, 'Please log in')
  }

  const currentCorrect = await bcrypt.compare(currentPassword, me.passwordHash)
  if (!currentCorrect) {
    throw new HttpError(400, 'Current password is incorrect')
  }

  // AUTH-03: same rule and message as register and reset
  if (typeof newPassword !== 'string' || !isStrongPassword(newPassword)) {
    throw new HttpError(400, 'Password must have at least 8 characters, including a letter and a number')
  }

  const passwordHash = await bcrypt.hash(newPassword, 10)
  await prisma.user.update({ where: { id: me.id }, data: { passwordHash } })

  res.json({ message: 'Your password has been changed.' })
})

export default router