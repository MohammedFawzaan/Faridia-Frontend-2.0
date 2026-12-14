import type { MizajPayload, MizajRecord, ScreeningPayload } from '@/types/mizaj'
import type { QueueEntry } from '@/types/opd'
import { axiosInstance, responseData } from './axiosInstance'

export const screeningService = {
  update: async (id: number, payload: ScreeningPayload) =>
    responseData<QueueEntry>(await axiosInstance.patch(`/queue/${id}/screening`, payload)),
  saveMizaj: async (id: number, payload: MizajPayload) =>
    responseData<QueueEntry>(await axiosInstance.put(`/queue/${id}/mizaj`, payload)),
  mizaj: async (id: string) => responseData<MizajRecord>(await axiosInstance.get(`/queue/${id}/mizaj`)),
}
