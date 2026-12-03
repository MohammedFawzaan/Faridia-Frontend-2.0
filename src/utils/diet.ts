import type { DietCode, DietMeals } from '@/types/ipd'

export const DIET_CODES: DietCode[] = ['-', 'LD', 'SLD', 'PD']

export const DIET_MEALS: { key: keyof DietMeals; label: string }[] = [
  { key: 'breakfast', label: 'Breakfast' },
  { key: 'lunch', label: 'Lunch' },
  { key: 'dinner', label: 'Dinner' },
]
