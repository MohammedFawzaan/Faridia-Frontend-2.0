import { z } from 'zod'

export const emergencySchema = z.object({
  departmentId: z.string().min(1, 'Choose a department'),
  paymentMethodId: z.string().min(1, 'Choose how the fee is paid'),
  symptom: z.string().trim().min(1, 'Enter the symptoms').max(1000, 'Symptoms must be at most 1000 characters'),
  remarks: z.string().trim().max(500, 'Remarks must be at most 500 characters'),
  attendant: z.string().trim().max(40, 'Name must be at most 40 characters'),
  relationship: z.string(),
  attendantContact: z
    .string()
    .trim()
    .refine((value) => value === '' || /^[0-9]{10}$/.test(value), 'Enter a 10-digit mobile number'),
})

export const releaseSchema = z.object({
  advice: z.string().trim().max(1000, 'Advice must be at most 1000 characters'),
})
