import { Link, useParams } from 'react-router-dom'
import { PrintField, PrintSheet } from '@/components/opd/PrintSheet'
import { Spinner } from '@/components/ui/Loaders'
import { ErrorState } from '@/components/ui/StateMessage'
import { useResource } from '@/hooks/useResource'
import { ipdBillsService } from '@/services/ipdBillsService'
import { formatDateTime } from '@/utils/date'
import { formatMoney } from '@/utils/money'
import { formatAge, GENDER_LABELS } from '@/utils/patient'

export default function IpdReceiptPrintPage() {
  const { billId = '' } = useParams()
  const { data: receipt, status, error, reload } = useResource(ipdBillsService.receipt, billId)

  if (status === 'loading') return <Spinner message="Loading the receipt…" />
  if (status === 'error' || !receipt) {
    return (
      <ErrorState
        title="Could not load the receipt"
        description={error?.message ?? 'Please try again.'}
        action={
          <div className="flex gap-2">
            <button type="button" className="btn btn-primary" onClick={reload}>
              Try again
            </button>
            <Link to="/ipd" className="btn btn-outline btn-primary">
              Back to IPD
            </Link>
          </div>
        }
      />
    )
  }

  return (
    <PrintSheet title={receipt.emergency ? 'Emergency receipt' : 'IPD receipt'}>
      <dl className="mt-4 grid grid-cols-2 gap-x-6 gap-y-3 sm:grid-cols-4">
        <PrintField label="Receipt no." value={receipt.number} />
        {receipt.admission && <PrintField label="IPD no." value={receipt.admission.yearIpdId} />}
        {receipt.emergency && <PrintField label="Emergency no." value={receipt.emergency.yearEId ?? '—'} />}
        <PrintField label="Date" value={formatDateTime(receipt.createdAt)} />
        <PrintField label="Payment" value={receipt.paymentMethod ?? '—'} />
      </dl>

      <dl className="mt-4 grid grid-cols-2 gap-x-6 gap-y-3 border-y border-base-300 py-3 sm:grid-cols-4">
        <PrintField label="Patient" value={receipt.patient.name} />
        <PrintField label="Patient id" value={receipt.patient.patientId} />
        <PrintField
          label="Age / gender"
          value={`${formatAge(receipt.patient)} · ${GENDER_LABELS[receipt.patient.gender]}`}
        />
        <PrintField label="Mobile" value={receipt.patient.mobile} />
        <PrintField label="Department" value={(receipt.admission ?? receipt.emergency)?.department ?? '—'} />
        {receipt.admission && (
          <PrintField
            label="Ward / bed"
            value={receipt.admission.ward ? `${receipt.admission.ward} · ${receipt.admission.bed}` : '—'}
          />
        )}
      </dl>

      <table className="table mt-4">
        <thead>
          <tr className="text-secondary">
            <th>Details</th>
            <th className="text-right">Amount</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>{receipt.details}</td>
            <td className="text-right">{formatMoney(receipt.total)}</td>
          </tr>
        </tbody>
        <tfoot>
          <tr className="text-lg font-semibold text-secondary">
            <td>Total received</td>
            <td className="text-right">{formatMoney(receipt.total)}</td>
          </tr>
        </tfoot>
      </table>

      <p className="mt-6 text-sm">Received by {receipt.createdByName}</p>
    </PrintSheet>
  )
}
