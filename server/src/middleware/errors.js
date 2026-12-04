// NFR-03: every error is JSON { "error": "message" } with the right status code.
//
// In a route, throw an HttpError and Express 5 passes it here automatically
// (also from async handlers):
//   throw new HttpError(409, 'This time slot is already taken')

export class HttpError extends Error {
  constructor(status, message) {
    super(message)
    this.status = status
  }
}

export function notFound(req, res) {
  res.status(404).json({ error: 'Not found' })
}

// eslint-disable-next-line no-unused-vars
export function errorHandler(err, req, res, next) {
  // multer file-size error → 400 (AUTH-04: max 2 MB)
  if (err.code === 'LIMIT_FILE_SIZE') {
    return res.status(400).json({ error: 'File is too large (max 2 MB)' })
  }
  const status = err.status || 500
  if (status === 500) console.error(err)
  res.status(status).json({ error: status === 500 ? 'Something went wrong' : err.message })
}
