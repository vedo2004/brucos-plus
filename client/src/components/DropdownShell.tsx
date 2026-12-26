import { useRef, useState, type KeyboardEvent, type ReactNode } from 'react'
import { flushSync } from 'react-dom'

type Props = {
  id?: string // for the <label htmlFor=…> above the field
  label: string // what is being chosen, e.g. "Faculty": the title on phones, and for screen readers
  text: string // what the closed field shows
  detail?: string // small grey text under it, e.g. "UNSA"
  value: string // '' = nothing chosen yet (only used by the required check)
  required?: boolean
  disabled?: boolean
  className?: string // e.g. "dd-sm" (small) or "dd-auto" (not the full width)
  onOpen?: () => void
  children: ReactNode // the list
}

// UI-10: the part that every dropdown shares: the field, and the panel that opens and closes.
// On a computer the panel drops down under the field, on phones it slides up from the bottom.
// The panel is a <dialog>: the browser shows it above everything (also outside a glass card),
// closes it on Escape and gives the focus back to the field.
export default function DropdownShell(props: Props) {
  const { id, label, text, detail, value, required, disabled, className = '', onOpen, children } = props
  const field = useRef<HTMLButtonElement>(null)
  const panel = useRef<HTMLDialogElement>(null)
  const [open, setOpen] = useState(false)

  function openPanel() {
    if (!field.current || !panel.current) return
    const dialog = panel.current

    // Normally React updates the page a moment later. flushSync does it now, so the list is ready
    // (the right university is unfolded) before the panel opens.
    flushSync(() => {
      onOpen?.()
      setOpen(true)
    })

    // Where the field is in the window, and how much room there is under and above it
    const box = field.current.getBoundingClientRect()
    const windowSize = document.documentElement // clientWidth and clientHeight: without the scrollbar
    const below = windowSize.clientHeight - box.bottom - 20
    const above = box.top - 20
    const upwards = below < 260 && above > below

    // CSS uses these numbers from 768px up (.dd-panel); phones ignore them.
    // They must be there before showModal(), or the browser scrolls to the panel's old place.
    const style = dialog.style
    style.setProperty('--dd-width', `${box.width}px`)
    style.setProperty('--dd-room', `${upwards ? above : below}px`)
    style.setProperty('--dd-left', `${box.left}px`)
    style.setProperty('--dd-top', upwards ? 'auto' : `${box.bottom + window.scrollY + 8}px`)
    style.setProperty('--dd-bottom', upwards ? `${windowSize.clientHeight - box.top - window.scrollY + 8}px` : 'auto')
    dialog.showModal()

    // Now the panel has a width: if it sticks out on the right, move it to the left
    const furthest = windowSize.clientWidth - dialog.offsetWidth - 12
    if (box.left > furthest) style.setProperty('--dd-left', `${furthest}px`)

    // Start at the chosen row, so it is in view and the arrow keys continue from there
    const start = dialog.querySelector<HTMLElement>('.dd-row.selected') ?? dialog.querySelector<HTMLElement>('.dd-row')
    start?.focus()
  }

  function closePanel() {
    panel.current?.close()
  }

  // Arrow keys move between the rows, like in a normal dropdown
  function handleKeyDown(event: KeyboardEvent<HTMLDialogElement>) {
    if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return
    event.preventDefault() // the list would otherwise scroll as well
    const rows = [...event.currentTarget.querySelectorAll<HTMLElement>('.dd-row')].filter(
      (row) => getComputedStyle(row).visibility === 'visible', // not the ones in a closed university
    )
    const current = rows.indexOf(document.activeElement as HTMLElement)
    const next = event.key === 'ArrowDown' ? current + 1 : current - 1
    rows[Math.max(0, Math.min(next, rows.length - 1))]?.focus()
  }

  return (
    <div className={`dd ${className}`}>
      <button
        ref={field}
        id={id}
        type="button"
        className={open ? 'dd-field open' : 'dd-field'}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-label={`${label}: ${text}`}
        disabled={disabled}
        onClick={openPanel}
      >
        <span className="dd-value">
          <span>{text}</span>
          {detail && <span className="dd-detail">{detail}</span>}
        </span>
        <svg className="dd-icon dd-arrow" viewBox="0 0 24 24" aria-hidden="true">
          <path d="M6 9 L12 15 L18 9" />
        </svg>
      </button>

      {/* An invisible text field with the same value: with it the browser still says
          "Please fill out this field" when a form is sent without a choice */}
      {required && (
        <input className="dd-required" tabIndex={-1} aria-hidden="true" value={value} onChange={() => {}} disabled={disabled} required />
      )}

      <dialog
        ref={panel}
        className="dd-panel"
        aria-label={label}
        onClose={() => setOpen(false)}
        onKeyDown={handleKeyDown}
        onClick={(event) => {
          // The dark layer belongs to the dialog itself; everything else is inside .dd-inside
          if (event.target === event.currentTarget) closePanel()
        }}
      >
        <div className="dd-inside">
          <div className="dd-head">
            <span className="h4 mb-0">{label}</span>
            <button type="button" className="btn btn-outline-primary dd-close" aria-label="Close" onClick={closePanel}>
              <svg className="dd-icon" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M6 6 L18 18 M18 6 L6 18" />
              </svg>
            </button>
          </div>
          {children}
        </div>
      </dialog>
    </div>
  )
}
