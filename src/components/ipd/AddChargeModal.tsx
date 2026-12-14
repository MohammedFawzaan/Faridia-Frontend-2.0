import { useMemo, useState } from 'react'
import { Alert } from '@/components/ui/Alert'
import { FormModal } from '@/components/ui/FormModal'
import { Spinner } from '@/components/ui/Loaders'
import { SelectField } from '@/components/ui/SelectField'
import { ErrorState } from '@/components/ui/StateMessage'
import { TextField } from '@/components/ui/TextField'
import { useForm } from '@/hooks/useForm'
import { useResource } from '@/hooks/useResource'
import { chargeSchema } from '@/schemas/ipd'
import { chargeCategoriesService } from '@/services/chargeCategoriesService'
import { chargeItemsService } from '@/services/chargeItemsService'
import { chargesService } from '@/services/chargesService'
import { doctorsService } from '@/services/doctorsService'
import { oxygenRatesService } from '@/services/oxygenRatesService'
import { proceduresService } from '@/services/proceduresService'
import type { BillOwner } from '@/types/billOwner'
import type { UserRole } from '@/types/auth'
import type { ChargePayload } from '@/types/ipd'
import type { ChargeCategory, ChargeItem, OxygenRate, Procedure } from '@/types/setup'
import type { Doctor } from '@/types/opd'
import { dateKey, todayKey } from '@/utils/date'
import { formatMoney } from '@/utils/money'
import { CHARGE_ROLES, PHARMACY_CHARGE_ROLES } from '@/utils/roles'

const PHARMACY_SLUG = 'medicine'
const HIDDEN_SLUGS = ['lab']

const fetchItems = (categoryId: number): Promise<ChargeItem[]> =>
  categoryId ? chargeItemsService.list(categoryId) : Promise.resolve([])

interface AddChargeModalProps {
  owner: BillOwner
  role: UserRole
  onlyPharmacy?: boolean
  onSaved: () => void
  onClose: () => void
}

interface Lookups {
  categories: ChargeCategory[]
  procedures: Procedure[]
  oxygenRates: OxygenRate[]
  doctors: Doctor[]
}

const canSeeProcedure = (procedure: Procedure, role: UserRole) =>
  procedure.visibleTo === 'all' ||
  (role === 'receptionist' && procedure.visibleTo === 'receptionist') ||
  (role === 'nurse' && procedure.visibleTo === 'nurse') ||
  (role !== 'receptionist' && role !== 'nurse')

function AddChargeForm({
  owner,
  role,
  onlyPharmacy,
  lookups,
  onSaved,
  onClose,
}: AddChargeModalProps & { lookups: Lookups }) {
  const [idempotencyKey] = useState(() => crypto.randomUUID())
  const minDate = dateKey(owner.createdAt)
  const maxDate = todayKey()
  const categories = useMemo(
    () =>
      lookups.categories.filter((category) => {
        if (HIDDEN_SLUGS.includes(category.slug)) return false
        if (category.slug === 'bedCharge' && !owner.bedCharges) return false
        if (category.slug === PHARMACY_SLUG) return PHARMACY_CHARGE_ROLES.includes(role)
        return !onlyPharmacy && CHARGE_ROLES.includes(role)
      }),
    [lookups.categories, role, onlyPharmacy, owner.bedCharges],
  )
  const procedures = useMemo(
    () => lookups.procedures.filter((item) => canSeeProcedure(item, role)),
    [lookups.procedures, role],
  )

  const form = useForm(
    {
      categoryId: onlyPharmacy ? String(categories[0]?.id ?? '') : '',
      sourceId: '',
      amount: '',
      details: '',
      date: maxDate,
      doctorId: '',
    },
    (values) => {
      const slug = categories.find((item) => String(item.id) === values.categoryId)?.slug
      const sourceBased = slug === 'procedure' || slug === 'oxygen'
      return chargeSchema({
        needsSource: sourceBased,
        needsAmount: slug !== 'bedCharge' && !sourceBased && !values.sourceId,
        minDate,
        maxDate,
      })
    },
  )
  const category = categories.find((item) => String(item.id) === form.values.categoryId)
  const slug = category?.slug
  const isProcedure = slug === 'procedure'
  const isBed = slug === 'bedCharge'
  const isOxygen = slug === 'oxygen'
  const items = useResource(fetchItems, category && !isProcedure && !isBed && !isOxygen ? category.id : 0)
  const itemList = items.data ?? []

  const sourceOptions = isProcedure
    ? procedures.map((item) => ({ value: String(item.id), label: `${item.name} · ${formatMoney(item.fee)}` }))
    : isOxygen
      ? lookups.oxygenRates.map((item) => ({
          value: String(item.id),
          label: `${item.label} · ${formatMoney(item.price)}`,
        }))
      : itemList.map((item) => ({ value: String(item.id), label: `${item.name} · ${formatMoney(item.amount)}` }))

  const sourceAmount = (() => {
    if (isBed) return owner.bed?.dailyRate
    if (isProcedure) return procedures.find((item) => String(item.id) === form.values.sourceId)?.fee
    if (isOxygen) return lookups.oxygenRates.find((item) => String(item.id) === form.values.sourceId)?.price
    return itemList.find((item) => String(item.id) === form.values.sourceId)?.amount
  })()
  const typedAmount =
    !sourceAmount && form.values.amount && !Number.isNaN(Number(form.values.amount)) ? form.values.amount : undefined
  const previewAmount = sourceAmount ?? typedAmount
  const typedOnly = Boolean(category) && !isBed && !isProcedure && !isOxygen && !form.values.sourceId

  const chooseCategory = (event: { target: { value: string } }) => {
    form.change('categoryId', event.target.value)
    form.change('sourceId', '')
    form.change('amount', '')
  }

  const buildPayload = (): ChargePayload => {
    const payload: ChargePayload = {
      categoryId: Number(form.values.categoryId),
      date: form.values.date,
      doctorId: form.values.doctorId ? Number(form.values.doctorId) : undefined,
    }
    if (isBed) payload.bedId = owner.bed?.id
    else if (isProcedure) payload.procedureId = Number(form.values.sourceId)
    else if (isOxygen) payload.oxygenRateId = Number(form.values.sourceId)
    else if (form.values.sourceId) payload.chargeItemId = Number(form.values.sourceId)
    else payload.amount = Number(form.values.amount)
    if (typedOnly && form.values.details.trim()) payload.details = form.values.details.trim()
    return payload
  }

  return (
    <FormModal
      title={onlyPharmacy ? 'Pharmacy bill amount' : 'Add charge'}
      submitLabel="Add charge"
      pendingLabel="Adding…"
      onClose={onClose}
      onFieldErrors={form.setErrors}
      disabled={categories.length === 0 || (isBed && !owner.bed)}
      onSubmit={async () => {
        if (!form.check()) return
        await chargesService.create(owner.basePath, buildPayload(), idempotencyKey)
        onSaved()
      }}
    >
      {categories.length === 0 && (
        <Alert kind="warning" title="No charge categories">
          There is no category you can charge. Ask the administrator to add one in Setup.
        </Alert>
      )}
      {!onlyPharmacy && (
        <SelectField
          label="Category"
          placeholder="Choose a category"
          options={categories.map((item) => ({ value: String(item.id), label: item.name }))}
          required
          {...form.bind('categoryId')}
          onChange={chooseCategory}
        />
      )}
      {isBed && (
        <p className="rounded-box bg-primary/10 px-3 py-2 font-medium">
          {owner.bed
            ? `One day in bed ${owner.bed.bed} (${owner.bed.wardName}) is charged at its daily rate.`
            : 'This patient has no bed, so no bed charge can be added.'}
        </p>
      )}
      {(isProcedure || isOxygen || (!isBed && itemList.length > 0)) && (
        <SelectField
          label={isProcedure ? 'Procedure' : isOxygen ? 'Oxygen rate' : 'Charge item (or type an amount below)'}
          placeholder={isProcedure || isOxygen ? 'Choose one' : 'Type an amount instead'}
          options={sourceOptions}
          required={isProcedure || isOxygen}
          {...form.bind('sourceId')}
        />
      )}
      {category && !isBed && !isProcedure && !isOxygen && items.status === 'loading' && (
        <Spinner message="Loading charge items…" />
      )}
      {category && !isBed && !isProcedure && !isOxygen && !form.values.sourceId && (
        <TextField
          label="Amount (₹)"
          type="number"
          inputMode="decimal"
          min={0}
          step="0.01"
          required
          {...form.bind('amount')}
        />
      )}
      {previewAmount && (
        <p className="rounded-box bg-primary/10 px-3 py-2 font-medium" aria-live="polite">
          Amount charged: <span className="font-semibold text-secondary">{formatMoney(previewAmount)}</span>
        </p>
      )}
      <TextField label="Date" type="date" min={minDate} max={maxDate} required {...form.bind('date')} />
      <SelectField
        label="Referred by (optional)"
        placeholder="No doctor"
        options={lookups.doctors.map((item) => ({ value: String(item.id), label: item.name }))}
        {...form.bind('doctorId')}
      />
      {typedOnly && (
        <TextField
          label="Note (optional)"
          placeholder="What is this charge for?"
          maxLength={255}
          {...form.bind('details')}
        />
      )}
    </FormModal>
  )
}

export function AddChargeModal(props: AddChargeModalProps) {
  const categories = useResource(chargeCategoriesService.list, undefined)
  const procedures = useResource(proceduresService.list, undefined)
  const oxygenRates = useResource(oxygenRatesService.list, undefined)
  const doctors = useResource(doctorsService.list, undefined)
  const lookups = [categories, procedures, oxygenRates, doctors]
  const title = props.onlyPharmacy ? 'Pharmacy bill amount' : 'Add charge'

  if (categories.data && procedures.data && oxygenRates.data && doctors.data) {
    return (
      <AddChargeForm
        {...props}
        lookups={{
          categories: categories.data,
          procedures: procedures.data,
          oxygenRates: oxygenRates.data,
          doctors: doctors.data,
        }}
      />
    )
  }
  const failed = lookups.find((lookup) => lookup.status === 'error')
  return (
    <FormModal
      title={title}
      submitLabel="Add charge"
      pendingLabel="Adding…"
      onClose={props.onClose}
      onSubmit={async () => undefined}
      disabled
    >
      {failed ? (
        <ErrorState
          description={failed.error?.message ?? 'The lists could not be loaded.'}
          onRetry={() => lookups.forEach((lookup) => lookup.reload())}
        />
      ) : (
        <Spinner message="Loading the charge lists…" />
      )}
    </FormModal>
  )
}
