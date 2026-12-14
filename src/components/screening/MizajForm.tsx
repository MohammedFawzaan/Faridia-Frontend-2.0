import { useState } from 'react'
import { Button } from '@/components/ui/Button'
import { TextAreaField } from '@/components/ui/TextAreaField'
import { toApiError } from '@/services/apiError'
import { screeningService } from '@/services/screeningService'
import { mizajRemarksSchema } from '@/schemas/screening'
import { toast } from '@/stores/toastStore'
import type { Temperament } from '@/types/mizaj'
import type { QueueEntry } from '@/types/opd'
import { answersFromSaved, MIZAJ_CATEGORIES, mizajPayload, mizajResultOf, mizajTotal } from '@/utils/mizaj'
import { validate } from '@/utils/forms'
import { Alert } from '@/components/ui/Alert'

interface MizajFormProps {
  entry: QueueEntry
  saved: unknown
  savedRemarks: string | null
  onSaved: () => void
}

export function MizajForm({ entry, saved, savedRemarks, onSaved }: MizajFormProps) {
  const [answers, setAnswers] = useState<Record<string, Temperament>>(() => answersFromSaved(saved))
  const [remarks, setRemarks] = useState(savedRemarks ?? '')
  const [remarksError, setRemarksError] = useState<string>()
  const [formError, setFormError] = useState<string>()
  const [saving, setSaving] = useState(false)

  const total = mizajTotal(answers)
  const result = mizajResultOf(total)
  const answered = Object.keys(answers).length

  const save = async () => {
    setFormError(undefined)
    if (answered === 0) {
      setFormError('Answer at least one question.')
      return
    }
    const checked = validate(mizajRemarksSchema, { mizajRemarks: remarks })
    if (!checked.ok) {
      setRemarksError(checked.errors.mizajRemarks)
      return
    }
    setSaving(true)
    try {
      await screeningService.saveMizaj(entry.id, {
        mizaj: mizajPayload(answers),
        mizajPoint: total,
        mizajResult: result,
        mizajRemarks: checked.values.mizajRemarks || undefined,
      })
      toast.success('MIZAJ saved')
      onSaved()
    } catch (error) {
      setFormError(toApiError(error).message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="flex flex-col gap-4">
      {MIZAJ_CATEGORIES.map((category) => (
        <section key={category.category} className="flex flex-col gap-3">
          <h3 className="text-lg text-secondary">{category.category}</h3>
          {category.items.map((item) => (
            <fieldset key={item.subCategory} className="rounded-box border border-base-300 p-3">
              <legend className="px-1 text-sm font-semibold text-secondary">{item.subCategory}</legend>
              <div className="grid gap-2 sm:grid-cols-2 xl:grid-cols-4">
                {item.options.map((option) => (
                  <label key={option.temperament} className="flex cursor-pointer items-start gap-2 font-medium">
                    <input
                      type="radio"
                      className="radio radio-primary radio-sm mt-0.5"
                      name={item.subCategory}
                      checked={answers[item.subCategory] === option.temperament}
                      onChange={() => setAnswers((current) => ({ ...current, [item.subCategory]: option.temperament }))}
                    />
                    <span>
                      {option.label} <span className="text-sm">({option.score})</span>
                    </span>
                  </label>
                ))}
              </div>
            </fieldset>
          ))}
        </section>
      ))}

      <TextAreaField
        label="Remarks"
        value={remarks}
        error={remarksError}
        onChange={(event) => {
          setRemarks(event.target.value)
          setRemarksError(undefined)
        }}
      />

      <p className="flex flex-wrap items-center justify-between gap-2 rounded-box bg-primary px-4 py-3 text-primary-content">
        <span className="font-semibold">
          Score {total.toFixed(2)} · {answered} answered
        </span>
        <span className="font-heading text-xl font-semibold">{result}</span>
      </p>

      {formError && <Alert kind="error">{formError}</Alert>}
      <div>
        <Button onClick={save} loading={saving} loadingText="Saving…">
          Save MIZAJ
        </Button>
      </div>
    </div>
  )
}
