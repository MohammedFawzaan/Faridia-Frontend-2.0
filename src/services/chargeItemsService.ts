import type { ChargeItem, ChargeItemPayload, SetupQuery } from '@/types/setup'
import { axiosInstance, responseData, responsePage } from './axiosInstance'

export const chargeItemsService = {
  list: async (categoryId: number) =>
    responseData<ChargeItem[]>(await axiosInstance.get('/charge-items', { params: { categoryId } })),
  listManage: async (query: SetupQuery) =>
    responsePage<ChargeItem>(await axiosInstance.get('/charge-items/manage', { params: query })),
  create: async (payload: ChargeItemPayload) =>
    responseData<ChargeItem>(await axiosInstance.post('/charge-items', payload)),
  update: async (id: number, payload: Partial<ChargeItemPayload>) =>
    responseData<ChargeItem>(await axiosInstance.patch(`/charge-items/${id}`, payload)),
  remove: async (id: number) => {
    await axiosInstance.delete(`/charge-items/${id}`)
  },
}
