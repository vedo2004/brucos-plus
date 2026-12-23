import { Router } from 'express'
import prisma from '../prisma'
import { requireAuth } from '../middleware/auth'
import { HttpError } from '../middleware/errors'
import { parseId, requireScore } from '../utils/validation'
import { getInstructorRatings } from '../utils/ratings'

const router = Router()

// INS-10: rate an instructor, or change your rating. Body: { "score": 1–5 }
// 400 bad id or score, 403 no completed lesson with them, 404 no such user.
router.put('/:id/rating', requireAuth, async (req, res) => {
  if (!req.user) {
    throw new HttpError(401, 'Please log in')
  }
  const studentId = req.user.id

  // 1. Read and check the input
  const instructorId = parseId(req.params.id)
  const score = requireScore(req.body?.score)

  // 2. Does the instructor exist?
  const instructor = await prisma.user.findUnique({
    where: { id: instructorId },
    select: { id: true },
  })
  if (!instructor) {
    throw new HttpError(404, 'Instructor not found')
  }

  // 3. Only after a completed lesson: APPROVED and already over, on any of their posts
  const completedLesson = await prisma.appointment.findFirst({
    where: {
      studentId,
      status: 'APPROVED',
      endTime: { lte: new Date() },
      post: { ownerId: instructorId },
    },
    select: { id: true },
  })
  if (!completedLesson) {
    throw new HttpError(403, 'You can rate an instructor only after a completed lesson with them')
  }

  // 4. One rating per student per instructor: update it if it exists, create it if not
  const rating = await prisma.rating.upsert({
    where: { studentId_instructorId: { studentId, instructorId } },
    update: { score },
    create: { studentId, instructorId, score },
  })

  res.json(rating)
})

// INS-11: your own rating as an instructor, shown in your profile details.
// Always the logged-in user, so there is no id in the URL.
router.get('/me/rating', requireAuth, async (req, res) => {
  if (!req.user) {
    throw new HttpError(401, 'Please log in')
  }

  const ratings = await getInstructorRatings([req.user.id])
  res.json({ rating: ratings.get(req.user.id) ?? null })
})

export default router
