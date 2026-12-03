import { z } from 'zod'

export const admissionSchema = z
  .object({
    departmentId: z.string().min(1, 'Choose a department'),
    wardId: z.string().min(1, 'Choose a ward'),
    bedId: z.string().min(1, 'Choose a bed'),
    preDiagnosis: z
      .string()
      .trim()
      .min(1, 'Enter the provisional diagnosis')
      .max(1000, 'Diagnosis must be at most 1000 characters'),
    remarks: z.string().trim().max(500, 'Remarks must be at most 500 characters'),
    attendant: z.string().trim().min(1, 'Enter the attendant name').max(40, 'Name must be at most 40 characters'),
    relationship: z.string().min(1, 'Choose the relationship'),
    attendantContact: z
      .string()
      .trim()
      .regex(/^[0-9]{10}$/, 'Enter a 10-digit mobile number'),
    advanceAmount: z
      .string()
      .trim()
      .refine((value) => value === '' || !Number.isNaN(Number(value)), 'Advance must be a number')
      .refine((value) => value === '' || Number(value) >= 0, 'Advance cannot be negative')
      .refine((value) => value === '' || Number(value) <= 10000000, 'Advance is too high')
      .refine((value) => value === '' || /^\d+(\.\d{1,2})?$/.test(value), 'Advance can have at most 2 decimals'),
    paymentMethodId: z.string(),
  })
  .superRefine((values, context) => {
    if (Number(values.advanceAmount) > 0 && !values.paymentMethodId) {
      context.addIssue({ code: 'custom', path: ['paymentMethodId'], message: 'Choose how the advance is paid' })
    }
  })

export type AdmissionValues = z.infer<typeof admissionSchema>
