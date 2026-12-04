import { HttpError } from './errors.js'

// ADM-02: use after requireAuth on every admin route. Students get 403.
//   router.post('/', requireAuth, requireAdmin, createDorm)
export function requireAdmin(req, res, next) {
  if (req.user?.role !== 'ADMIN') throw new HttpError(403, 'Admins only')
  next()
}
