import type { Procedure, ProcedurePayload, SetupQuery } from '@/types/setup'
import { axiosInstance, responseData, responsePage } from './axiosInstance'

export const proceduresService = {
  list: async () => responseData<Procedure[]>(await axiosInstance.get('/procedures')),
  listManage: async (query: SetupQuery) =>
    responsePage<Procedure>(await axiosInstance.get('/procedures/manage', { params: query })),
  create: async (payload: ProcedurePayload) =>
    responseData<Procedure>(await axiosInstance.post('/procedures', payload)),
  update: async (id: number, payload: Partial<ProcedurePayload>) =>
    responseData<Procedure>(await axiosInstance.patch(`/procedures/${id}`, payload)),
}
