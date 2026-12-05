import { Router } from 'express'
import prisma from '../prisma'

const router = Router()

router.get('/', async (_req, res) => {
  const universities = await prisma.university.findMany({
    orderBy: { name: 'asc' },
    include: {
      faculties: {
        orderBy: { name: 'asc' },
        include: {
          programs: {
            orderBy: { name: 'asc' },
          },
        },
      },
    },
  })

  res.json(universities)
})

export default router