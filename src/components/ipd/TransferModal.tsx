import { useMemo } from 'react'
import { FormModal } from '@/components/ui/FormModal'
import { Spinner } from '@/components/ui/Loaders'
import { SelectField } from '@/components/ui/SelectField'
import { ErrorState } from '@/components/ui/StateMessage'
import { useForm } from '@/hooks/useForm'
import { useResource } from '@/hooks/useResource'
import { transferSchema } from '@/schemas/ipd'
import { bedsService } from '@/services/bedsService'
import type { Bed } from '@/types/setup'
import { formatMoney } from '@/utils/money'

interface TransferModalProps {
  currentBedId: number | null
  onSave: (bedId: number) => Promise<void>
  onClose: () => void
}

function TransferForm({ beds, onSave, onClose }: Omit<TransferModalProps, 'currentBedId'> & { beds: Bed[] }) {
  const form = useForm({ wardId: '', bedId: '' }, transferSchema)
  const wards = useMemo(() => {
    const names = new Map<number, string>()
    for (const bed of beds) names.set(bed.wardId, bed.wardName)
    return [...names].map(([id, name]) => ({ value: String(id), label: name }))
  }, [beds])
  const bedOptions = beds
    .filter((bed) => String(bed.wardId) === form.values.wardId)
    .map((bed) => ({ value: String(bed.id), label: `${bed.bed} · ${formatMoney(bed.dailyRate)} per day` }))

  return (
    <FormModal
      title="Move to another bed"
      submitLabel="Move patient"
      pendingLabel="Moving…"
      onClose={onClose}
      onFieldErrors={form.setErrors}
      disabled={beds.length === 0}
      onSubmit={async () => {
        if (!form.check()) return
        await onSave(Number(form.values.bedId))
      }}
    >
      {beds.length === 0 && <p className="font-medium">There is no free bed to move the patient to.</p>}
      <SelectField label="Ward" placeholder="Choose a ward" options={wards} required {...form.bind('wardId')} />
      <SelectField
        label="Bed"
        placeholder={form.values.wardId ? 'Choose a bed' : 'Choose a ward first'}
        options={bedOptions}
        disabled={!form.values.wardId}
        required
        {...form.bind('bedId')}
      />
    </FormModal>
  )
}

export function TransferModal({ currentBedId, onSave, onClose }: TransferModalProps) {
  const beds = useResource(bedsService.listAvailable, undefined)
  const free = useMemo(() => (beds.data ?? []).filter((bed) => bed.id !== currentBedId), [beds.data, currentBedId])

  if (beds.status === 'success') return <TransferForm beds={free} onSave={onSave} onClose={onClose} />
  return (
    <FormModal
      title="Move to another bed"
      submitLabel="Move patient"
      pendingLabel="Moving…"
      onClose={onClose}
      onSubmit={async () => undefined}
      disabled
    >
      {beds.status === 'loading' ? (
        <Spinner message="Loading free beds…" />
      ) : (
        <ErrorState description={beds.error?.message ?? 'The free beds could not be loaded.'} onRetry={beds.reload} />
      )}
    </FormModal>
  )
}
