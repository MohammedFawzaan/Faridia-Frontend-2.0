export type ChargeStatus = 'ACTIVE' | 'CANCELLED'

export interface Charge {
  id: number
  category: { id: number; slug: string; name: string }
  details: string
  amount: string
  status: ChargeStatus
  date: string | null
  doctor: { id: number; name: string } | null
  createdByName: string
  createdAt: string
}

export interface ChargePayload {
  categoryId: number
  procedureId?: number
  bedId?: number
  oxygenRateId?: number
  chargeItemId?: number
  amount?: number
  details?: string
  date?: string
  doctorId?: number
}

export interface ActivityDefinition {
  id: number
  key: string
  name: string
  unit: string | null
  inputType: 'text' | 'select'
  options: string[] | null
  placeholder: string
  isRequired: boolean
}

export interface ActivityRecord {
  id: number
  activity: { id: number; name: string }
  input: string
  unit: string | null
  createdByName: string
  createdAt: string
}

export interface ActivityEntryPayload {
  activityId: number
  input: string
}

export type NoteType = 'doctor_note' | 'history' | 'condition' | 'advice' | 'diagnosis' | 'test_detail'
export type WritableNoteType = 'doctor_note' | 'history' | 'condition' | 'advice'

export interface Note {
  id: number
  noteType: NoteType
  subtype: string | null
  details: string
  doctor: { id: number; name: string } | null
  createdByName: string | null
  createdAt: string
}

export interface TimelineEntry {
  id: number
  details: string
  createdBy: string
  createdAt: string
}

export interface IpdMedicine {
  id: number
  medicine: string
  qty: number
  givenQty: number
  status: 'PENDING' | 'DISPENSED'
  free: boolean
  givenTime: string | null
  givenByName: string | null
  createdByName: string
  createdAt: string
}

export interface MedicineLinePayload {
  medicineId?: number
  name?: string
  qty: number
}

export interface DispenseLinePayload {
  id: number
  givenQty?: number
}

export interface PendingMedicinePatient {
  ipdId: number
  yearIpdId: number
  patient: { patientId: string; name: string }
  bed: { bed: string; wardName: string } | null
  pendingCount: number
}

export type DietCode = '-' | 'LD' | 'SLD' | 'PD'

export interface DietMeals {
  breakfast: DietCode
  lunch: DietCode
  dinner: DietCode
}

export interface DietDay extends DietMeals {
  id: number
  date: string
  createdByName: string
}

export interface DietRow {
  ipdId: number
  yearIpdId: number
  patient: { patientId: string; name: string; age: number; ageType: string; gender: string }
  bed: { bed: string; wardName: string } | null
  diet: DietMeals | null
}

export type MoneyHead = 'hospital' | 'pharmacy'

export interface HeadTotals {
  charges: string
  paid: string
  refunded: string
  due: string
}

export interface BillTotals {
  hospital: HeadTotals & { discount: string }
  pharmacy: HeadTotals
  discount: { percent: string; amount: string } | null
  totalDue: string
}

export interface Payment {
  id: number
  paymentFor: MoneyHead | 'lab'
  amount: string
  paymentMethod: string | null
  remark: string | null
  billId: number | null
  createdByName: string
  createdAt: string
}

export interface Refund {
  id: number
  refundFor: MoneyHead
  amount: string
  remark: string | null
  createdByName: string
  createdAt: string
}

export interface BillSummary {
  totals: BillTotals
  payments: Payment[]
  refunds: Refund[]
}

export interface PaymentPayload {
  paymentFor: MoneyHead
  amount: number
  paymentMethodId: number
  remark?: string
  ref?: string
}

export interface RefundPayload {
  refundFor: MoneyHead
  amount: number
  remark: string
}

export interface DiscountPayload {
  percent?: number
  amount?: number
}

export interface Receipt {
  id: number
  number: string
  type: 'advance' | 'doctor'
  details: string
  total: string
  createdAt: string
  createdByName: string
  paymentMethod: string | null
  patient: {
    patientId: string
    name: string
    age: number
    ageType: 'year' | 'month' | 'day'
    gender: 'male' | 'female' | 'other'
    mobile: string
  }
  admission: { id: number; yearIpdId: number; department: string; ward: string | null; bed: string | null } | null
  emergency: { id: number; yearEId: number | null; department: string } | null
}
