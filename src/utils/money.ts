export const formatMoney = (value: string | number) =>
  `₹${Number(value).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`

export const isFullyPaid = (head: { charges: string; paid: string; refunded: string; due: string }) =>
  Number(head.charges) > 0 && Number(head.due) <= 0 && Number(head.paid) - Number(head.refunded) > 0
