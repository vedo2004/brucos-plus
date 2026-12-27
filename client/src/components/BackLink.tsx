import { Link } from 'react-router'

type Props = {
  to: string // the list, e.g. "/student-life?tab=Banking"
  text: string // its name, e.g. "Student life"
}

// UI-12: "← Student life" on top of a detail page
export default function BackLink({ to, text }: Props) {
  return (
    <Link to={to} className="btn btn-outline-primary detail-back">
      <svg className="dd-icon" viewBox="0 0 24 24" aria-hidden="true">
        <path d="M19 12 H5 M11 6 L5 12 L11 18" />
      </svg>
      {text}
    </Link>
  )
}