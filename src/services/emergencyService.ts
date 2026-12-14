import type {
  Emergency,
  EmergencyListItem,
  EmergencyListQuery,
  EmergencyPayload,
  EmergencySummary,
} from '@/types/emergency'
import { axiosInstance, responseData, responsePage } from './axiosInstance'

export const emergencyService = {
  list: async (query: EmergencyListQuery) =>
    responsePage<EmergencyListItem>(await axiosInstance.get('/emergency', { params: query })),
  summary: async () => responseData<EmergencySummary>(await axiosInstance.get('/emergency/summary')),
  get: async (id: string) => responseData<Emergency>(await axiosInstance.get(`/emergency/${id}`)),
  create: async (payload: EmergencyPayload, idempotencyKey: string) =>
    responseData<Emergency>(
      await axiosInstance.post('/emergency', payload, { headers: { 'Idempotency-Key': idempotencyKey } }),
    ),
  release: async (id: number, advice?: string) =>
    responseData<Emergency>(await axiosInstance.post(`/emergency/${id}/release`, { advice })),
}
