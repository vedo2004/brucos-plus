type Props = {
  value: number // the picked score; 0 = nothing picked yet
  onChange: (score: number) => void // called with 1–5 when a star is clicked
  disabled?: boolean // true while the rating is being saved
}

// INS-10: five clickable stars for choosing a score, gold up to the picked one
export default function StarPicker({ value, onChange, disabled }: Props) {
  return (
    <div className="star-picker" role="group" aria-label="Your score">
      {[1, 2, 3, 4, 5].map((score) => (
        <button
          key={score}
          type="button"
          className={score <= value ? 'star-button filled' : 'star-button'}
          onClick={() => onChange(score)}
          disabled={disabled}
          aria-label={score === 1 ? '1 star' : `${score} stars`}
          aria-pressed={score === value}
        >
          ★
        </button>
      ))}
    </div>
  )
}
