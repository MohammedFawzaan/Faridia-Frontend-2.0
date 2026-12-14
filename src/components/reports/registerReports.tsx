import type { ReactNode } from 'react'
import { reportsService } from '@/services/reportsService'
import type {
  BabyRegisterRow,
  DietRegisterRow,
  DoctorRegisterRow,
  EmergencyRegisterRow,
  IpdRegisterRow,
  MedicineRegisterRow,
  OpdRegisterRow,
  OtRegisterRow,
  PatientColumns,
  RegisterQuery,
  RegisterResponse,
} from '@/types/reports'
import { formatDateTime } from '@/utils/date'
import { formatMoney } from '@/utils/money'
import { formatAge, GENDER_LABELS } from '@/utils/patient'

export interface ReportColumn<T> {
  header: string
  render: (row: T) => ReactNode
  right?: boolean
}

export interface RegisterConfig<T> {
  title: string
  description: string
  filter: 'range' | 'range-search' | 'day'
  departmentType?: 'OPD' | 'IPD'
  fetch: (query: RegisterQuery) => Promise<RegisterResponse<T>>
  columns: ReportColumn<T>[]
}

const patientColumns = <T extends PatientColumns>(): ReportColumn<T>[] => [
  { header: 'Patient id', render: (row) => row.patientId },
  { header: 'Patient', render: (row) => row.name },
  { header: 'Father', render: (row) => row.fatherName ?? '—' },
  {
    header: 'Age / gender',
    render: (row) => `${formatAge(row)} · ${GENDER_LABELS[row.gender as keyof typeof GENDER_LABELS] ?? row.gender}`,
  },
  { header: 'Address', render: (row) => [row.address, row.city].filter(Boolean).join(', ') },
]

const ipdColumns: ReportColumn<IpdRegisterRow>[] = [
  { header: 'Admitted', render: (row) => formatDateTime(row.at) },
  { header: 'IPD no.', render: (row) => row.ipdNumber },
  ...patientColumns<IpdRegisterRow>(),
  { header: 'Department', render: (row) => row.department },
  { header: 'Diagnosis', render: (row) => row.diagnosis },
  { header: 'Ward / bed', render: (row) => (row.ward ? `${row.ward} · ${row.bed}` : '—') },
  { header: 'Discharged', render: (row) => (row.releasedAt ? formatDateTime(row.releasedAt) : '—') },
]

export const REGISTER_REPORTS = {
  'opd-register': {
    title: 'OPD register',
    description: 'Every patient registered in the OPD queue in a period.',
    filter: 'range-search',
    departmentType: 'OPD',
    fetch: reportsService.opd,
    columns: [
      { header: 'Date', render: (row) => formatDateTime(row.at) },
      { header: 'OPD no.', render: (row) => row.opdNumber },
      ...patientColumns<OpdRegisterRow>(),
      { header: 'Department', render: (row) => row.department },
      { header: 'Doctor', render: (row) => row.doctor },
      { header: 'Remarks', render: (row) => row.remark ?? '—' },
    ],
  } satisfies RegisterConfig<OpdRegisterRow>,
  'ipd-register': {
    title: 'IPD register',
    description: 'Every admission in a period, discharged patients included.',
    filter: 'range-search',
    departmentType: 'IPD',
    fetch: reportsService.ipd,
    columns: ipdColumns,
  } satisfies RegisterConfig<IpdRegisterRow>,
  'emergency-register': {
    title: 'Emergency register',
    description: 'Every emergency visit in a period.',
    filter: 'range-search',
    fetch: reportsService.emergency,
    columns: [
      { header: 'Date', render: (row) => formatDateTime(row.at) },
      { header: 'ER no.', render: (row) => row.emergencyNumber ?? '—' },
      ...patientColumns<EmergencyRegisterRow>(),
      { header: 'Department', render: (row) => row.department },
      { header: 'Symptoms', render: (row) => row.symptom },
      { header: 'Status', render: (row) => row.status },
      { header: 'Remarks', render: (row) => row.remarks ?? '—' },
    ],
  } satisfies RegisterConfig<EmergencyRegisterRow>,
  'midnight-census': {
    title: 'IPD midnight census',
    description: 'Patients in the hospital at the end of a day.',
    filter: 'day',
    departmentType: 'IPD',
    fetch: reportsService.census,
    columns: ipdColumns,
  } satisfies RegisterConfig<IpdRegisterRow>,
  'ot-register': {
    title: 'Operation theatre register',
    description: 'OT bookings in a period.',
    filter: 'range',
    fetch: reportsService.ot,
    columns: [
      { header: 'Booked', render: (row) => formatDateTime(row.at) },
      { header: 'IPD no.', render: (row) => row.ipdNumber },
      { header: 'Patient id', render: (row) => row.patientId },
      { header: 'Patient', render: (row) => row.name },
      { header: 'OT room', render: (row) => row.room },
      { header: 'Status', render: (row) => (row.status === 'booked' ? 'In OT' : 'Released') },
      { header: 'Released', render: (row) => (row.releasedAt ? formatDateTime(row.releasedAt) : '—') },
      { header: 'Note', render: (row) => row.note ?? '—' },
    ],
  } satisfies RegisterConfig<OtRegisterRow>,
  'baby-register': {
    title: 'Baby register',
    description: 'Births recorded in a period.',
    filter: 'range',
    fetch: reportsService.baby,
    columns: [
      { header: 'Born', render: (row) => formatDateTime(row.bornAt) },
      { header: 'IPD no.', render: (row) => row.ipdNumber },
      { header: 'Mother', render: (row) => `${row.motherName} (${row.motherAge})` },
      { header: 'Father', render: (row) => row.fatherName },
      { header: 'Sex', render: (row) => row.babySex },
      { header: 'Weight', render: (row) => `${row.babyWeight} kg` },
      { header: 'Remarks', render: (row) => row.remark ?? '—' },
    ],
  } satisfies RegisterConfig<BabyRegisterRow>,
  'diet-register': {
    title: 'Diet register',
    description: 'Diets set for the patients in the wards in a period.',
    filter: 'range',
    fetch: reportsService.diet,
    columns: [
      { header: 'Date', render: (row) => row.date },
      { header: 'IPD no.', render: (row) => row.ipdNumber ?? '—' },
      { header: 'Patient id', render: (row) => row.patientId },
      { header: 'Patient', render: (row) => row.name },
      { header: 'Breakfast', render: (row) => row.breakfast },
      { header: 'Lunch', render: (row) => row.lunch },
      { header: 'Dinner', render: (row) => row.dinner },
    ],
  } satisfies RegisterConfig<DietRegisterRow>,
  'medicine-register': {
    title: 'Medicine register',
    description: 'Medicines prescribed in the OPD and assigned in the IPD, and how much was given.',
    filter: 'range',
    fetch: reportsService.medicine,
    columns: [
      { header: 'Medicine', render: (row) => row.medicine },
      { header: 'OPD prescribed', render: (row) => row.opdPrescribed, right: true },
      { header: 'OPD given', render: (row) => row.opdGiven, right: true },
      { header: 'IPD assigned', render: (row) => row.ipdAssigned, right: true },
      { header: 'IPD given', render: (row) => row.ipdGiven, right: true },
    ],
  } satisfies RegisterConfig<MedicineRegisterRow>,
  'doctor-register': {
    title: 'Doctor register',
    description: 'OPD patients and registration fees per doctor.',
    filter: 'range',
    fetch: reportsService.doctor,
    columns: [
      { header: 'Doctor', render: (row) => row.doctor },
      { header: 'Department', render: (row) => row.department ?? '—' },
      { header: 'Patients', render: (row) => row.patients, right: true },
      { header: 'Fees collected', render: (row) => formatMoney(row.fees), right: true },
    ],
  } satisfies RegisterConfig<DoctorRegisterRow>,
}

export type RegisterKey = keyof typeof REGISTER_REPORTS
