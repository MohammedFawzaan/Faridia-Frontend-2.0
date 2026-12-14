import { FormModal } from '@/components/ui/FormModal'
import { TextAreaField } from '@/components/ui/TextAreaField'
import { useForm } from '@/hooks/useForm'
import { releaseSchema } from '@/schemas/emergency'
import { emergencyService } from '@/services/emergencyService'
import type { Emergency } from '@/types/emergency'

interface ReleaseDialogProps {
  emergency: Emergency
  onReleased: () => void
  onClose: () => void
}

export function ReleaseDialog({ emergency, onReleased, onClose }: ReleaseDialogProps) {
  const form = useForm({ advice: emergency.advice ?? '' }, releaseSchema)
  return (
    <FormModal
      title={`Release ${emergency.patient.name}`}
      submitLabel="Release patient"
      pendingLabel="Releasing…"
      onClose={onClose}
      onFieldErrors={form.setErrors}
      onSubmit={async () => {
        const values = form.check()
        if (!values) return
        await emergencyService.release(emergency.id, values.advice || undefined)
        onReleased()
      }}
    >
      <p className="font-medium">The visit leaves the active list. Its bill stays open for payments and refunds.</p>
      <TextAreaField label="Advice given" placeholder="Optional" {...form.bind('advice')} />
    </FormModal>
  )
}
