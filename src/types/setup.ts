import type { SortOrder } from './api'

export interface SetupQuery {
  page: number
  limit: number
  sortBy: string
  sortOrder: SortOrder
  search?: string
  isActive?: boolean
  [filter: string]: string | number | boolean | undefined
}

export interface SetupRow {
  id: number
  isActive?: boolean
}

export type SetupValues = Record<string, string | boolean>

export interface Ward extends SetupRow {
  name: string
  bedCount: number
  activeBedCount: number
}

export interface Bed extends SetupRow {
  wardId: number
  wardName: string
  bed: string
  dailyRate: string
  occupied: boolean
}

export type BillingUnit = 'per kind' | 'per day' | 'per hour' | 'per visit' | 'unit'
export type ProcedureVisibility = 'all' | 'receptionist' | 'nurse'

export interface Procedure extends SetupRow {
  name: string
  fee: string
  billingUnit: BillingUnit
  visibleTo: ProcedureVisibility
}

export interface OxygenRate extends SetupRow {
  label: string
  price: string
}

export interface ChargeCategory extends SetupRow {
  slug: string
  name: string
}

export interface ChargeItem extends SetupRow {
  categoryId: number
  categoryName: string
  name: string
  amount: string
}

export interface SymptomAdmin extends SetupRow {
  name: string
}

export interface OtRoomAdmin extends SetupRow {
  name: string
}

export interface MedicineAdmin extends SetupRow {
  name: string
  isFree: boolean
}

export interface PaymentMethodAdmin extends SetupRow {
  name: string
  logo: string | null
}

export interface WardPayload {
  name: string
  isActive?: boolean
}

export interface BedPayload {
  wardId?: number
  bed: string
  dailyRate: number
  isActive?: boolean
}

export interface ProcedurePayload {
  name: string
  fee: number
  billingUnit: string
  visibleTo: string
  isActive?: boolean
}

export interface OxygenRatePayload {
  label: string
  price: number
  isActive?: boolean
}

export interface ChargeCategoryPayload {
  name: string
  isActive?: boolean
}

export interface ChargeItemPayload {
  categoryId: number
  name: string
  amount: number
}

export interface NamePayload {
  name: string
  isActive?: boolean
}

export interface MedicinePayload extends NamePayload {
  isFree: boolean
}
