import { Link, useLocation } from 'react-router'
import { useAuth } from '../../context/AuthContext'
import AvatarUpload from '../../components/AvatarUpload'
import CenteredCard from '../../components/CenteredCard'

// AUTH-04: after the first successful login, LoginPage sends the student here:
// add a profile picture now, or skip (it can be added later on the profile page)
export default function WelcomePhotoPage() {
  const { user } = useAuth()

  // AUTH-07: LoginPage tells us where the student was going (already checked there); home if nothing
  const location = useLocation()
  const next = (location.state as { from?: string } | null)?.from ?? '/'

  return (
    <CenteredCard
      title={`Welcome to Brucoš+${user ? `, ${user.firstName}` : ''}!`}
      subtitle="Add a profile picture so other students recognize you. You can change it any time on your profile."
    >
      {/* UI-03: picture and buttons centered under each other */}
      <AvatarUpload centered />

      <div className="d-flex justify-content-center border-top mt-4 pt-3">
        {/* After an upload the student sees the picture here, so the button says Continue */}
        <Link to={next} replace className={user?.avatarUrl ? 'btn btn-primary' : 'btn btn-outline-primary'}>
          {user?.avatarUrl ? 'Continue' : 'Skip for now'}
        </Link>
      </div>
    </CenteredCard>
  )
}