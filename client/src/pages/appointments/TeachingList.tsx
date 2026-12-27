import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { api } from '../../api'
import type { TeachingLesson } from '../../types'
import Avatar from '../../components/Avatar'
import AppointmentStatusBadge from '../../components/AppointmentStatusBadge'
import Tilt from '../../components/Tilt'
import ErrorMessage from '../../components/ErrorMessage'
import {
  formatAppointmentTime,
  formatSessions,
  googleCalendarUrl,
  isPastAppointment,
  sessionCount,
  totalPrice,
} from '../../utils/booking'
import { formatPlace, formatPrice } from '../../utils/posts'

type Props = {
  view: 'upcoming' | 'history' // which tab, like MyAppointmentsList
}

// INS-19: "Lessons you teach" on top of the Upcoming and History tabs: the requests I approved
// (GET /api/appointments/teaching). Someone who doesn't teach sees nothing here, not even the title.
export default function TeachingList({ view }: Props) {
  const [lessons, setLessons] = useState<TeachingLesson[]>([])
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    api
      .get<TeachingLesson[]>('/appointments/teaching')
      .then((data) => setLessons(data))
      .catch((err: Error) => setError(err.message))
  }, [])

  // Only this tab's side. The server sends soonest first; History wants newest first
  const isHistory = view === 'history'
  const shown = lessons.filter((lesson) => isPastAppointment(lesson) === isHistory)
  if (isHistory) {
    shown.reverse()
  }

  if (error) return <ErrorMessage message={error} />
  if (shown.length === 0) return null


  return (
    <section className="mb-5">
      <h2 className="h5 mb-3">{isHistory ? 'Lessons you taught' : 'Lessons you teach'}</h2>
      <div className="row g-3">
        {shown.map((lesson) => {
          const count = sessionCount(lesson.startTime, lesson.endTime, lesson.post.sessionLength)
          return (
            <div className="col-12 col-lg-6" key={lesson.id}>
              <Tilt className="card h-100">
                <div className="card-body">
                  <div className="d-flex justify-content-between align-items-start gap-2 mb-3">
                    <Link to={`/tutoring/${lesson.post.id}`} className="fw-bold">
                      {lesson.post.title}
                    </Link>
                    <AppointmentStatusBadge appointment={lesson} />
                  </div>

                  {/* Who comes */}
                  <div className="d-flex align-items-center gap-2 mb-3">
                    <Avatar user={lesson.student} size={32} />
                    <div>
                      <div>
                        {lesson.student.firstName} {lesson.student.lastName}
                      </div>
                      <div className="small text-body-secondary">{lesson.student.studyProgram.name}</div>
                    </div>
                  </div>

                  <p className="small mb-1">
                    <span className="text-body-secondary">When:</span>{' '}
                    {formatAppointmentTime(lesson.startTime, lesson.endTime)}
                  </p>
                  <p className="small mb-1">
                    <span className="text-body-secondary">Length:</span> {formatSessions(count)} ×{' '}
                    {lesson.post.sessionLength} min
                  </p>
                  <p className="small mb-1">
                    <span className="text-body-secondary">Where:</span> {formatPlace(lesson.post)}
                    {!isHistory && lesson.post.isOnline && lesson.post.place && (
                      <>
                        {' · '}
                        <a href={lesson.post.place} target="_blank" rel="noreferrer">
                          Open the meeting ↗
                        </a>
                      </>
                    )}
                  </p>
                  <p className="small mb-3">
                    <span className="text-body-secondary">Price:</span>{' '}
                    {formatPrice(totalPrice(lesson.post.pricePerSession, count))}
                  </p>

                  {/* The student's note, only if they wrote one */}
                  {lesson.studentNote && (
                    <blockquote className="small border-start border-3 ps-3 mb-3">{lesson.studentNote}</blockquote>
                  )}

                  {!isHistory && (
                    <div className="d-flex flex-wrap gap-2">
                      <a
                        href={googleCalendarUrl(lesson.post.title, lesson.startTime, lesson.endTime)}
                        target="_blank"
                        rel="noreferrer"
                        className="btn btn-outline-primary btn-sm"
                      >
                        Add to Google Calendar ↗
                      </a>
                      <a
                        href={`mailto:${lesson.student.email}?subject=${encodeURIComponent(lesson.post.title)}`}
                        title={lesson.student.email}
                        className="btn btn-outline-primary btn-sm"
                      >
                        Message student
                      </a>
                    </div>
                  )}
                </div>
              </Tilt>
            </div>
          )
        })}
      </div>
    </section>
  )
}