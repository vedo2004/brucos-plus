// Shows a date the server sent (ISO text in UTC) as day/month/year, e.g. "15/01/2027".
// new Date() reads the text, toLocaleDateString shows it in the browser's time zone (Sarajevo).
export function formatDate(isoDate: string): string {
  return new Date(isoDate).toLocaleDateString('en-GB')
}

// SCH-04: true when the deadline has already passed. Same rule as the server's sort
// (server/src/routes/scholarships.ts), so a card is never sorted as open but labelled Closed.
export function isClosed(isoDate: string): boolean {
  return new Date(isoDate) < new Date()
}

// SCH-06: the three states of the badge next to the deadline
export type DeadlineStatus = 'active' | 'closingSoon' | 'closed'

// How many milliseconds are in 7 days (7 days × 24 h × 60 min × 60 s × 1000 ms)
const SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000

// SCH-06: works out the status from the deadline every time, nothing is stored.
// Closed uses the same rule as isClosed, so the badge and the button always agree.
export function getDeadlineStatus(isoDate: string): DeadlineStatus {
  const msLeft = new Date(isoDate).getTime() - Date.now()

  if (msLeft < 0) {
    return 'closed'
  }
  if (msLeft <= SEVEN_DAYS_MS) {
    return 'closingSoon'
  }
  return 'active'
}

// How many milliseconds are in one day
const DAY_MS = 24 * 60 * 60 * 1000

// UI-01: how many calendar days until the deadline, e.g. 27 on 19 Dec for a deadline on 15 Jan.
// Both dates are moved to midnight first, so the time of day doesn't matter: 0 = the deadline is today.
export function daysLeft(isoDate: string): number {
  const deadline = new Date(isoDate)
  const today = new Date()
  deadline.setHours(0, 0, 0, 0)
  today.setHours(0, 0, 0, 0)
  // Math.round, not floor: a day with a clock change (end of March, end of October) is 23 or 25 hours
  return Math.round((deadline.getTime() - today.getTime()) / DAY_MS)
}

// UI-01, UI-12: "27 days left", "1 day left", or "Last day" when the deadline is today
export function daysLeftText(isoDate: string): string {
  const days = daysLeft(isoDate)
  if (days === 0) return 'Last day'
  return `${days} ${days === 1 ? 'day' : 'days'} left`
}

// ADM-05: the same day for an <input type="date">, which only understands "2027-01-15".
// Sweden writes dates exactly like that, so its format saves us building the text by hand.
export function toDateInput(isoDate: string): string {
  return new Date(isoDate).toLocaleDateString('sv-SE')
}