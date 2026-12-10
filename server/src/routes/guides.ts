import {Router} from 'express' //creates a router object that can be used to define routes for the application
import prisma from '../prisma' //imports the Prisma client instance that is used to interact with the database
import {requireAuth} from '../middleware/auth' //authentication middleware that checks if the user is authenticated before allowing access to certain routes
import { HttpError } from '../middleware/errors'
import { parseId } from '../utils/validation'

const router = Router()

//LIFE-01: all guides in category tabs
router.get('/', requireAuth, async (_req, res) => {
    const guides = await prisma.studentGuide.findMany({//retrieves all student guides from the database
        orderBy: {title: 'asc'},
    })
    res.json(guides)
})

// LIFE-02: one guide for the detail page
router.get('/:id', requireAuth, async (req, res) => {
  // 1. read the id from the URL
  const id = parseId(req.params.id)
  // 2. ask the database for the guide with that id
  const guide = await prisma.studentGuide.findUnique({
    where: { id },
  })
  // 3. if there is none, throw a 404 HttpError
  if (!guide) {
    throw new HttpError(404, 'Guide not found')
  }
  // 4. send the guide as JSON
  res.json(guide)
})
export default router