import type { MethodTotal } from '@/types/accounts'
import { formatMoney } from '@/utils/money'

export function MethodTotals({ methods }: { methods: MethodTotal[] }) {
  if (methods.length === 0) return null
  return (
    <div>
      <h2 className="mb-2 text-xl text-secondary">By payment method</h2>
      <ul className="flex flex-wrap gap-2">
        {methods.map(({ method, amount }) => (
          <li key={method} className="badge badge-primary gap-2 py-3 font-semibold">
            {method}
            <span>{formatMoney(amount)}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}
