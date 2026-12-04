import { Router } from 'express'
import prisma from '../prisma.js'

const router = Router()

// GET /api/universities — public; feeds the register dropdowns (AUTH-01)
// university → faculties → study programs
router.get('/', async (req, res) => {
  const universities = await prisma.university.findMany({
    orderBy: { name: 'asc' },
    include: {
      faculties: {
        orderBy: { name: 'asc' },
        include: { programs: { orderBy: { name: 'asc' } } },
      },
    },
  })
  res.json(universities)
})

export default router
