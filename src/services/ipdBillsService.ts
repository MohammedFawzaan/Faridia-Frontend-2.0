import type {
  BillSummary,
  BillTotals,
  DiscountPayload,
  Payment,
  PaymentPayload,
  Receipt,
  Refund,
  RefundPayload,
} from '@/types/ipd'
import { axiosInstance, responseData } from './axiosInstance'

const keyed = (idempotencyKey: string) => ({ headers: { 'Idempotency-Key': idempotencyKey } })

export const ipdBillsService = {
  summary: async (basePath: string) => responseData<BillSummary>(await axiosInstance.get(`${basePath}/bill`)),
  receipt: async (id: string) => responseData<Receipt>(await axiosInstance.get(`/ipd-bills/${id}`)),
  pay: async (basePath: string, payload: PaymentPayload, idempotencyKey: string) =>
    responseData<Payment>(await axiosInstance.post(`${basePath}/payments`, payload, keyed(idempotencyKey))),
  refund: async (basePath: string, payload: RefundPayload, idempotencyKey: string) =>
    responseData<Refund>(await axiosInstance.post(`${basePath}/refunds`, payload, keyed(idempotencyKey))),
  setDiscount: async (basePath: string, payload: DiscountPayload) =>
    responseData<BillTotals>(await axiosInstance.put(`${basePath}/discount`, payload)),
}
