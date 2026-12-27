// INS-06: the longest note a student can add. Must match MAX_NOTE_LENGTH on the server.
const MAX_NOTE_LENGTH = 500

type Props = {
  dayText: string // "Thursday, 24 December"
  timeText: string // "18:15–20:15"
  sessionsText: string // "2 sessions × 60 min"
  instructorName: string // "Amina Hodžić"
  priceText: string // "30 KM" or "Free"
  whereText: string // INS-18: "Online" or "In person · UNSA campus"
  isOnline: boolean
  ownerFirstName: string
  note: string
  onNoteChange: (note: string) => void
}
// INS-06, step 3 (Confirm): a summary of the booking and the optional note for the instructor.
// Sending is done by the page's "Send request" button in the bottom bar.
export default function BookingConfirm({
  dayText,
  timeText,
  sessionsText,
  instructorName,
  priceText,
  whereText,
  isOnline,
  ownerFirstName,
  note,
  onNoteChange,
}: Props) {
  return (
    <div>
      <h2 className="h4 fw-bold mb-3">Check and send</h2>

      {/* Four boxes: 2 × 2 on a phone, one row on a laptop. Where is under them. */}
      <div className="row g-3 mb-4">
        <div className="col-6 col-md-3">
          <div className="booking-summary-box">
            <div className="small text-body-secondary">Day</div>
            <div className="fw-bold">{dayText}</div>
          </div>
        </div>
        <div className="col-6 col-md-3">
          <div className="booking-summary-box">
            <div className="small text-body-secondary">Time</div>
            <div className="fw-bold">{timeText}</div>
            <div className="small text-body-secondary">{sessionsText}</div>
          </div>
        </div>
        <div className="col-6 col-md-3">
          <div className="booking-summary-box">
            <div className="small text-body-secondary">Tutor</div>
            <div className="fw-bold">{instructorName}</div>
          </div>
        </div>
        <div className="col-6 col-md-3">
          <div className="booking-summary-box">
            <div className="small text-body-secondary">Price</div>
            <div className="fw-bold">{priceText}</div>
          </div>
        </div>
        {/* INS-18: over the whole width, because a place can be long */}
        <div className="col-12">
          <div className="booking-summary-box">
            <div className="small text-body-secondary">Where</div>
            <div className="fw-bold">{whereText}</div>
            {isOnline && (
              <div className="small text-body-secondary">You get the link when {ownerFirstName} approves your lesson.</div>
            )}
          </div>
        </div>
      </div>

      <label htmlFor="booking-note" className="form-label fw-semibold">
        Note for {ownerFirstName} (optional)
      </label>
      <textarea
        id="booking-note"
        className="form-control"
        rows={4}
        maxLength={MAX_NOTE_LENGTH}
        placeholder="e.g. I need help with pointers before the midterm"
        value={note}
        onChange={(event) => onNoteChange(event.target.value)}
      />
      <div className="d-flex justify-content-between small text-body-secondary mt-2">
        <span>
          {ownerFirstName} approves or declines your request. You can follow it in Tutoring, under Upcoming.
        </span>
        <span>
          {note.length}/{MAX_NOTE_LENGTH}
        </span>
      </div>
    </div>
  )
}
