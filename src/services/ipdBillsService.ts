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
  summary: async (ipdId: number) => responseData<BillSummary>(await axiosInstance.get(`/admissions/${ipdId}/bill`)),
  receipt: async (id: string) => responseData<Receipt>(await axiosInstance.get(`/ipd-bills/${id}`)),
  pay: async (ipdId: number, payload: PaymentPayload, idempotencyKey: string) =>
    responseData<Payment>(await axiosInstance.post(`/admissions/${ipdId}/payments`, payload, keyed(idempotencyKey))),
  refund: async (ipdId: number, payload: RefundPayload, idempotencyKey: string) =>
    responseData<Refund>(await axiosInstance.post(`/admissions/${ipdId}/refunds`, payload, keyed(idempotencyKey))),
  setDiscount: async (ipdId: number, payload: DiscountPayload) =>
    responseData<BillTotals>(await axiosInstance.put(`/admissions/${ipdId}/discount`, payload)),
}
