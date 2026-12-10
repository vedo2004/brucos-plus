import { Router } from 'express'
import prisma from '../prisma'
import { requireAuth } from '../middleware/auth'

const router = Router()

// SCH-01: all scholarships for the cards on /scholarships
router.get('/', requireAuth, async (_req, res) => {
  const scholarships = await prisma.scholarship.findMany({
    orderBy: { name: 'asc' },
  })
  res.json(scholarships)
})

export default router
