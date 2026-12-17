import { HttpError } from '../middleware/errors'

// Reads a required text field. Throws 400 if it's missing, not text, or only spaces.
// Data can be anything, value: unknown accepts it and then we check for string, if false reject it.
export function requireString(value: unknown, field: string): string {
  if (typeof value !== 'string' || value.trim() === '') {
    throw new HttpError(400, `${field} is required`)
  }
  return value.trim()
}

// Reads an optional text field. Empty or missing becomes null (stored as NULL in the database).
// Use case: Place of birth field
export function optionalString(value: unknown): string | null {
  if (typeof value !== 'string' || value.trim() === '') {
    return null
  }
  return value.trim()
}

// A simple format check: something@something.something, with no spaces.
// Uses regular expressions to validate email format
export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
}

// AUTH-03: at least 8 characters, at least one letter and one digit.
export function isStrongPassword(password: string): boolean {
  return password.length >= 8 && /[a-zA-Z]/.test(password) && /[0-9]/.test(password)
}

// AUTH-02: ana@unsa.ba and ana@etf.unsa.ba both belong to the domain unsa.ba.
// split cuts the email input before @ and after it ([1] takes part after @).
// Email is accepted if domain equals the main one, or ends with main domain (ex: unsa.ba)
export function emailMatchesDomain(email: string, domain: string): boolean {
  const emailDomain = email.split('@')[1]
  if (!emailDomain) {
    return false
  }
  return emailDomain === domain || emailDomain.endsWith('.' + domain)
}

// Reads an id from the URL (e.g. "/api/guides/3" gives "3").
// URL parts are always text, so we convert to a number and check it's a positive whole number.
export function parseId(value: unknown): number {
  const id = Number(value)
  if (isNaN(id) || id <= 0 || !Number.isInteger(id)) {
    throw new HttpError(400, 'Invalid id')
  }
  return id
}

// INS-04: reads an optional id from the query string (e.g. "?programId=5" gives "5").
// Missing or empty → undefined, which means "don't filter". Anything else must be a valid id (400 otherwise).
export function optionalId(value: unknown, field: string): number | undefined {
  if (value === undefined || value === '') {
    return undefined
  }
  const id = Number(value)
  if (!Number.isInteger(id) || id <= 0) {
    throw new HttpError(400, `${field} must be a valid id`)
  }
  return id
}

// INS-01: the session lengths a post can have, in minutes
export const SESSION_LENGTHS = [30, 45, 60, 90, 120]

// INS-01: session length must be one of SESSION_LENGTHS. Throws 400 otherwise.
// Number() also accepts "60" (text), in case a form sends it as text.
export function requireSessionLength(value: unknown): number {
  const minutes = Number(value)
  if (!SESSION_LENGTHS.includes(minutes)) {
    throw new HttpError(400, `Session length must be one of: ${SESSION_LENGTHS.join(', ')} minutes`)
  }
  return minutes
}

// INS-01: price per session in KM. Empty, missing or 0 → null, which the app shows as "Free".
// Otherwise a whole number up to 1000 (a sanity limit against typos like 15000).
export function optionalPrice(value: unknown): number | null {
  if (value === undefined || value === null || value === '') {
    return null
  }
  const price = Number(value)
  if (!Number.isInteger(price) || price < 0 || price > 1000) {
    throw new HttpError(400, 'Price must be a whole number of KM from 0 to 1000, or empty for free')
  }
  return price === 0 ? null : price
}

// ADM-04: is this a full web address (http:// or https://)? Used for links that open a page.
// new URL() throws for text that isn't an address at all ("gras.ba", "hello"), so we catch that.
// Checking the protocol also rejects addresses like "javascript:alert(1)", which would run code.
export function isWebUrl(value: string): boolean {
  try {
    const url = new URL(value)
    return url.protocol === 'http:' || url.protocol === 'https:'
  } catch {
    return false
  }
}


// ADM-03: reads a required number (a price, a coordinate). A form can send it as a number (154)
// or as text ("154"), so both are accepted. Number() alone isn't enough: Number('') and
// Number(null) are 0, so an empty price would quietly become 0 KM.
export function requireNumber(value: unknown, field: string): number {
  if (typeof value !== 'number' && typeof value !== 'string') {
    throw new HttpError(400, `${field} is required`)
  }
  if (typeof value === 'string' && value.trim() === '') {
    throw new HttpError(400, `${field} is required`)
  }
  const number = Number(value)
  if (!Number.isFinite(number)) {
    throw new HttpError(400, `${field} must be a number`)
  }
  return number
}