import { Link, useLocation } from 'react-router'
import CenteredCard from '../../components/CenteredCard'
import StatusIcon from '../../components/StatusIcon'

// handles the case where user may open /check-email directly in url, which would result in null LocationState (no registration done)
type LocationState = {
  email?: string
} | null

// AUTH-10, UI-03: after registering, the student is told to open the link in the email
export default function CheckEmailPage() {
  const location = useLocation() // gives information about current page incluing the state that was passed with navigate()
  const state = location.state as LocationState
  const email = state?.email

  return (
    <CenteredCard
      title="Check your inbox"
      icon={<StatusIcon name="mail" />}
      subtitle={
        <>
          We sent a verification link to {email ? <strong className="text-body">{email}</strong> : 'your email address'}.
        </>
      }
    >
      <p className="text-center text-body-secondary">
        Click the link in the email to activate your account. It works for 24 hours. Not there? Look in your
        Spam or Junk folder.
      </p>
      <Link to="/login" className="btn btn-outline-primary w-100 mt-2">
        Go to log in
      </Link>
    </CenteredCard>
  )
}