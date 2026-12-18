import type { ReactNode } from 'react'
import { reportsService } from '@/services/reportsService'
import type {
  BabyRegisterRow,
  DietRegisterRow,
  DoctorRegisterRow,
  EmergencyRegisterRow,
  IpdRegisterRow,
  OpdRegisterRow,
  OtRegisterRow,
  RegisterQuery,
  RegisterResponse,
} from '@/types/reports'
import { formatSheetDate, formatSheetDateTime, formatSheetKey } from '@/utils/date'

export interface SheetColumn<T> {
  header: string
  render: (row: T, index: number, period: ReportPeriod) => ReactNode
}

export interface ReportPeriod {
  from: string
  to: string
}

export interface RegisterConfig<T> {
  title: string
  recognition?: 'national' | 'central'
  filter: 'range' | 'range-search' | 'day'
  departmentType?: 'OPD' | 'IPD'
  rooms?: boolean
  notes?: (period: ReportPeriod) => ReactNode
  fetch: (query: RegisterQuery) => Promise<RegisterResponse<T>>
  columns: SheetColumn<T>[]
}

const serial: SheetColumn<unknown> = { header: 'S No', render: (_, index) => index + 1 }

const patientAge = (row: { age: number; ageType: string }) => `${row.age} ${row.ageType}`

const address = (row: { address: string; city: string | null }) => [row.address, row.city].filter(Boolean).join(', ')

const departmentBed = (row: IpdRegisterRow) => [row.ward, row.bed].filter(Boolean).join(' ')

const ipdRegisterColumns = (variant: 'central' | 'department'): SheetColumn<IpdRegisterRow>[] => [
  serial,
  { header: 'Date', render: (row) => formatSheetDate(row.at) },
  { header: 'CIPD Reg. No.', render: (row) => row.ipdNumber },
  { header: 'COPD Reg. No.', render: (row) => row.opdNumber ?? '' },
  { header: 'UHID', render: (row) => row.patientId },
  { header: 'Patient Name', render: (row) => row.name },
  { header: 'Father Name', render: (row) => row.fatherName ?? '' },
  { header: 'Age', render: patientAge },
  { header: 'Gender', render: (row) => row.gender },
  { header: 'Address', render: address },
  ...(variant === 'central'
    ? [{ header: 'Department Name', render: (row: IpdRegisterRow) => row.department }]
    : [
        {
          header: 'Discharge Date',
          render: (row: IpdRegisterRow) => (row.releasedAt ? formatSheetDate(row.releasedAt) : ''),
        },
        { header: 'Diagnosis', render: (row: IpdRegisterRow) => row.diagnosis },
        { header: 'Department Name', render: (row: IpdRegisterRow) => row.department },
        { header: 'Department Bed', render: departmentBed },
      ]),
]

const opdRegisterColumns = (variant: 'central' | 'department'): SheetColumn<OpdRegisterRow>[] => [
  serial,
  { header: 'Date', render: (row) => formatSheetDate(row.at) },
  { header: 'COPD Regn No.', render: (row) => row.opdNumber },
  { header: 'UHID', render: (row) => row.patientId },
  { header: 'Patient Name', render: (row) => row.name },
  { header: variant === 'central' ? 'Father name' : 'Father Name', render: (row) => row.fatherName ?? '' },
  { header: 'Age/Gender', render: (row) => `${patientAge(row)}/${row.gender}` },
  { header: 'Address', render: address },
  { header: 'Department Name', render: (row) => row.department },
  ...(variant === 'department'
    ? [
        { header: 'Symptom', render: (row: OpdRegisterRow) => row.symptom ?? '' },
        { header: 'Advice', render: (row: OpdRegisterRow) => row.advice ?? '' },
      ]
    : []),
  { header: 'Remark', render: (row) => row.remark ?? '' },
]

export const REGISTER_REPORTS = {
  'opd-register': {
    title: 'Central OPD Register',
    filter: 'range-search',
    departmentType: 'OPD',
    fetch: reportsService.opd,
    columns: opdRegisterColumns('central'),
  } satisfies RegisterConfig<OpdRegisterRow>,
  'opd-register-department': {
    title: 'Departmental OPD Register',
    filter: 'range-search',
    departmentType: 'OPD',
    fetch: reportsService.opd,
    columns: opdRegisterColumns('department'),
  } satisfies RegisterConfig<OpdRegisterRow>,
  'ipd-register': {
    title: 'Central IPD Register',
    filter: 'range-search',
    departmentType: 'IPD',
    fetch: reportsService.ipd,
    columns: ipdRegisterColumns('central'),
  } satisfies RegisterConfig<IpdRegisterRow>,
  'ipd-register-department': {
    title: 'Departmental  IPD Register',
    filter: 'range-search',
    departmentType: 'IPD',
    fetch: reportsService.ipd,
    columns: ipdRegisterColumns('department'),
  } satisfies RegisterConfig<IpdRegisterRow>,
  'midnight-census': {
    title: ' IPD Midnight Report ',
    filter: 'day',
    departmentType: 'IPD',
    fetch: reportsService.census,
    columns: [
      serial,
      { header: 'Date', render: (_row, _index, period) => formatSheetKey(period.from) },
      { header: 'CIPD Reg. No.', render: (row) => row.ipdNumber },
      { header: 'COPD Reg. No.', render: (row) => row.opdNumber ?? '' },
      { header: 'UHID', render: (row) => row.patientId },
      { header: 'Patient Name', render: (row) => row.name },
      { header: 'Father Name', render: (row) => row.fatherName ?? '' },
      { header: 'Age', render: (row) => row.age },
      { header: 'Gender', render: (row) => row.gender },
      { header: 'Address', render: address },
      { header: 'Diagnosis', render: (row) => row.diagnosis },
      { header: 'Department Name', render: (row) => row.department },
      { header: 'Department Bed', render: departmentBed },
      { header: 'Date of Admision', render: (row) => formatSheetDate(row.at) },
      { header: 'Discharge Date', render: (row) => (row.releasedAt ? formatSheetDate(row.releasedAt) : '') },
    ],
  } satisfies RegisterConfig<IpdRegisterRow>,
  'emergency-register': {
    title: 'Emergency Register',
    filter: 'range-search',
    fetch: reportsService.emergency,
    columns: [
      { header: 'Date', render: (row) => formatSheetDate(row.at) },
      serial,
      { header: 'UHID', render: (row) => row.patientId },
      { header: 'Emergency.OPD No', render: (row) => row.emergencyNumber ?? '' },
      { header: 'Patient Name', render: (row) => row.name },
      { header: 'Father Name', render: (row) => row.fatherName ?? '' },
      { header: 'Age', render: patientAge },
      { header: 'Gender', render: (row) => row.gender },
      { header: 'Address', render: address },
      { header: 'Department Name', render: (row) => row.department },
      { header: 'Symptom', render: (row) => row.symptom },
      { header: 'Remarks', render: (row) => row.remarks ?? '' },
    ],
  } satisfies RegisterConfig<EmergencyRegisterRow>,
  'ot-register': {
    title: '',
    recognition: 'central',
    filter: 'range',
    rooms: true,
    fetch: reportsService.ot,
    columns: [
      { header: 'Date Time', render: (row) => formatSheetDateTime(row.at) },
      serial,
      { header: ' Reg. No.', render: (row) => row.id },
      { header: 'UHID', render: (row) => row.patientId },
      { header: 'Name', render: (row) => row.name },
      { header: 'Address', render: address },
      { header: 'Age / Gender', render: (row) => `${row.age}/${row.gender}` },
      { header: 'Bed', render: (row) => row.bed ?? '' },
      { header: 'Diagnosis', render: (row) => row.diagnosis },
      { header: 'O.T Note', render: (row) => row.note ?? '' },
      { header: 'Date of Discharge', render: (row) => (row.dischargedAt ? formatSheetDateTime(row.dischargedAt) : '') },
    ],
  } satisfies RegisterConfig<OtRegisterRow>,
  'baby-register': {
    title: '     BIRTH RECORD REGISTER',
    recognition: 'central',
    filter: 'range',
    fetch: reportsService.baby,
    columns: [
      { header: 'Date Time', render: (row) => formatSheetDateTime(row.bornAt) },
      serial,
      { header: ' Reg. No.', render: (row) => row.id },
      { header: 'Mother Name', render: (row) => row.motherName },
      { header: 'Father Name.', render: (row) => row.fatherName },
      { header: 'Address', render: address },
      { header: 'Age', render: (row) => row.motherAge },
      { header: 'Baby Gender', render: (row) => row.babySex },
      { header: 'Baby Wt.', render: (row) => `${row.babyWeight} Kg` },
      { header: 'Date of Birth', render: (row) => formatSheetDate(row.bornAt) },
      {
        header: 'Time',
        render: (row) =>
          new Date(row.bornAt).toLocaleTimeString('en-GB', {
            timeZone: 'Asia/Kolkata',
            hour: '2-digit',
            minute: '2-digit',
          }),
      },
      { header: 'Remarks', render: (row) => row.remark ?? '' },
    ],
  } satisfies RegisterConfig<BabyRegisterRow>,
  'diet-register': {
    title: 'DIET REGISTER',
    filter: 'range',
    fetch: reportsService.diet,
    columns: [
      { header: 'Date', render: (row) => formatSheetDate(row.date) },
      { header: 'UHID.', render: (row) => row.patientId },
      { header: 'CIPD No', render: (row) => row.ipdNumber ?? '' },
      { header: 'Patient Name', render: (row) => row.name },
      { header: 'Father Name', render: (row) => row.fatherName ?? '' },
      { header: 'Age', render: patientAge },
      { header: 'Gender', render: (row) => row.gender },
      { header: 'BREAKFAST', render: (row) => row.breakfast },
      { header: 'LUNCH', render: (row) => row.lunch },
      { header: 'DINNER', render: (row) => row.dinner },
    ],
  } satisfies RegisterConfig<DietRegisterRow>,
  'doctor-register': {
    title: 'DOCTOR PATIENT DETAILS',
    filter: 'range',
    notes: (period) => (
      <h4>
        Start Date: {period.from} End Date: {period.to}
      </h4>
    ),
    fetch: reportsService.doctor,
    columns: [
      { header: 'Doctor Name', render: (row) => row.doctor },
      { header: 'Doctor Fees.', render: (row) => row.fee },
      { header: 'Amount.', render: (row) => row.fees },
    ],
  } satisfies RegisterConfig<DoctorRegisterRow>,
}

export type RegisterKey = keyof typeof REGISTER_REPORTS
