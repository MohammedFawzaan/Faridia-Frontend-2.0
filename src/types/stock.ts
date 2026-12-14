import type { SortOrder } from './api'

export interface StockRow {
  medicineId: number
  name: string
  received: number
  dispensed: number
  inStock: number
}

export type StockSortField = 'name' | 'inStock'

export interface StockListQuery {
  page: number
  limit: number
  search?: string
  status?: 'out' | 'available'
  sortBy: StockSortField
  sortOrder: SortOrder
}

export interface ReceiveStockPayload {
  medicineId: number
  qty: number
  receivedOn: string
}
