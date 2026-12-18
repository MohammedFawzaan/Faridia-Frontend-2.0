import { FileText, Printer } from 'lucide-react'
import { useMemo } from 'react'
import { useSearchParams } from 'react-router-dom'
import { DateRangeFields } from '@/components/accounts/DateRangeFields'
import { DiscountsSheet, PaymentsSheet, type SheetLayout } from '@/components/accounts/CollectionSheets'
import { Button } from '@/components/ui/Button'
import { PageHeader } from '@/components/ui/PageHeader'
import { ResourceView } from '@/components/ui/ResourceView'
import { SelectField } from '@/components/ui/SelectField'
import { EmptyState } from '@/components/ui/StateMessage'
import { useResource } from '@/hooks/useResource'
import { accountsService } from '@/services/accountsService'
import type { CollectionReportType, DateRange } from '@/types/accounts'
import { isReportType, LAYOUT_OPTIONS, rangeError, REPORT_TYPE_OPTIONS } from '@/utils/accounts'
import { formatSheetKey, todayKey } from '@/utils/date'

const EMPTY = <EmptyState title="Nothing to show" description="No entries match this selection." />

function PaymentsReport({
  type,
  layout,
  from,
  to,
}: { type: Exclude<CollectionReportType, 'discounts'>; layout: SheetLayout } & DateRange) {
  const query = useMemo(() => ({ from, to, type }), [from, to, type])
  const { data, status, error, reload } = useResource(accountsService.report, query)
  return (
    <ResourceView status={status} error={error} onRetry={reload} loadingMessage="Loading the report…">
      {data &&
        (data.rows.length === 0 ? (
          EMPTY
        ) : (
          <PaymentsSheet
            type={type}
            layout={layout}
            rows={data.rows}
            total={data.total}
            period={`${formatSheetKey(from)} to ${formatSheetKey(to)}`}
          />
        ))}
    </ResourceView>
  )
}

function DiscountsReport({ layout, from, to }: { layout: SheetLayout } & DateRange) {
  const range = useMemo(() => ({ from, to }), [from, to])
  const { data, status, error, reload } = useResource(accountsService.discounts, range)
  return (
    <ResourceView status={status} error={error} onRetry={reload} loadingMessage="Loading the report…">
      {data &&
        (data.rows.length === 0 ? (
          EMPTY
        ) : (
          <DiscountsSheet
            layout={layout}
            rows={data.rows}
            total={data.total}
            period={`${formatSheetKey(from)} to ${formatSheetKey(to)}`}
          />
        ))}
    </ResourceView>
  )
}

export default function CollectionReportPage() {
  const [params, setParams] = useSearchParams()
  const today = todayKey()
  const typeParam = params.get('type')
  const type: CollectionReportType = isReportType(typeParam) ? typeParam : 'opd'
  const layout: SheetLayout = params.get('layout') === 'by-day' ? 'by-day' : 'daily'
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
      <div className="no-print flex flex-col gap-4">
        <PageHeader
          icon={FileText}
          title="Collection report"
          description="Every payment, refund or discount in a period, with the total."
          actions={
            <Button onClick={() => window.print()} disabled={Boolean(error)}>
              <Printer className="size-4" aria-hidden="true" />
              Print
            </Button>
          }
        />
        <div className="grid gap-3 sm:grid-cols-2">
          <SelectField
            label="Report"
            options={REPORT_TYPE_OPTIONS}
            value={type}
            onChange={(event) => update({ type: event.target.value })}
          />
          <SelectField
            label="Layout"
            options={LAYOUT_OPTIONS}
            value={layout}
            onChange={(event) => update({ layout: event.target.value })}
          />
        </div>
        <DateRangeFields from={from} to={to} error={error} onChange={update} />
      </div>

      {!error &&
        (type === 'discounts' ? (
          <DiscountsReport layout={layout} from={from} to={to} />
        ) : (
          <PaymentsReport type={type} layout={layout} from={from} to={to} />
        ))}
    </div>
  )
}
