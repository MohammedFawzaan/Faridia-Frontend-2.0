import type { DietDay, DietMeals, DietRow } from '@/types/ipd'
import { axiosInstance, responseData } from './axiosInstance'

export const dietService = {
  census: async (date: string) => responseData<DietRow[]>(await axiosInstance.get('/ipd-diet', { params: { date } })),
  listForAdmission: async (ipdId: number) =>
    responseData<DietDay[]>(await axiosInstance.get(`/admissions/${ipdId}/diet`)),
  save: async (ipdId: number, date: string, meals: DietMeals) =>
    responseData<DietMeals>(await axiosInstance.put(`/admissions/${ipdId}/diet`, { date, ...meals })),
}
