import type { UserRole } from '@/types/auth'

export const ROLE_LABELS: Record<UserRole, string> = {
  Admin: 'Admin',
  'Admin-user': 'Admin user',
  superadmin: 'Super admin',
  it: 'IT',
  reception: 'Reception',
  doctor: 'Doctor',
  nurse: 'Nurse',
  rmo: 'RMO',
  accounts: 'Accounts',
  cashier: 'Cashier',
  medicine: 'Pharmacy',
  dietician: 'Dietician',
  'all-doctor': 'All doctors',
  lab: 'Lab',
  labadmin: 'Lab admin',
  labray: 'Lab (X-ray)',
  screening: 'Screening',
}

export const MANAGE_USERS_ROLES: UserRole[] = ['Admin', 'superadmin', 'it']
export const SETUP_ROLES: UserRole[] = MANAGE_USERS_ROLES
export const PATIENT_ROLES: UserRole[] = ['reception', 'Admin', 'superadmin']
export const OPD_DESK_ROLES: UserRole[] = PATIENT_ROLES
export const ADMISSION_ROLES: UserRole[] = ['reception', 'rmo', 'Admin', 'superadmin']
export const IPD_VIEW_ROLES: UserRole[] = [
  'reception',
  'rmo',
  'nurse',
  'doctor',
  'all-doctor',
  'medicine',
  'dietician',
  'accounts',
  'cashier',
  'Admin',
  'Admin-user',
  'superadmin',
]
export const DIAGNOSIS_ROLES: UserRole[] = ['reception', 'rmo', 'Admin', 'superadmin']
export const TRANSFER_ROLES: UserRole[] = ['reception', 'Admin', 'superadmin']
export const DISCHARGE_REQUEST_ROLES: UserRole[] = ['nurse', 'rmo', 'Admin', 'superadmin']
export const DISCHARGE_ROLES: UserRole[] = ['reception', 'rmo', 'Admin', 'superadmin']
export const CHARGE_ROLES: UserRole[] = ['reception', 'nurse', 'rmo', 'Admin', 'superadmin']
export const PHARMACY_CHARGE_ROLES: UserRole[] = ['medicine', 'reception', 'Admin', 'superadmin']
export const CHARGE_CANCEL_ROLES: UserRole[] = ['reception', 'rmo', 'accounts', 'Admin', 'superadmin']
export const PAYMENT_ROLES: UserRole[] = ['reception', 'rmo', 'Admin', 'superadmin']
export const DISCOUNT_ROLES: UserRole[] = ['reception', 'rmo', 'accounts', 'Admin-user', 'Admin', 'superadmin']
export const ACTIVITY_ROLES: UserRole[] = ['nurse', 'Admin', 'superadmin']
export const DOCTOR_NOTE_ROLES: UserRole[] = ['doctor', 'all-doctor', 'Admin', 'superadmin']
export const RECORD_NOTE_ROLES: UserRole[] = [
  'reception',
  'rmo',
  'nurse',
  'doctor',
  'all-doctor',
  'Admin',
  'superadmin',
]
export const MEDICINE_ASSIGN_ROLES: UserRole[] = ['nurse', 'Admin', 'superadmin']
export const MEDICINE_DISPATCH_ROLES: UserRole[] = ['medicine', 'nurse', 'Admin', 'superadmin']
export const DIET_ROLES: UserRole[] = ['dietician', 'Admin', 'superadmin']
export const CONSULT_ROLES: UserRole[] = ['doctor', 'all-doctor']
export const QUEUE_READ_ROLES: UserRole[] = [...OPD_DESK_ROLES, ...CONSULT_ROLES, 'screening']
export const QUEUE_STATUS_ROLES: UserRole[] = [...OPD_DESK_ROLES, ...CONSULT_ROLES]
export const PRESCRIPTION_READ_ROLES: UserRole[] = [...OPD_DESK_ROLES, ...CONSULT_ROLES]
