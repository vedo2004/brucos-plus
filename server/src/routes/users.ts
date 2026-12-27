import path from 'node:path'
import { writeFile } from 'node:fs/promises'
import { Router } from 'express'
import bcrypt from 'bcrypt'
import multer from 'multer'
import prisma from '../prisma'
import { HttpError } from '../middleware/errors'
import { requireAuth } from '../middleware/auth'
import { emailMatchesDomain, isStrongPassword, optionalString, requireString } from '../utils/validation'
import { publicUserFields } from '../utils/users'
import { deleteAvatarFile, pictureExtension } from '../utils/avatars'
import { MAX_AVATAR_BYTES, UPLOADS_DIR } from '../config'

const router = Router()

// AUTH-04: multer reads one uploaded file into memory (req.file.buffer), at most 2 MB.
// Nothing is saved to disk here; the route does that itself after checking the file.
const avatarUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_AVATAR_BYTES },
})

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

// AUTH-04: upload or replace my profile picture (form field "avatar", JPG or PNG, max 2 MB).
// requireAuth runs first, so a request without a valid token never gets its file read.
router.post('/me/avatar', requireAuth, avatarUpload.single('avatar'), async (req, res) => {
  if (!req.user) {
    throw new HttpError(401, 'Please log in')
  }

  // 1. A file must have been sent
  if (!req.file) {
    throw new HttpError(400, 'Choose a picture to upload')
  }

  // 2. Is it really a JPG or PNG? Decided by the file's first bytes, not by its name
  const extension = pictureExtension(req.file.buffer)
  if (!extension) {
    throw new HttpError(400, 'The picture must be a JPG or PNG file')
  }

  // 3. Remember the old picture (if any) before changing it
  const me = await prisma.user.findUnique({
    where: { id: req.user.id },
    select: { avatarUrl: true },
  })
  if (!me) {
    throw new HttpError(401, 'Please log in')
  }

  // 4. Save the file under our own new name: user id + time, so every upload has a new URL
  const fileName = `avatar-${req.user.id}-${Date.now()}.${extension}`
  await writeFile(path.join(UPLOADS_DIR, fileName), req.file.buffer)

  // 5. Point the user at the new file
  const user = await prisma.user.update({
    where: { id: req.user.id },
    data: { avatarUrl: `/uploads/${fileName}` },
    select: publicUserFields,
  })

  // 6. The old file isn't used any more
  await deleteAvatarFile(me.avatarUrl)

  res.json({ user })
})

// AUTH-04/AUTH-08: remove my profile picture. Without a picture it still answers 200:
// "no picture" is already the result the student asked for.
router.delete('/me/avatar', requireAuth, async (req, res) => {
  if (!req.user) {
    throw new HttpError(401, 'Please log in')
  }

  // 1. Remember the current picture before removing it
  const me = await prisma.user.findUnique({
    where: { id: req.user.id },
    select: { avatarUrl: true },
  })
  if (!me) {
    throw new HttpError(401, 'Please log in')
  }

  // 2. No picture any more
  const user = await prisma.user.update({
    where: { id: req.user.id },
    data: { avatarUrl: null },
    select: publicUserFields,
  })

  // 3. Delete its file
  await deleteAvatarFile(me.avatarUrl)

  res.json({ user })
})

// AUTH-14: delete my own account. The password proves it's really the student, not someone at an open
// laptop. The database also deletes everything that belongs to them (onDelete: Cascade), like ADM-06.
router.delete('/me', requireAuth, async (req, res) => {
  if (!req.user) {
    throw new HttpError(401, 'Please log in')
  }

  const me = await prisma.user.findUnique({ where: { id: req.user.id } })
  if (!me) {
    throw new HttpError(401, 'Please log in')
  }

  // 1. Admins only come from the seed (ADM-01), so a deleted one could never come back
  if (me.role === 'ADMIN') {
    throw new HttpError(403, 'Admin accounts cannot be deleted')
  }

  // 2. The password must be right
  const password = req.body?.password
  if (typeof password !== 'string' || password === '') {
    throw new HttpError(400, 'Password is required')
  }
  const passwordCorrect = await bcrypt.compare(password, me.passwordHash)
  if (!passwordCorrect) {
    throw new HttpError(400, 'Password is incorrect')
  }

  // 3. Delete the user first, then their picture file (same order and reason as ADM-06)
  await prisma.user.delete({ where: { id: me.id } })
  await deleteAvatarFile(me.avatarUrl)

  res.json({ message: 'Your account has been deleted.' })
})

export default router