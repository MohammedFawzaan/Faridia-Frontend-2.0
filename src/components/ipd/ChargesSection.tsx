import { Ban, Plus } from 'lucide-react'
import { useState } from 'react'
import { Button } from '@/components/ui/Button'
import { ConfirmDialog } from '@/components/ui/ConfirmDialog'
import { DataTable, type Column } from '@/components/ui/DataTable'
import { Section } from '@/components/ui/Section'
import { useResource } from '@/hooks/useResource'
import { chargesService } from '@/services/chargesService'
import { toast } from '@/stores/toastStore'
import type { Admission } from '@/types/admission'
import type { UserRole } from '@/types/auth'
import type { Charge } from '@/types/ipd'
import { formatShortDate } from '@/utils/date'
import { formatMoney } from '@/utils/money'
import { CHARGE_CANCEL_ROLES, CHARGE_ROLES, PHARMACY_CHARGE_ROLES } from '@/utils/roles'
import { AddChargeModal } from './AddChargeModal'

interface ChargesSectionProps {
  admission: Admission
  role: UserRole
}

export function ChargesSection({ admission, role }: ChargesSectionProps) {
  const charges = useResource(chargesService.list, admission.id)
  const [adding, setAdding] = useState(false)
  const [cancelling, setCancelling] = useState<Charge | null>(null)
  const canAdd = CHARGE_ROLES.includes(role) || PHARMACY_CHARGE_ROLES.includes(role)
  const canCancel = CHARGE_CANCEL_ROLES.includes(role)

  const columns: Column<Charge>[] = [
    {
      key: 'date',
      header: 'Date',
      mobileHidden: true,
      render: (charge) => (charge.date ? formatShortDate(charge.date) : '—'),
    },
    {
      key: 'details',
      header: 'Charge',
      render: (charge) => (
        <div className={charge.status === 'CANCELLED' ? 'line-through opacity-70' : ''}>
          <p className="font-semibold text-secondary">{charge.details}</p>
          <p className="text-sm">
            {charge.category.name} · {charge.createdByName}
            {charge.date && <span className="sm:hidden"> · {formatShortDate(charge.date)}</span>}
          </p>
        </div>
      ),
    },
    {
      key: 'amount',
      header: 'Amount',
      render: (charge) => (
        <span className={charge.status === 'CANCELLED' ? 'line-through opacity-70' : 'font-semibold'}>
          {formatMoney(charge.amount)}
        </span>
      ),
    },
    {
      key: 'status',
      header: canCancel ? 'Status' : '',
      render: (charge) =>
        charge.status === 'CANCELLED' ? (
          <span className="badge badge-error font-semibold">Cancelled</span>
        ) : canCancel ? (
          <Button
            variant="outline"
            className="btn-sm"
            onClick={() => setCancelling(charge)}
            aria-label={`Cancel charge: ${charge.details}`}
          >
            <Ban className="size-4" aria-hidden="true" />
            <span className="hidden sm:inline">Cancel</span>
          </Button>
        ) : null,
    },
  ]

  return (
    <Section
      title="Charges"
      description="Everything charged to this patient. Cancelled charges do not count in the bill."
    >
      {canAdd && (
        <div>
          <Button onClick={() => setAdding(true)}>
            <Plus className="size-5" aria-hidden="true" />
            Add charge
          </Button>
        </div>
      )}
      <DataTable
        columns={columns}
        rows={charges.data ?? []}
        rowKey={(charge) => charge.id}
        status={charges.status}
        errorMessage={charges.error?.message}
        onRetry={charges.reload}
        emptyTitle="No charges yet"
        emptyDescription="Charges such as bed, procedures and oxygen appear here once added."
      />
      {adding && (
        <AddChargeModal
          admission={admission}
          role={role}
          onClose={() => setAdding(false)}
          onSaved={() => {
            setAdding(false)
            toast.success('The charge was added')
            charges.reload()
          }}
        />
      )}
      {cancelling && (
        <ConfirmDialog
          title="Cancel this charge?"
          message={`${cancelling.details} (${formatMoney(cancelling.amount)}) will no longer count in the bill.`}
          confirmLabel="Cancel charge"
          pendingLabel="Cancelling…"
          tone="error"
          onConfirm={async () => {
            await chargesService.cancel(admission.id, cancelling.id)
            setCancelling(null)
            toast.success('The charge was cancelled')
            charges.reload()
          }}
          onClose={() => setCancelling(null)}
        />
      )}
    </Section>
  )
}
