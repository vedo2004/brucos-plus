// Declaration file to introduce req.user to Express type
import type { Role } from '../generated/prisma/client'

declare global {
  namespace Express {
    interface Request {
      user?: { id: number; role: Role }
    }
  }
}

export {}