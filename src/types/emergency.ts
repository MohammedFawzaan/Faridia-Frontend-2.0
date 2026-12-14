import type { PatientSummary } from './admission'
import type { BillSummary } from './opd'

export type EmergencyStatus = 'TREATED' | 'ADMITTED' | 'RELEASED'

export interface EmergencyListItem {
  id: number
  yearEId: number | null
  status: EmergencyStatus
  symptom: string
  createdAt: string
  releasedAt: string | null
  patient: PatientSummary
  department: { id: number; name: string }
}

export interface Emergency extends EmergencyListItem {
  advice: string | null
  remarks: string | null
  attendant: string | null
  relationship: string | null
  attendantContact: string | null
  createdByName: string
  releasedByName: string | null
  admissionId: number | null
  registrationBill: BillSummary | null
}

export interface EmergencySummary {
  active: number
  admitted: number
  releasedToday: number
}

export type EmergencyListStatus = 'active' | 'admitted' | 'released' | 'all'

export interface EmergencyListQuery {
  page: number
  limit: number
  status: EmergencyListStatus
  search?: string
}

export interface EmergencyPayload {
  patientId: string
  departmentId: number
  paymentMethodId: number
  symptom: string
  remarks?: string
  attendant?: string
  relationship?: string
  attendantContact?: string
}
