import { Router } from 'express' //creates a router object that can be used to define routes for the application
import prisma from '../prisma' //imports the Prisma client instance that is used to interact with the database
import { requireAuth } from '../middleware/auth' //authentication middleware that checks if the user is authenticated before allowing access to certain routes
import { HttpError } from '../middleware/errors'
import { parseId } from '../utils/validation'

const router = Router()

// DORM-01: all dormitories 
router.get('/', requireAuth, async (_req, res) => {
    const dorms = await prisma.dormitory.findMany({//retrieves all dormitories from the database
        orderBy: { name: 'asc' },
    })
    res.json(dorms)
})

// DORM-02: one dormitory for the detail page
router.get('/:id', requireAuth, async (req, res) => {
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
    // 4. send the dormitory as JSON
    res.json(dorm)
})

export default router