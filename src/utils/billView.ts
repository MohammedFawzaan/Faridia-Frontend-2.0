export type BillView = 'detailed' | 'grouped' | 'compact' | 'pharmacy'

export const BILL_VIEWS: { value: BillView; label: string }[] = [
  { value: 'detailed', label: 'Itemised bill' },
  { value: 'grouped', label: 'Grouped bill (same items counted)' },
  { value: 'compact', label: 'Compact bill (by category)' },
  { value: 'pharmacy', label: 'Pharmacy bill' },
]

export const billViewOf = (value: string | null): BillView =>
  BILL_VIEWS.find((view) => view.value === value)?.value ?? 'detailed'
