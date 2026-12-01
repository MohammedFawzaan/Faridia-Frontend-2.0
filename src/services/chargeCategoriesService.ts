import type { ChargeCategory, ChargeCategoryPayload, SetupQuery } from '@/types/setup'
import { axiosInstance, responseData, responsePage } from './axiosInstance'

export const chargeCategoriesService = {
  list: async () => responseData<ChargeCategory[]>(await axiosInstance.get('/charge-categories')),
  listManage: async (query: SetupQuery) =>
    responsePage<ChargeCategory>(await axiosInstance.get('/charge-categories/manage', { params: query })),
  create: async (payload: ChargeCategoryPayload) =>
    responseData<ChargeCategory>(await axiosInstance.post('/charge-categories', payload)),
  update: async (id: number, payload: Partial<ChargeCategoryPayload>) =>
    responseData<ChargeCategory>(await axiosInstance.patch(`/charge-categories/${id}`, payload)),
}
