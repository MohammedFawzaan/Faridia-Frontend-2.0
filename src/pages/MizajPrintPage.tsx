import { Link, useParams } from 'react-router-dom'
import { PrintField, PrintSheet } from '@/components/opd/PrintSheet'
import { Spinner } from '@/components/ui/Loaders'
import { ErrorState } from '@/components/ui/StateMessage'
import { useResource } from '@/hooks/useResource'
import { screeningService } from '@/services/screeningService'
import { formatDateTime } from '@/utils/date'
import { answersFromSaved, MIZAJ_CATEGORIES } from '@/utils/mizaj'

export default function MizajPrintPage() {
  const { queueId = '' } = useParams()
  const { data: record, status, error, reload } = useResource(screeningService.mizaj, queueId)

  if (status === 'loading') return <Spinner message="Loading the assessment…" />
  if (status === 'error' || !record) {
    return (
      <ErrorState
        title="Could not load the MIZAJ"
        description={error?.message ?? 'Please try again.'}
        action={
          <div className="flex gap-2">
            <button type="button" className="btn btn-primary" onClick={reload}>
              Try again
            </button>
            <Link to="/queue" className="btn btn-outline btn-primary">
              Back to queue
            </Link>
          </div>
        }
      />
    )
  }
  const answers = answersFromSaved(record.mizaj)

  return (
    <PrintSheet title="MIZAJ assessment">
      <dl className="mt-4 grid grid-cols-2 gap-x-6 gap-y-3 border-b border-base-300 pb-3 sm:grid-cols-4">
        <PrintField label="Patient" value={record.patient.name} />
        <PrintField label="Patient id" value={record.patient.patientId} />
        <PrintField label="Doctor" value={record.doctor.name} />
        <PrintField label="Date" value={formatDateTime(record.createdAt)} />
      </dl>
      {!record.mizajResult ? (
        <p className="mt-4 font-medium">The MIZAJ has not been recorded yet.</p>
      ) : (
        <>
          <table className="table mt-4">
            <thead>
              <tr className="text-secondary">
                <th>Question</th>
                <th>Answer</th>
                <th className="text-right">Score</th>
              </tr>
            </thead>
            <tbody>
              {MIZAJ_CATEGORIES.flatMap((category) =>
                category.items.map((item) => {
                  const chosen = item.options.find((option) => option.temperament === answers[item.subCategory])
                  return (
                    <tr key={item.subCategory}>
                      <td>
                        {category.category} · {item.subCategory}
                      </td>
                      <td>{chosen ? `${chosen.label} (${chosen.temperament})` : '—'}</td>
                      <td className="text-right">{chosen?.score ?? '—'}</td>
                    </tr>
                  )
                }),
              )}
            </tbody>
            <tfoot>
              <tr className="text-lg font-semibold text-secondary">
                <td colSpan={2}>Result: {record.mizajResult}</td>
                <td className="text-right">{record.mizajPoint}</td>
              </tr>
            </tfoot>
          </table>
          {record.mizajRemarks && <p className="mt-3">Remarks: {record.mizajRemarks}</p>}
        </>
      )}
    </PrintSheet>
  )
}
