type Props = {
  text: string
  selected: boolean
  onClick: () => void
}

// UI-10: one choice in a dropdown's list. The chosen one is tinted and has a check mark.
// A click chooses it and closes the dropdown.
export default function DropdownRow({ text, selected, onClick }: Props) {
  return (
    <button
      type="button"
      className={selected ? 'dd-row selected' : 'dd-row'}
      aria-pressed={selected}
      onClick={(event) => {
        onClick()
        event.currentTarget.closest('dialog')?.close() // chosen, so close the panel this row is in
      }}
    >
      <span>{text}</span>
      {selected && (
        <svg className="dd-icon" viewBox="0 0 24 24" aria-hidden="true">
          <path d="M5 12.5 L9.5 17 L19 7.5" />
        </svg>
      )}
    </button>
  )
}
