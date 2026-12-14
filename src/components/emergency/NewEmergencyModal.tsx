import { Search, UserRoundX } from 'lucide-react'
import { useMemo, useState } from 'react'
import { PatientAvatar } from '@/components/patients/PatientAvatar'
import { FormModal } from '@/components/ui/FormModal'
import { Spinner } from '@/components/ui/Loaders'
import { SelectField } from '@/components/ui/SelectField'
import { TextAreaField } from '@/components/ui/TextAreaField'
import { TextField } from '@/components/ui/TextField'
import { useDebounce } from '@/hooks/useDebounce'
import { useForm } from '@/hooks/useForm'
import { useResource } from '@/hooks/useResource'
import { emergencySchema } from '@/schemas/emergency'
import { departmentsService } from '@/services/departmentsService'
import { emergencyService } from '@/services/emergencyService'
import { paymentMethodsService } from '@/services/paymentMethodsService'
import { patientsService } from '@/services/patientsService'
import type { Emergency } from '@/types/emergency'
import type { Patient } from '@/types/patient'
import { RELATIONSHIPS } from '@/utils/admission'
import { EMERGENCY_FEE } from '@/utils/emergency'
import { formatMoney } from '@/utils/money'
import { formatAge, GENDER_LABELS } from '@/utils/patient'

interface NewEmergencyModalProps {
  onClose: () => void
  onCreated: (emergency: Emergency) => void
}

const searchPatients = (search: string): Promise<Patient[]> =>
  search.length < 2
    ? Promise.resolve([])
    : patientsService.list({ page: 1, limit: 5, search, sortBy: 'name', sortOrder: 'asc' }).then((page) => page.items)

function PatientPicker({ onPick }: { onPick: (patient: Patient) => void }) {
  const [text, setText] = useState('')
  const search = useDebounce(text.trim(), 400)
  const results = useResource(searchPatients, search)
  const waiting = text.trim() !== search || results.status === 'loading'

  return (
    <div className="flex flex-col gap-3">
      <TextField
        label="Find the patient"
        type="search"
        leading={<Search className="size-4" />}
        placeholder="Name, mobile or patient id"
        value={text}
        onChange={(event) => setText(event.target.value)}
        hint="Register the patient first if they are new."
      />
      {search.length >= 2 && waiting && <Spinner message="Searching…" />}
      {search.length >= 2 && !waiting && results.status === 'error' && (
        <p className="font-medium text-error">{results.error?.message ?? 'Could not search patients.'}</p>
      )}
      {search.length >= 2 && !waiting && results.status === 'success' && results.data?.length === 0 && (
        <p className="flex items-center gap-2 font-medium">
          <UserRoundX className="size-5" aria-hidden="true" />
          No patient found.
        </p>
      )}
      {!waiting && (
        <ul className="flex flex-col gap-1">
          {(results.data ?? []).map((patient) => (
            <li key={patient.patientId}>
              <button
                type="button"
                className="flex w-full items-center gap-3 rounded-box p-2 text-left hover:bg-primary/10"
                onClick={() => onPick(patient)}
              >
                <PatientAvatar patient={patient} size="sm" />
                <span>
                  <span className="block font-semibold text-secondary">{patient.name}</span>
                  <span className="block text-sm">
                    {patient.patientId} · {formatAge(patient)} · {GENDER_LABELS[patient.gender]} · {patient.mobile}
                  </span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

function EmergencyForm({
  patient,
  onChangePatient,
  onClose,
  onCreated,
}: {
  patient: Patient
  onChangePatient: () => void
  onClose: () => void
  onCreated: (emergency: Emergency) => void
}) {
  const departments = useResource(departmentsService.list, 'OPD')
  const paymentMethods = useResource(paymentMethodsService.list, undefined)
  const [idempotencyKey] = useState(() => crypto.randomUUID())
  const form = useForm(
    {
      departmentId: '',
      paymentMethodId: '',
      symptom: '',
      remarks: '',
      attendant: '',
      relationship: '',
      attendantContact: '',
    },
    emergencySchema,
  )
  const departmentOptions = useMemo(
    () => (departments.data ?? []).map((item) => ({ value: String(item.id), label: item.name })),
    [departments.data],
  )
  const paymentOptions = useMemo(
    () => (paymentMethods.data ?? []).map((item) => ({ value: String(item.id), label: item.name })),
    [paymentMethods.data],
  )
  const loading = departments.status === 'loading' || paymentMethods.status === 'loading'
  const failed = departments.status === 'error' || paymentMethods.status === 'error'

  return (
    <FormModal
      title="Register emergency visit"
      submitLabel="Register"
      pendingLabel="Registering…"
      onClose={onClose}
      onFieldErrors={form.setErrors}
      disabled={loading || failed}
      onSubmit={async () => {
        const values = form.check()
        if (!values) return
        onCreated(
          await emergencyService.create(
            {
              patientId: patient.patientId,
              departmentId: Number(values.departmentId),
              paymentMethodId: Number(values.paymentMethodId),
              symptom: values.symptom,
              remarks: values.remarks || undefined,
              attendant: values.attendant || undefined,
              relationship: values.relationship || undefined,
              attendantContact: values.attendantContact || undefined,
            },
            idempotencyKey,
          ),
        )
      }}
    >
      <div className="flex items-center justify-between gap-3 rounded-box bg-primary/10 px-3 py-2">
        <p className="font-semibold text-secondary">
          {patient.name} · {patient.patientId}
        </p>
        <button type="button" className="link font-semibold" onClick={onChangePatient}>
          Change
        </button>
      </div>
      <p className="font-medium">
        Registration fee: <span className="font-semibold text-secondary">{formatMoney(EMERGENCY_FEE)}</span>
      </p>
      {failed && (
        <p className="font-medium text-error">
          Could not load the departments or payment methods.{' '}
          <button
            type="button"
            className="link"
            onClick={() => {
              departments.reload()
              paymentMethods.reload()
            }}
          >
            Try again
          </button>
        </p>
      )}
      <div className="grid gap-4 sm:grid-cols-2">
        <SelectField
          label="Department"
          placeholder="Choose"
          options={departmentOptions}
          required
          {...form.bind('departmentId')}
        />
        <SelectField
          label="Fee paid by"
          placeholder="Choose"
          options={paymentOptions}
          required
          {...form.bind('paymentMethodId')}
        />
      </div>
      <TextAreaField label="Symptoms" required {...form.bind('symptom')} />
      <TextAreaField label="Remarks" placeholder="Optional" {...form.bind('remarks')} />
      <div className="grid gap-4 sm:grid-cols-3">
        <TextField label="Attendant" placeholder="Optional" maxLength={40} {...form.bind('attendant')} />
        <SelectField
          label="Relationship"
          placeholder="Optional"
          options={RELATIONSHIPS}
          {...form.bind('relationship')}
        />
        <TextField
          label="Attendant mobile"
          type="tel"
          inputMode="numeric"
          maxLength={10}
          placeholder="Optional"
          {...form.bind('attendantContact')}
        />
      </div>
    </FormModal>
  )
}

export function NewEmergencyModal({ onClose, onCreated }: NewEmergencyModalProps) {
  const [patient, setPatient] = useState<Patient | null>(null)

  if (!patient) {
    return (
      <FormModal
        title="Register emergency visit"
        submitLabel="Continue"
        pendingLabel="Continue"
        onClose={onClose}
        disabled
        onSubmit={async () => undefined}
      >
        <PatientPicker onPick={setPatient} />
      </FormModal>
    )
  }

  return (
    <EmergencyForm patient={patient} onChangePatient={() => setPatient(null)} onClose={onClose} onCreated={onCreated} />
  )
}
