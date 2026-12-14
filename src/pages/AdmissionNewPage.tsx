import { BedDouble, Phone } from 'lucide-react'
import { useMemo, useState, type ChangeEvent, type FormEvent } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { PatientAvatar } from '@/components/patients/PatientAvatar'
import { Alert } from '@/components/ui/Alert'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { Spinner } from '@/components/ui/Loaders'
import { PageHeader } from '@/components/ui/PageHeader'
import { SelectField } from '@/components/ui/SelectField'
import { ErrorState } from '@/components/ui/StateMessage'
import { TextAreaField } from '@/components/ui/TextAreaField'
import { TextField } from '@/components/ui/TextField'
import { useOnlineStatus } from '@/hooks/useOnlineStatus'
import { useResource } from '@/hooks/useResource'
import { admissionSchema, type AdmissionValues } from '@/schemas/admission'
import { admissionsService } from '@/services/admissionsService'
import { toApiError, type ApiError } from '@/services/apiError'
import { bedsService } from '@/services/bedsService'
import { departmentsService } from '@/services/departmentsService'
import { paymentMethodsService } from '@/services/paymentMethodsService'
import { emergencyService } from '@/services/emergencyService'
import { queueService } from '@/services/queueService'
import { toast } from '@/stores/toastStore'
import type { FieldErrors } from '@/types/api'
import type { PatientSummary } from '@/types/admission'
import { RELATIONSHIPS } from '@/utils/admission'
import { formatTime } from '@/utils/date'
import { validate } from '@/utils/forms'
import { formatMoney } from '@/utils/money'
import { formatAge, GENDER_LABELS } from '@/utils/patient'

const EMPTY_VALUES: AdmissionValues = {
  departmentId: '',
  wardId: '',
  bedId: '',
  preDiagnosis: '',
  remarks: '',
  attendant: '',
  relationship: '',
  attendantContact: '',
  advanceAmount: '',
  paymentMethodId: '',
}

interface AdmitSource {
  patient: PatientSummary
  queueId?: number
  emergencyId?: number
  admissionId: number | null
  facts: { label: string; value: string | number }[]
  backPath: string
}

const fetchSource = async (key: string): Promise<AdmitSource> => {
  const [kind, id] = key.split(':')
  if (kind === 'emergency') {
    const visit = await emergencyService.get(id)
    return {
      patient: visit.patient,
      emergencyId: visit.id,
      admissionId: visit.admissionId,
      facts: [
        { label: 'ER no.', value: visit.yearEId ?? '—' },
        { label: 'Arrived', value: formatTime(visit.createdAt) },
        { label: 'Department', value: visit.department.name },
      ],
      backPath: `/emergency/${visit.id}`,
    }
  }
  const entry = await queueService.get(id)
  return {
    patient: entry.patient,
    queueId: entry.id,
    admissionId: entry.admissionId,
    facts: [
      { label: 'Token', value: entry.sl },
      { label: 'Arrived', value: formatTime(entry.createdAt) },
      { label: 'Doctor', value: entry.doctor.name },
    ],
    backPath: '/queue',
  }
}

const BED_CONFLICT_CODES = ['BED_OCCUPIED', 'BED_NOT_AVAILABLE']

export default function AdmissionNewPage() {
  const { queueId = '', emergencyId } = useParams()
  const navigate = useNavigate()
  const online = useOnlineStatus()
  const entry = useResource(fetchSource, emergencyId ? `emergency:${emergencyId}` : `queue:${queueId}`)
  const departments = useResource(departmentsService.list, 'IPD')
  const beds = useResource(bedsService.listAvailable, undefined)
  const paymentMethods = useResource(paymentMethodsService.list, undefined)
  const [values, setValues] = useState<AdmissionValues>(EMPTY_VALUES)
  const [errors, setErrors] = useState<FieldErrors>({})
  const [failure, setFailure] = useState<ApiError | null>(null)
  const [pending, setPending] = useState(false)
  const [idempotencyKey] = useState(() => crypto.randomUUID())

  const freeBeds = useMemo(() => beds.data ?? [], [beds.data])
  const wardOptions = useMemo(() => {
    const wards = new Map<number, string>()
    for (const bed of freeBeds) wards.set(bed.wardId, bed.wardName)
    return [...wards].map(([id, name]) => ({ value: String(id), label: name }))
  }, [freeBeds])
  const bedOptions = useMemo(
    () =>
      freeBeds
        .filter((bed) => String(bed.wardId) === values.wardId)
        .map((bed) => ({ value: String(bed.id), label: `${bed.bed} · ${formatMoney(bed.dailyRate)} per day` })),
    [freeBeds, values.wardId],
  )
  const departmentOptions = (departments.data ?? []).map((department) => ({
    value: String(department.id),
    label: department.name,
  }))
  const paymentOptions = (paymentMethods.data ?? []).map((method) => ({
    value: String(method.id),
    label: method.name,
  }))

  const lookups = [entry, departments, beds, paymentMethods]
  if (lookups.some((lookup) => lookup.status === 'loading')) return <Spinner message="Loading the admission form…" />
  const failed = lookups.find((lookup) => lookup.status === 'error')
  if (failed || !entry.data) {
    return (
      <ErrorState
        title="Could not open the admission form"
        description={failed?.error?.message ?? 'Please try again.'}
        action={
          <div className="flex gap-2">
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => lookups.forEach((lookup) => lookup.reload())}
            >
              Try again
            </button>
            <Link to={emergencyId ? '/emergency' : '/queue'} className="btn btn-outline btn-primary">
              Back
            </Link>
          </div>
        }
      />
    )
  }

  const queueEntry = entry.data
  const { patient } = queueEntry
  if (queueEntry.admissionId) {
    return (
      <div className="flex flex-col gap-4">
        <PageHeader icon={BedDouble} title="Admit to IPD" />
        <Alert kind="info" title={`${patient.name} is already admitted`}>
          <Link to={`/admissions/${queueEntry.admissionId}`} className="link font-semibold">
            Open the admission
          </Link>
        </Alert>
      </div>
    )
  }

  const advanceDue = Number(values.advanceAmount) > 0

  const handleChange =
    (field: keyof AdmissionValues) =>
    (event: ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
      const value = event.target.value
      setValues((current) => ({ ...current, [field]: value, ...(field === 'wardId' ? { bedId: '' } : {}) }))
      setErrors((current) => {
        const next = { ...current }
        delete next[field]
        return next
      })
      setFailure(null)
    }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const result = validate(admissionSchema, values)
    if (!result.ok) {
      setErrors(result.errors)
      return
    }
    const { values: checked } = result
    setPending(true)
    try {
      const admission = await admissionsService.create(
        {
          queueId: queueEntry.queueId,
          emergencyId: queueEntry.emergencyId,
          departmentId: Number(checked.departmentId),
          bedId: Number(checked.bedId),
          preDiagnosis: checked.preDiagnosis,
          remarks: checked.remarks || undefined,
          attendant: checked.attendant,
          relationship: checked.relationship,
          attendantContact: checked.attendantContact,
          advanceAmount: Number(checked.advanceAmount) > 0 ? Number(checked.advanceAmount) : undefined,
          paymentMethodId: Number(checked.advanceAmount) > 0 ? Number(checked.paymentMethodId) : undefined,
        },
        idempotencyKey,
      )
      toast.success(`${patient.name} was admitted`)
      navigate(`/admissions/${admission.id}`, { replace: true })
    } catch (error) {
      const apiError = toApiError(error)
      setErrors(apiError.fieldErrors)
      setFailure(Object.keys(apiError.fieldErrors).length ? null : apiError)
      if (apiError.code && BED_CONFLICT_CODES.includes(apiError.code)) {
        setValues((current) => ({ ...current, bedId: '' }))
        beds.reload()
      }
    } finally {
      setPending(false)
    }
  }

  return (
    <div className="flex flex-col gap-4">
      <PageHeader
        icon={BedDouble}
        title="Admit to IPD"
        description="Choose a free bed and record the diagnosis and attendant. An advance can be taken now."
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
        <dl className="grid grid-cols-3 gap-4 text-center">
          {queueEntry.facts.map((fact) => (
            <div key={fact.label}>
              <dt className="text-sm font-semibold">{fact.label}</dt>
              <dd className="font-semibold text-secondary">{fact.value}</dd>
            </div>
          ))}
        </dl>
      </section>

      <form className="flex flex-col gap-4" onSubmit={handleSubmit} noValidate>
        {failure && <Alert kind="error">{failure.message}</Alert>}
        {freeBeds.length === 0 && (
          <Alert kind="warning" title="No free beds">
            Every bed is occupied or switched off. Free a bed or add one in Setup before admitting.
          </Alert>
        )}

        <Card title="Bed">
          <div className="grid gap-4 sm:grid-cols-3">
            <SelectField
              label="IPD department"
              name="departmentId"
              placeholder="Choose a department"
              options={departmentOptions}
              value={values.departmentId}
              onChange={handleChange('departmentId')}
              error={errors.departmentId}
              disabled={pending}
              required
            />
            <SelectField
              label="Ward"
              name="wardId"
              placeholder="Choose a ward"
              options={wardOptions}
              value={values.wardId}
              onChange={handleChange('wardId')}
              error={errors.wardId}
              disabled={pending || wardOptions.length === 0}
              required
            />
            <SelectField
              label="Bed"
              name="bedId"
              placeholder={values.wardId ? 'Choose a bed' : 'Choose a ward first'}
              options={bedOptions}
              value={values.bedId}
              onChange={handleChange('bedId')}
              error={errors.bedId}
              disabled={pending || !values.wardId}
              required
            />
          </div>
        </Card>

        <Card title="Diagnosis">
          <div className="flex flex-col gap-4">
            <TextAreaField
              label="Provisional diagnosis"
              name="preDiagnosis"
              value={values.preDiagnosis}
              onChange={handleChange('preDiagnosis')}
              error={errors.preDiagnosis}
              disabled={pending}
              required
            />
            <TextAreaField
              label="Remarks"
              name="remarks"
              placeholder="Optional"
              value={values.remarks}
              onChange={handleChange('remarks')}
              error={errors.remarks}
              disabled={pending}
            />
          </div>
        </Card>

        <Card title="Attendant">
          <div className="grid gap-4 sm:grid-cols-3">
            <TextField
              label="Attendant name"
              name="attendant"
              value={values.attendant}
              onChange={handleChange('attendant')}
              error={errors.attendant}
              disabled={pending}
              maxLength={40}
              required
            />
            <SelectField
              label="Relationship"
              name="relationship"
              placeholder="Choose"
              options={RELATIONSHIPS}
              value={values.relationship}
              onChange={handleChange('relationship')}
              error={errors.relationship}
              disabled={pending}
              required
            />
            <TextField
              label="Attendant mobile"
              name="attendantContact"
              type="tel"
              inputMode="numeric"
              maxLength={10}
              value={values.attendantContact}
              onChange={handleChange('attendantContact')}
              error={errors.attendantContact}
              disabled={pending}
              required
            />
          </div>
        </Card>

        <Card title="Advance payment">
          <div className="grid gap-4 sm:grid-cols-2">
            <TextField
              label="Advance paid (₹)"
              name="advanceAmount"
              type="number"
              inputMode="decimal"
              min={0}
              step="0.01"
              placeholder="0 if nothing is paid now"
              value={values.advanceAmount}
              onChange={handleChange('advanceAmount')}
              error={errors.advanceAmount}
              disabled={pending}
            />
            <SelectField
              label="Payment method"
              name="paymentMethodId"
              placeholder="Choose how it is paid"
              options={paymentOptions}
              value={values.paymentMethodId}
              onChange={handleChange('paymentMethodId')}
              error={errors.paymentMethodId}
              disabled={pending || !advanceDue}
              required={advanceDue}
            />
          </div>
        </Card>

        {!online && (
          <p className="text-sm font-medium text-error">
            You are offline. Connect to the internet to admit the patient.
          </p>
        )}
        <div className="flex flex-wrap justify-end gap-2">
          <Link to={queueEntry.backPath} className="btn btn-ghost">
            Cancel
          </Link>
          <Button type="submit" loading={pending} loadingText="Admitting…" disabled={!online || freeBeds.length === 0}>
            Admit patient
          </Button>
        </div>
      </form>
    </div>
  )
}
