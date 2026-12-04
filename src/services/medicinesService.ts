import type { Medicine } from '@/types/opd'
import type { MedicineAdmin, MedicinePayload, SetupQuery } from '@/types/setup'
import { axiosInstance, responseData, responsePage } from './axiosInstance'

export const medicinesService = {
  list: async () => responseData<Medicine[]>(await axiosInstance.get('/medicines')),
  listManage: async (query: SetupQuery) =>
    responsePage<MedicineAdmin>(await axiosInstance.get('/medicines/manage', { params: query })),
  create: async (payload: MedicinePayload) =>
    responseData<MedicineAdmin>(await axiosInstance.post('/medicines', payload)),
  update: async (id: number, payload: Partial<MedicinePayload>) =>
    responseData<MedicineAdmin>(await axiosInstance.patch(`/medicines/${id}`, payload)),
  remove: async (id: number) => {
    await axiosInstance.delete(`/medicines/${id}`)
  },
}
