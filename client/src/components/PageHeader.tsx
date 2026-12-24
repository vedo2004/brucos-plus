import type { ReactNode } from 'react'

type Props = {
  title: string
  subtitle?: string
  actions?: ReactNode
}

export default function PageHeader({ title, subtitle, actions }: Props) {
  return (
    <div className="d-flex flex-wrap align-items-end justify-content-between gap-3 mb-4">
      <div className="reveal-list">
        <h1 className="h2 fw-bold mb-2">{title}</h1>
        <div className="accent-bar mb-2"></div>
        {subtitle && <p className="text-body-secondary mb-0">{subtitle}</p>}
      </div>
      {actions && <div>{actions}</div>}
    </div>
  )
}