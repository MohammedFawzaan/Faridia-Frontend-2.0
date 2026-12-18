import { ArrowLeft, HandCoins, Printer } from 'lucide-react'
import { useMemo } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import { StaffCollectionSheet } from '@/components/accounts/CollectionSheets'
import { MethodTotals } from '@/components/accounts/MethodTotals'
import { TotalsGrid } from '@/components/accounts/TotalsGrid'
import { Button } from '@/components/ui/Button'
import { PageHeader } from '@/components/ui/PageHeader'
import { ResourceView } from '@/components/ui/ResourceView'
import { EmptyState } from '@/components/ui/StateMessage'
import { TextField } from '@/components/ui/TextField'
import { useResource } from '@/hooks/useResource'
import { accountsService } from '@/services/accountsService'
import { formatSheetKey, todayKey } from '@/utils/date'
import { ROLE_LABELS } from '@/utils/roles'
import type { UserRole } from '@/types/auth'

export default function CollectionDetailsPage() {
  const { auth = null } = useParams()
  const [params, setParams] = useSearchParams()
  const date = params.get('date') ?? todayKey()
  const query = useMemo(() => ({ auth, date }), [auth, date])
  const { data, status, error, reload } = useResource(accountsService.details, query)

  return (
    <div className="flex flex-col gap-4">
      <div className="no-print flex flex-col gap-4">
        <PageHeader
          icon={HandCoins}
          title={auth ? (data?.user.name ?? 'Staff collection') : 'My collection'}
          description={
            data
              ? `${ROLE_LABELS[data.user.role as UserRole] ?? data.user.role} · payments and refunds on ${data.date}`
              : 'Payments and refunds taken on the chosen day.'
          }
          actions={
            <>
              {auth && (
                <Link to={`/accounts?date=${date}`} className="btn btn-outline btn-primary no-print">
                  <ArrowLeft className="size-4" aria-hidden="true" />
                  Accounts
                </Link>
              )}
              <Button className="no-print" onClick={() => window.print()} disabled={status !== 'success'}>
                <Printer className="size-4" aria-hidden="true" />
                Print
              </Button>
            </>
          }
        />
        <div className="no-print max-w-xs">
          <TextField
            label="Day"
            type="date"
            value={date}
            onChange={(event) => event.target.value && setParams({ date: event.target.value }, { replace: true })}
          />
        </div>
      </div>

      <ResourceView status={status} error={error} onRetry={reload} loadingMessage="Loading the collection…">
        {data && (
          <div className="flex flex-col gap-4">
            <div className="no-print flex flex-col gap-4">
              <TotalsGrid totals={data.totals} />
              <MethodTotals methods={data.byMethod} />
            </div>
            {data.rows.length === 0 ? (
              <EmptyState
                title="Nothing collected"
                description="No payments or refunds were recorded for this selection."
              />
            ) : (
              <StaffCollectionSheet
                name={data.user.name}
                rows={data.rows}
                total={data.totals.net}
                date={formatSheetKey(date)}
              />
            )}
          </div>
        )}
      </ResourceView>
    </div>
  )
}
