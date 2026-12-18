import { Router } from 'express' //creates a router object that can be used to define routes for the application
import prisma from '../prisma' //imports the Prisma client instance that is used to interact with the database
import { requireAdmin, requireAuth } from '../middleware/auth' //authentication middleware that checks if the user is authenticated before allowing access to certain routes
import { HttpError } from '../middleware/errors'
import { isWebUrl, parseId, requireNumber, requireString } from '../utils/validation'
import { haversineKm } from '../utils/distance'

const router = Router()

// DORM-06: the logged-in user's faculty, found through their study program.
// User → StudyProgram → Faculty, in one query.
async function getUserFaculty(userId: number) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      studyProgram: {
        select: {
          faculty: {
            select: { name: true, latitude: true, longitude: true },
          },
        },
      },
    },
  })
  if (!user) {
    throw new HttpError(401, 'Please log in')
  }
  return user.studyProgram.faculty
}

// DORM-01: all dormitories; DORM-06: each with its distance from the user's faculty; DORM-08: closest first
router.get('/', requireAuth, async (req, res) => {
  if (!req.user) {
    throw new HttpError(401, 'Please log in')
  }
  const faculty = await getUserFaculty(req.user.id)

  const dorms = await prisma.dormitory.findMany({
    orderBy: { name: 'asc' },
  })

  const dormsWithDistance = dorms.map((dorm) => ({
    ...dorm,
    distanceKm: haversineKm(faculty.latitude, faculty.longitude, dorm.latitude, dorm.longitude),
  }))

  //DORM-08: closest dorms first
  dormsWithDistance.sort((a, b) => a.distanceKm - b.distanceKm)

  res.json(dormsWithDistance)
})

// DORM-03, DORM-07: the user's faculty (name + coordinates) for the faculty marker on the maps.
// Must stay above /:id, or Express would treat "faculty" as an id.
router.get('/faculty', requireAuth, async (req, res) => {
  if (!req.user) {
    throw new HttpError(401, 'Please log in')
  }
  const faculty = await getUserFaculty(req.user.id)
  res.json(faculty)
})

// DORM-02: one dormitory; DORM-06: with its distance from the user's faculty
router.get('/:id', requireAuth, async (req, res) => {
  if (!req.user) {
    throw new HttpError(401, 'Please log in')
  }
  const faculty = await getUserFaculty(req.user.id)

  // 1. read the id from the URL
  const id = parseId(req.params.id)
  // 2. ask the database for the dormitory with that id
  const dorm = await prisma.dormitory.findUnique({
    where: { id },
  })
  // 3. if there is none, throw a 404 HttpError
  if (!dorm) {
    throw new HttpError(404, 'Dormitory not found')
  }
  // 4. send the dormitory with its distance as JSON
  res.json({
    ...dorm,
    distanceKm: haversineKm(faculty.latitude, faculty.longitude, dorm.latitude, dorm.longitude),
  })
})


// ADM-03: read and check a dormitory sent by the admin form. Used by POST (create) and, in the
// next step, PUT (edit). It returns only these twelve fields, so nothing else in the body
// (an id, createdAt…) can reach the database.
function readDormInput(body: Record<string, unknown>) {
  const name = requireString(body.name, 'Name')
  const shortDescription = requireString(body.shortDescription, 'Short description')
  const description = requireString(body.description, 'Description')

  // Whole KM, like every price in the app; 2000 is a guard against typos like 15400
  const pricePerMonth = requireNumber(body.pricePerMonth, 'Price per month')
  if (!Number.isInteger(pricePerMonth) || pricePerMonth < 0 || pricePerMonth > 2000) {
    throw new HttpError(400, 'Price per month must be a whole number of KM from 0 to 2000')
  }

  const address = requireString(body.address, 'Address')

  // The dorm's point on the map (DORM-03/06/07). Only places in Bosnia and Herzegovina, which
  // also catches latitude and longitude swapped (Sarajevo is 43.8, 18.4; 18.4 is no BiH latitude).
  const latitude = requireNumber(body.latitude, 'Latitude')
  if (latitude < 42.5 || latitude > 45.3) {
    throw new HttpError(400, 'Latitude must be between 42.5 and 45.3 (Bosnia and Herzegovina)')
  }
  const longitude = requireNumber(body.longitude, 'Longitude')
  if (longitude < 15.7 || longitude > 19.7) {
    throw new HttpError(400, 'Longitude must be between 15.7 and 19.7 (Bosnia and Herzegovina)')
  }

  // Plain text, one item per line (the detail page shows them as lists)
  const roomTypes = requireString(body.roomTypes, 'Room types')
  const amenities = requireString(body.amenities, 'Amenities')
  const contact = requireString(body.contact, 'Contact')

  const imageUrl = requireString(body.imageUrl, 'Image')
  if (!imageUrl.startsWith('/images/') && !isWebUrl(imageUrl)) {
    throw new HttpError(400, 'Image must be a path like /images/dorms/bjelave.jpg or start with https://')
  }

  const applicationUrl = requireString(body.applicationUrl, 'Application link')
  if (!isWebUrl(applicationUrl)) {
    throw new HttpError(400, 'Application link must start with http:// or https://')
  }

  return {
    name,
    shortDescription,
    description,
    pricePerMonth,
    address,
    latitude,
    longitude,
    roomTypes,
    amenities,
    contact,
    imageUrl,
    applicationUrl,
  }
}

// ADM-03: create a dormitory (admins only)
router.post('/', requireAuth, requireAdmin, async (req, res) => {
  // 1. Read and check the fields; anything wrong answers 400
  const data = readDormInput(req.body ?? {})

  // 2. Save it. The database adds the id and createdAt.
  const dorm = await prisma.dormitory.create({ data })

  // 3. 201 = "Created", with the new dormitory (the form will need its id)
  res.status(201).json(dorm)
})


// ADM-03: edit a dormitory (admins only). The form sends all twelve fields again.
router.put('/:id', requireAuth, requireAdmin, async (req, res) => {
  // 1. Which dormitory? A bad id answers 400
  const id = parseId(req.params.id)

  // 2. Does it exist? (it may have been deleted in another tab)
  const existing = await prisma.dormitory.findUnique({
    where: { id },
    select: { id: true },
  })
  if (!existing) {
    throw new HttpError(404, 'Dormitory not found')
  }

  // 3. Same checks as create
  const data = readDormInput(req.body ?? {})

  // 4. Save the changes and send the updated dormitory back
  const dorm = await prisma.dormitory.update({
    where: { id },
    data,
  })
  res.json(dorm)
})

// ADM-03: delete a dormitory (admins only)
router.delete('/:id', requireAuth, requireAdmin, async (req, res) => {
  // 1. Which dormitory? A bad id answers 400
  const id = parseId(req.params.id)

  // 2. Does it exist?
  const dorm = await prisma.dormitory.findUnique({
    where: { id },
    select: { id: true },
  })
  if (!dorm) {
    throw new HttpError(404, 'Dormitory not found')
  }

  // 3. Delete it. No other table points to Dormitory, so nothing else is deleted with it.
  //    Its photo stays in client/public/images/dorms/ (seed photos, maybe used by other dorms).
  await prisma.dormitory.delete({ where: { id } })

  res.json({ message: 'Dormitory deleted' })
})

export default router