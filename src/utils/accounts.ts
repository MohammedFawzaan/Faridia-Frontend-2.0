import type { CollectionReportType, CollectionRow } from '@/types/accounts'

const MAX_RANGE_DAYS = 93
const DAY_MILLISECONDS = 86_400_000

export const REPORT_TYPE_OPTIONS: { value: CollectionReportType; label: string }[] = [
  { value: 'opd', label: 'OPD registration' },
  { value: 'emergency', label: 'Emergency' },
  { value: 'ipd-hospital', label: 'IPD hospital' },
  { value: 'ipd-pharmacy', label: 'IPD pharmacy' },
  { value: 'refunds', label: 'Refunds' },
  { value: 'discounts', label: 'Discounts' },
]

export const LAYOUT_OPTIONS = [
  { value: 'daily', label: 'Every entry' },
  { value: 'by-day', label: 'Total per day' },
]

export const isReportType = (value: string | null): value is CollectionReportType =>
  REPORT_TYPE_OPTIONS.some((option) => option.value === value)

export const reportTypeLabel = (type: CollectionReportType) =>
  REPORT_TYPE_OPTIONS.find((option) => option.value === type)?.label ?? type

export const rangeError = (from: string, to: string) => {
  if (!from || !to) return 'Choose both dates.'
  if (from > to) return 'The start date must not be after the end date.'
  const days = (Date.parse(to) - Date.parse(from)) / DAY_MILLISECONDS + 1
  if (days > MAX_RANGE_DAYS) return `Choose at most ${MAX_RANGE_DAYS} days at a time.`
  return null
}

export const rowLabel = (row: CollectionRow) => {
  const base =
    row.source === 'opd'
      ? 'OPD registration'
      : row.source === 'emergency'
        ? row.head === 'registration'
          ? 'Emergency registration'
          : 'Emergency bill'
        : row.head === 'pharmacy'
          ? 'IPD pharmacy'
          : 'IPD hospital'
  return row.kind === 'refund' ? `Refund · ${base}` : base
}
