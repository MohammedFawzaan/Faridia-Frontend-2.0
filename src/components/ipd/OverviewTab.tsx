import { ArrowRightLeft, Pencil, UserRoundCog } from 'lucide-react'
import { useState } from 'react'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { Detail } from '@/components/ui/Detail'
import { ResourceView } from '@/components/ui/ResourceView'
import { useResource } from '@/hooks/useResource'
import { admissionsService } from '@/services/admissionsService'
import { timelineService } from '@/services/timelineService'
import { toast } from '@/stores/toastStore'
import type { Admission } from '@/types/admission'
import type { UserRole } from '@/types/auth'
import { relationshipLabel } from '@/utils/admission'
import { formatDateTime } from '@/utils/date'
import { formatMoney } from '@/utils/money'
import { DIAGNOSIS_ROLES, TRANSFER_ROLES } from '@/utils/roles'
import { DoctorPickModal } from './DoctorPickModal'
import { TransferModal } from './TransferModal'

interface OverviewTabProps {
  admission: Admission
  role: UserRole
  onChanged: () => void
}

type Dialog = 'diagnosis' | 'consultant' | 'transfer' | null

export function OverviewTab({ admission, role, onChanged }: OverviewTabProps) {
  const [dialog, setDialog] = useState<Dialog>(null)
  const timeline = useResource(timelineService.list, admission.id)
  const admitted = admission.status === 'ADMITTED'
  const canEdit = DIAGNOSIS_ROLES.includes(role)
  const canTransfer = TRANSFER_ROLES.includes(role) && admitted

  const finish = (message: string) => {
    setDialog(null)
    toast.success(message)
    onChanged()
    timeline.reload()
  }

  return (
    <div className="flex flex-col gap-4">
      <Card title="Stay">
        <dl className="grid gap-4 sm:grid-cols-4">
          <Detail label="Department">{admission.department.name}</Detail>
          <Detail label="Ward">{admission.bed?.wardName ?? '—'}</Detail>
          <Detail label="Bed">
            {admission.bed ? `${admission.bed.bed} · ${formatMoney(admission.bed.dailyRate)} per day` : '—'}
          </Detail>
          <Detail label="Consultant">{admission.doctor?.name ?? 'Not assigned yet'}</Detail>
          <Detail label="Admitted">{formatDateTime(admission.createdAt)}</Detail>
          <Detail label="Admitted by">{admission.createdByName}</Detail>
          {admission.releaseDate && <Detail label="Discharged">{formatDateTime(admission.releaseDate)}</Detail>}
        </dl>
        {(canTransfer || canEdit) && (
          <div className="mt-4 flex flex-wrap gap-2">
            {canTransfer && (
              <Button variant="outline" onClick={() => setDialog('transfer')}>
                <ArrowRightLeft className="size-4" aria-hidden="true" />
                Move to another bed
              </Button>
            )}
            {canEdit && (
              <Button variant="outline" onClick={() => setDialog('consultant')}>
                <UserRoundCog className="size-4" aria-hidden="true" />
                {admission.doctor ? 'Change consultant' : 'Set consultant'}
              </Button>
            )}
          </div>
        )}
      </Card>

      <Card title="Diagnosis">
        <dl className="grid gap-4">
          <Detail label="Provisional diagnosis">{admission.preDiagnosis}</Detail>
          {admission.remarks && <Detail label="Remarks">{admission.remarks}</Detail>}
        </dl>
        {canEdit && admitted && (
          <div className="mt-4">
            <Button variant="outline" onClick={() => setDialog('diagnosis')}>
              <Pencil className="size-4" aria-hidden="true" />
              Update diagnosis
            </Button>
          </div>
        )}
      </Card>

      <Card title="Attendant and advance">
        <dl className="grid gap-4 sm:grid-cols-4">
          <Detail label="Attendant">{admission.attendant}</Detail>
          <Detail label="Relationship">{relationshipLabel(admission.relationship)}</Detail>
          <Detail label="Mobile">{admission.attendantContact ?? '—'}</Detail>
          <Detail label="Advance paid">
            {admission.advance
              ? `${formatMoney(admission.advance.amount)}${admission.advance.paymentMethod ? ` · ${admission.advance.paymentMethod}` : ''}`
              : 'None'}
          </Detail>
        </dl>
      </Card>

      <Card title="Timeline">
        <ResourceView
          status={timeline.status}
          error={timeline.error}
          onRetry={timeline.reload}
          loadingMessage="Loading the timeline…"
        >
          {timeline.data?.length ? (
            <ol className="flex flex-col gap-3">
              {timeline.data.map((entry) => (
                <li key={entry.id} className="border-l-4 border-primary/40 pl-3">
                  <p className="font-medium">{entry.details}</p>
                  <p className="text-sm">
                    {formatDateTime(entry.createdAt)} · {entry.createdBy}
                  </p>
                </li>
              ))}
            </ol>
          ) : (
            <p className="font-medium">Nothing has been recorded yet.</p>
          )}
        </ResourceView>
      </Card>

      {dialog === 'diagnosis' && (
        <DoctorPickModal
          title="Update diagnosis"
          doctorLabel="Diagnosed by"
          submitLabel="Save diagnosis"
          pendingLabel="Saving…"
          diagnosis={admission.preDiagnosis}
          onClose={() => setDialog(null)}
          onSave={async ({ doctorId, preDiagnosis }) => {
            await admissionsService.updateDiagnosis(admission.id, { preDiagnosis, doctorId })
            finish('The diagnosis was updated')
          }}
        />
      )}
      {dialog === 'consultant' && (
        <DoctorPickModal
          title="Consultant doctor"
          doctorLabel="Consultant"
          submitLabel="Save consultant"
          pendingLabel="Saving…"
          initialDoctorId={admission.doctor?.id}
          onClose={() => setDialog(null)}
          onSave={async ({ doctorId }) => {
            await admissionsService.updateConsultant(admission.id, doctorId)
            finish('The consultant was saved')
          }}
        />
      )}
      {dialog === 'transfer' && (
        <TransferModal
          currentBedId={admission.bed?.id ?? null}
          onClose={() => setDialog(null)}
          onSave={async (bedId) => {
            await admissionsService.transfer(admission.id, bedId)
            finish('The patient was moved')
          }}
        />
      )}
    </div>
  )
}
