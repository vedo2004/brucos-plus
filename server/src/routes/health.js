import { Router } from 'express'
import prisma from '../prisma.js'

const router = Router()

// GET /api/health — Phase 0 check that the server and database are up.
router.get('/', async (req, res) => {
  try {
    await prisma.$queryRaw`SELECT 1`
    res.json({ server: 'ok', database: 'ok' })
  } catch {
    res.json({ server: 'ok', database: 'error' })
  }
})

export default router
