import { BadgePercent, HandCoins, Printer, Receipt, Undo2 } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Button } from '@/components/ui/Button'
import { DataTable, type Column } from '@/components/ui/DataTable'
import { ResourceView } from '@/components/ui/ResourceView'
import { Section } from '@/components/ui/Section'
import { useResource } from '@/hooks/useResource'
import { ipdBillsService } from '@/services/ipdBillsService'
import { BILL_VIEWS } from '@/utils/billView'
import { toast } from '@/stores/toastStore'
import type { BillOwner } from '@/types/billOwner'
import type { UserRole } from '@/types/auth'
import type { Payment, Refund } from '@/types/ipd'
import { formatDateTime } from '@/utils/date'
import { formatMoney } from '@/utils/money'
import { DISCOUNT_ROLES, PAYMENT_ROLES } from '@/utils/roles'
import { BillTotalsPanel } from './BillTotalsPanel'
import { DiscountModal, PaymentModal, RefundModal } from './BillingModals'

interface BillingTabProps {
  owner: BillOwner
  role: UserRole
}

const HEAD_LABEL: Record<string, string> = { hospital: 'Hospital', pharmacy: 'Pharmacy', lab: 'Lab' }

export function BillingTab({ owner, role }: BillingTabProps) {
  const bill = useResource(ipdBillsService.summary, owner.basePath)
  const [dialog, setDialog] = useState<'payment' | 'refund' | 'discount' | null>(null)
  const canPay = PAYMENT_ROLES.includes(role)
  const canDiscount = DISCOUNT_ROLES.includes(role)

  const finish = (message: string) => {
    setDialog(null)
    toast.success(message)
    bill.reload()
  }

  const paymentColumns: Column<Payment>[] = [
    {
      key: 'date',
      header: 'Date',
      render: (payment) => (
        <div>
          <p className="font-semibold text-secondary">{formatDateTime(payment.createdAt)}</p>
          <p className="text-sm sm:hidden">
            {HEAD_LABEL[payment.paymentFor]} · {payment.paymentMethod ?? '—'}
          </p>
        </div>
      ),
    },
    { key: 'head', header: 'For', mobileHidden: true, render: (payment) => HEAD_LABEL[payment.paymentFor] },
    { key: 'method', header: 'Method', mobileHidden: true, render: (payment) => payment.paymentMethod ?? '—' },
    {
      key: 'amount',
      header: 'Amount',
      render: (payment) => <span className="font-semibold">{formatMoney(payment.amount)}</span>,
    },
    { key: 'by', header: 'Received by', mobileHidden: true, render: (payment) => payment.createdByName },
    {
      key: 'receipt',
      header: 'Receipt',
      render: (payment) =>
        payment.billId ? (
          <Link
            to={`/ipd-bills/${payment.billId}/print`}
            className="btn btn-outline btn-primary btn-sm"
            aria-label={`Receipt of ${formatMoney(payment.amount)}`}
          >
            <Receipt className="size-4" aria-hidden="true" />
            <span className="hidden sm:inline">Receipt</span>
          </Link>
        ) : null,
    },
  ]

  const refundColumns: Column<Refund>[] = [
    {
      key: 'date',
      header: 'Date',
      render: (refund) => (
        <div>
          <p className="font-semibold text-secondary">{formatDateTime(refund.createdAt)}</p>
          <p className="text-sm sm:hidden">{refund.remark}</p>
        </div>
      ),
    },
    { key: 'head', header: 'From', mobileHidden: true, render: (refund) => HEAD_LABEL[refund.refundFor] },
    {
      key: 'amount',
      header: 'Amount',
      render: (refund) => <span className="font-semibold">{formatMoney(refund.amount)}</span>,
    },
    { key: 'reason', header: 'Reason', mobileHidden: true, render: (refund) => refund.remark ?? '—' },
    { key: 'by', header: 'By', mobileHidden: true, render: (refund) => refund.createdByName },
  ]

  return (
    <ResourceView status={bill.status} error={bill.error} onRetry={bill.reload} loadingMessage="Loading the bill…">
      {bill.data && (
        <div className="flex flex-col gap-8">
          <Section title="Bill" description="What this patient owes and has paid so far.">
            <div className="flex flex-wrap gap-2">
              {canPay && (
                <Button onClick={() => setDialog('payment')}>
                  <HandCoins className="size-5" aria-hidden="true" />
                  Collect payment
                </Button>
              )}
              {canPay && (
                <Button variant="outline" onClick={() => setDialog('refund')}>
                  <Undo2 className="size-5" aria-hidden="true" />
                  Refund
                </Button>
              )}
              {canDiscount && (
                <Button variant="outline" onClick={() => setDialog('discount')}>
                  <BadgePercent className="size-5" aria-hidden="true" />
                  Discount
                </Button>
              )}
              <div className="dropdown">
                <div tabIndex={0} role="button" className="btn btn-outline btn-primary">
                  <Printer className="size-5" aria-hidden="true" />
                  Print bill
                </div>
                <ul
                  tabIndex={0}
                  className="menu dropdown-content z-10 mt-1 w-72 rounded-box border border-base-300 bg-base-100 p-2 shadow"
                >
                  {BILL_VIEWS.map((view) => (
                    <li key={view.value}>
                      <Link to={`${owner.printPath}?view=${view.value}`}>{view.label}</Link>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
            <BillTotalsPanel totals={bill.data.totals} />
          </Section>

          <Section title="Payments">
            <DataTable
              columns={paymentColumns}
              rows={bill.data.payments}
              rowKey={(payment) => payment.id}
              status="success"
              onRetry={bill.reload}
              emptyTitle="No payments yet"
              emptyDescription="Payments and advances appear here with a receipt."
            />
          </Section>

          <Section title="Refunds">
            <DataTable
              columns={refundColumns}
              rows={bill.data.refunds}
              rowKey={(refund) => refund.id}
              status="success"
              onRetry={bill.reload}
              emptyTitle="No refunds"
              emptyDescription="Refunds given to the patient appear here."
            />
          </Section>

          {dialog === 'payment' && (
            <PaymentModal
              basePath={owner.basePath}
              totals={bill.data.totals}
              onClose={() => setDialog(null)}
              onSaved={() => finish('The payment was collected')}
            />
          )}
          {dialog === 'refund' && (
            <RefundModal
              basePath={owner.basePath}
              totals={bill.data.totals}
              onClose={() => setDialog(null)}
              onSaved={() => finish('The refund was recorded')}
            />
          )}
          {dialog === 'discount' && (
            <DiscountModal
              basePath={owner.basePath}
              totals={bill.data.totals}
              onClose={() => setDialog(null)}
              onSaved={() => finish('The discount was saved')}
            />
          )}
        </div>
      )}
    </ResourceView>
  )
}
