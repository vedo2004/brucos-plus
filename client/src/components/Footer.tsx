// Small page footer. Snazzy Maps asks for credit for the map style (DORM-03, DORM-07).
export default function Footer() {
  return (
    <footer className="container py-4 text-center small text-body-secondary">
      Brucoš+ · CS412 course project · Map style: "Muted Blue" by Anonymous,{' '}
      <a href="https://snazzymaps.com/style/83/muted-blue" target="_blank" rel="noreferrer">
        Snazzy Maps
      </a>
    </footer>
  )
}