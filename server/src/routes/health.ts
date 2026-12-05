import { Router } from 'express'
import prisma from '../prisma'

const router = Router()

router.get('/', async (_req, res) => {
  try {
    await prisma.$queryRaw`SELECT 1`
    res.json({ server: 'ok', database: 'ok' })
  } catch {
    res.json({ server: 'ok', database: 'error' })
  }
})

export default router