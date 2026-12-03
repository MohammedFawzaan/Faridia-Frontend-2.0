import type { ReactNode } from 'react'

interface DetailProps {
  label: string
  children: ReactNode
}

export function Detail({ label, children }: DetailProps) {
  return (
    <div>
      <dt className="text-sm font-semibold">{label}</dt>
      <dd className="font-medium text-secondary">{children}</dd>
    </div>
  )
}
