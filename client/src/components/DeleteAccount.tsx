import { startTransition, useRef, useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router'
import { api } from '../api'
import { useAuth } from '../context/AuthContext'
import ErrorMessage from './ErrorMessage'
import PasswordInput from './PasswordInput'

// AUTH-14: delete my own account. A button next to Edit profile, and the pop-up it opens. The account is
// only deleted after the password and "Yes, delete my account".
// The pop-up is a <dialog>, like the dropdowns: Escape closes it and the page behind can't be clicked.
export default function DeleteAccount() {
  const { logout } = useAuth()
  const navigate = useNavigate()
  const popup = useRef<HTMLDialogElement>(null)
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [deleting, setDeleting] = useState(false)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError(null)
    setDeleting(true)
    try {
      const data = await api.delete<{ message: string }>('/users/me', { password })
      // Leave the page and log out in ONE step. Logging out first would make ProtectedRoute
      // redirect to /login by itself, without the message.
      navigate('/login', { replace: true, state: { message: data.message } })
      startTransition(() => logout())
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Deleting your account failed')
      setDeleting(false)
    }
  }

  // Runs after every way of closing (the button or Escape): don't leave the password in the field
  function handleClose() {
    setPassword('')
    setError(null)
  }

  return (
    <>
      <button type="button" className="btn btn-outline-danger" onClick={() => popup.current?.showModal()}>
        Delete account
      </button>

      <dialog ref={popup} className="popup" aria-labelledby="deleteTitle" onClose={handleClose}>
        <h2 id="deleteTitle" className="h4 fw-bold">Delete account</h2>
        <p className="mb-2">This can't be undone. We delete:</p>
        <ul>
          <li>your profile and picture</li>
          <li>your tutoring offers and every lesson booked on them</li>
          <li>the lessons you booked, and all ratings you gave or got</li>
        </ul>
        <p>Nobody gets a message about it. If you have lessons coming up, write to the other person first.</p>

        <form onSubmit={handleSubmit}>
          <ErrorMessage message={error} />
          <div className="mb-4">
            <label htmlFor="deletePassword" className="form-label">Your password</label>
            <PasswordInput
              id="deletePassword"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              autoComplete="current-password"
              required
            />
          </div>
          <div className="d-flex flex-wrap gap-2">
            <button type="submit" className="btn btn-danger" disabled={deleting}>
              {deleting ? 'Deleting…' : 'Yes, delete my account'}
            </button>
            <button type="button" className="btn btn-outline-secondary" onClick={() => popup.current?.close()} disabled={deleting}>
              Keep my account
            </button>
          </div>
        </form>
      </dialog>
    </>
  )
}