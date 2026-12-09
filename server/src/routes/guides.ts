import {Router} from 'express' //creates a router object that can be used to define routes for the application
import prisma from '../prisma' //imports the Prisma client instance that is used to interact with the database
import {requireAuth} from '../middleware/auth' //authentication middleware that checks if the user is authenticated before allowing access to certain routes

const router = Router()

//LIFE-01: all guides in category tabs
router.get('/', requireAuth, async (_req, res) => {
    const guides = await prisma.studentGuide.findMany({//retrieves all student guides from the database
        orderBy: {title: 'asc'},
    })
    res.json(guides)
})

export default router