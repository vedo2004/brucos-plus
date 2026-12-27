import { Router } from 'express'
import prisma from '../prisma'
import { requireAuth } from '../middleware/auth'
import { HttpError } from '../middleware/errors'
import { optionalString, parseId } from '../utils/validation'
import { BOOKING_DAYS, isInBookingWindow, utcToSarajevo, weekdayOf } from '../utils/time'
import { buildDaySlots, checkPick, readSessions, sarajevoDayRange } from '../utils/slots'
import { checkNotHoliday } from '../utils/holidays'
import { publicPlace } from '../utils/places'

const router = Router()

const MINUTE_MS = 60 * 1000

// INS-06: longest note a student can add to a request
const MAX_NOTE_LENGTH = 500

// INS-07: longest reason an owner can give when declining
const MAX_REASON_LENGTH = 500

// INS-12: longest reason a student can give while cancelling
const MAX_CANCEL_REASON_LENGTH = 500

// INS-06: reads startTime from the body: the exact moment the slots route sent, e.g.
// "2026-12-24T17:00:00.000Z". Returns it as a Date. Throws 400 if it isn't a valid moment.
function readStartTime(value: unknown): Date {
  const start = typeof value === 'string' ? new Date(value) : null
  if (!start || isNaN(start.getTime())) {
    throw new HttpError(400, 'Pick a start time')
  }
  return start
}

// INS-07: loads a request the post owner wants to answer (approve or decline) and checks, in order:
// 404 it doesn't exist, 403 it isn't on your post, 409 it was already answered or cancelled,
// 409 its start time has passed (it expired while waiting). Returns the request when all pass.
async function findPendingForOwner(appointmentId: number, userId: number) {
  const appointment = await prisma.appointment.findUnique({
    where: { id: appointmentId },
    select: {
      id: true,
      status: true,
      startTime: true,
      post: { select: { ownerId: true } },
    },
  })
  if (!appointment) {
    throw new HttpError(404, 'Request not found')
  }
  if (appointment.post.ownerId !== userId) {
    throw new HttpError(403, 'Only the tutor can answer this request')
  }
  if (appointment.status !== 'PENDING') {
    throw new HttpError(409, 'This request was already answered or cancelled')
  }
  if (appointment.startTime <= new Date()) {
    throw new HttpError(409, 'This request has expired: its start time has passed')
  }

  return appointment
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
    throw new HttpError(404, 'Offer not found')
  }
  if (post.ownerId === studentId) {
    throw new HttpError(403, "You can't book your own offer")
  }
  if (!post.isActive) {
    throw new HttpError(409, 'This offer is paused and cannot be booked')
  }

  // INS-15: 400 on a holiday. Before the transaction, so waiting for Calendarific never holds the lock
  await checkNotHoliday(date)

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
      throw new HttpError(409, 'You already have a pending request for this offer. Wait for an answer or cancel it')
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

// INS-09: the My appointments and History tabs. Every appointment I booked, whatever its status,
// soonest first. Each comes with its post (title, session length, price) and the instructor's
// public info (no email). The client splits the list: upcoming → My appointments, past → History.
// INS-10: each also has myRating, my score (1–5) for that instructor, or null.
// INS-18: only an approved one has the meeting link (post.place) and tutorEmail, for "Message tutor".
router.get('/mine', requireAuth, async (req, res) => {
  if (!req.user) {
    throw new HttpError(401, 'Please log in')
  }

  const appointments = await prisma.appointment.findMany({
    where: { studentId: req.user.id },
    orderBy: { startTime: 'asc' },
    include: {
      post: {
        select: {
          id: true,
          title: true,
          sessionLength: true,
          pricePerSession: true,
          isOnline: true,
          place: true,
          owner: {
            select: { id: true, firstName: true, lastName: true, avatarUrl: true, email: true },
          },
        },
      },
    },
  })

  // INS-10: my ratings, one per instructor, so each card can show the score or the Rate button
  const ratings = await prisma.rating.findMany({
    where: { studentId: req.user.id },
    select: { instructorId: true, score: true },
  })
  const scoreByInstructor = new Map(ratings.map((rating) => [rating.instructorId, rating.score]))

  // Add myRating to every appointment: my score for its instructor, or null if I haven't rated them
  res.json(
    appointments.map((appointment) => {
      // INS-18: take the email OUT of the owner; it and the meeting link go only to approved lessons
      const { email, ...owner } = appointment.post.owner
      const isApproved = appointment.status === 'APPROVED'
      const place = isApproved ? appointment.post.place : publicPlace(appointment.post)
      return {
        ...appointment,
        post: { ...appointment.post, owner, place },
        tutorEmail: isApproved ? email : null,
        myRating: scoreByInstructor.get(owner.id) ?? null,
      }
    }),
  )
})

// INS-07: the Requests received tab. Requests on MY posts that still wait for my answer (PENDING),
// and INS-12: the ones a student cancelled (CANCELLED), so the instructor finds out. Only ones that
// haven't started yet, soonest first, each with its post (title, session length) and the student.
router.get('/received', requireAuth, async (req, res) => {
  if (!req.user) {
    throw new HttpError(401, 'Please log in')
  }

  const requests = await prisma.appointment.findMany({
    where: {
      post: { ownerId: req.user.id },
      status: { in: ['PENDING', 'CANCELLED'] },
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

// INS-19: the lessons I teach: approved requests on MY posts, past ones too, soonest first. The client
// splits them like /mine: upcoming → Upcoming, over → History. The student's email is only sent here,
// after I approved, for "Message student" (like tutorEmail in /mine).
router.get('/teaching', requireAuth, async (req, res) => {
  if (!req.user) {
    throw new HttpError(401, 'Please log in')
  }

  const lessons = await prisma.appointment.findMany({
    where: {
      post: { ownerId: req.user.id },
      status: 'APPROVED',
    },
    orderBy: { startTime: 'asc' },
    include: {
      post: {
        select: { id: true, title: true, sessionLength: true, pricePerSession: true, isOnline: true, place: true },
      },
      student: {
        select: {
          id: true,
          firstName: true,
          lastName: true,
          avatarUrl: true,
          email: true,
          studyProgram: { select: { name: true } },
        },
      },
    },
  })

  res.json(lessons)
})

// INS-07: the post owner approves a pending request → APPROVED.
// 400 bad id, 403 not your post, 404 no request, 409 already answered / cancelled / expired.
// No overlap check here: while PENDING, the request already blocked its time for other bookings.
router.patch('/:id/approve', requireAuth, async (req, res) => {
  if (!req.user) {
    throw new HttpError(401, 'Please log in')
  }
  const id = parseId(req.params.id)

  // 1. The shared checks (exists, your post, still PENDING, not started)
  await findPendingForOwner(id, req.user.id)

  // 2. Change it ONLY if it is still PENDING right now. If the student cancelled in the
  //    moment since step 1, no row matches, count is 0, and nothing is overwritten.
  const { count } = await prisma.appointment.updateMany({
    where: { id, status: 'PENDING' },
    data: { status: 'APPROVED' },
  })
  if (count === 0) {
    throw new HttpError(409, 'This request was already answered or cancelled')
  }

  // 3. Send back the request as it is now
  const appointment = await prisma.appointment.findUnique({ where: { id } })
  res.json(appointment)
})

// INS-07: the post owner declines a pending request → DECLINED. Body (optional): { "reason": "..." }
// The reason is saved in ownerMessage; the student sees it next to DECLINED (INS-09).
// 400 bad id / reason too long, 403 not your post, 404 no request, 409 already answered / cancelled / expired.
router.patch('/:id/decline', requireAuth, async (req, res) => {
  if (!req.user) {
    throw new HttpError(401, 'Please log in')
  }
  const id = parseId(req.params.id)

  // 1. Read the optional reason: missing, empty or only spaces → null (declined without a reason)
  const reason = optionalString(req.body?.reason)
  if (reason && reason.length > MAX_REASON_LENGTH) {
    throw new HttpError(400, `The reason can be at most ${MAX_REASON_LENGTH} characters`)
  }

  // 2. The shared checks (exists, your post, still PENDING, not started)
  await findPendingForOwner(id, req.user.id)

  // 3. Change it ONLY if it is still PENDING right now (same race guard as approve)
  const { count } = await prisma.appointment.updateMany({
    where: { id, status: 'PENDING' },
    data: { status: 'DECLINED', ownerMessage: reason },
  })
  if (count === 0) {
    throw new HttpError(409, 'This request was already answered or cancelled')
  }

  // 4. Send back the request as it is now
  const appointment = await prisma.appointment.findUnique({ where: { id } })
  res.json(appointment)
})

// INS-12: the student cancels a booking before it starts: PENDING or APPROVED → CANCELLED.
// Body (optional): { "reason": "..." }, saved in cancelReason; the instructor sees it in Requests received.
// Its time is free again right away, because only PENDING and APPROVED appointments block a time.
// 400 bad id / reason too long, 403 not your booking, 404 no appointment,
// 409 already declined / cancelled / started.
router.patch('/:id/cancel', requireAuth, async (req, res) => {
  if (!req.user) {
    throw new HttpError(401, 'Please log in')
  }
  const id = parseId(req.params.id)

  // 1. Read the optional reason: missing, empty or only spaces → null
  const reason = optionalString(req.body?.reason)
  if (reason && reason.length > MAX_CANCEL_REASON_LENGTH) {
    throw new HttpError(400, `The reason can be at most ${MAX_CANCEL_REASON_LENGTH} characters`)
  }

  // 2. The checks, in order: it exists, I booked it, it's still active, it hasn't started
  const existing = await prisma.appointment.findUnique({
    where: { id },
    select: { studentId: true, status: true, startTime: true },
  })
  if (!existing) {
    throw new HttpError(404, 'Lesson not found')
  }
  if (existing.studentId !== req.user.id) {
    throw new HttpError(403, 'Only the student who booked can cancel this lesson')
  }
  if (existing.status !== 'PENDING' && existing.status !== 'APPROVED') {
    throw new HttpError(409, 'This lesson was already declined or cancelled')
  }
  if (existing.startTime <= new Date()) {
    throw new HttpError(409, "This lesson has already started, so it can't be cancelled")
  }

  // 3. Change it ONLY if it is still active right now (same race guard as approve and decline).
  //    If the instructor declined in the moment since step 2, count is 0 and nothing is overwritten.
  const { count } = await prisma.appointment.updateMany({
    where: { id, status: { in: ['PENDING', 'APPROVED'] } },
    data: { status: 'CANCELLED', cancelReason: reason },
  })
  if (count === 0) {
    throw new HttpError(409, 'This lesson was already declined or cancelled')
  }

  // 4. Send back the appointment as it is now
  const appointment = await prisma.appointment.findUnique({ where: { id } })
  res.json(appointment)
})

export default router
