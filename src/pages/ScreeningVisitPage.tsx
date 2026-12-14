import { ArrowLeft, Printer, Stethoscope } from 'lucide-react'
import { Link, useParams } from 'react-router-dom'
import { MizajForm } from '@/components/screening/MizajForm'
import { ScreeningStatusBadge } from '@/components/screening/ScreeningStatusBadge'
import { ScreeningVisitForm } from '@/components/screening/ScreeningVisitForm'
import { PageHeader } from '@/components/ui/PageHeader'
import { ResourceView } from '@/components/ui/ResourceView'
import { Section } from '@/components/ui/Section'
import { useResource } from '@/hooks/useResource'
import { departmentsService } from '@/services/departmentsService'
import { doctorsService } from '@/services/doctorsService'
import { queueService } from '@/services/queueService'
import { screeningService } from '@/services/screeningService'
import { formatAge, GENDER_LABELS } from '@/utils/patient'

export default function ScreeningVisitPage() {
  const { queueId = '' } = useParams()
  const entry = useResource(queueService.get, queueId)
  const record = useResource(screeningService.mizaj, queueId)
  const doctors = useResource(doctorsService.list, undefined)
  const departments = useResource(departmentsService.list, 'OPD')

  const loading = [entry, record, doctors, departments].some((resource) => resource.status === 'loading')
  const failed = [entry, record, doctors, departments].find((resource) => resource.status === 'error')
  const status = failed ? 'error' : loading ? 'loading' : 'success'
  const reload = () => [entry, record, doctors, departments].forEach((resource) => resource.reload())
  const patient = entry.data?.patient

  return (
    <div className="flex flex-col gap-5">
      <PageHeader
        icon={Stethoscope}
        title={patient ? patient.name : 'Screening'}
        description={
          patient
            ? `${patient.patientId} · ${formatAge(patient)} · ${GENDER_LABELS[patient.gender]}`
            : 'Record the vitals and the MIZAJ assessment.'
        }
        actions={
          <>
            <Link to="/screening" className="btn btn-outline btn-primary">
              <ArrowLeft className="size-4" aria-hidden="true" />
              Screening queue
            </Link>
            {entry.data?.mizajResult && (
              <Link to={`/queue/${queueId}/mizaj/print`} className="btn btn-primary">
                <Printer className="size-4" aria-hidden="true" />
                Print MIZAJ
              </Link>
            )}
          </>
        }
      />

      <ResourceView status={status} error={failed?.error ?? null} onRetry={reload} loadingMessage="Loading the visit…">
        {entry.data && record.data && doctors.data && departments.data && (
          <>
            <p className="flex items-center gap-2 font-medium">
              Token {entry.data.sl} · {entry.data.doctor.name} · <ScreeningStatusBadge type={entry.data.type} />
            </p>
            <Section title="Visit details" description="Symptoms and vitals, and the doctor if it needs correcting.">
              <ScreeningVisitForm
                entry={entry.data}
                doctors={doctors.data}
                departments={departments.data}
                onSaved={entry.reload}
              />
            </Section>
            <Section
              title="MIZAJ assessment"
              description="Choose one answer for each question. Saving marks the patient as screened."
            >
              <MizajForm
                entry={entry.data}
                saved={record.data.mizaj}
                savedRemarks={record.data.mizajRemarks}
                onSaved={reload}
              />
            </Section>
          </>
        )}
      </ResourceView>
    </div>
  )
}
