import type { ReactNode } from 'react'
import type { ResourceStatus } from '@/hooks/useResource'
import type { ApiError } from '@/services/apiError'
import { Spinner } from './Loaders'
import { ErrorState } from './StateMessage'

interface ResourceViewProps {
  status: ResourceStatus
  error: ApiError | null
  onRetry: () => void
  loadingMessage?: string
  errorTitle?: string
  children: ReactNode
}

export function ResourceView({
  status,
  error,
  onRetry,
  loadingMessage = 'Loading…',
  errorTitle = 'Could not load this section',
  children,
}: ResourceViewProps) {
  if (status === 'loading') return <Spinner message={loadingMessage} />
  if (status === 'error') {
    return <ErrorState title={errorTitle} description={error?.message ?? 'Please try again.'} onRetry={onRetry} />
  }
  return <>{children}</>
}
