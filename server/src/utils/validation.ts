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