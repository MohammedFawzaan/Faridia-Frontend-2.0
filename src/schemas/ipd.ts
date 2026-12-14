import { z } from 'zod'
import { MEDICINE_OTHER } from './consultation'

const money = (label: string, max = 10000000) =>
  z
    .string()
    .trim()
    .min(1, `Enter the ${label}`)
    .refine((value) => !Number.isNaN(Number(value)), `${label} must be a number`)
    .refine((value) => Number(value) > 0, `${label} must be more than zero`)
    .refine((value) => Number(value) <= max, `${label} is too high`)
    .refine((value) => /^\d+(\.\d{1,2})?$/.test(value), `${label} can have at most 2 decimals`)

export const diagnosisSchema = z.object({
  preDiagnosis: z.string().trim().min(1, 'Enter the diagnosis').max(500, 'Diagnosis must be at most 500 characters'),
  doctorId: z.string().min(1, 'Choose the doctor'),
})

export const doctorPickSchema = z.object({ doctorId: z.string().min(1, 'Choose a doctor') })

export const transferSchema = z.object({
  wardId: z.string().min(1, 'Choose a ward'),
  bedId: z.string().min(1, 'Choose a bed'),
})

interface ChargeRules {
  needsSource: boolean
  needsAmount: boolean
  minDate: string
  maxDate: string
}

export const chargeSchema = ({ needsSource, needsAmount, minDate, maxDate }: ChargeRules) =>
  z
    .object({
      categoryId: z.string().min(1, 'Choose a category'),
      sourceId: z.string(),
      amount: z.string(),
      details: z.string().trim().max(255, 'Details must be at most 255 characters'),
      date: z
        .string()
        .min(1, 'Choose the date')
        .refine((value) => value >= minDate, 'The date cannot be before the admission')
        .refine((value) => value <= maxDate, 'The date cannot be in the future'),
      doctorId: z.string(),
    })
    .superRefine((values, context) => {
      if (needsSource && !values.sourceId) {
        context.addIssue({ code: 'custom', path: ['sourceId'], message: 'Choose one from the list' })
      }
      if (needsAmount) {
        const result = money('amount').safeParse(values.amount)
        if (!result.success) {
          context.addIssue({ code: 'custom', path: ['amount'], message: result.error.issues[0].message })
        }
      }
    })

export const noteSchema = z.object({
  details: z.string().trim().min(1, 'Write the note').max(500, 'The note must be at most 500 characters'),
})

export const medicineLineSchema = z
  .object({
    medicineId: z.string(),
    name: z.string().trim().max(255, 'Medicine name must be at most 255 characters'),
    qty: z
      .string()
      .trim()
      .refine((value) => /^\d+$/.test(value) && Number(value) >= 1 && Number(value) <= 999, 'Enter 1 to 999'),
  })
  .superRefine((line, context) => {
    if (!line.medicineId) {
      context.addIssue({ code: 'custom', path: ['medicineId'], message: 'Choose a medicine or pick Other' })
    }
    if (line.medicineId === MEDICINE_OTHER && line.name.length < 2) {
      context.addIssue({ code: 'custom', path: ['name'], message: 'Type the medicine name' })
    }
  })

export const paymentSchema = z.object({
  paymentFor: z.string().min(1, 'Choose hospital or pharmacy'),
  amount: money('amount'),
  paymentMethodId: z.string().min(1, 'Choose a payment method'),
  remark: z.string().trim().max(255, 'Remark must be at most 255 characters'),
  ref: z.string().trim().max(70, 'Reference must be at most 70 characters'),
})

export const refundSchema = z.object({
  refundFor: z.string().min(1, 'Choose hospital or pharmacy'),
  amount: money('amount'),
  remark: z.string().trim().min(1, 'Enter the reason').max(255, 'Reason must be at most 255 characters'),
})

export const discountSchema = z
  .object({ mode: z.enum(['percent', 'amount']), value: z.string().trim() })
  .superRefine((values, context) => {
    const number = Number(values.value)
    const label = values.mode === 'percent' ? 'Percent' : 'Amount'
    const max = values.mode === 'percent' ? 100 : 10000000
    if (values.value === '' || Number.isNaN(number)) {
      context.addIssue({
        code: 'custom',
        path: ['value'],
        message: `Enter the ${label.toLowerCase()} (0 removes the discount)`,
      })
    } else if (number < 0 || number > max) {
      context.addIssue({ code: 'custom', path: ['value'], message: `${label} must be between 0 and ${max}` })
    } else if (!/^\d+(\.\d{1,2})?$/.test(values.value)) {
      context.addIssue({ code: 'custom', path: ['value'], message: `${label} can have at most 2 decimals` })
    }
  })

export const otBookingSchema = z.object({
  otId: z.string().min(1, 'Choose an OT room'),
  otNote: z.string().trim().max(1000, 'The note must be at most 1000 characters'),
})

export const babyRecordSchema = z.object({
  motherName: z.string().trim().min(1, "Enter the mother's name").max(90, 'The name must be at most 90 characters'),
  fatherName: z.string().trim().min(1, "Enter the father's name").max(90, 'The name must be at most 90 characters'),
  motherAge: z
    .string()
    .trim()
    .regex(/^\d{2}$/, "Enter the mother's age in years")
    .refine((value) => Number(value) >= 10 && Number(value) <= 70, "Mother's age must be 10 to 70"),
  babySex: z.string().min(1, 'Choose male, female or others'),
  babyWeight: z
    .string()
    .trim()
    .regex(/^\d+(\.\d{1,2})?$/, 'Enter the weight in kg, up to 2 decimals')
    .refine((value) => Number(value) >= 0.2 && Number(value) <= 9, 'Weight must be 0.2 to 9 kg'),
  bornAt: z.string().min(1, 'Enter the date and time of birth'),
  remark: z.string().trim().max(1000, 'Remarks must be at most 1000 characters'),
})
