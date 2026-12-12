import { Router } from 'express'
import prisma from '../prisma'
import { requireAuth } from '../middleware/auth'
import { HttpError } from '../middleware/errors'
import { optionalPrice, parseId, requireSessionLength, requireString } from '../utils/validation'
import type { Role } from '../generated/prisma/client'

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
  studyProgramId: number
}

// INS-01, INS-02: reads and checks every post field from the request body.
// Create (POST) and edit (PUT) both use it, so the rules live in one place.
// Throws 400 with a clear message if a field is wrong.
async function readPostInput(body: Record<string, unknown>): Promise<PostData> {
  const title = requireString(body.title, 'Lecture title')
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

  return { title, course, description, experience, skills, sessionLength, pricePerSession, studyProgramId }
}

// INS-02, INS-16: loads a post the user wants to change (edit, delete, pause).
// 404 if the post doesn't exist, 403 if it isn't theirs.
// allowAdmin = true also lets an admin through (only delete uses it, ADM-07).
async function findPostForOwner(postId: number, user: { id: number; role: Role }, allowAdmin = false) {
  const post = await prisma.lecturePost.findUnique({ where: { id: postId } })
  if (!post) {
    throw new HttpError(404, 'Post not found')
  }

  const isOwner = post.ownerId === user.id
  const isAllowedAdmin = allowAdmin && user.role === 'ADMIN'
  if (!isOwner && !isAllowedAdmin) {
    throw new HttpError(403, 'You can only change your own posts')
  }

  return post
}

// INS-01: create a post. The owner is always the logged-in user (from the token), never from the body.
router.post('/', requireAuth, async (req, res) => {
  if (!req.user) {
    throw new HttpError(401, 'Please log in')
  }
  // 1. Read and check every field (400 with a clear message if one is wrong)
  const data = await readPostInput(req.body ?? {})

  // 2. Save it. ownerId comes from the token, so nobody can post in someone else's name
  const post = await prisma.lecturePost.create({
    data: { ...data, ownerId: req.user.id },
  })

  // 3. 201 = "Created", and the new post goes back (with its id, isActive and createdAt)
  res.status(201).json(post)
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

// INS-02, INS-05: one post. The Edit page uses it to fill in the form;
// INS-05 (post detail) will add the owner's name, picture and rating here later.
// Any logged-in user can read a post; changing it is checked by findPostForOwner.
// Must stay BELOW router.get('/mine').
router.get('/:id', requireAuth, async (req, res) => {
  const id = parseId(req.params.id)

  const post = await prisma.lecturePost.findUnique({
    where: { id },
    include: { studyProgram: { select: { name: true } } },
  })
  if (!post) {
    throw new HttpError(404, 'Post not found')
  }

  res.json(post)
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

  // 2. Same checks as create (400 with a clear message if a field is wrong)
  const data = await readPostInput(req.body ?? {})

  // 3. Save the new values and send the updated post back
  const post = await prisma.lecturePost.update({
    where: { id },
    data,
  })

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
