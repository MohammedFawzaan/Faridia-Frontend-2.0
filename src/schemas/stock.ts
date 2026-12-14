import { z } from 'zod'

export const receiveStockSchema = (maxDate: string) =>
  z.object({
    qty: z
      .string()
      .trim()
      .min(1, 'Enter the quantity received')
      .regex(/^\d+$/, 'Quantity must be a whole number')
      .refine((value) => Number(value) >= 1, 'Quantity must be at least 1')
      .refine((value) => Number(value) <= 1000000, 'Quantity is too high'),
    receivedOn: z
      .string()
      .min(1, 'Choose the date')
      .refine((value) => value <= maxDate, 'The date cannot be in the future'),
  })
