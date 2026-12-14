export type Temperament = 'DAMVI' | 'BALGHAMI' | 'SAFRAWI' | 'SAUDAVI'

export interface MizajRecord {
  queueId: number
  patient: { patientId: string; name: string; age: number; ageType: string; gender: string; mobile: string }
  doctor: { id: number; name: string }
  createdAt: string
  mizaj: unknown
  mizajPoint: string | null
  mizajResult: Temperament | null
  mizajRemarks: string | null
}

export interface MizajPayload {
  mizaj: unknown
  mizajPoint: number
  mizajResult: Temperament
  mizajRemarks?: string
}

export interface ScreeningPayload {
  symptom?: string
  temperature?: number
  bp?: string
  weight?: number
  doctorId?: number
  departmentId?: number
}
