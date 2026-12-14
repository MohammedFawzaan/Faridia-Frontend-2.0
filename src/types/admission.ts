import type { PatientBrief } from './opd'

export type AdmissionStatus = 'ADMITTED' | 'DISCHARGED'

export interface PatientSummary extends PatientBrief {
  photoPath: string | null
}

export interface BedBrief {
  id: number
  bed: string
  wardId: number
  wardName: string
  dailyRate: string
}

export interface Admission {
  id: number
  yearIpdId: number
  status: AdmissionStatus
  queueId: number | null
  emergencyId: number | null
  preDiagnosis: string
  remarks: string | null
  attendant: string
  relationship: string
  attendantContact: string | null
  createdAt: string
  createdBy: string
  createdByName: string
  releaseDate: string | null
  dischargeRequested: { at: string; doctor: { id: number; name: string } } | null
  patient: PatientSummary
  department: { id: number; name: string }
  doctor: { id: number; name: string } | null
  bed: BedBrief | null
  advance: { billId: number; amount: string; paymentMethod: string | null } | null
}

export interface AdmissionListItem {
  id: number
  yearIpdId: number
  status: AdmissionStatus
  createdAt: string
  releaseDate: string | null
  preDiagnosis: string
  dischargeRequested: boolean
  patient: PatientSummary
  department: { id: number; name: string }
  bed: { id: number; bed: string; wardName: string } | null
}

export interface AdmissionListQuery {
  page: number
  limit: number
  status: 'admitted' | 'discharged' | 'all'
  departmentId?: number
  wardId?: number
  patientId?: string
  search?: string
}

export interface AdmissionSummary {
  admitted: number
  dischargeRequested: number
  dischargedToday: number
}

export interface AdmissionPayload {
  queueId?: number
  emergencyId?: number
  departmentId: number
  bedId: number
  preDiagnosis: string
  remarks?: string
  attendant: string
  relationship: string
  attendantContact: string
  advanceAmount?: number
  paymentMethodId?: number
}
