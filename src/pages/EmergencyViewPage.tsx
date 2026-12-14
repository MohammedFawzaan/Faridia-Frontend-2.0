import { BedDouble, DoorOpen, HandCoins, Phone, ReceiptText, Receipt, Siren, type LucideIcon } from 'lucide-react'
import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ReleaseDialog } from '@/components/emergency/ReleaseDialog'
import { BillingTab } from '@/components/ipd/BillingTab'
import { ChargesSection } from '@/components/ipd/ChargesSection'
import { PatientAvatar } from '@/components/patients/PatientAvatar'
import { Button } from '@/components/ui/Button'
import { Detail } from '@/components/ui/Detail'
import { Spinner } from '@/components/ui/Loaders'
import { PageHeader } from '@/components/ui/PageHeader'
import { Section } from '@/components/ui/Section'
import { ErrorState } from '@/components/ui/StateMessage'
import { Tabs } from '@/components/ui/Tabs'
import { useResource } from '@/hooks/useResource'
import { emergencyService } from '@/services/emergencyService'
import { useAuthStore } from '@/stores/authStore'
import { toast } from '@/stores/toastStore'
import type { Emergency } from '@/types/emergency'
import { relationshipLabel } from '@/utils/admission'
import { emergencyOwner } from '@/utils/billOwner'
import { formatDateTime } from '@/utils/date'
import { EmergencyStatusBadge } from '@/components/emergency/EmergencyStatusBadge'
import { formatMoney } from '@/utils/money'
import { formatAge, GENDER_LABELS } from '@/utils/patient'
import { ADMISSION_ROLES } from '@/utils/roles'

type TabValue = 'overview' | 'charges' | 'billing'

const TABS: { value: TabValue; label: string; icon: LucideIcon }[] = [
  { value: 'overview', label: 'Overview', icon: Siren },
  { value: 'charges', label: 'Charges', icon: ReceiptText },
  { value: 'billing', label: 'Billing', icon: HandCoins },
]

export default function EmergencyViewPage() {
  const { emergencyId = '' } = useParams()
  return <EmergencyWorkspace key={emergencyId} emergencyId={emergencyId} />
}

function EmergencyWorkspace({ emergencyId }: { emergencyId: string }) {
  const role = useAuthStore((state) => state.user?.role)
  const emergency = useResource(emergencyService.get, emergencyId)
  const [tab, setTab] = useState<TabValue>('overview')
  const [releasing, setReleasing] = useState(false)
  const [lastLoaded, setLastLoaded] = useState<Emergency | null>(null)
  if (emergency.data && emergency.data !== lastLoaded) setLastLoaded(emergency.data)
  const data = emergency.data ?? lastLoaded

  if (!data && emergency.status === 'loading') return <Spinner message="Loading the emergency visit…" />
  if (!data || !role) {
    return (
      <ErrorState
        title="Could not open the emergency visit"
        description={emergency.error?.message ?? 'Please try again.'}
        action={
          <div className="flex gap-2">
            <button type="button" className="btn btn-primary" onClick={emergency.reload}>
              Try again
            </button>
            <Link to="/emergency" className="btn btn-outline btn-primary">
              Back to Emergency
            </Link>
          </div>
        }
      />
    )
  }

  const { patient } = data
  const canAct = ADMISSION_ROLES.includes(role)
  const owner = emergencyOwner(data.id, data.createdAt)

  return (
    <div className="flex flex-col gap-4">
      <PageHeader
        icon={Siren}
        title={`Emergency visit ${data.yearEId ?? ''}`}
        description={`Registered ${formatDateTime(data.createdAt)} by ${data.createdByName}`}
        actions={
          <Link to="/emergency" className="btn btn-outline btn-primary">
            Back to Emergency
          </Link>
        }
      />

      <section className="flex flex-wrap items-center gap-4 sm:rounded-box sm:border sm:border-base-300 sm:bg-base-100 sm:p-4 sm:shadow-sm">
        <PatientAvatar patient={patient} size="lg" />
        <div className="min-w-0 flex-1">
          <h2 className="text-2xl text-secondary">{patient.name}</h2>
          <p className="font-medium">
            {patient.patientId} · {formatAge(patient)} · {GENDER_LABELS[patient.gender]}
          </p>
          <p className="flex items-center gap-1 font-medium">
            <Phone className="size-4" aria-hidden="true" />
            {patient.mobile}
          </p>
        </div>
        <div className="flex flex-col items-start gap-2 sm:items-end">
          <EmergencyStatusBadge status={data.status} />
          <p className="font-semibold text-secondary">{data.department.name}</p>
        </div>
      </section>

      <div className="overflow-x-auto pb-1">
        <Tabs tabs={TABS} active={tab} onChange={setTab} />
      </div>

      {tab === 'overview' && (
        <Section title="Visit" description="Why the patient came and what happened next.">
          {canAct && data.status === 'TREATED' && (
            <div className="flex flex-wrap gap-2">
              <Link to={`/emergency/${data.id}/admit`} className="btn btn-primary">
                <BedDouble className="size-5" aria-hidden="true" />
                Admit to IPD
              </Link>
              <Button variant="outline" onClick={() => setReleasing(true)}>
                <DoorOpen className="size-5" aria-hidden="true" />
                Release patient
              </Button>
            </div>
          )}
          <dl className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <Detail label="Symptoms">{data.symptom}</Detail>
            <Detail label="Remarks">{data.remarks ?? '—'}</Detail>
            <Detail label="Advice">{data.advice ?? '—'}</Detail>
            <Detail label="Attendant">
              {data.attendant
                ? `${data.attendant}${data.relationship ? ` (${relationshipLabel(data.relationship)})` : ''}`
                : '—'}
            </Detail>
            <Detail label="Attendant mobile">{data.attendantContact ?? '—'}</Detail>
            {data.status === 'RELEASED' && (
              <Detail label="Released">
                {data.releasedAt ? formatDateTime(data.releasedAt) : '—'}
                {data.releasedByName ? ` by ${data.releasedByName}` : ''}
              </Detail>
            )}
            {data.admissionId && (
              <Detail label="IPD admission">
                <Link to={`/admissions/${data.admissionId}`} className="link font-semibold">
                  Open the admission
                </Link>
              </Detail>
            )}
          </dl>
          {data.registrationBill && canAct && (
            <div>
              <Link to={`/bills/${data.registrationBill.id}/print`} className="btn btn-outline btn-primary">
                <Receipt className="size-5" aria-hidden="true" />
                Registration bill {data.registrationBill.number} · {formatMoney(data.registrationBill.total)}
              </Link>
            </div>
          )}
        </Section>
      )}
      {tab === 'charges' && <ChargesSection owner={owner} role={role} />}
      {tab === 'billing' && <BillingTab owner={owner} role={role} />}

      {releasing && (
        <ReleaseDialog
          emergency={data}
          onClose={() => setReleasing(false)}
          onReleased={() => {
            setReleasing(false)
            toast.success('The patient was released')
            emergency.reload()
          }}
        />
      )}
    </div>
  )
}
