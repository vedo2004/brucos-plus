import jwt from 'jsonwebtoken'
import { HttpError } from './errors.js'

// NFR-01: put this on every route that needs a logged-in user.
// Reads "Authorization: Bearer <token>", verifies it and sets req.user = { id, role }.
export function requireAuth(req, res, next) {
  const header = req.headers.authorization || ''
  const token = header.startsWith('Bearer ') ? header.slice(7) : null
  if (!token) throw new HttpError(401, 'Please log in')

  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET)
    req.user = { id: payload.userId, role: payload.role }
    next()
  } catch {
    throw new HttpError(401, 'Your session has expired, please log in again')
  }
}

// Used by the login route (AUTH-05): token valid for 24 hours.
export function signToken(user) {
  return jwt.sign({ userId: user.id, role: user.role }, process.env.JWT_SECRET, { expiresIn: '24h' })
}
