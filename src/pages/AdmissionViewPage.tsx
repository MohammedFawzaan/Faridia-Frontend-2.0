import {
  Activity,
  BedDouble,
  ClipboardList,
  DoorOpen,
  HandCoins,
  Phone,
  Pill,
  Scissors,
  ReceiptText,
  Salad,
  type LucideIcon,
} from 'lucide-react'
import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { BillingTab } from '@/components/ipd/BillingTab'
import { ChargesSection } from '@/components/ipd/ChargesSection'
import { DietTab } from '@/components/ipd/DietTab'
import { DischargeTab } from '@/components/ipd/DischargeTab'
import { MedicinesTab } from '@/components/ipd/MedicinesTab'
import { NotesTab } from '@/components/ipd/NotesTab'
import { OverviewTab } from '@/components/ipd/OverviewTab'
import { TheatreTab } from '@/components/ipd/TheatreTab'
import { ReadingsSection } from '@/components/ipd/ReadingsSection'
import { PatientAvatar } from '@/components/patients/PatientAvatar'
import { Spinner } from '@/components/ui/Loaders'
import { PageHeader } from '@/components/ui/PageHeader'
import { ErrorState } from '@/components/ui/StateMessage'
import { Tabs } from '@/components/ui/Tabs'
import { useResource } from '@/hooks/useResource'
import type { Admission } from '@/types/admission'
import { admissionsService } from '@/services/admissionsService'
import { useAuthStore } from '@/stores/authStore'
import { admissionOwner } from '@/utils/billOwner'
import { formatDateTime } from '@/utils/date'
import { formatAge, GENDER_LABELS } from '@/utils/patient'

type TabValue =
  'overview' | 'charges' | 'readings' | 'notes' | 'medicines' | 'diet' | 'theatre' | 'billing' | 'discharge'

const TABS: { value: TabValue; label: string; icon: LucideIcon }[] = [
  { value: 'overview', label: 'Overview', icon: BedDouble },
  { value: 'charges', label: 'Charges', icon: ReceiptText },
  { value: 'readings', label: 'Readings', icon: Activity },
  { value: 'notes', label: 'Notes', icon: ClipboardList },
  { value: 'medicines', label: 'Medicines', icon: Pill },
  { value: 'diet', label: 'Diet', icon: Salad },
  { value: 'theatre', label: 'Theatre', icon: Scissors },
  { value: 'billing', label: 'Billing', icon: HandCoins },
  { value: 'discharge', label: 'Discharge', icon: DoorOpen },
]

export default function AdmissionViewPage() {
  const { admissionId = '' } = useParams()
  return <AdmissionWorkspace key={admissionId} admissionId={admissionId} />
}

function AdmissionWorkspace({ admissionId }: { admissionId: string }) {
  const role = useAuthStore((state) => state.user?.role)
  const admission = useResource(admissionsService.get, admissionId)
  const [tab, setTab] = useState<TabValue>('overview')
  const [lastLoaded, setLastLoaded] = useState<Admission | null>(null)
  if (admission.data && admission.data !== lastLoaded) setLastLoaded(admission.data)
  const data = admission.data ?? lastLoaded

  if (!data && admission.status === 'loading') return <Spinner message="Loading the admission…" />
  if (!data || !role) {
    return (
      <ErrorState
        title="Could not open the admission"
        description={admission.error?.message ?? 'Please try again.'}
        action={
          <div className="flex gap-2">
            <button type="button" className="btn btn-primary" onClick={admission.reload}>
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

  const { patient } = data

  return (
    <div className="flex flex-col gap-4">
      <PageHeader
        icon={BedDouble}
        title={`IPD admission ${data.yearIpdId}`}
        description={`Admitted ${formatDateTime(data.createdAt)} by ${data.createdByName}`}
        actions={
          <Link to="/ipd" className="btn btn-outline btn-primary">
            Back to IPD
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
          <span
            className={`badge badge-lg font-semibold ${data.status === 'ADMITTED' ? 'badge-success' : 'badge-neutral'}`}
          >
            {data.status === 'ADMITTED' ? 'Admitted' : 'Discharged'}
          </span>
          {data.dischargeRequested && data.status === 'ADMITTED' && (
            <span className="badge badge-warning font-semibold">Discharge requested</span>
          )}
          {data.bed && (
            <p className="font-semibold text-secondary">
              {data.bed.wardName} · {data.bed.bed}
            </p>
          )}
        </div>
      </section>

      <div className="overflow-x-auto pb-1">
        <Tabs tabs={TABS} active={tab} onChange={setTab} />
      </div>

      {tab === 'overview' && <OverviewTab admission={data} role={role} onChanged={admission.reload} />}
      {tab === 'charges' && <ChargesSection owner={admissionOwner(data)} role={role} />}
      {tab === 'readings' && <ReadingsSection admission={data} role={role} />}
      {tab === 'notes' && <NotesTab admission={data} role={role} />}
      {tab === 'medicines' && <MedicinesTab admission={data} role={role} />}
      {tab === 'diet' && <DietTab admission={data} role={role} />}
      {tab === 'theatre' && <TheatreTab admission={data} role={role} />}
      {tab === 'billing' && <BillingTab owner={admissionOwner(data)} role={role} />}
      {tab === 'discharge' && <DischargeTab admission={data} role={role} onChanged={admission.reload} />}
    </div>
  )
}
