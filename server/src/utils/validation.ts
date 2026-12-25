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

// INS-01: bookable hours (07:00–22:00), in minutes after midnight
const DAY_START = 7 * 60 // 420 = 07:00
const DAY_END = 22 * 60 // 1320 = 22:00
const MAX_SLOTS = 10
const WEEKDAY_NAMES = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']

// INS-01: "18:15" → 1095 (minutes after midnight). Minutes must be 00, 15, 30 or 45.
// label says which field is wrong in the message, e.g. "Slot 2 From".
function parseTime(value: unknown, label: string): number {
  const match = typeof value === 'string' ? /^(\d{2}):(\d{2})$/.exec(value) : null
  if (!match) {
    throw new HttpError(400, `${label} must be a time like 18:15`)
  }
  const hours = Number(match[1])
  const minutes = Number(match[2])
  if (hours > 23 || ![0, 15, 30, 45].includes(minutes)) {
    throw new HttpError(400, `${label}: minutes must be 00, 15, 30 or 45`)
  }
  return hours * 60 + minutes
}

// INS-01, INS-05: 1095 → "18:15", the format the API sends back
export function minutesToTime(totalMinutes: number): string {
  const hours = Math.floor(totalMinutes / 60)
  const minutes = totalMinutes % 60
  return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`
}

// INS-01: one checked slot, as AvailabilitySlot stores it
export type AvailabilityInput = {
  weekday: number // 1 = Monday … 7 = Sunday
  startMinute: number
  endMinute: number
}

// INS-01: reads and checks the weekly availability: [{ weekday: 4, start: "18:15", end: "20:15" }, …]
// Rules: 1–10 slots, weekday 1–7, times 07:00–22:00 with minutes 00/15/30/45, Until after From,
// each slot at least one session long, no overlapping slots on the same day.
// Returns the slots sorted by day and time, ready to save. Throws 400 with a clear message.
export function readAvailability(value: unknown, sessionLength: number): AvailabilityInput[] {
  if (!Array.isArray(value) || value.length === 0) {
    throw new HttpError(400, 'Add at least one time slot')
  }
  if (value.length > MAX_SLOTS) {
    throw new HttpError(400, `At most ${MAX_SLOTS} time slots`)
  }

  // 1. Check each slot on its own
  const slots = value.map((raw, index): AvailabilityInput => {
    const label = `Slot ${index + 1}`
    if (typeof raw !== 'object' || raw === null) {
      throw new HttpError(400, `${label} is not valid`)
    }
    const slot = raw as Record<string, unknown>

    const weekday = Number(slot.weekday)
    if (!Number.isInteger(weekday) || weekday < 1 || weekday > 7) {
      throw new HttpError(400, `${label}: choose a weekday`)
    }

    const startMinute = parseTime(slot.start, `${label} From`)
    const endMinute = parseTime(slot.end, `${label} Until`)

    if (startMinute < DAY_START || endMinute > DAY_END) {
      throw new HttpError(400, `${label}: times must be between 07:00 and 22:00`)
    }
    if (endMinute <= startMinute) {
      throw new HttpError(400, `${label}: Until must be later than From`)
    }
    if (endMinute - startMinute < sessionLength) {
      throw new HttpError(400, `${label} must be at least one session long (${sessionLength} minutes)`)
    }

    return { weekday, startMinute, endMinute }
  })

  // 2. No two slots on the same day may overlap. After sorting by day and start time,
  //    only neighbours on the same day need comparing.
  slots.sort((a, b) => a.weekday - b.weekday || a.startMinute - b.startMinute)
  for (let i = 1; i < slots.length; i++) {
    const previous = slots[i - 1]
    const current = slots[i]
    if (current.weekday === previous.weekday && current.startMinute < previous.endMinute) {
      throw new HttpError(400, `${WEEKDAY_NAMES[current.weekday - 1]} slots overlap`)
    }
  }

  return slots
}

// INS-01: an optional true/false field (a checkbox). Missing → false.
export function optionalBoolean(value: unknown, field: string): boolean {
  if (value === undefined || value === null) {
    return false
  }
  if (typeof value !== 'boolean') {
    throw new HttpError(400, `${field} must be true or false`)
  }
  return value
}

// INS-16: a true/false field that must be sent. Unlike optionalBoolean, a missing one is an error:
// an empty body must not pause a post by accident.
export function requireBoolean(value: unknown, field: string): boolean {
  if (typeof value !== 'boolean') {
    throw new HttpError(400, `${field} must be true or false`)
  }
  return value
}

// INS-10: a rating score. Only a real whole number from 1 to 5 is accepted (not "5" as text).
export function requireScore(value: unknown): number {
  if (typeof value !== 'number' || !Number.isInteger(value) || value < 1 || value > 5) {
    throw new HttpError(400, 'Score must be a whole number from 1 to 5')
  }
  return value
}

