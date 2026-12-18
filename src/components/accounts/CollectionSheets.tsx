import type { ReactNode } from 'react'
import { ReportSheet, SheetHeadRow } from '@/components/reports/ReportSheet'
import type { CollectionReportType, CollectionRow, DiscountRow } from '@/types/accounts'
import { rowLabel } from '@/utils/accounts'
import { formatSheetDate } from '@/utils/date'
import { GENDER_LABELS } from '@/utils/patient'

export type SheetLayout = 'daily' | 'by-day'

interface SheetPatient {
  age: number | null
  ageType: string | null
}

const ageText = (patient: SheetPatient) =>
  patient.age === null ? '' : `${patient.age} ${patient.ageType ?? ''}`.trim()
const genderText = (value: string | null) =>
  value ? (GENDER_LABELS[value as keyof typeof GENDER_LABELS] ?? value) : ''
const right = 'text-right'

const DAILY_TITLES: Record<CollectionReportType, string> = {
  opd: 'OPD Report',
  emergency: 'Daily Emergency',
  'ipd-hospital': 'Daily IPD HOSPITAL',
  'ipd-pharmacy': 'Daily Pharmacy',
  refunds: 'IPD Refund',
  discounts: 'IPD Discount',
}

const BY_DAY_TITLES: Record<CollectionReportType, string> = {
  opd: 'OPD Monthly Report',
  emergency: 'Emergency Monthly Report',
  'ipd-hospital': 'Monthly IPD Hospital Report',
  'ipd-pharmacy': 'Monthly Pharmacy Report',
  refunds: 'Monthly IPD Refund',
  discounts: 'IPD Monthly Discount',
}

const toCents = (value: string) => Math.round(Number(value) * 100)

const byDay = (entries: { at: string; amount: string }[]) => {
  const days = new Map<string, number>()
  for (const { at, amount } of entries) {
    const key = formatSheetDate(at)
    days.set(key, (days.get(key) ?? 0) + toCents(amount))
  }
  return [...days.entries()].map(([date, cents]) => ({ date, amount: (cents / 100).toFixed(2) }))
}

function Period({ period }: { period: string }) {
  return <h4>{period}</h4>
}

function ByDaySheet({
  type,
  entries,
  total,
  period,
}: {
  type: CollectionReportType
  entries: { at: string; amount: string }[]
  total: string
  period: string
}) {
  const days = byDay(entries)
  return (
    <ReportSheet
      title={BY_DAY_TITLES[type]}
      notes={<Period period={period} />}
      columnCount={2}
      head={<SheetHeadRow headers={['Date', type === 'discounts' ? 'Discount' : 'Amount']} />}
    >
      {days.map((day) => (
        <tr key={day.date}>
          <td>{day.date}</td>
          <td className={right}>{day.amount}</td>
        </tr>
      ))}
      <tr>
        <th>Total</th>
        <th className={right}>{total}</th>
      </tr>
    </ReportSheet>
  )
}

function OpdSheet({ rows, total, period }: { rows: CollectionRow[]; total: string; period: string }) {
  return (
    <ReportSheet
      title={DAILY_TITLES.opd}
      notes={<Period period={period} />}
      columnCount={11}
      head={
        <SheetHeadRow
          headers={[
            'S No',
            'Date',
            'COPD Regn No.',
            'UHID',
            'Name',
            'Father name',
            'Age/Gender',
            'Address',
            'Doctor Name',
            'Created BY',
            'Fees',
          ]}
        />
      }
    >
      {rows.map((row, index) => (
        <tr key={index}>
          <td>{index + 1}</td>
          <td>{formatSheetDate(row.at)}</td>
          <td className="text-center">{row.number}</td>
          <td>{row.patient.patientId}</td>
          <td>{row.patient.name}</td>
          <td>{row.patient.fatherName}</td>
          <td>
            {ageText(row.patient)}/{genderText(row.patient.gender)}
          </td>
          <td>{row.patient.address}</td>
          <td>{row.doctor}</td>
          <td>{row.byName}</td>
          <td className={right}>{row.amount}</td>
        </tr>
      ))}
      <tr>
        <td colSpan={10}>Total:</td>
        <td className={right}>{total}</td>
      </tr>
    </ReportSheet>
  )
}

function PersonSheet({
  type,
  rows,
  total,
  period,
}: {
  type: Exclude<CollectionReportType, 'opd' | 'discounts'>
  rows: CollectionRow[]
  total: string
  period: string
}) {
  const refunds = type === 'refunds'
  const idHeader = type === 'emergency' ? 'E Id' : 'IPD Id'
  const headers = refunds
    ? ['Date', idHeader, 'Patient Name', 'Contact', 'Age', 'Amount']
    : ['Date', idHeader, 'Name', 'Contact', 'Age', type === 'ipd-hospital' ? 'Collected By' : 'Created By', 'Amount']
  const reference = (row: CollectionRow): ReactNode =>
    refunds && row.source === 'emergency' ? `E ${row.number ?? ''}` : row.number
  return (
    <ReportSheet
      title={DAILY_TITLES[type]}
      notes={<Period period={period} />}
      columnCount={headers.length}
      head={<SheetHeadRow headers={headers} />}
    >
      {rows.map((row, index) => (
        <tr key={index}>
          <td>{formatSheetDate(row.at)}</td>
          <td>{reference(row)}</td>
          <td>{row.patient.name}</td>
          <td>{row.patient.mobile}</td>
          <td>{ageText(row.patient)}</td>
          {!refunds && <td>{row.byName}</td>}
          <td className={right}>{row.amount}</td>
        </tr>
      ))}
      <tr>
        <th colSpan={headers.length - 1}>Total</th>
        <th className={right}>{total}</th>
      </tr>
    </ReportSheet>
  )
}

export function PaymentsSheet({
  type,
  layout,
  rows,
  total,
  period,
}: {
  type: Exclude<CollectionReportType, 'discounts'>
  layout: SheetLayout
  rows: CollectionRow[]
  total: string
  period: string
}) {
  if (layout === 'by-day') return <ByDaySheet type={type} entries={rows} total={total} period={period} />
  if (type === 'opd') return <OpdSheet rows={rows} total={total} period={period} />
  return <PersonSheet type={type} rows={rows} total={total} period={period} />
}

export function DiscountsSheet({
  layout,
  rows,
  total,
  period,
}: {
  layout: SheetLayout
  rows: DiscountRow[]
  total: string
  period: string
}) {
  if (layout === 'by-day') return <ByDaySheet type="discounts" entries={rows} total={total} period={period} />
  return (
    <ReportSheet
      title={DAILY_TITLES.discounts}
      notes={<Period period={period} />}
      columnCount={4}
      head={<SheetHeadRow headers={['Date', 'Patient Name', 'Age', 'Amount']} />}
    >
      {rows.map((row, index) => (
        <tr key={index}>
          <td>{formatSheetDate(row.at)}</td>
          <td>{row.patient.name}</td>
          <td>{ageText(row.patient)}</td>
          <td className={right}>{row.amount}</td>
        </tr>
      ))}
      <tr>
        <th colSpan={3}>Total</th>
        <th className={right}>{total}</th>
      </tr>
    </ReportSheet>
  )
}

export function StaffCollectionSheet({
  name,
  rows,
  total,
  date,
}: {
  name: string
  rows: CollectionRow[]
  total: string
  date: string
}) {
  return (
    <ReportSheet
      title={`Daily Collection of ${name}`}
      notes={<Period period={date} />}
      columnCount={8}
      head={<SheetHeadRow headers={['Date', 'Id', 'Name', 'Contact', 'Age', 'For', 'Payment', 'Amount']} />}
    >
      {rows.map((row, index) => (
        <tr key={index}>
          <td>{formatSheetDate(row.at)}</td>
          <td>{row.number}</td>
          <td>{row.patient.name}</td>
          <td>{row.patient.mobile}</td>
          <td>{ageText(row.patient)}</td>
          <td>{rowLabel(row)}</td>
          <td>{row.paymentMethod}</td>
          <td className={right}>
            {row.kind === 'refund' ? '-' : ''}
            {row.amount}
          </td>
        </tr>
      ))}
      <tr>
        <th colSpan={7}>Total</th>
        <th className={right}>{total}</th>
      </tr>
    </ReportSheet>
  )
}
