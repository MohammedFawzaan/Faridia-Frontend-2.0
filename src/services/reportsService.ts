import type {
  BabyRegisterRow,
  BedOccupancy,
  Census,
  DailyCount,
  DepartmentCounts,
  DietRegisterRow,
  DoctorRegisterRow,
  EmergencyRegisterRow,
  IpdRegisterRow,
  MedicineRegister,
  OpdRegisterRow,
  OtRegisterRow,
  RegisterQuery,
  RegisterResponse,
} from '@/types/reports'
import { axiosInstance, responseData } from './axiosInstance'

const register =
  <T>(path: string) =>
  async (query: RegisterQuery) =>
    responseData<RegisterResponse<T>>(await axiosInstance.get(`/reports/${path}`, { params: query }))

export const reportsService = {
  opd: register<OpdRegisterRow>('opd-register'),
  ipd: register<IpdRegisterRow>('ipd-register'),
  emergency: register<EmergencyRegisterRow>('emergency-register'),
  ot: register<OtRegisterRow>('ot-register'),
  baby: register<BabyRegisterRow>('baby-register'),
  diet: register<DietRegisterRow>('diet-register'),
  doctor: register<DoctorRegisterRow>('doctor-register'),
  census: async (query: RegisterQuery): Promise<RegisterResponse<IpdRegisterRow>> => {
    const census = responseData<Census>(
      await axiosInstance.get('/reports/midnight-census', {
        params: { date: query.from, departmentId: query.departmentId },
      }),
    )
    return { from: census.date, to: census.date, total: census.total, truncated: false, rows: census.rows }
  },
  medicine: async (query: { date: string; medicine?: string[] }) =>
    responseData<MedicineRegister>(
      await axiosInstance.get('/reports/medicine-register', { params: query, paramsSerializer: { indexes: null } }),
    ),
  departmentCounts: async (query: { type: 'opd' | 'ipd'; year: number; gender?: string }) =>
    responseData<DepartmentCounts>(await axiosInstance.get('/reports/department-counts', { params: query })),
  bedOccupancy: async (month: string) =>
    responseData<BedOccupancy>(await axiosInstance.get('/reports/bed-occupancy', { params: { month } })),
  opdDailyCount: async (month: string) =>
    responseData<DailyCount>(await axiosInstance.get('/reports/opd-daily-count', { params: { month } })),
}
