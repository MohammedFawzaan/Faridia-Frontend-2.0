import { DataTable, type Column } from '@/components/ui/DataTable'
import type { QueryStatus } from '@/hooks/usePagedQuery'
import type { CollectionRow } from '@/types/accounts'
import { rowLabel } from '@/utils/accounts'
import { formatDateTime } from '@/utils/date'
import { formatMoney } from '@/utils/money'

interface CollectionRowsTableProps {
  rows: CollectionRow[]
  total: string
  status: QueryStatus
  errorMessage?: string
  onRetry: () => void
  showStaff: boolean
}

export function CollectionRowsTable({
  rows,
  total,
  status,
  errorMessage,
  onRetry,
  showStaff,
}: CollectionRowsTableProps) {
  const columns: Column<CollectionRow>[] = [
    {
      key: 'patient',
      header: 'Patient',
      render: (row) => (
        <div>
          <p className="font-semibold text-secondary">{row.patient.name}</p>
          <p className="text-sm">
            {row.patient.patientId} · {formatDateTime(row.at)}
          </p>
        </div>
      ),
    },
    { key: 'type', header: 'For', render: (row) => rowLabel(row) },
    { key: 'method', header: 'Payment', mobileHidden: true, render: (row) => row.paymentMethod ?? '—' },
    ...(showStaff
      ? [{ key: 'staff', header: 'Collected by', mobileHidden: true, render: (row: CollectionRow) => row.byName }]
      : []),
    {
      key: 'amount',
      header: 'Amount',
      render: (row) => (
        <span className={row.kind === 'refund' ? 'font-semibold text-error' : 'font-semibold'}>
          {row.kind === 'refund' ? '−' : ''}
          {formatMoney(row.amount)}
        </span>
      ),
    },
  ]

  return (
    <div className="flex flex-col gap-3">
      <DataTable
        columns={columns}
        rows={rows}
        rowKey={(_, index) => index}
        status={status}
        errorMessage={errorMessage}
        onRetry={onRetry}
        emptyTitle="Nothing collected"
        emptyDescription="No payments or refunds were recorded for this selection."
      />
      {rows.length > 0 && (
        <p className="flex items-center justify-between px-1 text-lg font-semibold text-secondary">
          <span>Total</span>
          <span>{formatMoney(total)}</span>
        </p>
      )}
    </div>
  )
}
