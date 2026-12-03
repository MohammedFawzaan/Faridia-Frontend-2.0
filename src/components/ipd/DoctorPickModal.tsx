import { useMemo } from 'react'
import { FormModal } from '@/components/ui/FormModal'
import { Spinner } from '@/components/ui/Loaders'
import { SelectField } from '@/components/ui/SelectField'
import { ErrorState } from '@/components/ui/StateMessage'
import { TextAreaField } from '@/components/ui/TextAreaField'
import { useForm } from '@/hooks/useForm'
import { useResource } from '@/hooks/useResource'
import { diagnosisSchema, doctorPickSchema } from '@/schemas/ipd'
import { doctorsService } from '@/services/doctorsService'

interface DoctorPickModalProps {
  title: string
  doctorLabel: string
  submitLabel: string
  pendingLabel: string
  initialDoctorId?: number
  diagnosis?: string
  onSave: (values: { doctorId: number; preDiagnosis: string }) => Promise<void>
  onClose: () => void
}

function DoctorPickForm({
  title,
  doctorLabel,
  submitLabel,
  pendingLabel,
  initialDoctorId,
  diagnosis,
  doctors,
  onSave,
  onClose,
}: DoctorPickModalProps & { doctors: { value: string; label: string }[] }) {
  const withDiagnosis = diagnosis !== undefined
  const form = useForm(
    { doctorId: initialDoctorId ? String(initialDoctorId) : '', preDiagnosis: diagnosis ?? '' },
    withDiagnosis ? diagnosisSchema : doctorPickSchema,
  )

  return (
    <FormModal
      title={title}
      submitLabel={submitLabel}
      pendingLabel={pendingLabel}
      onClose={onClose}
      onFieldErrors={form.setErrors}
      onSubmit={async () => {
        const checked = form.check()
        if (!checked) return
        await onSave({ doctorId: Number(form.values.doctorId), preDiagnosis: form.values.preDiagnosis.trim() })
      }}
    >
      {withDiagnosis && <TextAreaField label="Diagnosis" required {...form.bind('preDiagnosis')} />}
      <SelectField
        label={doctorLabel}
        placeholder="Choose a doctor"
        options={doctors}
        required
        {...form.bind('doctorId')}
      />
    </FormModal>
  )
}

export function DoctorPickModal(props: DoctorPickModalProps) {
  const doctors = useResource(doctorsService.list, undefined)
  const options = useMemo(
    () => (doctors.data ?? []).map((doctor) => ({ value: String(doctor.id), label: doctor.name })),
    [doctors.data],
  )

  if (doctors.status === 'success') return <DoctorPickForm {...props} doctors={options} />
  return (
    <FormModal
      title={props.title}
      submitLabel={props.submitLabel}
      pendingLabel={props.pendingLabel}
      onClose={props.onClose}
      onSubmit={async () => undefined}
      disabled
    >
      {doctors.status === 'loading' ? (
        <Spinner message="Loading doctors…" />
      ) : (
        <ErrorState
          description={doctors.error?.message ?? 'The doctors could not be loaded.'}
          onRetry={doctors.reload}
        />
      )}
    </FormModal>
  )
}
