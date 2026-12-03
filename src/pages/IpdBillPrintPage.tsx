import { Link, useParams } from 'react-router-dom'
import { PrintField, PrintSheet } from '@/components/opd/PrintSheet'
import { Spinner } from '@/components/ui/Loaders'
import { ErrorState } from '@/components/ui/StateMessage'
import { useResource } from '@/hooks/useResource'
import { admissionsService } from '@/services/admissionsService'
import { chargesService } from '@/services/chargesService'
import { ipdBillsService } from '@/services/ipdBillsService'
import type { Charge } from '@/types/ipd'
import { formatDateTime, formatShortDate } from '@/utils/date'
import { formatMoney, isFullyPaid } from '@/utils/money'
import { formatAge, GENDER_LABELS } from '@/utils/patient'

const PHARMACY_SLUG = 'medicine'

function ChargeTable({ title, charges }: { title: string; charges: Charge[] }) {
  const total = charges.reduce((sum, charge) => sum + Math.round(Number(charge.amount) * 100), 0) / 100
  return (
    <section className="mt-4">
      <h2 className="text-lg text-secondary">{title}</h2>
      <table className="table table-sm">
        <thead>
          <tr className="text-secondary">
            <th>Date</th>
            <th>Details</th>
            <th>Category</th>
            <th className="text-right">Amount</th>
          </tr>
        </thead>
        <tbody>
          {charges.length === 0 ? (
            <tr>
              <td colSpan={4}>No charges.</td>
            </tr>
          ) : (
            charges.map((charge) => (
              <tr key={charge.id}>
                <td>{charge.date ? formatShortDate(charge.date) : '—'}</td>
                <td>{charge.details}</td>
                <td>{charge.category.name}</td>
                <td className="text-right">{formatMoney(charge.amount)}</td>
              </tr>
            ))
          )}
        </tbody>
        <tfoot>
          <tr className="font-semibold text-secondary">
            <td colSpan={3}>Total</td>
            <td className="text-right">{formatMoney(total)}</td>
          </tr>
        </tfoot>
      </table>
    </section>
  )
}

export default function IpdBillPrintPage() {
  const { admissionId = '' } = useParams()
  const admission = useResource(admissionsService.get, admissionId)
  const charges = useResource(chargesService.list, Number(admissionId))
  const bill = useResource(ipdBillsService.summary, Number(admissionId))
  const parts = [admission, charges, bill]

  if (parts.some((part) => part.status === 'loading')) return <Spinner message="Loading the bill…" />
  const failed = parts.find((part) => part.status === 'error')
  if (failed || !admission.data || !charges.data || !bill.data) {
    return (
      <ErrorState
        title="Could not load the bill"
        description={failed?.error?.message ?? 'Please try again.'}
        action={
          <div className="flex gap-2">
            <button type="button" className="btn btn-primary" onClick={() => parts.forEach((part) => part.reload())}>
              Try again
            </button>
            <Link to={`/admissions/${admissionId}`} className="btn btn-outline btn-primary">
              Back to the admission
            </Link>
          </div>
        }
      />
    )
  }

  const { data: stay } = admission
  const active = charges.data.filter((charge) => charge.status === 'ACTIVE')
  const { totals, payments, refunds } = bill.data

  return (
    <PrintSheet title="IPD bill">
      <dl className="mt-4 grid grid-cols-2 gap-x-6 gap-y-3 border-b border-base-300 pb-3 sm:grid-cols-4">
        <PrintField label="Patient" value={stay.patient.name} />
        <PrintField label="Patient id" value={stay.patient.patientId} />
        <PrintField label="Age / gender" value={`${formatAge(stay.patient)} · ${GENDER_LABELS[stay.patient.gender]}`} />
        <PrintField label="IPD no." value={stay.yearIpdId} />
        <PrintField label="Department" value={stay.department.name} />
        <PrintField label="Ward / bed" value={stay.bed ? `${stay.bed.wardName} · ${stay.bed.bed}` : '—'} />
        <PrintField label="Admitted" value={formatDateTime(stay.createdAt)} />
        <PrintField label="Discharged" value={stay.releaseDate ? formatDateTime(stay.releaseDate) : 'Still admitted'} />
      </dl>

      <ChargeTable
        title="Hospital charges"
        charges={active.filter((charge) => charge.category.slug !== PHARMACY_SLUG)}
      />
      <ChargeTable
        title="Pharmacy charges"
        charges={active.filter((charge) => charge.category.slug === PHARMACY_SLUG)}
      />

      <section className="mt-4">
        <h2 className="text-lg text-secondary">Summary</h2>
        <table className="table table-sm">
          <thead>
            <tr className="text-secondary">
              <th />
              <th className="text-right">Hospital</th>
              <th className="text-right">Pharmacy</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>Charges</td>
              <td className="text-right">{formatMoney(totals.hospital.charges)}</td>
              <td className="text-right">{formatMoney(totals.pharmacy.charges)}</td>
            </tr>
            <tr>
              <td>Discount</td>
              <td className="text-right">{formatMoney(totals.hospital.discount)}</td>
              <td className="text-right">—</td>
            </tr>
            <tr>
              <td>Paid</td>
              <td className="text-right">{formatMoney(totals.hospital.paid)}</td>
              <td className="text-right">{formatMoney(totals.pharmacy.paid)}</td>
            </tr>
            <tr>
              <td>Refunded</td>
              <td className="text-right">{formatMoney(totals.hospital.refunded)}</td>
              <td className="text-right">{formatMoney(totals.pharmacy.refunded)}</td>
            </tr>
          </tbody>
          <tfoot>
            <tr className="font-semibold text-secondary">
              <td>Due</td>
              <td className="text-right">
                {formatMoney(totals.hospital.due)}
                {isFullyPaid(totals.hospital) && <span className="block text-sm">Fully paid</span>}
              </td>
              <td className="text-right">
                {formatMoney(totals.pharmacy.due)}
                {isFullyPaid(totals.pharmacy) && <span className="block text-sm">Fully paid</span>}
              </td>
            </tr>
            <tr className="text-lg font-semibold text-secondary">
              <td colSpan={2}>Total due</td>
              <td className="text-right">{formatMoney(totals.totalDue)}</td>
            </tr>
          </tfoot>
        </table>
      </section>

      {(payments.length > 0 || refunds.length > 0) && (
        <section className="mt-4">
          <h2 className="text-lg text-secondary">Payments and refunds</h2>
          <table className="table table-sm">
            <thead>
              <tr className="text-secondary">
                <th>Date</th>
                <th>Type</th>
                <th>Method / reason</th>
                <th className="text-right">Amount</th>
              </tr>
            </thead>
            <tbody>
              {payments.map((payment) => (
                <tr key={`p${payment.id}`}>
                  <td>{formatDateTime(payment.createdAt)}</td>
                  <td>Payment ({payment.paymentFor})</td>
                  <td>{payment.paymentMethod ?? '—'}</td>
                  <td className="text-right">{formatMoney(payment.amount)}</td>
                </tr>
              ))}
              {refunds.map((refund) => (
                <tr key={`r${refund.id}`}>
                  <td>{formatDateTime(refund.createdAt)}</td>
                  <td>Refund ({refund.refundFor})</td>
                  <td>{refund.remark ?? '—'}</td>
                  <td className="text-right">{formatMoney(refund.amount)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      )}
    </PrintSheet>
  )
}
