import { useState } from 'react'
import { FormModal } from '@/components/ui/FormModal'
import { Spinner } from '@/components/ui/Loaders'
import { SelectField } from '@/components/ui/SelectField'
import { ErrorState } from '@/components/ui/StateMessage'
import { TextAreaField } from '@/components/ui/TextAreaField'
import { TextField } from '@/components/ui/TextField'
import { useForm } from '@/hooks/useForm'
import { useResource } from '@/hooks/useResource'
import { discountSchema, paymentSchema, refundSchema } from '@/schemas/ipd'
import { ipdBillsService } from '@/services/ipdBillsService'
import { paymentMethodsService } from '@/services/paymentMethodsService'
import type { BillTotals, MoneyHead } from '@/types/ipd'
import type { PaymentMethod } from '@/types/opd'
import { formatMoney } from '@/utils/money'

const HEADS = [
  { value: 'hospital', label: 'Hospital bill' },
  { value: 'pharmacy', label: 'Pharmacy bill' },
]

const dueOf = (totals: BillTotals, head: string) => totals[head as MoneyHead].due
const refundableOf = (totals: BillTotals, head: string) => {
  const { paid, refunded } = totals[head as MoneyHead]
  return String(Math.max(Number(paid) - Number(refunded), 0))
}

interface ModalProps {
  basePath: string
  totals: BillTotals
  onSaved: () => void
  onClose: () => void
}

function PaymentForm({ basePath, totals, methods, onSaved, onClose }: ModalProps & { methods: PaymentMethod[] }) {
  const [idempotencyKey] = useState(() => crypto.randomUUID())
  const form = useForm({ paymentFor: 'hospital', amount: '', paymentMethodId: '', remark: '', ref: '' }, paymentSchema)

  return (
    <FormModal
      title="Collect payment"
      submitLabel="Collect payment"
      pendingLabel="Collecting…"
      onClose={onClose}
      onFieldErrors={form.setErrors}
      onSubmit={async () => {
        if (!form.check()) return
        await ipdBillsService.pay(
          basePath,
          {
            paymentFor: form.values.paymentFor as MoneyHead,
            amount: Number(form.values.amount),
            paymentMethodId: Number(form.values.paymentMethodId),
            remark: form.values.remark.trim() || undefined,
            ref: form.values.ref.trim() || undefined,
          },
          idempotencyKey,
        )
        onSaved()
      }}
    >
      <SelectField label="Payment for" options={HEADS} required {...form.bind('paymentFor')} />
      <p className="rounded-box bg-primary/10 px-3 py-2 font-medium" aria-live="polite">
        Due for the {form.values.paymentFor} bill:{' '}
        <span className="font-semibold text-secondary">
          {formatMoney(Math.max(Number(dueOf(totals, form.values.paymentFor)), 0))}
        </span>
      </p>
      <TextField
        label="Amount (₹)"
        type="number"
        inputMode="decimal"
        min={0}
        step="0.01"
        required
        {...form.bind('amount')}
      />
      <SelectField
        label="Payment method"
        placeholder="Choose how it is paid"
        options={methods.map((method) => ({ value: String(method.id), label: method.name }))}
        required
        {...form.bind('paymentMethodId')}
      />
      <TextField label="Remark (optional)" maxLength={255} {...form.bind('remark')} />
      <TextField
        label="Reference (optional)"
        placeholder="Card or transaction number"
        maxLength={70}
        {...form.bind('ref')}
      />
    </FormModal>
  )
}

export function PaymentModal(props: ModalProps) {
  const methods = useResource(paymentMethodsService.list, undefined)
  if (methods.status === 'success' && methods.data) return <PaymentForm {...props} methods={methods.data} />
  return (
    <FormModal
      title="Collect payment"
      submitLabel="Collect payment"
      pendingLabel="Collecting…"
      onClose={props.onClose}
      onSubmit={async () => undefined}
      disabled
    >
      {methods.status === 'loading' ? (
        <Spinner message="Loading payment methods…" />
      ) : (
        <ErrorState
          description={methods.error?.message ?? 'The payment methods could not be loaded.'}
          onRetry={methods.reload}
        />
      )}
    </FormModal>
  )
}

export function RefundModal({ basePath, totals, onSaved, onClose }: ModalProps) {
  const [idempotencyKey] = useState(() => crypto.randomUUID())
  const form = useForm({ refundFor: 'hospital', amount: '', remark: '' }, refundSchema)

  return (
    <FormModal
      title="Refund"
      submitLabel="Refund"
      pendingLabel="Refunding…"
      onClose={onClose}
      onFieldErrors={form.setErrors}
      onSubmit={async () => {
        if (!form.check()) return
        await ipdBillsService.refund(
          basePath,
          {
            refundFor: form.values.refundFor as MoneyHead,
            amount: Number(form.values.amount),
            remark: form.values.remark.trim(),
          },
          idempotencyKey,
        )
        onSaved()
      }}
    >
      <SelectField label="Refund from" options={HEADS} required {...form.bind('refundFor')} />
      <p className="rounded-box bg-primary/10 px-3 py-2 font-medium" aria-live="polite">
        Most that can be refunded:{' '}
        <span className="font-semibold text-secondary">{formatMoney(refundableOf(totals, form.values.refundFor))}</span>
      </p>
      <TextField
        label="Amount (₹)"
        type="number"
        inputMode="decimal"
        min={0}
        step="0.01"
        required
        {...form.bind('amount')}
      />
      <TextAreaField label="Reason" maxLength={255} required {...form.bind('remark')} />
    </FormModal>
  )
}

export function DiscountModal({ basePath, totals, onSaved, onClose }: ModalProps) {
  const percent = Number(totals.discount?.percent ?? 0)
  const form = useForm(
    {
      mode: percent > 0 ? 'percent' : 'amount',
      value: totals.discount ? String(percent > 0 ? percent : Number(totals.discount.amount)) : '',
    },
    discountSchema,
  )

  return (
    <FormModal
      title="Discount"
      submitLabel="Save discount"
      pendingLabel="Saving…"
      onClose={onClose}
      onFieldErrors={form.setErrors}
      onSubmit={async () => {
        if (!form.check()) return
        const value = Number(form.values.value)
        await ipdBillsService.setDiscount(
          basePath,
          form.values.mode === 'percent' ? { percent: value } : { amount: value },
        )
        onSaved()
      }}
    >
      <p className="font-medium">
        One discount per bill, taken off the hospital charges ({formatMoney(totals.hospital.charges)}). Enter 0 to
        remove it.
      </p>
      <SelectField
        label="Discount as"
        options={[
          { value: 'percent', label: 'Percent of hospital charges' },
          { value: 'amount', label: 'Fixed amount in rupees' },
        ]}
        {...form.bind('mode')}
      />
      <TextField
        label={form.values.mode === 'percent' ? 'Percent' : 'Amount (₹)'}
        type="number"
        inputMode="decimal"
        min={0}
        step="0.01"
        required
        {...form.bind('value')}
      />
    </FormModal>
  )
}
