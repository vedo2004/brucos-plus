import { useState, type ComponentProps } from 'react'

// Everything a normal <input> takes, except the two things this component decides itself
type Props = Omit<ComponentProps<'input'>, 'type' | 'className'>

// UI-11: a password field with an eye button inside it, which shows or hides the text.
// Use it instead of <input type="password">. Every field remembers on its own whether it is visible.
export default function PasswordInput(props: Props) {
  const [visible, setVisible] = useState(false)

  return (
    <div className="password-field">
      <input {...props} type={visible ? 'text' : 'password'} className="form-control" />
      <button
        type="button"
        className="password-eye"
        aria-label={visible ? 'Hide password' : 'Show password'}
        onClick={() => setVisible(!visible)}
      >
        <svg className="dd-icon" viewBox="0 0 24 24" aria-hidden="true">
          <path d="M2 12 C5 6.5 8.5 4.5 12 4.5 S19 6.5 22 12 C19 17.5 15.5 19.5 12 19.5 S5 17.5 2 12 Z" />
          <circle cx="12" cy="12" r="3" />
          {/* Visible: a line through the eye, because a click hides the password again */}
          {visible && <path d="M4 4 L20 20" />}
        </svg>
      </button>
    </div>
  )
}
