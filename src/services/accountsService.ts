import type {
  CollectionDetails,
  CollectionReport,
  DateRange,
  Dashboard,
  DetailsQuery,
  DiscountReport,
  ReportQuery,
  UserCollectionSummary,
} from '@/types/accounts'
import { axiosInstance, responseData } from './axiosInstance'

export const accountsService = {
  dashboard: async (range: DateRange) =>
    responseData<Dashboard>(await axiosInstance.get('/accounts/dashboard', { params: range })),
  userCollections: async (date: string) =>
    responseData<UserCollectionSummary[]>(await axiosInstance.get('/accounts/collections', { params: { date } })),
  details: async ({ auth, date }: DetailsQuery) =>
    responseData<CollectionDetails>(
      await axiosInstance.get(auth ? `/accounts/collections/${auth}` : '/accounts/collections/mine', {
        params: { date },
      }),
    ),
  report: async (query: ReportQuery) =>
    responseData<CollectionReport>(await axiosInstance.get('/accounts/report', { params: query })),
  discounts: async (range: DateRange) =>
    responseData<DiscountReport>(await axiosInstance.get('/accounts/discounts', { params: range })),
}
