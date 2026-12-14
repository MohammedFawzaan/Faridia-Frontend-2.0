import type { ReceiveStockPayload, StockListQuery, StockRow } from '@/types/stock'
import { axiosInstance, responseData, responsePage } from './axiosInstance'

export const medicineStockService = {
  list: async (query: StockListQuery) =>
    responsePage<StockRow>(await axiosInstance.get('/medicine-stock', { params: query })),
  receive: async (payload: ReceiveStockPayload) =>
    responseData<StockRow>(await axiosInstance.post('/medicine-stock', payload)),
}
