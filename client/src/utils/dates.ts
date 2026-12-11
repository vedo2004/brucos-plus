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
