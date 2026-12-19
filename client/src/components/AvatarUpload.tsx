import { useRef, useState, type ChangeEvent } from 'react'
import { api } from '../api'
import type { User } from '../types'
import { useAuth } from '../context/AuthContext'
import Avatar from './Avatar'
import ErrorMessage from './ErrorMessage'

// The same rules as the server (AUTH-04). Checked here only so the student gets the
// message at once; the server checks every file again.
const MAX_BYTES = 2 * 1024 * 1024
const ALLOWED_TYPES = ['image/jpeg', 'image/png']

type Props = {
  centered?: boolean // UI-03: picture above the buttons, all centered (welcome page); default: side by side (profile)
}

// AUTH-04 / AUTH-08: my picture with Upload (or Replace) and Remove
export default function AvatarUpload({ centered = false }: Props) {
  const { user, updateUser } = useAuth()
  // A handle on the hidden <input type="file">, so our own button can open it
  const fileInput = useRef<HTMLInputElement>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  if (!user) return null

  async function handleFileChosen(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    event.target.value = '' // so choosing the same file again still counts as a change
    if (!file) return // the student closed the file window without choosing

    setError(null)
    if (!ALLOWED_TYPES.includes(file.type)) {
      setError('Choose a JPG or PNG picture')
      return
    }
    if (file.size > MAX_BYTES) {
      setError('The picture must be 2 MB or smaller')
      return
    }

    // A file can't go in JSON: FormData sends it as multipart/form-data, in the field multer expects
    const formData = new FormData()
    formData.append('avatar', file)

    setBusy(true)
    try {
      const data = await api.post<{ user: User }>('/users/me/avatar', formData)
      updateUser(data.user)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Upload failed')
    } finally {
      setBusy(false)
    }
  }

  async function removePicture() {
    setError(null)
    setBusy(true)
    try {
      const data = await api.delete<{ user: User }>('/users/me/avatar')
      updateUser(data.user)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Removing failed')
    } finally {
      setBusy(false)
    }
  }
// UI-03: the two layouts differ only in these classes
const layoutClass = centered
  ? 'd-flex flex-column align-items-center text-center gap-3'
  : 'd-flex flex-wrap align-items-center gap-3'
const buttonsClass = centered ? 'd-flex flex-wrap justify-content-center gap-2' : 'd-flex flex-wrap gap-2'

return (
  <div>
    <div className={layoutClass}>
      <Avatar user={user} size={96} />
      <div>
        <div className={buttonsClass}>
            <button
              type="button"
              className="btn btn-primary btn-sm"
              disabled={busy}
              onClick={() => fileInput.current?.click()}
            >
              {busy ? 'Please wait…' : user.avatarUrl ? 'Replace picture' : 'Upload picture'}
            </button>
            {user.avatarUrl && (
              <button type="button" className="btn btn-outline-primary btn-sm" disabled={busy} onClick={removePicture}>
                Remove
              </button>
            )}
          </div>
          <div className="form-text">JPG or PNG, up to 2 MB.</div>
        </div>
      </div>

      {/* Hidden: the button above opens it. accept= only filters the file window. */}
      <input
        ref={fileInput}
        type="file"
        accept="image/jpeg,image/png"
        className="d-none"
        onChange={handleFileChosen}
      />

      <ErrorMessage message={error} />
    </div>
  )
}