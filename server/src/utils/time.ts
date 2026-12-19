import { HttpError } from '../middleware/errors'

// INS-06: all booking times are Sarajevo times. The database stores moments in UTC,
// so these helpers translate between "a day + minutes after midnight in Sarajevo" and a real Date.

const TIME_ZONE = 'Europe/Sarajevo'

// INS-06: how many days ahead a student can book (today + 30)
export const BOOKING_DAYS = 30

const MINUTE_MS = 60 * 1000
const DAY_MS = 24 * 60 * MINUTE_MS

// One formatter, made once: it shows any moment as Sarajevo calendar date and clock time.
// hourCycle 'h23' gives 00–23 (not 24:00 at midnight).
const sarajevoFormatter = new Intl.DateTimeFormat('en-GB', {
  timeZone: TIME_ZONE,
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
  hourCycle: 'h23',
})

type LocalParts = { year: number; month: number; day: number; hour: number; minute: number; second: number }

// Splits a moment into Sarajevo year, month, day, hour, minute, second (as numbers)
function sarajevoParts(date: Date): LocalParts {
  const parts: Record<string, number> = {}
  for (const part of sarajevoFormatter.formatToParts(date)) {
    if (part.type !== 'literal') {
      parts[part.type] = Number(part.value)
    }
  }
  return {
    year: parts.year,
    month: parts.month,
    day: parts.day,
    hour: parts.hour,
    minute: parts.minute,
    second: parts.second,
  }
}

// How many minutes Sarajevo is ahead of UTC at that moment: 60 in winter, 120 in summer
function sarajevoOffsetMinutes(date: Date): number {
  const p = sarajevoParts(date)
  const sameClockInUtc = Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second)
  return Math.round((sameClockInUtc - date.getTime()) / MINUTE_MS)
}

// 2026, 12, 4 → "2026-12-04"
function toDateText(year: number, month: number, day: number): string {
  return `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`
}

// "2026-12-24" → [2026, 12, 24]
function splitDateText(dateText: string): [number, number, number] {
  const [year, month, day] = dateText.split('-').map(Number)
  return [year, month, day]
}

// INS-06: reads ?date=2026-12-24 and checks it's a real calendar day. Throws 400 otherwise.
export function readDate(value: unknown): string {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    throw new HttpError(400, 'Date must look like 2026-12-24')
  }
  const [year, month, day] = splitDateText(value)
  // Date.UTC rolls 2026-02-30 over to 2 March, so a changed day means it doesn't exist
  const check = new Date(Date.UTC(year, month - 1, day))
  if (check.getUTCMonth() !== month - 1 || check.getUTCDate() !== day) {
    throw new HttpError(400, 'That date does not exist')
  }
  return value
}

// Today's date in Sarajevo, e.g. "2026-12-19" (the server's own clock could be in another zone)
export function todaySarajevo(): string {
  const p = sarajevoParts(new Date())
  return toDateText(p.year, p.month, p.day)
}

// "2026-12-19" + 30 → "2027-01-18"
export function addDays(dateText: string, days: number): string {
  const [year, month, day] = splitDateText(dateText)
  const moved = new Date(Date.UTC(year, month - 1, day) + days * DAY_MS)
  return toDateText(moved.getUTCFullYear(), moved.getUTCMonth() + 1, moved.getUTCDate())
}

// INS-06: true when the date is today or up to 30 days ahead (Sarajevo calendar)
export function isInBookingWindow(dateText: string): boolean {
  const today = todaySarajevo()
  // "YYYY-MM-DD" texts sort like dates, so plain < and > compare them correctly
  return dateText >= today && dateText <= addDays(today, BOOKING_DAYS)
}

// "2026-12-24" → 4 (1 = Monday … 7 = Sunday, the same numbers as AvailabilitySlot.weekday)
export function weekdayOf(dateText: string): number {
  const [year, month, day] = splitDateText(dateText)
  const jsDay = new Date(Date.UTC(year, month - 1, day)).getUTCDay() // 0 = Sunday … 6 = Saturday
  return jsDay === 0 ? 7 : jsDay
}

// INS-06: Sarajevo day + minutes after midnight → the real moment to store.
// "2026-12-24", 1080 (18:00) → 2026-12-24T17:00:00.000Z in winter (Sarajevo is UTC+1)
export function sarajevoToUtc(dateText: string, minutes: number): Date {
  const [year, month, day] = splitDateText(dateText)
  // First pretend the Sarajevo clock time is UTC, then move back by Sarajevo's offset
  const guess = new Date(Date.UTC(year, month - 1, day, 0, minutes))
  return new Date(guess.getTime() - sarajevoOffsetMinutes(guess) * MINUTE_MS)
}

// INS-06: the reverse — a stored moment → Sarajevo day and minutes after midnight.
// 2026-12-24T17:00:00.000Z → { date: "2026-12-24", minutes: 1080 }
export function utcToSarajevo(date: Date): { date: string; minutes: number } {
  const p = sarajevoParts(date)
  return { date: toDateText(p.year, p.month, p.day), minutes: p.hour * 60 + p.minute }
}
