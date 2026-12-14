import { z } from 'zod'

const optionalNumber = (label: string, min: number, max: number, decimals: number) =>
  z
    .string()
    .trim()
    .refine((value) => value === '' || /^\d+(\.\d+)?$/.test(value), `Enter the ${label} as a number`)
    .refine(
      (value) => value === '' || new RegExp(`^\\d+(\\.\\d{1,${decimals}})?$`).test(value),
      `Use at most ${decimals} decimal${decimals > 1 ? 's' : ''}`,
    )
    .refine(
      (value) => value === '' || (Number(value) >= min && Number(value) <= max),
      `${label} must be ${min} to ${max}`,
    )

export const screeningSchema = z.object({
  symptom: z.string().trim().max(1000, 'Symptoms must be at most 1000 characters'),
  temperature: optionalNumber('temperature', 80, 115, 1),
  bp: z
    .string()
    .trim()
    .refine((value) => value === '' || /^\d{2,3}\/\d{2,3}$/.test(value), 'BP must look like 120/80'),
  weight: optionalNumber('weight', 1, 500, 2),
  doctorId: z.string().min(1, 'Choose a doctor'),
  departmentId: z.string().min(1, 'Choose a department'),
})

export const mizajRemarksSchema = z.object({
  mizajRemarks: z.string().trim().max(1000, 'Remarks must be at most 1000 characters'),
})
