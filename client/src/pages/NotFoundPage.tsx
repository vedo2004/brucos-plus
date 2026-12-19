import { Link } from 'react-router'
import CenteredCard from '../components/CenteredCard'

// Every address that matches no route (App.tsx and each section's routes file end with path="*").
// UI-03: the same card as the login pages, with a big "404" in place of an icon.
export default function NotFoundPage() {
  return (
    <CenteredCard
      title="Page not found"
      icon={<p className="display-3 fw-bold text-brand mb-2">404</p>}
      subtitle="The page you're looking for doesn't exist or was moved."
    >
      <Link to="/" className="btn btn-primary w-100">
        Back to home
      </Link>
    </CenteredCard>
  )
}