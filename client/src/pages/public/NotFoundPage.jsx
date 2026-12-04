import { Link } from 'react-router-dom'

export default function NotFoundPage() {
  return (
    <div className="container py-5 text-center">
      <h1>Page not found</h1>
      <Link to="/">Back to home</Link>
    </div>
  )
}
