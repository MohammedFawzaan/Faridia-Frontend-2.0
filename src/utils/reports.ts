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
  { key: 'opd-register', title: 'OPD register', description: 'Every OPD patient in a period.', icon: ClipboardList },
  { key: 'ipd-register', title: 'IPD register', description: 'Every admission in a period.', icon: BedDouble },
  {
    key: 'emergency-register',
    title: 'Emergency register',
    description: 'Every emergency visit in a period.',
    icon: Siren,
  },
  {
    key: 'department-counts',
    title: 'Patients by department',
    description: 'OPD or IPD patients per department and month.',
    icon: Table2,
  },
  {
    key: 'midnight-census',
    title: 'IPD midnight census',
    description: 'Who was in the hospital at the end of a day.',
    icon: MoonStar,
  },
  {
    key: 'bed-occupancy',
    title: 'Bed occupancy',
    description: 'Admitted, discharged and midnight patients per day.',
    icon: CalendarRange,
  },
  {
    key: 'opd-daily-count',
    title: 'OPD daily count',
    description: 'OPD patients per day and department.',
    icon: CalendarDays,
  },
  { key: 'ot-register', title: 'Operation theatre', description: 'OT bookings in a period.', icon: Scissors },
  { key: 'baby-register', title: 'Baby register', description: 'Births recorded in a period.', icon: Baby },
  { key: 'diet-register', title: 'Diet register', description: 'Diets set in the wards in a period.', icon: Salad },
  {
    key: 'medicine-register',
    title: 'Medicine register',
    description: 'Medicines prescribed and given in a period.',
    icon: Pill,
  },
  {
    key: 'doctor-register',
    title: 'Doctor register',
    description: 'OPD patients and fees per doctor.',
    icon: Stethoscope,
  },
]
