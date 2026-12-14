import type { BedBrief } from './admission'

export interface BillOwner {
  basePath: string
  printPath: string
  createdAt: string
  bed: BedBrief | null
  bedCharges: boolean
}
