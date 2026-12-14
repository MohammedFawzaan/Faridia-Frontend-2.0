import { Link } from 'react-router-dom'
import type { CollectionReportType, CollectionTotals, DateRange } from '@/types/accounts'
import { formatMoney } from '@/utils/money'

interface TotalsGridProps {
  totals: CollectionTotals
  discounts?: string
  reportRange?: DateRange
}

interface Figure {
  label: string
  value: string
  type?: CollectionReportType
}

export function TotalsGrid({ totals, discounts, reportRange }: TotalsGridProps) {
  const figures: Figure[] = [
    { label: 'OPD registration', value: totals.opd, type: 'opd' },
    { label: 'Emergency', value: totals.emergency, type: 'emergency' },
    { label: 'IPD hospital', value: totals.ipdHospital, type: 'ipd-hospital' },
    { label: 'IPD pharmacy', value: totals.ipdPharmacy, type: 'ipd-pharmacy' },
    { label: 'Refunds', value: totals.refunds, type: 'refunds' },
  ]
  if (discounts !== undefined) figures.push({ label: 'Discounts', value: discounts, type: 'discounts' })

  return (
    <div className="flex flex-col gap-3">
      <dl className="grid grid-cols-2 gap-3 lg:grid-cols-3 xl:grid-cols-6">
        {figures.map(({ label, value, type }) => {
          const content = (
            <>
              <dt className="text-sm font-semibold">{label}</dt>
              <dd className="font-heading text-xl font-semibold text-secondary">{formatMoney(value)}</dd>
            </>
          )
          return reportRange && type ? (
            <Link
              key={label}
              to={`/accounts/report?type=${type}&from=${reportRange.from}&to=${reportRange.to}`}
              className="rounded-box border border-base-300 bg-base-100 p-3 hover:border-primary"
            >
              {content}
            </Link>
          ) : (
            <div key={label} className="rounded-box border border-base-300 bg-base-100 p-3">
              {content}
            </div>
          )
        })}
      </dl>
      <p className="flex items-center justify-between rounded-box bg-primary px-4 py-3 text-primary-content">
        <span className="font-semibold">Net collection (after refunds)</span>
        <span className="font-heading text-2xl font-semibold">{formatMoney(totals.net)}</span>
      </p>
    </div>
  )
}
