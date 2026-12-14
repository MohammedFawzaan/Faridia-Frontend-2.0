import type { EmergencyStatus } from '@/types/emergency'

const EMERGENCY_STATUS_LABELS: Record<EmergencyStatus, string> = {
  TREATED: 'Active',
  ADMITTED: 'Admitted to IPD',
  RELEASED: 'Released',
}

const STATUS_CLASS: Record<EmergencyStatus, string> = {
  TREATED: 'badge-primary',
  ADMITTED: 'badge-warning',
  RELEASED: 'badge-success',
}

export function EmergencyStatusBadge({ status }: { status: EmergencyStatus }) {
  return <span className={`badge font-semibold ${STATUS_CLASS[status]}`}>{EMERGENCY_STATUS_LABELS[status]}</span>
}
