// Shows a date the server sent (ISO text in UTC) as day/month/year, e.g. "15/01/2027".
// new Date() reads the text, toLocaleDateString shows it in the browser's time zone (Sarajevo).
export function formatDate(isoDate: string): string {
  return new Date(isoDate).toLocaleDateString('en-GB')
}
