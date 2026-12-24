import type { ReactNode } from 'react'

type Props = {
  title: string
  subtitle?: ReactNode // one line under the title; ReactNode so it can hold <strong>
  icon?: ReactNode // optional picture above the title (an animated icon, or the big "404")
  footer?: ReactNode // optional last line under a thin divider, e.g. "No account yet? Register"
  children?: ReactNode // the form, message or buttons of the page
}

// UI-03: the one card that every small page uses (log in, register, check email, verify, forgot and
// reset password, welcome photo, 404, coming soon), so they all have the same width and the same
// centered header: icon, title, gold accent bar, subtitle.
export default function CenteredCard({ title, subtitle, icon, footer, children }: Props) {
  return (
    <div className="container py-5">
      <div className="row justify-content-center">
        <div className="col-sm-10 col-md-8 col-lg-6 col-xl-5 reveal-list">
          <div className="card">
            <div className="card-body p-4 p-sm-5">
              <div className="text-center mb-4">
                {icon}
                <h1 className="h3 fw-bold mb-2">{title}</h1>
                <div className="accent-bar mx-auto mb-3"></div>
                {subtitle && <p className="text-body-secondary mb-0">{subtitle}</p>}
              </div>

              {children}

              {footer && (
                <p className="text-center small text-body-secondary border-top mt-4 pt-3 mb-0">{footer}</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}