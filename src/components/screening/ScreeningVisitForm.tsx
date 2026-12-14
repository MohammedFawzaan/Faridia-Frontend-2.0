import { useState } from 'react'
import { Alert } from '@/components/ui/Alert'
import { Button } from '@/components/ui/Button'
import { SelectField } from '@/components/ui/SelectField'
import { TextAreaField } from '@/components/ui/TextAreaField'
import { TextField } from '@/components/ui/TextField'
import { useForm } from '@/hooks/useForm'
import { screeningSchema } from '@/schemas/screening'
import { toApiError } from '@/services/apiError'
import { screeningService } from '@/services/screeningService'
import { toast } from '@/stores/toastStore'
import type { Department, Doctor, QueueEntry } from '@/types/opd'

interface ScreeningVisitFormProps {
  entry: QueueEntry
  doctors: Doctor[]
  departments: Department[]
  onSaved: () => void
}

export function ScreeningVisitForm({ entry, doctors, departments, onSaved }: ScreeningVisitFormProps) {
  const form = useForm(
    {
      symptom: entry.symptom ?? entry.visitSymptoms ?? '',
      temperature: entry.temperature ?? '',
      bp: entry.bp ?? '',
      weight: entry.weight ?? '',
      doctorId: String(entry.doctor.id),
      departmentId: String(entry.department.id),
    },
    screeningSchema,
  )
  const [saving, setSaving] = useState(false)
  const [formError, setFormError] = useState<string>()

  const submit = async () => {
    setFormError(undefined)
    const values = form.check()
    if (!values) return
    setSaving(true)
    try {
      await screeningService.update(entry.id, {
        symptom: values.symptom || undefined,
        temperature: values.temperature ? Number(values.temperature) : undefined,
        bp: values.bp || undefined,
        weight: values.weight ? Number(values.weight) : undefined,
        doctorId: Number(values.doctorId),
        departmentId: Number(values.departmentId),
      })
      toast.success('Visit details saved')
      onSaved()
    } catch (error) {
      setFormError(toApiError(error).message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="grid gap-3 sm:grid-cols-2">
        <SelectField
          label="Doctor"
          options={doctors.map((doctor) => ({ value: String(doctor.id), label: doctor.name }))}
          {...form.bind('doctorId')}
        />
        <SelectField
          label="Department"
          options={departments.map((department) => ({ value: String(department.id), label: department.name }))}
          {...form.bind('departmentId')}
        />
      </div>
      <div className="grid gap-3 sm:grid-cols-3">
        <TextField label="Temperature (°F)" inputMode="decimal" placeholder="98.6" {...form.bind('temperature')} />
        <TextField label="BP" placeholder="120/80" {...form.bind('bp')} />
        <TextField label="Weight (kg)" inputMode="decimal" placeholder="62.5" {...form.bind('weight')} />
      </div>
      <TextAreaField label="Symptoms" rows={3} {...form.bind('symptom')} />
      {formError && <Alert kind="error">{formError}</Alert>}
      <div>
        <Button onClick={submit} loading={saving} loadingText="Saving…">
          Save visit details
        </Button>
      </div>
    </div>
  )
}
