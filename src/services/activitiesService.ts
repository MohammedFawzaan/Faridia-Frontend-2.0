import type { ActivityDefinition, ActivityEntryPayload, ActivityRecord } from '@/types/ipd'
import { axiosInstance, responseData } from './axiosInstance'

export const activitiesService = {
  definitions: async () => responseData<ActivityDefinition[]>(await axiosInstance.get('/activity-list')),
  list: async (ipdId: number) =>
    responseData<ActivityRecord[]>(await axiosInstance.get(`/admissions/${ipdId}/activities`)),
  add: async (ipdId: number, entries: ActivityEntryPayload[]) =>
    responseData<ActivityRecord[]>(await axiosInstance.post(`/admissions/${ipdId}/activities`, { entries })),
}
