import type { Charge, ChargePayload } from '@/types/ipd'
import { axiosInstance, responseData } from './axiosInstance'

export const chargesService = {
  list: async (ipdId: number) => responseData<Charge[]>(await axiosInstance.get(`/admissions/${ipdId}/charges`)),
  create: async (ipdId: number, payload: ChargePayload, idempotencyKey: string) =>
    responseData<Charge>(
      await axiosInstance.post(`/admissions/${ipdId}/charges`, payload, {
        headers: { 'Idempotency-Key': idempotencyKey },
      }),
    ),
  cancel: async (ipdId: number, chargeId: number) =>
    responseData<Charge>(await axiosInstance.patch(`/admissions/${ipdId}/charges/${chargeId}/cancel`)),
}
