export const RELATIONSHIPS = ['father', 'mother', 'husband', 'wife', 'son', 'daughter', 'friend', 'other'].map(
  (value) => ({ value, label: value.charAt(0).toUpperCase() + value.slice(1) }),
)

export const relationshipLabel = (value: string) =>
  RELATIONSHIPS.find((relationship) => relationship.value === value)?.label ?? value
