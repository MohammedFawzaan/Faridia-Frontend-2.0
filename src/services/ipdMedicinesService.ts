import type { DispenseLinePayload, IpdMedicine, MedicineLinePayload, PendingMedicinePatient } from '@/types/ipd'
import { axiosInstance, responseData } from './axiosInstance'

export const ipdMedicinesService = {
  list: async (ipdId: number) => responseData<IpdMedicine[]>(await axiosInstance.get(`/admissions/${ipdId}/medicines`)),
  assign: async (ipdId: number, lines: MedicineLinePayload[]) =>
    responseData<IpdMedicine[]>(await axiosInstance.post(`/admissions/${ipdId}/medicines`, { lines })),
  dispense: async (ipdId: number, lines: DispenseLinePayload[]) =>
    responseData<IpdMedicine[]>(await axiosInstance.patch(`/admissions/${ipdId}/medicines/dispense`, { lines })),
  pending: async () => responseData<PendingMedicinePatient[]>(await axiosInstance.get('/ipd-medicines/pending')),
}
