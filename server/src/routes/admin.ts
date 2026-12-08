import { Router } from 'express'
import { requireAdmin, requireAuth } from '../middleware/auth'

const router = Router()

// ADM-02: every route in this file is admin-only.
// router.use runs both checks before any route below, so no admin route can forget them.
router.use(requireAuth, requireAdmin)

// Admin routes go here (ADM-06: GET /users, DELETE /users/:id)

export default router