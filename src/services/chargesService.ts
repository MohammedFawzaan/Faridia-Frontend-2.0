import type { Charge, ChargePayload } from '@/types/ipd'
import { axiosInstance, responseData } from './axiosInstance'

export const chargesService = {
  list: async (basePath: string) => responseData<Charge[]>(await axiosInstance.get(`${basePath}/charges`)),
  create: async (basePath: string, payload: ChargePayload, idempotencyKey: string) =>
    responseData<Charge>(
      await axiosInstance.post(`${basePath}/charges`, payload, {
        headers: { 'Idempotency-Key': idempotencyKey },
      }),
    ),
  cancel: async (basePath: string, chargeId: number) =>
    responseData<Charge>(await axiosInstance.patch(`${basePath}/charges/${chargeId}/cancel`)),
}
