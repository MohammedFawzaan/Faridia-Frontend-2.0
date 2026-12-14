import { FormModal } from '@/components/ui/FormModal'
import { TextField } from '@/components/ui/TextField'
import { useForm } from '@/hooks/useForm'
import { receiveStockSchema } from '@/schemas/stock'
import { medicineStockService } from '@/services/medicineStockService'
import type { StockRow } from '@/types/stock'
import { todayKey } from '@/utils/date'

interface ReceiveStockModalProps {
  medicine: StockRow
  onSaved: (stock: StockRow) => void
  onClose: () => void
}

export function ReceiveStockModal({ medicine, onSaved, onClose }: ReceiveStockModalProps) {
  const maxDate = todayKey()
  const form = useForm({ qty: '', receivedOn: maxDate }, receiveStockSchema(maxDate))

  return (
    <FormModal
      title={`Receive stock: ${medicine.name}`}
      submitLabel="Add stock"
      pendingLabel="Adding…"
      onClose={onClose}
      onFieldErrors={form.setErrors}
      onSubmit={async () => {
        const values = form.check()
        if (!values) return
        onSaved(
          await medicineStockService.receive({
            medicineId: medicine.medicineId,
            qty: Number(values.qty),
            receivedOn: values.receivedOn,
          }),
        )
      }}
    >
      <p className="rounded-box bg-primary/10 px-3 py-2 font-medium">
        In stock now: <span className="font-semibold text-secondary">{medicine.inStock}</span>
      </p>
      <TextField
        label="Quantity received"
        type="number"
        inputMode="numeric"
        min={1}
        step={1}
        required
        {...form.bind('qty')}
      />
      <TextField label="Received on" type="date" max={maxDate} required {...form.bind('receivedOn')} />
    </FormModal>
  )
}
