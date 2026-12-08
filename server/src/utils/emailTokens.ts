import { randomBytes } from 'crypto'
import type { EmailTokenType } from '../generated/prisma/client'
import prisma from '../prisma'

// NFR-08: how many hours each kind of link works
const HOURS_VALID: Record<EmailTokenType, number> = {
  VERIFY: 24, // AUTH-10
  RESET: 1, // AUTH-13
}

// AUTH-10, AUTH-11, AUTH-12: creates a single-use token for an email link and returns it.
// First deletes the user's older token of the same type, so an older link stops working.
export async function createEmailToken(userId: number, type: EmailTokenType): Promise<string> {
  await prisma.emailToken.deleteMany({ where: { userId, type } }) // delete old

  const token = randomBytes(32).toString('hex') // 32 random bytes → 64 characters 0-9a-f
  const expiresAt = new Date(Date.now() + HOURS_VALID[type] * 60 * 60 * 1000)

  await prisma.emailToken.create({ data: { token, type, expiresAt, userId } })
  return token
}