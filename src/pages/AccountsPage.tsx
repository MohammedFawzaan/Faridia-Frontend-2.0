import { Landmark } from 'lucide-react'
import { useMemo } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { DateRangeFields } from '@/components/accounts/DateRangeFields'
import { MethodTotals } from '@/components/accounts/MethodTotals'
import { PrintHeading } from '@/components/accounts/PrintHeading'
import { TotalsGrid } from '@/components/accounts/TotalsGrid'
import { Button } from '@/components/ui/Button'
import { DataTable, type Column } from '@/components/ui/DataTable'
import { PageHeader } from '@/components/ui/PageHeader'
import { ResourceView } from '@/components/ui/ResourceView'
import { TextField } from '@/components/ui/TextField'
import { useResource } from '@/hooks/useResource'
import { accountsService } from '@/services/accountsService'
import type { DateRange, UserCollectionSummary } from '@/types/accounts'
import { rangeError } from '@/utils/accounts'
import { todayKey } from '@/utils/date'
import { formatMoney } from '@/utils/money'
import { ROLE_LABELS } from '@/utils/roles'
import type { UserRole } from '@/types/auth'

function Dashboard({ range }: { range: DateRange }) {
  const { data, status, error, reload } = useResource(accountsService.dashboard, range)
  return (
    <ResourceView status={status} error={error} onRetry={reload} loadingMessage="Loading collections…">
      {data && (
        <div className="flex flex-col gap-4">
          <TotalsGrid totals={data.totals} discounts={data.discounts} reportRange={range} />
          <MethodTotals methods={data.byMethod} />
        </div>
      )}
    </ResourceView>
  )
}

function StaffCollections({ date }: { date: string }) {
  const { data, status, error, reload } = useResource(accountsService.userCollections, date)
  const columns: Column<UserCollectionSummary>[] = [
    {
      key: 'name',
      header: 'Staff',
      render: (row) => (
        <div>
          <p className="font-semibold text-secondary">{row.name}</p>
          <p className="text-sm">{ROLE_LABELS[row.role as UserRole] ?? row.role}</p>
        </div>
      ),
    },
    { key: 'opd', header: 'OPD', mobileHidden: true, render: (row) => formatMoney(row.totals.opd) },
    { key: 'emergency', header: 'Emergency', mobileHidden: true, render: (row) => formatMoney(row.totals.emergency) },
    { key: 'ipd', header: 'IPD hospital', mobileHidden: true, render: (row) => formatMoney(row.totals.ipdHospital) },
    { key: 'pharmacy', header: 'Pharmacy', mobileHidden: true, render: (row) => formatMoney(row.totals.ipdPharmacy) },
    { key: 'refunds', header: 'Refunds', mobileHidden: true, render: (row) => formatMoney(row.totals.refunds) },
    {
      key: 'net',
      header: 'Net',
      render: (row) => <span className="font-semibold">{formatMoney(row.totals.net)}</span>,
    },
    {
      key: 'details',
      header: 'Details',
      render: (row) => (
        <Link to={`/accounts/staff/${row.auth}?date=${date}`} className="btn btn-outline btn-primary btn-sm no-print">
          View
        </Link>
      ),
    },
  ]
  return (
    <DataTable
      columns={columns}
      rows={data ?? []}
      rowKey={(row) => row.auth}
      status={status}
      errorMessage={error?.message}
      onRetry={reload}
      emptyTitle="No collections on this day"
      emptyDescription="Nobody collected a payment on the chosen day."
    />
  )
}

export default function AccountsPage() {
  const [params, setParams] = useSearchParams()
  const today = todayKey()
  const from = params.get('from') ?? today
  const to = params.get('to') ?? today
  const date = params.get('date') ?? today
  const error = rangeError(from, to)
  const range = useMemo(() => ({ from, to }), [from, to])

  const update = (changes: Record<string, string>) => {
    const next = new URLSearchParams(params)
    for (const [key, value] of Object.entries(changes)) next.set(key, value)
    setParams(next, { replace: true })
  }

  return (
    <div className="flex flex-col gap-5">
      <PageHeader
        icon={Landmark}
        title="Accounts"
        description="What was collected, refunded and discounted, and who collected it."
        actions={
          <Button variant="outline" className="no-print" onClick={() => window.print()}>
            Print
          </Button>
        }
      />
      <PrintHeading title="Collections" period={`${from} to ${to}`} />

      <section aria-label="Collections for a period" className="flex flex-col gap-3">
        <h2 className="text-xl text-secondary">Collections for a period</h2>
        <div className="no-print">
          <DateRangeFields from={from} to={to} error={error} onChange={update} />
        </div>
        {!error && <Dashboard range={range} />}
      </section>

      <section aria-label="Collections by staff" className="flex flex-col gap-3">
        <h2 className="text-xl text-secondary">Collections by staff</h2>
        <div className="no-print max-w-xs">
          <TextField
            label="Day"
            type="date"
            value={date}
            onChange={(event) => event.target.value && update({ date: event.target.value })}
          />
        </div>
        <StaffCollections date={date} />
      </section>
    </div>
  )
}
