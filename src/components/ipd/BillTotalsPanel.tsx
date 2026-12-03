import type { BillTotals } from '@/types/ipd'
import { formatMoney, isFullyPaid } from '@/utils/money'

interface RowProps {
  label: string
  value: string
  strong?: boolean
}

function Row({ label, value, strong = false }: RowProps) {
  return (
    <div
      className={`flex items-center justify-between gap-4 ${strong ? 'border-t border-base-300 pt-2 text-lg font-semibold text-secondary' : ''}`}
    >
      <dt className="font-medium">{label}</dt>
      <dd className={strong ? '' : 'font-semibold'}>{formatMoney(value)}</dd>
    </div>
  )
}

export function BillTotalsPanel({ totals }: { totals: BillTotals }) {
  const { hospital, pharmacy } = totals
  return (
    <div className="flex flex-col gap-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <section className="flex flex-col gap-2 sm:rounded-box sm:border sm:border-base-300 sm:bg-base-100 sm:p-4">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-xl text-secondary">Hospital</h3>
            {isFullyPaid(hospital) && <span className="badge badge-success font-semibold">Fully paid</span>}
          </div>
          <dl className="flex flex-col gap-2">
            <Row label="Charges" value={hospital.charges} />
            <Row label="Discount" value={hospital.discount} />
            <Row label="Paid" value={hospital.paid} />
            <Row label="Refunded" value={hospital.refunded} />
            <Row label="Due" value={hospital.due} strong />
          </dl>
        </section>
        <section className="flex flex-col gap-2 sm:rounded-box sm:border sm:border-base-300 sm:bg-base-100 sm:p-4">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-xl text-secondary">Pharmacy</h3>
            {isFullyPaid(pharmacy) && <span className="badge badge-success font-semibold">Fully paid</span>}
          </div>
          <dl className="flex flex-col gap-2">
            <Row label="Charges" value={pharmacy.charges} />
            <Row label="Paid" value={pharmacy.paid} />
            <Row label="Refunded" value={pharmacy.refunded} />
            <Row label="Due" value={pharmacy.due} strong />
          </dl>
        </section>
      </div>
      <p className="rounded-box bg-primary/10 px-4 py-3 text-lg font-semibold text-secondary" aria-live="polite">
        Total due: {formatMoney(totals.totalDue)}
      </p>
    </div>
  )
}
