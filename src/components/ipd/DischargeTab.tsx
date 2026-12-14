import { admissionPath } from '@/utils/billOwner'
import { DoorOpen, FileText, ShieldCheck } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Alert } from '@/components/ui/Alert'
import { Button } from '@/components/ui/Button'
import { ConfirmDialog } from '@/components/ui/ConfirmDialog'
import { Detail } from '@/components/ui/Detail'
import { Section } from '@/components/ui/Section'
import { useResource } from '@/hooks/useResource'
import { admissionsService } from '@/services/admissionsService'
import { ipdBillsService } from '@/services/ipdBillsService'
import { toast } from '@/stores/toastStore'
import type { Admission } from '@/types/admission'
import type { UserRole } from '@/types/auth'
import { formatDateTime } from '@/utils/date'
import { formatMoney } from '@/utils/money'
import { DISCHARGE_REQUEST_ROLES, DISCHARGE_ROLES } from '@/utils/roles'
import { DoctorPickModal } from './DoctorPickModal'

interface DischargeTabProps {
  admission: Admission
  role: UserRole
  onChanged: () => void
}

export function DischargeTab({ admission, role, onChanged }: DischargeTabProps) {
  const [dialog, setDialog] = useState<'request' | 'discharge' | null>(null)
  const bill = useResource(ipdBillsService.summary, admissionPath(admission.id))
  const admitted = admission.status === 'ADMITTED'
  const requested = admission.dischargeRequested
  const canRequest = DISCHARGE_REQUEST_ROLES.includes(role) && admitted && !requested
  const canDischarge = DISCHARGE_ROLES.includes(role) && admitted && Boolean(requested)
  const due = Number(bill.data?.totals.totalDue ?? 0)

  const finish = (message: string) => {
    setDialog(null)
    toast.success(message)
    onChanged()
  }

  return (
    <div className="flex flex-col gap-6">
      <Section
        title="Discharge"
        description="Two steps: a doctor clears the patient, then the desk discharges and frees the bed."
      >
        {!admitted && (
          <Alert kind="success" title="This patient has been discharged">
            Discharged on {admission.releaseDate ? formatDateTime(admission.releaseDate) : '—'}.
          </Alert>
        )}
        {admitted && !requested && (
          <Alert kind="info" title="Not cleared for discharge yet">
            A nurse or the RMO requests the discharge once the doctor has cleared the patient.
          </Alert>
        )}
        {requested && (
          <dl className="grid gap-4 sm:grid-cols-3">
            <Detail label="Cleared by">{requested.doctor.name}</Detail>
            <Detail label="Cleared on">{formatDateTime(requested.at)}</Detail>
            <Detail label="Consultant">{admission.doctor?.name ?? 'Not assigned yet'}</Detail>
          </dl>
        )}
        <div className="flex flex-wrap gap-2">
          {canRequest && (
            <Button onClick={() => setDialog('request')}>
              <ShieldCheck className="size-5" aria-hidden="true" />
              Request discharge
            </Button>
          )}
          {canDischarge && (
            <Button onClick={() => setDialog('discharge')}>
              <DoorOpen className="size-5" aria-hidden="true" />
              Discharge patient
            </Button>
          )}
          <Link to={`/admissions/${admission.id}/discharge-slip`} className="btn btn-outline btn-primary">
            <FileText className="size-5" aria-hidden="true" />
            Discharge slip
          </Link>
        </div>
      </Section>

      {dialog === 'request' && (
        <DoctorPickModal
          title="Request discharge"
          doctorLabel="Cleared by doctor"
          submitLabel="Request discharge"
          pendingLabel="Requesting…"
          initialDoctorId={admission.doctor?.id}
          onClose={() => setDialog(null)}
          onSave={async ({ doctorId }) => {
            await admissionsService.requestDischarge(admission.id, doctorId)
            finish('Discharge was requested')
          }}
        />
      )}
      {dialog === 'discharge' && (
        <ConfirmDialog
          title="Discharge this patient?"
          message={
            due > 0
              ? `${admission.patient.name} will be discharged and the bed freed. There is still ${formatMoney(due)} due on the bill. It can be settled after discharge.`
              : `${admission.patient.name} will be discharged and the bed freed.`
          }
          confirmLabel="Discharge patient"
          pendingLabel="Discharging…"
          onConfirm={async () => {
            await admissionsService.discharge(admission.id)
            finish('The patient was discharged')
          }}
          onClose={() => setDialog(null)}
        />
      )}
    </div>
  )
}
