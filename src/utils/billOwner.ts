import type { Admission } from '@/types/admission'
import type { BillOwner } from '@/types/billOwner'

export const admissionPath = (admissionId: number | string) => `/admissions/${admissionId}`

export const admissionOwner = (admission: Admission): BillOwner => ({
  basePath: admissionPath(admission.id),
  printPath: `/admissions/${admission.id}/bill/print`,
  createdAt: admission.createdAt,
  bed: admission.bed,
  bedCharges: true,
})

export const emergencyOwner = (emergencyId: number, createdAt: string): BillOwner => ({
  basePath: `/emergency/${emergencyId}`,
  printPath: `/emergency/${emergencyId}/bill/print`,
  createdAt,
  bed: null,
  bedCharges: false,
})
