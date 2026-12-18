import { Link, useLocation } from 'react-router'
import { useAuth } from '../../context/AuthContext'
import AvatarUpload from '../../components/AvatarUpload'

// AUTH-04: after the first successful login, LoginPage sends the student here:
// add a profile picture now, or skip (it can be added later on the profile page)
export default function WelcomePhotoPage() {
  const { user } = useAuth()

  // AUTH-07: LoginPage tells us where the student was going (already checked there); home if nothing
  const location = useLocation()
  const next = (location.state as { from?: string } | null)?.from ?? '/'

  return (
    <div className="container py-5">
      <div className="row justify-content-center">
        <div className="col-md-8 col-lg-6">
          <div className="card">
            <div className="card-body p-4">
              <h1 className="h3 mb-2">Welcome to Brucoš+{user && `, ${user.firstName}`}!</h1>
              <p className="text-body-secondary mb-4">
                Add a profile picture so other students recognize you. You can change it any time on
                your profile.
              </p>

              <AvatarUpload />

              <div className="d-flex justify-content-end mt-4">
                {/* After an upload the student sees the picture here, so the button says Continue */}
                <Link to={next} replace className={user?.avatarUrl ? 'btn btn-primary' : 'btn btn-outline-primary'}>
                  {user?.avatarUrl ? 'Continue' : 'Skip for now'}
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}