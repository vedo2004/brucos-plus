import type { NextFunction, Request, Response } from 'express'
import jwt from 'jsonwebtoken'
import type { Role } from '../generated/prisma/client'
import { JWT_SECRET } from '../config'
import { HttpError } from './errors'

// What we put inside the token
type TokenPayload = {
  userId: number
  role: Role
}

// AUTH-05: create a token for a user, valid for 24 hours
export function signToken(user: { id: number; role: Role }): string {
  const payload: TokenPayload = { userId: user.id, role: user.role }
  return jwt.sign(payload, JWT_SECRET, { expiresIn: '24h' })
}

// NFR-01: put this on every route that needs a logged-in user.
// Reads "Authorization: Bearer <token>", checks it, and sets req.user.
export function requireAuth(req: Request, _res: Response, next: NextFunction) {
  const header = req.headers.authorization ?? '' // Give header a value, if missing: empty string
  if (!header.startsWith('Bearer ')) {
    throw new HttpError(401, 'Please log in')
  }
  const token = header.slice('Bearer '.length)

  let payload: TokenPayload
  try {
    payload = jwt.verify(token, JWT_SECRET) as TokenPayload
  } catch {
    throw new HttpError(401, 'Your session has expired, please log in again')
  }

  req.user = { id: payload.userId, role: payload.role }
  next()
}

// ADM-02: put this AFTER requireAuth on every admin-only route.
// requireAuth has already checked the token and set req.user, so here we only check the role.
export function requireAdmin(req: Request, _res: Response, next: NextFunction) {
  if (!req.user) {
    throw new HttpError(401, 'Please log in')
  }
  if (req.user.role !== 'ADMIN') {
    throw new HttpError(403, 'Only admins can do this')
  }
  next()
}