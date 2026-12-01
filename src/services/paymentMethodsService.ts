import type { PaymentMethod } from '@/types/opd'
import type { NamePayload, PaymentMethodAdmin, SetupQuery } from '@/types/setup'
import { axiosInstance, responseData, responsePage } from './axiosInstance'

export const paymentMethodsService = {
  list: async () => responseData<PaymentMethod[]>(await axiosInstance.get('/payment-methods')),
  listManage: async (query: SetupQuery) =>
    responsePage<PaymentMethodAdmin>(await axiosInstance.get('/payment-methods/manage', { params: query })),
  create: async (payload: NamePayload) =>
    responseData<PaymentMethodAdmin>(await axiosInstance.post('/payment-methods', payload)),
  update: async (id: number, payload: Partial<NamePayload>) =>
    responseData<PaymentMethodAdmin>(await axiosInstance.patch(`/payment-methods/${id}`, payload)),
}
