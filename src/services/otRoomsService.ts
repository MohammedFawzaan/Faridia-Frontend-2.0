import type { NamePayload, OtRoomAdmin, SetupQuery } from '@/types/setup'
import { axiosInstance, responseData, responsePage } from './axiosInstance'

export const otRoomsService = {
  list: async () => responseData<OtRoomAdmin[]>(await axiosInstance.get('/ot-rooms')),
  listManage: async (query: SetupQuery) =>
    responsePage<OtRoomAdmin>(await axiosInstance.get('/ot-rooms/manage', { params: query })),
  create: async (payload: NamePayload) => responseData<OtRoomAdmin>(await axiosInstance.post('/ot-rooms', payload)),
  update: async (id: number, payload: Partial<NamePayload>) =>
    responseData<OtRoomAdmin>(await axiosInstance.patch(`/ot-rooms/${id}`, payload)),
  remove: async (id: number) => {
    await axiosInstance.delete(`/ot-rooms/${id}`)
  },
}
