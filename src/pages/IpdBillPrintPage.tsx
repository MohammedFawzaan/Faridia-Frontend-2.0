import { admissionPath } from '@/utils/billOwner'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import { PrintField, PrintSheet } from '@/components/opd/PrintSheet'
import { Spinner } from '@/components/ui/Loaders'
import { ErrorState } from '@/components/ui/StateMessage'
import { useResource } from '@/hooks/useResource'
import { admissionsService } from '@/services/admissionsService'
import { emergencyService } from '@/services/emergencyService'
import { chargesService } from '@/services/chargesService'
import { ipdBillsService } from '@/services/ipdBillsService'
import type { Charge } from '@/types/ipd'
import { formatDateTime, formatShortDate } from '@/utils/date'
import { formatMoney, isFullyPaid } from '@/utils/money'
import { formatAge, GENDER_LABELS } from '@/utils/patient'
import { billViewOf, type BillView } from '@/utils/billView'

const PHARMACY_SLUG = 'medicine'

const toCents = (amount: string) => Math.round(Number(amount) * 100)

interface ChargeRow {
  key: string
  date: string | null
  details: string
  category: string
  count: number
  cents: number
}

const rowsFor = (charges: Charge[], view: BillView): ChargeRow[] => {
  if (view === 'detailed' || view === 'pharmacy') {
    return charges.map((charge) => ({
      key: String(charge.id),
      date: charge.date,
      details: charge.details,
      category: charge.category.name,
      count: 1,
      cents: toCents(charge.amount),
    }))
  }
  const rows = new Map<string, ChargeRow>()
  for (const charge of charges) {
    const key = view === 'compact' ? charge.category.name : `${charge.category.name}|${charge.details}`
    const row = rows.get(key) ?? {
      key,
      date: null,
      details: view === 'compact' ? charge.category.name : charge.details,
      category: charge.category.name,
      count: 0,
      cents: 0,
    }
    row.count += 1
    row.cents += toCents(charge.amount)
    rows.set(key, row)
  }
  return [...rows.values()]
}

function ChargeTable({ title, charges, view }: { title: string; charges: Charge[]; view: BillView }) {
  const rows = rowsFor(charges, view)
  const total = rows.reduce((sum, row) => sum + row.cents, 0) / 100
  const itemised = view === 'detailed' || view === 'pharmacy'
  const columnCount = itemised ? 4 : view === 'grouped' ? 4 : 3
  return (
    <section className="mt-4">
      <h2 className="text-lg text-secondary">{title}</h2>
      <table className="table table-sm">
        <thead>
          <tr className="text-secondary">
            {itemised && <th>Date</th>}
            <th>{view === 'compact' ? 'Category' : 'Details'}</th>
            {view !== 'compact' && <th>Category</th>}
            {!itemised && <th className="text-right">Count</th>}
            <th className="text-right">Amount</th>
          </tr>
        </thead>
        <tbody>
          {rows.length === 0 ? (
            <tr>
              <td colSpan={columnCount}>No charges.</td>
            </tr>
          ) : (
            rows.map((row) => (
              <tr key={row.key}>
                {itemised && <td>{row.date ? formatShortDate(row.date) : '—'}</td>}
                <td>{row.details}</td>
                {view !== 'compact' && <td>{row.category}</td>}
                {!itemised && <td className="text-right">{row.count}</td>}
                <td className="text-right">{formatMoney(row.cents / 100)}</td>
              </tr>
            ))
          )}
        </tbody>
        <tfoot>
          <tr className="font-semibold text-secondary">
            <td colSpan={columnCount - 1}>Total</td>
            <td className="text-right">{formatMoney(total)}</td>
          </tr>
        </tfoot>
      </table>
    </section>
  )
}

interface BillSubject {
  patient: Parameters<typeof formatAge>[0] & { name: string; patientId: string; gender: 'male' | 'female' | 'other' }
  title: string
  backPath: string
  backLabel: string
  fields: { label: string; value: string | number }[]
}

const fetchSubject = async (basePath: string): Promise<BillSubject> => {
  const id = basePath.split('/')[2]
  if (basePath.startsWith('/emergency')) {
    const visit = await emergencyService.get(id)
    return {
      patient: visit.patient,
      title: 'Emergency bill',
      backPath: basePath,
      backLabel: 'Back to the emergency visit',
      fields: [
        { label: 'ER no.', value: visit.yearEId ?? '—' },
        { label: 'Department', value: visit.department.name },
        { label: 'Arrived', value: formatDateTime(visit.createdAt) },
        { label: 'Released', value: visit.releasedAt ? formatDateTime(visit.releasedAt) : '—' },
      ],
    }
  }
  const stay = await admissionsService.get(id)
  return {
    patient: stay.patient,
    title: 'IPD bill',
    backPath: basePath,
    backLabel: 'Back to the admission',
    fields: [
      { label: 'IPD no.', value: stay.yearIpdId },
      { label: 'Department', value: stay.department.name },
      { label: 'Ward / bed', value: stay.bed ? `${stay.bed.wardName} · ${stay.bed.bed}` : '—' },
      { label: 'Admitted', value: formatDateTime(stay.createdAt) },
      { label: 'Discharged', value: stay.releaseDate ? formatDateTime(stay.releaseDate) : 'Still admitted' },
    ],
  }
}

export default function IpdBillPrintPage() {
  const { admissionId, emergencyId } = useParams()
  const view = billViewOf(useSearchParams()[0].get('view'))
  const basePath = emergencyId ? `/emergency/${emergencyId}` : admissionPath(admissionId ?? '')
  const admission = useResource(fetchSubject, basePath)
  const charges = useResource(chargesService.list, basePath)
  const bill = useResource(ipdBillsService.summary, basePath)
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
            <Link to={basePath} className="btn btn-outline btn-primary">
              Back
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
    <PrintSheet title={view === 'pharmacy' ? 'Pharmacy bill' : stay.title}>
      <dl className="mt-4 grid grid-cols-2 gap-x-6 gap-y-3 border-b border-base-300 pb-3 sm:grid-cols-4">
        <PrintField label="Patient" value={stay.patient.name} />
        <PrintField label="Patient id" value={stay.patient.patientId} />
        <PrintField label="Age / gender" value={`${formatAge(stay.patient)} · ${GENDER_LABELS[stay.patient.gender]}`} />
        {stay.fields.map((field) => (
          <PrintField key={field.label} label={field.label} value={field.value} />
        ))}
      </dl>

      {view !== 'pharmacy' && (
        <ChargeTable
          title="Hospital charges"
          charges={active.filter((charge) => charge.category.slug !== PHARMACY_SLUG)}
          view={view}
        />
      )}
      <ChargeTable
        title="Pharmacy charges"
        charges={active.filter((charge) => charge.category.slug === PHARMACY_SLUG)}
        view={view}
      />

      <section className="mt-4">
        <h2 className="text-lg text-secondary">Summary</h2>
        <table className="table table-sm">
          <thead>
            <tr className="text-secondary">
              <th />
              {view !== 'pharmacy' && <th className="text-right">Hospital</th>}
              <th className="text-right">Pharmacy</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>Charges</td>
              {view !== 'pharmacy' && <td className="text-right">{formatMoney(totals.hospital.charges)}</td>}
              <td className="text-right">{formatMoney(totals.pharmacy.charges)}</td>
            </tr>
            <tr>
              <td>Discount</td>
              {view !== 'pharmacy' && <td className="text-right">{formatMoney(totals.hospital.discount)}</td>}
              <td className="text-right">—</td>
            </tr>
            <tr>
              <td>Paid</td>
              {view !== 'pharmacy' && <td className="text-right">{formatMoney(totals.hospital.paid)}</td>}
              <td className="text-right">{formatMoney(totals.pharmacy.paid)}</td>
            </tr>
            <tr>
              <td>Refunded</td>
              {view !== 'pharmacy' && <td className="text-right">{formatMoney(totals.hospital.refunded)}</td>}
              <td className="text-right">{formatMoney(totals.pharmacy.refunded)}</td>
            </tr>
          </tbody>
          <tfoot>
            <tr className="font-semibold text-secondary">
              <td>Due</td>
              {view !== 'pharmacy' && (
                <td className="text-right">
                  {formatMoney(totals.hospital.due)}
                  {isFullyPaid(totals.hospital) && <span className="block text-sm">Fully paid</span>}
                </td>
              )}
              <td className="text-right">
                {formatMoney(totals.pharmacy.due)}
                {isFullyPaid(totals.pharmacy) && <span className="block text-sm">Fully paid</span>}
              </td>
            </tr>
            {view !== 'pharmacy' && (
              <tr className="text-lg font-semibold text-secondary">
                <td colSpan={2}>Total due</td>
                <td className="text-right">{formatMoney(totals.totalDue)}</td>
              </tr>
            )}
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
