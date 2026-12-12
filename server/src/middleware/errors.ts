import type { NextFunction, Request, Response } from 'express'
import multer from 'multer'

export class HttpError extends Error {
  status: number

  constructor(status: number, message: string) {
    super(message)
    this.status = status
  }
}

export function notFound(_req: Request, res: Response) {
  res.status(404).json({ error: 'Not found' })
}

export function errorHandler(err: unknown, _req: Request, res: Response, _next: NextFunction) {
  if (err instanceof HttpError) {
    res.status(err.status).json({ error: err.message })
    return
  }

    // NFR-03: the request body is not valid JSON (express.json() throws a SyntaxError)
    // express.json() reads the request body with JSON.parse. If the text isn't valid JSON,
    // JSON.parse throws a SyntaxError. Express passes it to my error handler,
    // and instanceof checks whether the error is a SyntaxError. If it is, the client sent bad input,
    // so the answer is 400, not 500.
  if (err instanceof SyntaxError) {
    res.status(400).json({ error: 'The request body is not valid JSON' })
    return
  }

  // AUTH-04: multer's own errors (file over 2 MB, wrong form field name) are the client's
  // mistake, so 400. Without this case they would fall through to the 500 below.
  if (err instanceof multer.MulterError) {
    const message = err.code === 'LIMIT_FILE_SIZE' ? 'The picture must be 2 MB or smaller' : err.message
    res.status(400).json({ error: message })
    return
  }

  console.error(err)
  res.status(500).json({ error: 'Something went wrong' })
}