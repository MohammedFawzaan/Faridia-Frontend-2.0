import type { AgeType, Gender } from '@/types/patient'

export interface OpdPatientSummary {
  patientId: string
  name: string
  age: number
  ageType: AgeType
  gender: Gender
}

export interface PendingOpdPatient {
  queueId: number
  prescriptionId: number
  token: number
  patient: OpdPatientSummary
  doctor: string
  pendingCount: number
}

export interface OpdMedicineLine {
  id: number
  medicine: string
  qty: number
  free: boolean
  status: 'PENDING' | 'DISPENSED'
  givenQty: number
  givenByName: string | null
  givenTime: string | null
}

export interface OpdDispenseSheet {
  prescriptionId: number
  queueId: number
  token: number
  patient: OpdPatientSummary
  doctor: string
  lines: OpdMedicineLine[]
}
