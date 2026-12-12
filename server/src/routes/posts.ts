import { Router } from 'express'
import prisma from '../prisma'
import { requireAuth } from '../middleware/auth'
import { HttpError } from '../middleware/errors'
import { optionalPrice, requireSessionLength, requireString } from '../utils/validation'

const router = Router()

// INS-01: create a post. The owner is always the logged-in user (from the token), never from the body.
router.post('/', requireAuth, async (req, res) => {
  if (!req.user) {
    throw new HttpError(401, 'Please log in')
  }
  const body = req.body ?? {} // empty request → {} so the checks below give proper messages

  // 1. Read and check every field (400 with a clear message if one is wrong)
  const title = requireString(body.title, 'Lecture title')
  const course = requireString(body.course, 'Course or topic')
  const description = requireString(body.description, 'Description')
  const experience = requireString(body.experience, 'Experience')
  const skills = requireString(body.skills, 'Skills')
  const sessionLength = requireSessionLength(body.sessionLength)
  const pricePerSession = optionalPrice(body.pricePerSession)

  // 2. The study program must exist
  const studyProgramId = Number(body.studyProgramId)
  if (!Number.isInteger(studyProgramId) || studyProgramId <= 0) {
    throw new HttpError(400, 'Study program is required')
  }
  const program = await prisma.studyProgram.findUnique({
    where: { id: studyProgramId },
    select: { id: true },
  })
  if (!program) {
    throw new HttpError(400, 'Study program not found')
  }

  // 3. Save it. ownerId comes from the token, so nobody can post in someone else's name
  const post = await prisma.lecturePost.create({
    data: {
      title,
      course,
      description,
      experience,
      skills,
      sessionLength,
      pricePerSession,
      studyProgramId,
      ownerId: req.user.id,
    },
  })

  // 4. 201 = "Created", and the new post goes back (with its id, isActive and createdAt)
  res.status(201).json(post)
})

export default router
