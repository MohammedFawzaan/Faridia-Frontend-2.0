import { FileText, Printer } from 'lucide-react'
import { useMemo } from 'react'
import { useSearchParams } from 'react-router-dom'
import { CollectionRowsTable } from '@/components/accounts/CollectionRowsTable'
import { DateRangeFields } from '@/components/accounts/DateRangeFields'
import { PrintHeading } from '@/components/accounts/PrintHeading'
import { Button } from '@/components/ui/Button'
import { DataTable, type Column } from '@/components/ui/DataTable'
import { PageHeader } from '@/components/ui/PageHeader'
import { SelectField } from '@/components/ui/SelectField'
import { useResource } from '@/hooks/useResource'
import { accountsService } from '@/services/accountsService'
import type { CollectionReportType, DateRange, DiscountRow } from '@/types/accounts'
import { isReportType, rangeError, REPORT_TYPE_OPTIONS, reportTypeLabel } from '@/utils/accounts'
import { formatDateTime, todayKey } from '@/utils/date'
import { formatMoney } from '@/utils/money'

function PaymentsReport({ type, from, to }: { type: Exclude<CollectionReportType, 'discounts'> } & DateRange) {
  const query = useMemo(() => ({ from, to, type }), [from, to, type])
  const { data, status, error, reload } = useResource(accountsService.report, query)
  return (
    <CollectionRowsTable
      rows={data?.rows ?? []}
      total={data?.total ?? '0'}
      status={status}
      errorMessage={error?.message}
      onRetry={reload}
      showStaff
    />
  )
}

function DiscountsReport({ from, to }: DateRange) {
  const range = useMemo(() => ({ from, to }), [from, to])
  const { data, status, error, reload } = useResource(accountsService.discounts, range)
  const columns: Column<DiscountRow>[] = [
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
    { key: 'for', header: 'For', render: (row) => (row.ipdId ? `IPD #${row.ipdId}` : `Emergency #${row.emergencyId}`) },
    { key: 'percent', header: 'Discount', mobileHidden: true, render: (row) => `${row.percent}%` },
    { key: 'by', header: 'Given by', mobileHidden: true, render: (row) => row.byName },
    {
      key: 'amount',
      header: 'Amount',
      render: (row) => <span className="font-semibold">{formatMoney(row.amount)}</span>,
    },
  ]
  return (
    <div className="flex flex-col gap-3">
      <DataTable
        columns={columns}
        rows={data?.rows ?? []}
        rowKey={(_, index) => index}
        status={status}
        errorMessage={error?.message}
        onRetry={reload}
        emptyTitle="No discounts"
        emptyDescription="No discount was given in this period."
      />
      {data && data.rows.length > 0 && (
        <p className="flex items-center justify-between px-1 text-lg font-semibold text-secondary">
          <span>Total discount</span>
          <span>{formatMoney(data.total)}</span>
        </p>
      )}
    </div>
  )
}

export default function CollectionReportPage() {
  const [params, setParams] = useSearchParams()
  const today = todayKey()
  const typeParam = params.get('type')
  const type: CollectionReportType = isReportType(typeParam) ? typeParam : 'opd'
  const from = params.get('from') ?? today
  const to = params.get('to') ?? today
  const error = rangeError(from, to)

  const update = (changes: Record<string, string>) => {
    const next = new URLSearchParams(params)
    for (const [key, value] of Object.entries(changes)) next.set(key, value)
    setParams(next, { replace: true })
  }

  return (
    <div className="flex flex-col gap-4">
      <PageHeader
        icon={FileText}
        title="Collection report"
        description="Every payment, refund or discount in a period, with the total."
        actions={
          <Button className="no-print" onClick={() => window.print()} disabled={Boolean(error)}>
            <Printer className="size-4" aria-hidden="true" />
            Print
          </Button>
        }
      />
      <PrintHeading title={reportTypeLabel(type)} period={`${from} to ${to}`} />

      <div className="no-print flex flex-col gap-3">
        <div className="max-w-xs">
          <SelectField
            label="Report"
            options={REPORT_TYPE_OPTIONS}
            value={type}
            onChange={(event) => update({ type: event.target.value })}
          />
        </div>
        <DateRangeFields from={from} to={to} error={error} onChange={update} />
      </div>

      {!error &&
        (type === 'discounts' ? (
          <DiscountsReport from={from} to={to} />
        ) : (
          <PaymentsReport type={type} from={from} to={to} />
        ))}
    </div>
  )
}
