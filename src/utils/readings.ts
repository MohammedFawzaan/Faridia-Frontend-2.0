interface NumberRule {
  min: number
  max: number
  whole?: boolean
}

const NUMBER_RULES: Record<string, NumberRule> = {
  spO2: { min: 0, max: 100, whole: true },
  heartrate: { min: 20, max: 300, whole: true },
  respiratoryRate: { min: 4, max: 80, whole: true },
  temprature: { min: 85, max: 115 },
  glucose: { min: 10, max: 1500 },
  urineOutput: { min: 0, max: 5000 },
  hemoglobin: { min: 1, max: 25 },
}

const PRESSURE = /^(\d{2,3})\/(\d{2,3})$/

export const checkReading = (key: string, input: string): string | null => {
  if (key === 'bloodPressure') {
    const match = PRESSURE.exec(input)
    if (!match) return 'Enter it like 120/80'
    const [systolic, diastolic] = [Number(match[1]), Number(match[2])]
    if (systolic < 50 || systolic > 300 || diastolic < 30 || diastolic > 200 || diastolic >= systolic) {
      return 'This is not a possible pressure, check the values'
    }
    return null
  }
  const rule = NUMBER_RULES[key]
  if (!rule) return null
  if (!(rule.whole ? /^\d+$/ : /^\d+(\.\d{1,2})?$/).test(input)) {
    return rule.whole ? 'Enter a whole number' : 'Enter a number'
  }
  const value = Number(input)
  return value < rule.min || value > rule.max ? `Enter a value between ${rule.min} and ${rule.max}` : null
}
