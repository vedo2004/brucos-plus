import DropdownRow from './DropdownRow'
import DropdownShell from './DropdownShell'

export type DropdownOption = {
  value: string
  label: string
}

type Props = {
  id?: string // for the <label htmlFor=…> above the field
  label: string // what is being chosen, e.g. "Faculty"
  value: string // the chosen option's value; '' = nothing chosen
  options: DropdownOption[]
  onChange: (value: string) => void
  placeholder?: string // shown while nothing is chosen, e.g. "Choose your faculty"
  required?: boolean
  disabled?: boolean
  className?: string // see DropdownShell
}

// UI-10: a dropdown with a plain list. Use it instead of <select>.
// It keeps no choice itself: it shows `value` and reports a click through `onChange`.
export default function Dropdown({ options, onChange, placeholder = '', ...shell }: Props) {
  const chosen = options.find((option) => option.value === shell.value)

  return (
    <DropdownShell {...shell} text={chosen?.label ?? placeholder}>
      <div className="dd-list">
        {options.map((option) => (
          <DropdownRow
            key={option.value}
            text={option.label}
            selected={option.value === shell.value}
            onClick={() => onChange(option.value)}
          />
        ))}
      </div>
    </DropdownShell>
  )
}
