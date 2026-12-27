import { CALENDARIFIC_API_KEY } from '../config'
import { HttpError } from '../middleware/errors'

// INS-15: holidays in Bosnia and Herzegovina, loaded from the Calendarific API.
// If there's no key or Calendarific doesn't answer, the list is empty: booking still works,
// only without greyed out holidays.

export type Holiday = {
  date: string // "2027-01-01"
  name: string // "New Year's Day"
}

// The part of Calendarific's answer that we use
type CalendarificAnswer = {
  response: {
    holidays: { name: string; date: { iso: string }; type: string[] }[]
  }
}

const MINUTE_MS = 60 * 1000
const KEEP_MS = 24 * 60 * MINUTE_MS // a loaded year is kept for a day (free plan: 500 requests a month)
const RETRY_MS = 5 * MINUTE_MS // after a failure, ask again only after 5 minutes
const TIMEOUT_MS = 3000 // don't make the student wait longer than 3 seconds

// Loaded years: 2027 → its holidays, and until when we use them without asking again.
// It lives in memory, so it's empty again after the server restarts.
const cache = new Map<number, { holidays: Holiday[]; until: number }>()

// Religious holidays that also block booking. Calendarific marks them as optional, so we pick them
// by the start of their name: "Eid al-Fitr" also finds "Eid al-Fitr (Provisional)".
const RELIGIOUS_HOLIDAYS = [
  'Christmas Day',
  'Orthodox Christmas Day',
  'Easter Sunday',
  'Orthodox Easter Sunday',
  'Eid al-Fitr',
  'Feast of the Sacrifice', // Eid al-Adha (Kurban-bajram)
]

// Official public holidays and the religious ones above. Everything else stays bookable,
// e.g. Christmas Eve, Valentine's Day and Day of the Republika Srpska (9 January).
function blocksBooking(name: string, types: string[]): boolean {
  return types.includes('National holiday') || RELIGIOUS_HOLIDAYS.some((start) => name.startsWith(start))
}

// Calendarific calls 2 January "New Year's (Day 2)", which reads oddly in our list
function displayName(name: string): string {
  return name.startsWith('New Year') && name.includes('Day 2') ? "New Year's holiday" : name
}

// Asks Calendarific for one year. Throws if it doesn't answer in time or answers with an error.
async function fetchYear(year: number): Promise<Holiday[]> {
  const params = new URLSearchParams({
    api_key: CALENDARIFIC_API_KEY,
    country: 'BA',
    year: String(year),
  })
  const res = await fetch(`https://calendarific.com/api/v2/holidays?${params}`, {
    signal: AbortSignal.timeout(TIMEOUT_MS),
  })
  if (!res.ok) {
    throw new Error(`Calendarific answered ${res.status}`)
  }
  const data = (await res.json()) as CalendarificAnswer

  return data.response.holidays
    .filter((holiday) => blocksBooking(holiday.name, holiday.type))
    .map((holiday) => ({ date: holiday.date.iso.slice(0, 10), name: displayName(holiday.name) }))
}

// One year's holidays: from memory if we have them, otherwise from Calendarific. Never throws.
async function getYear(year: number): Promise<Holiday[]> {
  if (!CALENDARIFIC_API_KEY) {
    return []
  }
  const saved = cache.get(year)
  if (saved && saved.until > Date.now()) {
    return saved.holidays
  }

  try {
    const holidays = await fetchYear(year)
    cache.set(year, { holidays, until: Date.now() + KEEP_MS })
    return holidays
  } catch (err) {
    console.warn(`INS-15: could not load the holidays of ${year}:`, err instanceof Error ? err.message : err)
    const holidays = saved?.holidays ?? [] // an old list is better than none
    cache.set(year, { holidays, until: Date.now() + RETRY_MS })
    return holidays
  }
}

// INS-15: the holidays from one day to another, both included. In December the 30 days
// reach into the next year, so it may need two years.
export async function getHolidays(from: string, to: string): Promise<Holiday[]> {
  const years = new Set([Number(from.slice(0, 4)), Number(to.slice(0, 4))]) // a Set drops the double
  const lists = await Promise.all([...years].map(getYear))
  return lists.flat().filter((holiday) => holiday.date >= from && holiday.date <= to)
}

// INS-15: throws 400 if the day is a holiday. The slots and booking routes call it,
// because a greyed out button alone doesn't stop a request sent without the page.
export async function checkNotHoliday(date: string): Promise<void> {
  const [holiday] = await getHolidays(date, date)
  if (holiday) {
    throw new HttpError(400, `${holiday.name} is a holiday. Pick another day`)
  }
}
