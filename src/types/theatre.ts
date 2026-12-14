export type OtStatus = 'booked' | 'released'
export type BabySex = 'male' | 'female' | 'others'

export interface OtBooking {
  id: number
  ipdId: number
  room: { id: number; name: string }
  status: OtStatus
  releasedAt: string | null
  otNote: string | null
  createdByName: string
  createdAt: string
}

export interface BabyRecord {
  id: number
  ipdId: number
  motherName: string
  fatherName: string
  motherAge: number
  babySex: BabySex
  babyWeight: string
  bornAt: string
  remark: string | null
  createdByName: string
  createdAt: string
}

export interface BabyRecordPayload {
  motherName: string
  fatherName: string
  motherAge: number
  babySex: BabySex
  babyWeight: number
  bornAt: string
  remark?: string
}
