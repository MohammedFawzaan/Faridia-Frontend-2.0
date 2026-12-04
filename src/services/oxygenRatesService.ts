import type { OxygenRate, OxygenRatePayload, SetupQuery } from '@/types/setup'
import { axiosInstance, responseData, responsePage } from './axiosInstance'

export const oxygenRatesService = {
  list: async () => responseData<OxygenRate[]>(await axiosInstance.get('/oxygen-rates')),
  listManage: async (query: SetupQuery) =>
    responsePage<OxygenRate>(await axiosInstance.get('/oxygen-rates/manage', { params: query })),
  create: async (payload: OxygenRatePayload) =>
    responseData<OxygenRate>(await axiosInstance.post('/oxygen-rates', payload)),
  update: async (id: number, payload: Partial<OxygenRatePayload>) =>
    responseData<OxygenRate>(await axiosInstance.patch(`/oxygen-rates/${id}`, payload)),
  remove: async (id: number) => {
    await axiosInstance.delete(`/oxygen-rates/${id}`)
  },
}
