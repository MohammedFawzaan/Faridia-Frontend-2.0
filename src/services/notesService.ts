import type { Note, WritableNoteType } from '@/types/ipd'
import { axiosInstance, responseData } from './axiosInstance'

export const notesService = {
  list: async (ipdId: number) => responseData<Note[]>(await axiosInstance.get(`/admissions/${ipdId}/notes`)),
  create: async (ipdId: number, payload: { noteType: WritableNoteType; details: string }) =>
    responseData<Note>(await axiosInstance.post(`/admissions/${ipdId}/notes`, payload)),
}
