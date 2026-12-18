export interface RegisterResponse<T> {
  from: string
  to: string
  total: number
  truncated: boolean
  rows: T[]
}

export interface PatientColumns {
  patientId: string
  name: string
  fatherName: string | null
  age: number
  ageType: 'year' | 'month' | 'day'
  gender: string
  address: string
  city: string | null
}

export interface OpdRegisterRow extends PatientColumns {
  at: string
  token: number
  opdNumber: number
  department: string
  doctor: string
  symptom: string | null
  advice: string | null
  remark: string | null
}

export interface IpdRegisterRow extends PatientColumns {
  at: string
  ipdNumber: number
  opdNumber: number | null
  department: string
  diagnosis: string
  ward: string | null
  bed: string | null
  releasedAt: string | null
}

export interface EmergencyRegisterRow extends PatientColumns {
  at: string
  emergencyNumber: number | null
  department: string
  symptom: string
  remarks: string | null
  status: string
}

export interface OtRegisterRow {
  id: number
  at: string
  ipdNumber: number
  patientId: string
  name: string
  address: string
  city: string | null
  age: number
  ageType: 'year' | 'month' | 'day'
  gender: string
  room: string
  bed: string | null
  diagnosis: string
  status: string
  releasedAt: string | null
  dischargedAt: string | null
  note: string | null
}

export interface BabyRegisterRow {
  id: number
  bornAt: string
  address: string
  city: string | null
  ipdNumber: number
  motherName: string
  fatherName: string
  motherAge: number
  babySex: string
  babyWeight: string
  remark: string | null
}

export interface DietRegisterRow {
  date: string
  patientId: string
  name: string
  fatherName: string | null
  age: number
  ageType: 'year' | 'month' | 'day'
  gender: string
  ipdNumber: number | null
  breakfast: string
  lunch: string
  dinner: string
}

export interface MedicineStockColumn {
  id: number
  name: string
  opening: number
  added: number
  dispatched: number
  available: number
}

export interface MedicineRegisterRow {
  at: string
  opdNumber: number | null
  ipdNumber: number | null
  patientId: string
  name: string
  given: Record<string, number>
}

export interface MedicineRegister {
  date: string
  medicines: MedicineStockColumn[]
  rows: MedicineRegisterRow[]
}

export interface DoctorRegisterRow {
  doctorId: number
  doctor: string
  department: string | null
  patients: number
  fee: string
  fees: string
}

export interface DepartmentCounts {
  year: number
  type: 'opd' | 'ipd'
  rows: { departmentId: number; department: string; months: number[]; total: number }[]
}

export interface Census {
  date: string
  total: number
  rows: IpdRegisterRow[]
}

export interface OccupancyCounts {
  admitted: number
  discharged: number
  midnight: number
}

export interface BedOccupancy {
  month: string
  departments: { id: number; name: string }[]
  days: { date: string; total: OccupancyCounts; departments: Record<string, OccupancyCounts> }[]
}

export interface DailyCount {
  month: string
  departments: { id: number; name: string }[]
  days: { date: string; total: number; departments: Record<string, number> }[]
}

export interface RegisterQuery {
  from: string
  to: string
  departmentId?: number
  roomId?: number
  search?: string
}
