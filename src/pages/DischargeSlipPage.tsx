import { Link, useParams } from 'react-router-dom'
import { PrintField, PrintSheet } from '@/components/opd/PrintSheet'
import { Spinner } from '@/components/ui/Loaders'
import { ErrorState } from '@/components/ui/StateMessage'
import { useResource } from '@/hooks/useResource'
import { admissionsService } from '@/services/admissionsService'
import { notesService } from '@/services/notesService'
import type { Note, NoteType } from '@/types/ipd'
import { formatDateTime } from '@/utils/date'
import { formatAge, GENDER_LABELS } from '@/utils/patient'

function NoteBlock({ title, notes }: { title: string; notes: Note[] }) {
  return (
    <section className="mt-4">
      <h2 className="text-lg text-secondary">{title}</h2>
      {notes.length === 0 ? (
        <p className="font-medium">—</p>
      ) : (
        <ul className="list-disc pl-5">
          {[...notes].reverse().map((note) => (
            <li key={note.id} className="whitespace-pre-wrap font-medium">
              {note.details}
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}

export default function DischargeSlipPage() {
  const { admissionId = '' } = useParams()
  const admission = useResource(admissionsService.get, admissionId)
  const notes = useResource(notesService.list, Number(admissionId))

  if (admission.status === 'loading' || notes.status === 'loading')
    return <Spinner message="Loading the discharge slip…" />
  if (admission.status === 'error' || notes.status === 'error' || !admission.data || !notes.data) {
    return (
      <ErrorState
        title="Could not load the discharge slip"
        description={admission.error?.message ?? notes.error?.message ?? 'Please try again.'}
        action={
          <div className="flex gap-2">
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => {
                admission.reload()
                notes.reload()
              }}
            >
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
  const of = (type: NoteType) => (notes.data ?? []).filter((note) => note.noteType === type)

  return (
    <PrintSheet title="Discharge slip">
      <dl className="mt-4 grid grid-cols-2 gap-x-6 gap-y-3 border-b border-base-300 pb-3 sm:grid-cols-4">
        <PrintField label="Patient" value={stay.patient.name} />
        <PrintField label="Patient id" value={stay.patient.patientId} />
        <PrintField label="Age / gender" value={`${formatAge(stay.patient)} · ${GENDER_LABELS[stay.patient.gender]}`} />
        <PrintField label="IPD no." value={stay.yearIpdId} />
        <PrintField label="Admitted" value={formatDateTime(stay.createdAt)} />
        <PrintField
          label="Discharged"
          value={stay.releaseDate ? formatDateTime(stay.releaseDate) : 'Not discharged yet'}
        />
        <PrintField label="Department" value={stay.department.name} />
        <PrintField label="Ward / bed" value={stay.bed ? `${stay.bed.wardName} · ${stay.bed.bed}` : '—'} />
        <PrintField label="Consultant" value={stay.doctor?.name ?? '—'} />
        <PrintField label="Cleared by" value={stay.dischargeRequested?.doctor.name ?? '—'} />
      </dl>

      <section className="mt-4">
        <h2 className="text-lg text-secondary">Diagnosis</h2>
        <p className="whitespace-pre-wrap font-medium">{stay.preDiagnosis}</p>
      </section>
      <NoteBlock title="Brief history" notes={of('history')} />
      <NoteBlock title="Condition at discharge" notes={of('condition')} />
      <NoteBlock title="Advice" notes={of('advice')} />
    </PrintSheet>
  )
}
