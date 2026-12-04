import type { Symptom } from '@/types/opd'
import type { NamePayload, SetupQuery, SymptomAdmin } from '@/types/setup'
import { axiosInstance, responseData, responsePage } from './axiosInstance'

export const symptomsService = {
  list: async () => responseData<Symptom[]>(await axiosInstance.get('/symptoms')),
  listManage: async (query: SetupQuery) =>
    responsePage<SymptomAdmin>(await axiosInstance.get('/symptoms/manage', { params: query })),
  create: async (payload: NamePayload) => responseData<SymptomAdmin>(await axiosInstance.post('/symptoms', payload)),
  update: async (id: number, payload: Partial<NamePayload>) =>
    responseData<SymptomAdmin>(await axiosInstance.patch(`/symptoms/${id}`, payload)),
  remove: async (id: number) => {
    await axiosInstance.delete(`/symptoms/${id}`)
  },
}
