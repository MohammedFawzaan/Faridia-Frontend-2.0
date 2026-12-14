import { z } from 'zod'

const text = (label: string, min: number, max: number) =>
  z
    .string()
    .trim()
    .min(min, `${label} must be at least ${min} characters`)
    .max(max, `${label} must be at most ${max} characters`)

const amount = (label: string, max: number) =>
  z
    .string()
    .trim()
    .min(1, `Enter the ${label.toLowerCase()}`)
    .refine((value) => !Number.isNaN(Number(value)), `${label} must be a number`)
    .refine((value) => Number(value) >= 0, `${label} cannot be negative`)
    .refine((value) => Number(value) <= max, `${label} is too high`)
    .refine((value) => /^\d+(\.\d{1,2})?$/.test(value), `${label} can have at most 2 decimals`)

export const wardSchema = z.object({ name: text('Ward name', 2, 40) })

export const bedSchema = z.object({
  wardId: z.string().min(1, 'Choose a ward'),
  bed: text('Bed label', 1, 10),
  dailyRate: amount('Daily rate', 100000),
})

export const procedureSchema = z.object({
  name: text('Name', 2, 70),
  fee: amount('Fee', 10000000),
  billingUnit: z.string().min(1, 'Choose how the fee is counted'),
  visibleTo: z.string().min(1, 'Choose who can add this procedure'),
})

export const oxygenRateSchema = z.object({
  label: text('Name', 2, 100),
  price: amount('Price', 100000),
})

export const chargeCategorySchema = z.object({ name: text('Name', 2, 40) })

export const chargeItemSchema = z.object({
  categoryId: z.string().min(1, 'Choose a category'),
  name: text('Name', 2, 100),
  amount: amount('Amount', 10000000),
})

export const symptomSchema = z.object({ name: text('Name', 2, 255) })

export const otRoomSchema = z.object({ name: text('Name', 2, 255) })

export const medicineSchema = z.object({ name: text('Name', 2, 255), isFree: z.boolean() })

export const paymentMethodSchema = z.object({ name: text('Name', 2, 30) })
