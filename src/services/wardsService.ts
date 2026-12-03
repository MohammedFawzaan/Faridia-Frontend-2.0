import type { Ward, WardPayload } from '@/types/setup'
import { axiosInstance, responseData } from './axiosInstance'

export const wardsService = {
  list: async () => responseData<{ id: number; name: string }[]>(await axiosInstance.get('/wards')),
  listManage: async () => responseData<Ward[]>(await axiosInstance.get('/wards/manage')),
  create: async (payload: WardPayload) => responseData<Ward>(await axiosInstance.post('/wards', payload)),
  update: async (id: number, payload: Partial<WardPayload>) =>
    responseData<Ward>(await axiosInstance.patch(`/wards/${id}`, payload)),
}
