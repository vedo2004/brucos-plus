import { Router } from 'express'
import prisma from '../prisma'
import { requireAuth } from '../middleware/auth'
import { HttpError } from '../middleware/errors'
import {
  minutesToTime,
  optionalBoolean,
  optionalId,
  optionalPrice,
  parseId,
  readAvailability,
  requireBoolean,
  requireSessionLength,
  requireString,
  type AvailabilityInput,
} from '../utils/validation'
import { getInstructorRatings } from '../utils/ratings'
import { BOOKING_DAYS, isInBookingWindow, readDate, weekdayOf } from '../utils/time'
import { buildDaySlots, sarajevoDayRange } from '../utils/slots'
import { checkNotHoliday } from '../utils/holidays'
import { publicPlace, requirePlace } from '../utils/places'
import type { Prisma, Role } from '../generated/prisma/client'

const router = Router()

// INS-01, INS-02: a post's fields after they've been checked and cleaned
type PostData = {
  title: string
  course: string
  description: string
  experience: string
  skills: string
  sessionLength: number
  pricePerSession: number | null
  contactByEmail: boolean // INS-01: "Also open to other times by email"
  isOnline: boolean // INS-18
  place: string // INS-18: the meeting link or where to meet
  studyProgramId: number
}

// INS-01: what readPostInput returns: the post's own fields, and its slots (saved in their own table)
type CheckedPost = {
  data: PostData
  availability: AvailabilityInput[]
}

// INS-01, INS-02: reads and checks every post field from the request body, and its weekly slots.
// Create (POST) and edit (PUT) both use it, so the rules live in one place.
// Throws 400 with a clear message if a field is wrong.
async function readPostInput(body: Record<string, unknown>): Promise<CheckedPost> {
  const title = requireString(body.title, 'Lesson title')
  const course = requireString(body.course, 'Course or topic')
  const description = requireString(body.description, 'Description')
  const experience = requireString(body.experience, 'Experience')
  const skills = requireString(body.skills, 'Skills')
  const sessionLength = requireSessionLength(body.sessionLength)
  const pricePerSession = optionalPrice(body.pricePerSession)

  // The study program must exist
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

  // INS-01: the weekly slots (checked against the session length) and the email checkbox
  const availability = readAvailability(body.availability, sessionLength)
  const contactByEmail = optionalBoolean(body.contactByEmail, 'Also open to other times by email')

  // INS-18: online or in person (missing = in person), and the link or the place
  const isOnline = optionalBoolean(body.isOnline, 'Online')
  const place = requirePlace(body.place, isOnline)

  return {
    data: { title, course, description, experience, skills, sessionLength, pricePerSession, studyProgramId, contactByEmail, isOnline, place },
    availability,
  }
}

// INS-02, INS-16: loads a post the user wants to change (edit, delete, pause).
// 404 if the post doesn't exist, 403 if it isn't theirs.
// allowAdmin = true also lets an admin through (only delete uses it, ADM-07).
async function findPostForOwner(postId: number, user: { id: number; role: Role }, allowAdmin = false) {
  const post = await prisma.lecturePost.findUnique({ where: { id: postId } })
  if (!post) {
    throw new HttpError(404, 'Offer not found')
  }

  const isOwner = post.ownerId === user.id
  const isAllowedAdmin = allowAdmin && user.role === 'ADMIN'
  if (!isOwner && !isAllowedAdmin) {
    throw new HttpError(403, 'You can only change your own offers')
  }

  return post
}

// INS-01, INS-05: slots always come back Monday first, earliest first
const SLOT_ORDER: Prisma.AvailabilitySlotOrderByWithRelationInput[] = [{ weekday: 'asc' }, { startMinute: 'asc' }]

// INS-01, INS-05: database slots (minutes) → what the API sends: { weekday: 4, start: "18:15", end: "20:15" }
function toPublicSlots(slots: AvailabilityInput[]) {
  return slots.map((slot) => ({
    weekday: slot.weekday,
    start: minutesToTime(slot.startMinute),
    end: minutesToTime(slot.endMinute),
  }))
}

// INS-01: create a post. The owner is always the logged-in user (from the token), never from the body.
router.post('/', requireAuth, async (req, res) => {
  if (!req.user) {
    throw new HttpError(401, 'Please log in')
  }
  // 1. Read and check every field, the slots too (400 with a clear message if one is wrong)
  const { data, availability } = await readPostInput(req.body ?? {})

  // 2. Save the post and its slots in one go (nested create, like in the seed).
  //    ownerId comes from the token, so nobody can post in someone else's name
  const post = await prisma.lecturePost.create({
    data: {
      ...data,
      ownerId: req.user.id,
      availability: { create: availability },
    },
    include: { availability: { orderBy: SLOT_ORDER } },
  })

  // 3. 201 = "Created". The new post goes back with its slots as "18:15" text
  res.status(201).json({ ...post, availability: toPublicSlots(post.availability) })
})

// INS-03, INS-04, INS-11: the All posts tab. Every active post except the user's own, newest first,
// with the owner's name and picture, the program's name, and the owner's average rating.
// Optional ?programId=5 shows only that program's posts (INS-04); without it, all programs.
// INS-17: optional ?q=python (title or course) and ?free=true (no price). All filters work together.
router.get('/', requireAuth, async (req, res) => {
  if (!req.user) {
    throw new HttpError(401, 'Please log in')
  }

  // 1. Build the filter. Always: active posts that aren't mine (paused posts stay hidden, INS-16).
  const where: Prisma.LecturePostWhereInput = {
    isActive: true,
    ownerId: { not: req.user.id },
  }

  // INS-04: only one study program, if the URL asks for it. Missing or empty = all programs.
  const programId = optionalId(req.query.programId, 'Study program')
  if (programId !== undefined) {
    where.studyProgramId = programId
  }

  // INS-17: ?q=python basics → every word must be in the title or the course, in any order.
  // mode: 'insensitive' = upper and lower case count as the same. No words → AND is empty → no filter.
  const search = typeof req.query.q === 'string' ? req.query.q : ''
  const words = search.split(' ').filter((word) => word !== '')
  where.AND = words.map((word) => ({
    OR: [
      { title: { contains: word, mode: 'insensitive' } },
      { course: { contains: word, mode: 'insensitive' } },
    ],
  }))

  // INS-17: ?free=true → only posts without a price (a price of 0 is saved as null too, see optionalPrice)
  if (req.query.free === 'true') {
    where.pricePerSession = null
  }

  // 2. Load the posts that match
  const posts = await prisma.lecturePost.findMany({
    where,
    orderBy: { createdAt: 'desc' },
    include: {
      studyProgram: { select: { name: true } },
      owner: { select: { id: true, firstName: true, lastName: true, avatarUrl: true } },
    },
  })

  // 3. Each owner's average rating and number of ratings, for all cards in ONE query (INS-11).
  // new Set(...) removes duplicates: an owner with 3 posts is asked about only once.
  const ownerIds = [...new Set(posts.map((post) => post.ownerId))]
  const ratings = await getInstructorRatings(ownerIds)

  // 4. Attach each owner's rating to their posts. Not in the Map = no ratings → null ("No ratings yet").
  const postsWithRating = posts.map((post) => ({
    ...post,
    place: publicPlace(post), // INS-18: no meeting links in the list
    rating: ratings.get(post.ownerId) ?? null,
  }))

  res.json(postsWithRating)
})

// INS-02: the logged-in user's own posts, including paused ones (INS-16), newest first.
// Must stay ABOVE router.get('/:id'), otherwise Express reads "mine" as an id.
router.get('/mine', requireAuth, async (req, res) => {
  if (!req.user) {
    throw new HttpError(401, 'Please log in')
  }

  const posts = await prisma.lecturePost.findMany({
    where: { ownerId: req.user.id },
    orderBy: { createdAt: 'desc' },
    include: { studyProgram: { select: { name: true } } },
  })

  res.json(posts)
})

// INS-02, INS-05, INS-11: one post, for the detail page and the Edit page.
// Same shape as one All posts card (the post, its program's name, the owner's public info and
// average rating) plus its weekly slots and ownerEmail: the owner's email only when the post has
// contactByEmail (the INS-05 "Email <first name>" link), otherwise null. Any logged-in user can read
// any post, paused ones too: isActive is in the answer, so the page shows "Paused" and hides Book
// (booking a paused post is 409, INS-16). Changing a post is checked by findPostForOwner.
// Must stay BELOW router.get('/mine').
router.get('/:id', requireAuth, async (req, res) => {
  const id = parseId(req.params.id)

  // 1. Load the post with its program, its slots and its owner (public fields + email; step 3 takes the email out)
  const post = await prisma.lecturePost.findUnique({
    where: { id },
    include: {
      studyProgram: { select: { name: true } },
      owner: { select: { id: true, firstName: true, lastName: true, avatarUrl: true, email: true } },
      availability: { orderBy: SLOT_ORDER }, // INS-01, INS-05: weekly slots, Monday first
    },
  })
  if (!post) {
    throw new HttpError(404, 'Offer not found')
  }

  // 2. The owner's rating: the same helper as All posts, given a list with one id
  const ratings = await getInstructorRatings([post.ownerId])

  // 3. Take the email OUT of the owner object: owner stays public (id, name, picture).
  //    The email goes out only as ownerEmail, and only if the owner ticked
  //    "Also open to other times by email" (INS-05); otherwise ownerEmail is null.
  const { email, ...owner } = post.owner
  const ownerEmail = post.contactByEmail ? email : null

  // INS-18: the meeting link is for the owner (the Edit page fills it in) and for a student
  // with an approved lesson on this offer that isn't over yet
  if (!req.user) {
    throw new HttpError(401, 'Please log in')
  }
  const approvedLesson = await prisma.appointment.findFirst({
    where: { postId: post.id, studentId: req.user.id, status: 'APPROVED', endTime: { gt: new Date() } },
    select: { id: true },
  })
  const canSeeLink = post.ownerId === req.user.id || approvedLesson !== null

  // 4. Send the post with the public owner (no email), its slots, the rating and ownerEmail.
  //    Not in the Map = no ratings → null ("No ratings yet")
  res.json({
    ...post,
    place: canSeeLink ? post.place : publicPlace(post),
    owner,
    availability: toPublicSlots(post.availability),
    rating: ratings.get(post.ownerId) ?? null,
    ownerEmail,
  })
})

// INS-06: the start times of one day for the booking page, e.g. GET /api/posts/3/slots?date=2026-12-24
// → { date, sessionLength, slots: [{ start: "18:15", end: "20:15", times: [{ time, startTime, status }] }] }
// A day without availability → slots: []. Taken = overlaps the instructor's PENDING/APPROVED
// appointments on ANY of their posts.
router.get('/:id/slots', requireAuth, async (req, res) => {
  if (!req.user) {
    throw new HttpError(401, 'Please log in')
  }
  const id = parseId(req.params.id)

  // 1. The date must be real and inside the booking window (today → +30 days)
  const date = readDate(req.query.date)
  if (!isInBookingWindow(date)) {
    throw new HttpError(400, `Pick a day from today to ${BOOKING_DAYS} days ahead`)
  }

  // 2. Load the post with only that weekday's slots
  const post = await prisma.lecturePost.findUnique({
    where: { id },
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
  if (post.ownerId === req.user.id) {
    throw new HttpError(403, "You can't book your own offer")
  }
  if (!post.isActive) {
    throw new HttpError(409, 'This offer is paused and cannot be booked')
  }

  await checkNotHoliday(date) // INS-15: 400 on a holiday

  // 3. The instructor's appointments that touch this day, on ALL their posts
  //    (an appointment touches the day when it starts before the day ends and ends after it starts)
  const { from, to } = sarajevoDayRange(date)
  const busy = await prisma.appointment.findMany({
    where: {
      post: { ownerId: post.ownerId },
      status: { in: ['PENDING', 'APPROVED'] },
      startTime: { lt: to },
      endTime: { gt: from },
    },
    select: { startTime: true, endTime: true },
  })

  // 4. Let the calculator mark each start time free, taken or past
  res.json({
    date,
    sessionLength: post.sessionLength,
    slots: buildDaySlots(date, post.availability, post.sessionLength, busy),
  })
})

// INS-02: edit a post. Only the owner (403 otherwise); same field checks as create.
// isActive and ownerId can't be changed here: pausing has its own route (INS-16),
// and the owner never changes.
router.put('/:id', requireAuth, async (req, res) => {
  if (!req.user) {
    throw new HttpError(401, 'Please log in')
  }
  const id = parseId(req.params.id)

  // 1. 404 if the post doesn't exist, 403 if it isn't yours
  await findPostForOwner(id, req.user)

  // 2. Same checks as create, the slots too (400 with a clear message if something is wrong)
  const { data, availability } = await readPostInput(req.body ?? {})

  // 3. Save the new values. The slots are replaced as a whole: delete all old ones, create the
  //    new list. Both run inside this one update, so they happen together or not at all.
  //    Existing appointments aren't linked to slots, so they stay (requirements: INS-01/06).
  const post = await prisma.lecturePost.update({
    where: { id },
    data: {
      ...data,
      availability: { deleteMany: {}, create: availability },
    },
    include: { availability: { orderBy: SLOT_ORDER } },
  })

  res.json({ ...post, availability: toPublicSlots(post.availability) })
})

// INS-16: pause (isActive: false) or resume (true) a post. Only the owner, not an admin.
// Changes only this one field: appointments and ratings stay as they are.
// Pausing a post that's already paused is fine: it just stays paused.
router.patch('/:id/active', requireAuth, async (req, res) => {
  if (!req.user) {
    throw new HttpError(401, 'Please log in')
  }
  const id = parseId(req.params.id)

  // 1. 404 if the post doesn't exist, 403 if it isn't yours
  await findPostForOwner(id, req.user)

  // 2. Must be a real true or false (400 otherwise)
  const isActive = requireBoolean(req.body?.isActive, 'isActive')

  // 3. Save it and send the post back
  const post = await prisma.lecturePost.update({ where: { id }, data: { isActive } })
  res.json(post)
})

// INS-02, ADM-07: delete a post. The owner can, and so can an admin (allowAdmin = true).
// Its appointments are deleted with it (onDelete: Cascade in schema.prisma);
// ratings belong to the instructor, not the post, so they stay.
router.delete('/:id', requireAuth, async (req, res) => {
  if (!req.user) {
    throw new HttpError(401, 'Please log in')
  }
  const id = parseId(req.params.id)

  // 1. 404 if the post doesn't exist, 403 if it isn't yours (admins are let through)
  await findPostForOwner(id, req.user, true)

  // 2. Delete it. 204 = "No Content": it worked, and there's nothing to send back
  await prisma.lecturePost.delete({ where: { id } })
  res.status(204).end()
})

export default router

