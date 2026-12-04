export type UserRole =
  | 'admin'
  | 'superadmin'
  | 'receptionist'
  | 'doctor'
  | 'nurse'
  | 'accounts'
  | 'cashier'
  | 'pharmacist'
  | 'dietician'
  | 'all-doctor'
  | 'lab'
  | 'labadmin'
  | 'labray'
  | 'lab-receptionist'
  | 'screening'

export interface UserProfile {
  id: number
  name: string
  mobile: string
  role: UserRole
  doctorId: number | null
  labDepartmentId: number | null
  mustResetPassword: boolean
}

export interface AuthSession {
  accessToken: string
  user: UserProfile
}

export interface LoginPayload {
  mobile: string
  password: string
}

export interface ChangePasswordPayload {
  currentPassword: string
  newPassword: string
}
