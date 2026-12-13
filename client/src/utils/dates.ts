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
