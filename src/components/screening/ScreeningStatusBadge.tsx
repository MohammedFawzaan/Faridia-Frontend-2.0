import type { QueueEntry } from '@/types/opd'

export function ScreeningStatusBadge({ type }: { type: QueueEntry['type'] }) {
  const screened = type === 'IN QUEUE' || type === 'IPD'
  return (
    <span className={`badge font-semibold ${screened ? 'badge-success' : 'badge-warning'}`}>
      {screened ? 'Screened' : 'Awaiting screening'}
    </span>
  )
}
