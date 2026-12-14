import type { Temperament } from '@/types/mizaj'

export const TEMPERAMENTS: { key: Temperament; label: string; min: number; max: number }[] = [
  { key: 'DAMVI', label: 'DAMVI (SANGUINE)', min: 7.51, max: 10 },
  { key: 'BALGHAMI', label: 'BALGHAMI (PHLEGMATIC)', min: 5.1, max: 7.5 },
  { key: 'SAFRAWI', label: 'SAFRAWI (BILIOUS)', min: 2.51, max: 5 },
  { key: 'SAUDAVI', label: 'SAUDAVI (MELANCHOLIC)', min: 0, max: 2.5 },
]

interface MizajOption {
  temperament: Temperament
  label: string
  score: number
}

interface MizajQuestion {
  category: string
  items: { subCategory: string; options: MizajOption[] }[]
}

export const MIZAJ_CATEGORIES: MizajQuestion[] = [
  {
    category: 'MORPHOLOGICAL',
    items: [
      {
        subCategory: 'COMPLEXION',
        options: [
          {
            temperament: 'DAMVI',
            label: 'RUDDY (REDDISH/ WHEATY /BROWN)',
            score: 1,
          },
          {
            temperament: 'BALGHAMI',
            label: 'CHALKY (WHEATISH)',
            score: 0.75,
          },
          {
            temperament: 'SAFRAWI',
            label: 'PALE (YELLOWISH)',
            score: 0.5,
          },
          {
            temperament: 'SAUDAVI',
            label: 'PURPLE (BLACKISH)',
            score: 0.25,
          },
        ],
      },
      {
        subCategory: 'BUILT',
        options: [
          { temperament: 'DAMVI', label: 'MUSCULAR & BROAD', score: 1 },
          { temperament: 'BALGHAMI', label: 'FATTY & BROAD', score: 0.75 },
          { temperament: 'SAFRAWI', label: 'MUSCULAR & THIN', score: 0.5 },
          { temperament: 'SAUDAVI', label: 'SKELETAL', score: 0.25 },
        ],
      },
      {
        subCategory: 'TOUCH',
        options: [
          { temperament: 'DAMVI', label: 'HOT & SOFT', score: 1 },
          { temperament: 'BALGHAMI', label: 'COLD & SOFT', score: 0.75 },
          { temperament: 'SAFRAWI', label: 'HOT & DRY', score: 0.5 },
          { temperament: 'SAUDAVI', label: 'COLD & DRY', score: 0.25 },
        ],
      },
      {
        subCategory: 'HAIR',
        options: [
          {
            temperament: 'DAMVI',
            label: 'BLACK & LUSTRY, THICK, RAPID GROWTH',
            score: 1,
          },
          {
            temperament: 'BALGHAMI',
            label: 'BLACK & THIN, SLOW GROWTH',
            score: 0.75,
          },
          {
            temperament: 'SAFRAWI',
            label: 'BROWN & THIN, RAPID GROWTH',
            score: 0.5,
          },
          {
            temperament: 'SAUDAVI',
            label: 'BROWN & THIN, SLOW GROWTH',
            score: 0.25,
          },
        ],
      },
      {
        subCategory: 'MOVEMENT',
        options: [
          { temperament: 'DAMVI', label: 'ACTIVE', score: 1 },
          { temperament: 'BALGHAMI', label: 'DULL', score: 0.75 },
          { temperament: 'SAFRAWI', label: 'HYPER ACTIVE', score: 0.5 },
          { temperament: 'SAUDAVI', label: 'HYPO ACTIVE', score: 0.25 },
        ],
      },
      {
        subCategory: 'DIET (MOST LIKED)',
        options: [
          { temperament: 'DAMVI', label: 'COLD & DRY', score: 1 },
          { temperament: 'BALGHAMI', label: 'HOT & DRY', score: 0.75 },
          { temperament: 'SAFRAWI', label: 'COLD & MOIST', score: 0.5 },
          { temperament: 'SAUDAVI', label: 'HOT & MOIST', score: 0.25 },
        ],
      },
    ],
  },
  {
    category: 'PHYSIOLOGICAL',
    items: [
      {
        subCategory: 'WEATHER (MOST CHEERFUL)',
        options: [
          { temperament: 'DAMVI', label: 'SPRING', score: 1 },
          { temperament: 'BALGHAMI', label: 'SUMMER', score: 0.75 },
          { temperament: 'SAFRAWI', label: 'WINTER', score: 0.5 },
          { temperament: 'SAUDAVI', label: 'AUTUMN', score: 0.25 },
        ],
      },
      {
        subCategory: 'SLEEP',
        options: [
          { temperament: 'DAMVI', label: 'NORMAL (6-8 HOURS)', score: 1 },
          { temperament: 'BALGHAMI', label: 'IN EXCESS', score: 0.75 },
          { temperament: 'SAFRAWI', label: 'INADEQUATE', score: 0.5 },
          { temperament: 'SAUDAVI', label: 'INSOMNIA', score: 0.25 },
        ],
      },
      {
        subCategory: 'PULSE',
        options: [
          {
            temperament: 'DAMVI',
            label: 'NORMAL IN RATE (70-80 PER MINUTE)',
            score: 1,
          },
          {
            temperament: 'BALGHAMI',
            label: 'SLOW IN RATE (60-70 PER MINUTE) NORMAL IN VOLUME',
            score: 0.75,
          },
          {
            temperament: 'SAFRAWI',
            label: 'RAPID IN RATE (80-100 PER MINUTE) NORMAL IN VOLUME',
            score: 0.5,
          },
          {
            temperament: 'SAUDAVI',
            label: 'SLOW IN RATE (60-70 PER MINUTE) LESS IN VOLUME',
            score: 0.25,
          },
        ],
      },
    ],
  },
  {
    category: 'PSYCHOLOGICAL',
    items: [
      {
        subCategory: 'EMOTIONS',
        options: [
          { temperament: 'DAMVI', label: 'NORMAL', score: 1 },
          { temperament: 'BALGHAMI', label: 'CALM & QUIET', score: 0.75 },
          { temperament: 'SAFRAWI', label: 'ANGRY', score: 0.5 },
          { temperament: 'SAUDAVI', label: 'ANXIOUS', score: 0.25 },
        ],
      },
    ],
  },
]

export const mizajTotal = (answers: Record<string, Temperament>) =>
  MIZAJ_CATEGORIES.flatMap((category) => category.items).reduce((total, item) => {
    const chosen = item.options.find((option) => option.temperament === answers[item.subCategory])
    return total + (chosen?.score ?? 0)
  }, 0)

export const mizajResultOf = (total: number): Temperament =>
  (TEMPERAMENTS.find((temperament) => total >= temperament.min && total <= temperament.max) ?? TEMPERAMENTS[3]).key

export const mizajPayload = (answers: Record<string, Temperament>) => ({
  categories: MIZAJ_CATEGORIES.map((category) => ({
    category: category.category,
    items: category.items.map((item) => ({
      subCategory: item.subCategory,
      options: item.options.map((option) => ({
        ...option,
        selected: answers[item.subCategory] === option.temperament,
      })),
    })),
  })),
})

export const answersFromSaved = (saved: unknown): Record<string, Temperament> => {
  const answers: Record<string, Temperament> = {}
  const categories = (
    saved as {
      categories?: { items?: { subCategory: string; options: { temperament: Temperament; selected?: boolean }[] }[] }[]
    } | null
  )?.categories
  for (const category of categories ?? []) {
    for (const item of category.items ?? []) {
      const chosen = item.options.find((option) => option.selected)
      if (chosen) answers[item.subCategory] = chosen.temperament
    }
  }
  return answers
}
