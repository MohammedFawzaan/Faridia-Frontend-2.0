import type { Bed, BedPayload, SetupQuery } from '@/types/setup'
import { axiosInstance, responseData, responsePage } from './axiosInstance'

export const bedsService = {
  listAvailable: async () => responseData<Bed[]>(await axiosInstance.get('/beds')),
  listManage: async (query: SetupQuery) =>
    responsePage<Bed>(await axiosInstance.get('/beds/manage', { params: query })),
  create: async (payload: BedPayload) => responseData<Bed>(await axiosInstance.post('/beds', payload)),
  update: async (id: number, payload: Partial<BedPayload>) =>
    responseData<Bed>(await axiosInstance.patch(`/beds/${id}`, payload)),
}
