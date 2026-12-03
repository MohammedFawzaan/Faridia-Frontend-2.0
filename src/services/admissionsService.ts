import type {
  Admission,
  AdmissionListItem,
  AdmissionListQuery,
  AdmissionPayload,
  AdmissionSummary,
} from '@/types/admission'
import { axiosInstance, responseData, responsePage } from './axiosInstance'

export const admissionsService = {
  list: async (query: AdmissionListQuery) =>
    responsePage<AdmissionListItem>(await axiosInstance.get('/admissions', { params: query })),
  summary: async () => responseData<AdmissionSummary>(await axiosInstance.get('/admissions/summary')),
  get: async (id: string) => responseData<Admission>(await axiosInstance.get(`/admissions/${id}`)),
  create: async (payload: AdmissionPayload, idempotencyKey: string) =>
    responseData<Admission>(
      await axiosInstance.post('/admissions', payload, { headers: { 'Idempotency-Key': idempotencyKey } }),
    ),
  updateDiagnosis: async (id: number, payload: { preDiagnosis: string; doctorId: number }) =>
    responseData<Admission>(await axiosInstance.patch(`/admissions/${id}/diagnosis`, payload)),
  updateConsultant: async (id: number, doctorId: number) =>
    responseData<Admission>(await axiosInstance.patch(`/admissions/${id}/consultant`, { doctorId })),
  transfer: async (id: number, bedId: number) =>
    responseData<Admission>(await axiosInstance.post(`/admissions/${id}/transfer`, { bedId })),
  requestDischarge: async (id: number, doctorId: number) =>
    responseData<Admission>(await axiosInstance.post(`/admissions/${id}/discharge-request`, { doctorId })),
  discharge: async (id: number) => responseData<Admission>(await axiosInstance.post(`/admissions/${id}/discharge`, {})),
}
