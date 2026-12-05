function required(name: string): string {
  const value = process.env[name]
  if (!value) {
    throw new Error(`Missing ${name} in server/.env`)
  }
  return value
}

export const PORT = Number(process.env.PORT) || 3000
export const JWT_SECRET = required('JWT_SECRET')