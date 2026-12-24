import { fileURLToPath } from 'node:url'

function required(name: string): string {
  const value = process.env[name]
  if (!value) {
    throw new Error(`Missing ${name} in server/.env`)
  }
  return value
}

export const PORT = Number(process.env.PORT) || 3000
export const JWT_SECRET = required('JWT_SECRET')

// AUTH-10–13 (optional): the team Gmail address and its app password.
// If they're empty, emails are printed in the server terminal instead of sent.
export const SMTP_USER = process.env.SMTP_USER ?? ''
export const SMTP_PASS = process.env.SMTP_PASS ?? ''

// INS-15 (optional): the Calendarific key. If it's empty, no holidays are greyed out.
export const CALENDARIFIC_API_KEY = process.env.CALENDARIFIC_API_KEY ?? ''

// AUTH-10–13: where the React app runs; email links point here
export const CLIENT_URL = 'http://localhost:5173'

// AUTH-04: the folder where uploaded profile pictures are saved: server/uploads.
// Built from this file's own location (src/config.ts → ../uploads), so it is right
// no matter which folder the server was started from.
export const UPLOADS_DIR = fileURLToPath(new URL('../uploads', import.meta.url))


// AUTH-04: the biggest profile picture we accept (2 MB)
export const MAX_AVATAR_BYTES = 2 * 1024 * 1024
