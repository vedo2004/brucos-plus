import { Router } from 'express'
import prisma from '../prisma'
import { requireAuth } from '../middleware/auth'
import { HttpError } from '../middleware/errors'
import { optionalString, parseId } from '../utils/validation'
import { BOOKING_DAYS, isInBookingWindow, utcToSarajevo, weekdayOf } from '../utils/time'
import { buildDaySlots, checkPick, readSessions, sarajevoDayRange } from '../utils/slots'

const router = Router()

const MINUTE_MS = 60 * 1000

// INS-06: longest note a student can add to a request
const MAX_NOTE_LENGTH = 500

// INS-06: reads startTime from the body: the exact moment the slots route sent, e.g.
// "2026-12-24T17:00:00.000Z". Returns it as a Date. Throws 400 if it isn't a valid moment.
function readStartTime(value: unknown): Date {
  const start = typeof value === 'string' ? new Date(value) : null
  if (!start || isNaN(start.getTime())) {
    throw new HttpError(400, 'Pick a start time')
  }
  return start
}

// INS-06: send a booking request. Body: { postId, startTime, sessions (1–3), studentNote? }
// startTime is one of the moments GET /posts/:id/slots sent; sessions back-to-back times from it
// become ONE appointment (endTime = start + sessions × sessionLength), saved as PENDING.
// 400 bad input or pick, 403 own post, 404 no post, 409 paused / already pending / time taken.
router.post('/', requireAuth, async (req, res) => {
  if (!req.user) {
    throw new HttpError(401, 'Please log in')
  }
  const studentId = req.user.id
  const body = req.body ?? {}

  // 1. Read and check the input
  const postId = parseId(body.postId)
  const start = readStartTime(body.startTime)
  const sessions = readSessions(body.sessions)
  const studentNote = optionalString(body.studentNote)
  if (studentNote && studentNote.length > MAX_NOTE_LENGTH) {
    throw new HttpError(400, `The note can be at most ${MAX_NOTE_LENGTH} characters`)
  }

  // 2. Which Sarajevo day is it? It must be inside the booking window (today → +30 days)
  const { date } = utcToSarajevo(start)
  if (!isInBookingWindow(date)) {
    throw new HttpError(400, `Pick a day from today to ${BOOKING_DAYS} days ahead`)
  }

  // 3. Load the post with only that weekday's slots (same as the slots route)
  const post = await prisma.lecturePost.findUnique({
    where: { id: postId },
    select: {
      ownerId: true,
      isActive: true,
      sessionLength: true,
      availability: {
        where: { weekday: weekdayOf(date) },
        select: { startMinute: true, endMinute: true },
      },
    },
  })
  if (!post) {
    throw new HttpError(404, 'Post not found')
  }
  if (post.ownerId === studentId) {
    throw new HttpError(403, "You can't book your own post")
  }
  if (!post.isActive) {
    throw new HttpError(409, 'This post is paused and cannot be booked')
  }

  // 4. Check and save inside ONE transaction. All of it happens, or none of it.
  const appointment = await prisma.$transaction(async (tx) => {
    // 4a. Lock the instructor's row. A second request for the same instructor waits here
    //     until this transaction ends, then sees this booking in 4c and gets 409.
    await tx.$queryRaw`SELECT id FROM "User" WHERE id = ${post.ownerId} FOR UPDATE`

    // 4b. Anti-spam: only one PENDING request per student per post
    const pending = await tx.appointment.findFirst({
      where: { postId, studentId, status: 'PENDING' },
      select: { id: true },
    })
    if (pending) {
      throw new HttpError(409, 'You already have a pending request for this post. Wait for an answer or cancel it')
    }

    // 4c. The instructor's appointments that day (all their posts), read AFTER the lock
    const { from, to } = sarajevoDayRange(date)
    const busy = await tx.appointment.findMany({
      where: {
        post: { ownerId: post.ownerId },
        status: { in: ['PENDING', 'APPROVED'] },
        startTime: { lt: to },
        endTime: { gt: from },
      },
      select: { startTime: true, endTime: true },
    })

    // 4d. Same calculator as the slots route: is the pick real, back to back, in one slot, free?
    const daySlots = buildDaySlots(date, post.availability, post.sessionLength, busy)
    checkPick(daySlots, start.toISOString(), sessions)

    // 4e. Save one appointment for all the sessions
    return tx.appointment.create({
      data: {
        postId,
        studentId,
        startTime: start,
        endTime: new Date(start.getTime() + sessions * post.sessionLength * MINUTE_MS),
        studentNote,
      },
    })
  })

  // 5. 201 = "Created", with the new PENDING appointment
  res.status(201).json(appointment)
})

// INS-07: the Requests received tab. Requests on MY posts that still wait for my answer:
// PENDING and not started yet (one whose start time has passed can no longer be answered),
// soonest first. Each comes with its post (title, session length) and the student's public info.
router.get('/received', requireAuth, async (req, res) => {
  if (!req.user) {
    throw new HttpError(401, 'Please log in')
  }

  const requests = await prisma.appointment.findMany({
    where: {
      post: { ownerId: req.user.id },
      status: 'PENDING',
      startTime: { gt: new Date() },
    },
    orderBy: { startTime: 'asc' },
    include: {
      post: { select: { id: true, title: true, sessionLength: true } },
      student: {
        select: {
          id: true,
          firstName: true,
          lastName: true,
          avatarUrl: true,
          studyProgram: { select: { name: true } },
        },
      },
    },
  })

  res.json(requests)
})

export default router
