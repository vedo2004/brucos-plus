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

// AUTH-10–13: where the React app runs; email links point here
export const CLIENT_URL = 'http://localhost:5173'