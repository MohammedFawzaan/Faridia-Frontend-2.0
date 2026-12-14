import type { BabyRecord, BabyRecordPayload, OtBooking } from '@/types/theatre'
import { axiosInstance, responseData } from './axiosInstance'

export const theatreService = {
  bookings: async (ipdId: number) => responseData<OtBooking[]>(await axiosInstance.get(`/admissions/${ipdId}/ot`)),
  book: async (ipdId: number, payload: { otId: number; otNote?: string }) =>
    responseData<OtBooking>(await axiosInstance.post(`/admissions/${ipdId}/ot`, payload)),
  updateBooking: async (ipdId: number, id: number, payload: { otNote?: string; release?: boolean }) =>
    responseData<OtBooking>(await axiosInstance.patch(`/admissions/${ipdId}/ot/${id}`, payload)),
  babies: async (ipdId: number) => responseData<BabyRecord[]>(await axiosInstance.get(`/admissions/${ipdId}/babies`)),
  addBaby: async (ipdId: number, payload: BabyRecordPayload) =>
    responseData<BabyRecord>(await axiosInstance.post(`/admissions/${ipdId}/babies`, payload)),
  updateBaby: async (ipdId: number, id: number, payload: Partial<BabyRecordPayload>) =>
    responseData<BabyRecord>(await axiosInstance.patch(`/admissions/${ipdId}/babies/${id}`, payload)),
}
