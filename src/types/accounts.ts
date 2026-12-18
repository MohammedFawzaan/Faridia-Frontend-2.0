export type CollectionSource = 'opd' | 'emergency' | 'ipd'
export type CollectionHead = 'registration' | 'hospital' | 'pharmacy'
export type CollectionKind = 'payment' | 'refund'

export type CollectionReportType = 'opd' | 'emergency' | 'ipd-hospital' | 'ipd-pharmacy' | 'refunds' | 'discounts'

export interface CollectionRow {
  at: string
  source: CollectionSource
  head: CollectionHead
  kind: CollectionKind
  amount: string
  paymentMethod: string | null
  number: number | null
  doctor: string | null
  patient: {
    patientId: string
    name: string
    fatherName: string | null
    age: number | null
    ageType: string | null
    gender: string | null
    address: string | null
    mobile: string | null
  }
  byAuth: string
  byName: string
}

export interface CollectionTotals {
  opd: string
  emergency: string
  ipdHospital: string
  ipdPharmacy: string
  refunds: string
  net: string
}

export interface MethodTotal {
  method: string
  amount: string
}

export interface DateRange {
  from: string
  to: string
}

export interface Dashboard extends DateRange {
  totals: CollectionTotals
  discounts: string
  byMethod: MethodTotal[]
}

export interface UserCollectionSummary {
  auth: string
  name: string
  role: string
  totals: CollectionTotals
}

export interface CollectionDetails {
  user: { auth: string; name: string; role: string }
  date: string
  totals: CollectionTotals
  byMethod: MethodTotal[]
  rows: CollectionRow[]
}

export interface CollectionReport extends DateRange {
  total: string
  rows: CollectionRow[]
}

export interface DiscountRow {
  at: string
  ipdId: number | null
  emergencyId: number | null
  patient: { patientId: string; name: string; age: number | null; ageType: string | null }
  percent: string
  amount: string
  byName: string
}

export interface DiscountReport extends DateRange {
  total: string
  rows: DiscountRow[]
}

export interface DetailsQuery {
  auth: string | null
  date: string
}

export interface ReportQuery extends DateRange {
  type: Exclude<CollectionReportType, 'discounts'>
}
