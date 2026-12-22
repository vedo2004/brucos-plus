import { Router } from 'express' //creates a router object that can be used to define routes for the application
import prisma from '../prisma' //imports the Prisma client instance that is used to interact with the database
import { requireAdmin, requireAuth } from '../middleware/auth' //authentication middleware that checks if the user is authenticated before allowing access to certain routes
import { HttpError } from '../middleware/errors'
import { parseId, isWebUrl, requireString } from '../utils/validation'

const router = Router()

// LIFE-01, ADM-04: the guide categories, in tab order. The same list is GUIDE_CATEGORIES in
// client/src/types.ts (the client can't import server files, so it is written in both places).
const GUIDE_CATEGORIES = ['Transport', 'Banking', 'Telecom plans', 'Health', 'Other']


// ADM-04: read and check a guide sent by the admin form. Used by POST (create) and PUT (edit).
// It returns only these six fields, so nothing else in the body (an id, createdAt…) can reach
// the database.
function readGuideInput(body: Record<string, unknown>) { //object with text keys, values could be anything, TS checks unknown for type
  const title = requireString(body.title, 'Title')

  const category = requireString(body.category, 'Category')
  if (!GUIDE_CATEGORIES.includes(category)) {
    throw new HttpError(400, `Category must be one of: ${GUIDE_CATEGORIES.join(', ')}`)
  }

  const summary = requireString(body.summary, 'Summary')

  // The detail page splits content into sections at empty lines ("\n\n"). Clean up what a
  // textarea can send so that keeps working: Windows line ends (\r\n), spaces at the end of
  // lines (a "blank" line with a space in it), and several empty lines in a row.
  const content = requireString(body.content, 'Content')
    .replace(/\r\n/g, '\n')
    .replace(/[ \t]+$/gm, '')
    .replace(/\n{3,}/g, '\n\n')

  const officialUrl = requireString(body.officialUrl, 'Official link')
  if (!isWebUrl(officialUrl)) {
    throw new HttpError(400, 'Official link must start with http:// or https://')
  }

  const imageUrl = requireString(body.imageUrl, 'Image')
  if (!imageUrl.startsWith('/images/') && !isWebUrl(imageUrl)) {
    throw new HttpError(400, 'Image must be a path like /images/guides/gras.png or start with https://')
  }

  return { title, category, summary, content, officialUrl, imageUrl }
}

//LIFE-01: all guides in category tabs
router.get('/', requireAuth, async (_req, res) => {
  const guides = await prisma.studentGuide.findMany({//retrieves all student guides from the database
    orderBy: { title: 'asc' },
  })
  res.json(guides)
})

// LIFE-02: one guide; LIFE-06: with its places for the map
router.get('/:id', requireAuth, async (req, res) => {
  // 1. read the id from the URL
  const id = parseId(req.params.id)
  // 2. ask the database for the guide with that id
  const guide = await prisma.studentGuide.findUnique({
    where: { id },
    include: { locations: { orderBy: { name: 'asc' } } },//include means to give all guide's fields plus the related data (select returns only specified fields)
  })
  // 3. if there is none, throw a 404 HttpError
  if (!guide) {
    throw new HttpError(404, 'Guide not found')
  }
  // 4. send the guide as JSON
  res.json(guide)
})

// ADM-04: create a guide (admins only)
router.post('/', requireAuth, requireAdmin, async (req, res) => {
  // 1. Read and check the fields; anything wrong answers 400
  const data = readGuideInput(req.body ?? {})

  // 2. Save it. The database adds the id and createdAt.
  const guide = await prisma.studentGuide.create({ data })

  // 3. 201 = "Created", with the new guide (the form needs its id)
  res.status(201).json(guide)
})

// ADM-04: edit a guide (admins only). The form sends all six fields again.
router.put('/:id', requireAuth, requireAdmin, async (req, res) => {
  // 1. Which guide? A bad id answers 400
  const id = parseId(req.params.id)

  // 2. Does it exist? (it may have been deleted in another tab)
  const existing = await prisma.studentGuide.findUnique({
    where: { id },
    select: { id: true },
  })
  if (!existing) {
    throw new HttpError(404, 'Guide not found')
  }

  // 3. Same checks as create
  const data = readGuideInput(req.body ?? {})

  // 4. Save the changes and send the updated guide back
  const guide = await prisma.studentGuide.update({
    where: { id },
    data,
  })
  res.json(guide)
})

// ADM-04: delete a guide (admins only)
router.delete('/:id', requireAuth, requireAdmin, async (req, res) => {
  // 1. Which guide? A bad id answers 400
  const id = parseId(req.params.id)

  // 2. Does it exist?
  const guide = await prisma.studentGuide.findUnique({
    where: { id },
    select: { id: true },
  })
  if (!guide) {
    throw new HttpError(404, 'Guide not found')
  }

  // 3. Delete it
  await prisma.studentGuide.delete({ where: { id } })

  res.json({ message: 'Guide deleted' })
})

export default router