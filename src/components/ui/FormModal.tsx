import { useState, type FormEvent, type ReactNode } from 'react'
import { useOnlineStatus } from '@/hooks/useOnlineStatus'
import { toApiError, type ApiError } from '@/services/apiError'
import type { FieldErrors } from '@/types/api'
import { Alert } from './Alert'
import { Button } from './Button'
import { Modal } from './Modal'

interface FormModalProps {
  title: string
  submitLabel: string
  pendingLabel: string
  onClose: () => void
  onSubmit: () => Promise<void>
  onFieldErrors?: (errors: FieldErrors) => void
  disabled?: boolean
  children: ReactNode
}

export function FormModal({
  title,
  submitLabel,
  pendingLabel,
  onClose,
  onSubmit,
  onFieldErrors,
  disabled = false,
  children,
}: FormModalProps) {
  const online = useOnlineStatus()
  const [pending, setPending] = useState(false)
  const [failure, setFailure] = useState<ApiError | null>(null)

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setFailure(null)
    setPending(true)
    try {
      await onSubmit()
    } catch (error) {
      const apiError = toApiError(error)
      if (Object.keys(apiError.fieldErrors).length && onFieldErrors) onFieldErrors(apiError.fieldErrors)
      else setFailure(apiError)
    } finally {
      setPending(false)
    }
  }

  return (
    <Modal title={title} onClose={onClose} busy={pending}>
      <form className="flex flex-col gap-4" onSubmit={handleSubmit} noValidate>
        {failure && <Alert kind="error">{failure.message}</Alert>}
        {children}
        {!online && <p className="text-sm font-medium text-error">You are offline. Connect to the internet to save.</p>}
        <div className="modal-action">
          <Button variant="ghost" onClick={onClose} disabled={pending}>
            Cancel
          </Button>
          <Button type="submit" loading={pending} loadingText={pendingLabel} disabled={!online || disabled}>
            {submitLabel}
          </Button>
        </div>
      </form>
    </Modal>
  )
}
