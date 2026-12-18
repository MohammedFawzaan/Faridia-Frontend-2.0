import {
  Baby,
  BedDouble,
  CalendarDays,
  CalendarRange,
  ClipboardList,
  MoonStar,
  Pill,
  Salad,
  Scissors,
  Siren,
  Stethoscope,
  Table2,
  type LucideIcon,
} from 'lucide-react'

export interface ReportEntry {
  key: string
  title: string
  description: string
  icon: LucideIcon
}

export const REPORTS: ReportEntry[] = [
  {
    key: 'opd-register',
    title: 'Central OPD Register',
    description: 'Every OPD patient in a period.',
    icon: ClipboardList,
  },
  {
    key: 'opd-register-department',
    title: 'Departmental OPD Register',
    description: 'OPD patients with symptom and advice.',
    icon: ClipboardList,
  },
  { key: 'ipd-register', title: 'Central IPD Register', description: 'Every admission in a period.', icon: BedDouble },
  {
    key: 'ipd-register-department',
    title: 'Departmental IPD Register',
    description: 'Admissions with discharge date, diagnosis and bed.',
    icon: BedDouble,
  },
  {
    key: 'midnight-census',
    title: 'IPD Midnight Patient List',
    description: 'Who was in the hospital at the end of a day.',
    icon: MoonStar,
  },
  {
    key: 'bed-occupancy',
    title: 'IPD Midnight Bed Occupancy',
    description: 'Discharged, admitted and midnight patients per day.',
    icon: CalendarRange,
  },
  {
    key: 'department-counts',
    title: 'OPD and IPD Monthly Details',
    description: 'Patients per department and month of a year.',
    icon: Table2,
  },
  {
    key: 'opd-daily-count',
    title: 'OPD Monthly Daily Details',
    description: 'OPD patients per day and department.',
    icon: CalendarDays,
  },
  {
    key: 'emergency-register',
    title: 'Emergency Register',
    description: 'Every emergency visit in a period.',
    icon: Siren,
  },
  { key: 'ot-register', title: 'OT Details', description: 'Operation theatre bookings in a period.', icon: Scissors },
  { key: 'baby-register', title: 'OT Baby Details', description: 'Birth record register.', icon: Baby },
  { key: 'diet-register', title: 'Diet Details', description: 'Diets set in the wards in a period.', icon: Salad },
  {
    key: 'medicine-register',
    title: 'Medicine Details',
    description: 'Medicines given on a day with opening and available stock.',
    icon: Pill,
  },
  {
    key: 'doctor-register',
    title: 'Doctor Details',
    description: 'OPD patients and fees per doctor.',
    icon: Stethoscope,
  },
]
