import type { TimelineEntry } from '@/types/ipd'
import { axiosInstance, responseData } from './axiosInstance'

export const timelineService = {
  list: async (ipdId: number) =>
    responseData<TimelineEntry[]>(await axiosInstance.get(`/admissions/${ipdId}/timeline`)),
}
