// INS-06: the booking page has three steps: Day → Time → Confirm
export type BookingStep = 1 | 2 | 3

const STEP_NAMES = ['Day', 'Time', 'Confirm']

type Props = {
  step: BookingStep
}

// INS-06: the "1 Day — 2 Time — 3 Confirm" bar. Finished steps get a ✓, the current one is filled.
// On a phone only the current step keeps its name, so the bar fits on one line.
export default function BookingStepBar({ step }: Props) {
  return (
    <ol className="booking-steps">
      {STEP_NAMES.map((name, index) => {
        const number = index + 1
        const state = number < step ? 'done' : number === step ? 'current' : 'todo'
        return (
          <li
            key={name}
            className={`booking-step booking-step-${state}`}
            aria-current={number === step ? 'step' : undefined}
          >
            <span className="booking-step-dot">{number < step ? '✓' : number}</span>
            <span className="booking-step-name">{name}</span>
          </li>
        )
      })}
    </ol>
  )
}
