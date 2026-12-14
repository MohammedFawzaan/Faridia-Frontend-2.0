import type { DispenseLinePayload } from '@/types/ipd'
import type { OpdDispenseSheet, PendingOpdPatient } from '@/types/opdMedicines'
import { axiosInstance, responseData } from './axiosInstance'

export const opdMedicinesService = {
  pending: async (date: string) =>
    responseData<PendingOpdPatient[]>(await axiosInstance.get('/opd-medicines/pending', { params: { date } })),
  sheet: async (prescriptionId: string) =>
    responseData<OpdDispenseSheet>(await axiosInstance.get(`/opd-medicines/prescriptions/${prescriptionId}`)),
  dispense: async (prescriptionId: string, lines: DispenseLinePayload[]) =>
    responseData<OpdDispenseSheet>(
      await axiosInstance.patch(`/opd-medicines/prescriptions/${prescriptionId}/dispense`, { lines }),
    ),
}
