import { PackageCheck, Plus, ReceiptText } from 'lucide-react'
import { useState } from 'react'
import { MedicineLines, type MedicineLineErrors, type MedicineLineValues } from '@/components/opd/MedicineLines'
import { Button } from '@/components/ui/Button'
import { DataTable, type Column } from '@/components/ui/DataTable'
import { FormModal } from '@/components/ui/FormModal'
import { Spinner } from '@/components/ui/Loaders'
import { Section } from '@/components/ui/Section'
import { ErrorState } from '@/components/ui/StateMessage'
import { TextField } from '@/components/ui/TextField'
import { useResource } from '@/hooks/useResource'
import { MEDICINE_OTHER } from '@/schemas/consultation'
import { medicineLineSchema } from '@/schemas/ipd'
import { ipdMedicinesService } from '@/services/ipdMedicinesService'
import { medicinesService } from '@/services/medicinesService'
import { toast } from '@/stores/toastStore'
import type { Admission } from '@/types/admission'
import type { UserRole } from '@/types/auth'
import type { IpdMedicine, MedicineLinePayload } from '@/types/ipd'
import type { Medicine } from '@/types/opd'
import { formatDateTime } from '@/utils/date'
import { MEDICINE_ASSIGN_ROLES, MEDICINE_DISPATCH_ROLES, PHARMACY_CHARGE_ROLES } from '@/utils/roles'
import { AddChargeModal } from './AddChargeModal'

interface AssignFormProps {
  ipdId: number
  medicines: Medicine[]
  onSaved: () => void
  onClose: () => void
}

function AssignForm({ ipdId, medicines, onSaved, onClose }: AssignFormProps) {
  const [lines, setLines] = useState<MedicineLineValues[]>(() => [
    { key: Date.now(), medicineId: '', name: '', qty: '1' },
  ])
  const [errors, setErrors] = useState<Record<number, MedicineLineErrors>>({})

  return (
    <FormModal
      title="Assign medicines"
      submitLabel="Assign medicines"
      pendingLabel="Assigning…"
      onClose={onClose}
      onSubmit={async () => {
        const next: Record<number, MedicineLineErrors> = {}
        lines.forEach((line, index) => {
          const result = medicineLineSchema.safeParse(line)
          if (result.success) return
          next[index] = {}
          for (const issue of result.error.issues) {
            const field = issue.path[0] as keyof MedicineLineErrors
            next[index][field] = next[index][field] ?? issue.message
          }
        })
        setErrors(next)
        if (Object.keys(next).length || lines.length === 0) return
        const payload = lines.map<MedicineLinePayload>((line) =>
          line.medicineId === MEDICINE_OTHER
            ? { name: line.name.trim(), qty: Number(line.qty) }
            : { medicineId: Number(line.medicineId), qty: Number(line.qty) },
        )
        await ipdMedicinesService.assign(ipdId, payload)
        onSaved()
      }}
    >
      <MedicineLines
        medicines={medicines}
        lines={lines}
        errors={errors}
        onChange={(next) => {
          setLines(next)
          setErrors({})
        }}
      />
    </FormModal>
  )
}

function AssignModal(props: Omit<AssignFormProps, 'medicines'>) {
  const medicines = useResource(medicinesService.list, undefined)
  if (medicines.status === 'success' && medicines.data) return <AssignForm {...props} medicines={medicines.data} />
  return (
    <FormModal
      title="Assign medicines"
      submitLabel="Assign medicines"
      pendingLabel="Assigning…"
      onClose={props.onClose}
      onSubmit={async () => undefined}
      disabled
    >
      {medicines.status === 'loading' ? (
        <Spinner message="Loading medicines…" />
      ) : (
        <ErrorState
          description={medicines.error?.message ?? 'The medicines could not be loaded.'}
          onRetry={medicines.reload}
        />
      )}
    </FormModal>
  )
}

interface DispenseModalProps {
  ipdId: number
  pending: IpdMedicine[]
  onSaved: () => void
  onClose: () => void
}

function DispenseModal({ ipdId, pending, onSaved, onClose }: DispenseModalProps) {
  const [given, setGiven] = useState<Record<number, string>>(() =>
    Object.fromEntries(pending.map((line) => [line.id, String(line.qty)])),
  )
  const [errors, setErrors] = useState<Record<number, string>>({})

  return (
    <FormModal
      title="Dispense medicines"
      submitLabel="Mark as dispensed"
      pendingLabel="Saving…"
      onClose={onClose}
      onSubmit={async () => {
        const next: Record<number, string> = {}
        for (const line of pending) {
          const value = given[line.id]
          if (!/^\d+$/.test(value) || Number(value) < 1 || Number(value) > 1000) next[line.id] = 'Enter 1 to 1000'
        }
        setErrors(next)
        if (Object.keys(next).length) return
        await ipdMedicinesService.dispense(
          ipdId,
          pending.map((line) => ({ id: line.id, givenQty: Number(given[line.id]) })),
        )
        onSaved()
      }}
    >
      <p className="font-medium">Enter the quantity actually given for each medicine.</p>
      {pending.map((line) => (
        <TextField
          key={line.id}
          label={`${line.medicine} (prescribed ${line.qty})`}
          type="number"
          inputMode="numeric"
          min={1}
          max={1000}
          value={given[line.id]}
          error={errors[line.id]}
          onChange={(event) => {
            setGiven((current) => ({ ...current, [line.id]: event.target.value }))
            setErrors({})
          }}
        />
      ))}
    </FormModal>
  )
}

interface MedicinesTabProps {
  admission: Admission
  role: UserRole
}

export function MedicinesTab({ admission, role }: MedicinesTabProps) {
  const lines = useResource(ipdMedicinesService.list, admission.id)
  const [dialog, setDialog] = useState<'assign' | 'dispense' | 'amount' | null>(null)
  const admitted = admission.status === 'ADMITTED'
  const pending = (lines.data ?? []).filter((line) => line.status === 'PENDING')
  const canAssign = MEDICINE_ASSIGN_ROLES.includes(role) && admitted
  const canDispense = MEDICINE_DISPATCH_ROLES.includes(role) && pending.length > 0
  const canBill = PHARMACY_CHARGE_ROLES.includes(role)

  const finish = (message: string) => {
    setDialog(null)
    toast.success(message)
    lines.reload()
  }

  const columns: Column<IpdMedicine>[] = [
    {
      key: 'medicine',
      header: 'Medicine',
      render: (line) => (
        <div>
          <p className="font-semibold text-secondary">{line.medicine}</p>
          <p className="text-sm">
            {formatDateTime(line.createdAt)} · {line.createdByName}
          </p>
        </div>
      ),
    },
    { key: 'qty', header: 'Prescribed', render: (line) => line.qty },
    {
      key: 'given',
      header: 'Given',
      mobileHidden: true,
      render: (line) =>
        line.status === 'DISPENSED' ? `${line.givenQty}${line.givenByName ? ` by ${line.givenByName}` : ''}` : '—',
    },
    {
      key: 'status',
      header: 'Status',
      render: (line) =>
        line.status === 'DISPENSED' ? (
          <span className="badge badge-success font-semibold">Dispensed</span>
        ) : (
          <span className="badge badge-warning font-semibold">Pending</span>
        ),
    },
  ]

  return (
    <Section title="Medicines" description="Medicines assigned by the nurses and what the pharmacy has given.">
      {(canAssign || canDispense || canBill) && (
        <div className="flex flex-wrap gap-2">
          {canAssign && (
            <Button onClick={() => setDialog('assign')}>
              <Plus className="size-5" aria-hidden="true" />
              Assign medicines
            </Button>
          )}
          {canDispense && (
            <Button onClick={() => setDialog('dispense')}>
              <PackageCheck className="size-5" aria-hidden="true" />
              Dispense ({pending.length})
            </Button>
          )}
          {canBill && (
            <Button variant="outline" onClick={() => setDialog('amount')}>
              <ReceiptText className="size-5" aria-hidden="true" />
              Pharmacy bill amount
            </Button>
          )}
        </div>
      )}
      <DataTable
        columns={columns}
        rows={lines.data ?? []}
        rowKey={(line) => line.id}
        status={lines.status}
        errorMessage={lines.error?.message}
        onRetry={lines.reload}
        emptyTitle="No medicines assigned"
        emptyDescription="Medicines assigned to this patient appear here."
      />
      {dialog === 'assign' && (
        <AssignModal
          ipdId={admission.id}
          onClose={() => setDialog(null)}
          onSaved={() => finish('The medicines were assigned')}
        />
      )}
      {dialog === 'dispense' && (
        <DispenseModal
          ipdId={admission.id}
          pending={pending}
          onClose={() => setDialog(null)}
          onSaved={() => finish('The medicines were dispensed')}
        />
      )}
      {dialog === 'amount' && (
        <AddChargeModal
          admission={admission}
          role={role}
          onlyPharmacy
          onClose={() => setDialog(null)}
          onSaved={() => finish('The pharmacy amount was added to the bill')}
        />
      )}
    </Section>
  )
}
