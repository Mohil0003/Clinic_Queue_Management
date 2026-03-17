export type UserRole =
  | 'ADMIN'
  | 'DOCTOR'
  | 'RECEPTIONIST'
  | 'PATIENT'
  | 'admin'
  | 'doctor'
  | 'receptionist'
  | 'patient';

export interface ApiError {
  statusCode: number;
  message: string;
  error?: string;
  details?: unknown;
}

export interface ClinicInfo {
  id: number;
  name: string;
  code: string;
  createdAt: string;
  userCount: number;
  appointmentCount: number;
  queueCount: number;
}

export interface User {
  id: number | string;
  name: string;
  email: string;
  role: UserRole;
  clinicId: number | string;
  clinicName?: string;
  clinicCode?: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface AuthLoginRequest {
  email: string;
  password: string;
}

export interface AuthLoginResponse {
  token: string;
  user: User;
}

export type CreateUserRole = 'doctor' | 'receptionist' | 'patient';

export interface CreateUserRequest {
  name: string;
  email: string;
  password: string;
  role: CreateUserRole;
  phone?: string;
  clinicId: string;
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
}

export type GetUsersResponse = PaginatedResponse<User>;

export type QueueStatus = 'WAITING' | 'IN_PROGRESS' | 'DONE';

export interface QueueEntry {
  id: string;
  appointmentId: string;
  patientId: string;
  doctorId: string;
  clinicId: string;
  scheduledAt: string;
  status: QueueStatus;
  tokenNumber: number;
  createdAt: string;
  updatedAt: string;
  patientName?: string;
  doctorName?: string;
}

export type ReceptionQueueStatus = 'waiting' | 'in-progress' | 'done';

export interface ReceptionQueueItem {
  id: number;
  tokenNumber: number;
  status: ReceptionQueueStatus;
  queueDate: string;
  appointmentId: number;
  appointment?: {
    timeSlot?: string;
    patient?: {
      name: string;
      phone: string;
    };
  };
}

export interface UpdateQueueStatusRequest {
  status: QueueStatus;
}

export interface PatchQueueStatusBody {
  status: ReceptionQueueStatus;
}

export interface DoctorQueueItem {
  id: number;
  tokenNumber: number;
  status: string;
  patientName: string;
  patientId: number;
  appointmentId: number;
}

export interface Appointment {
  id: string;
  clinicId: string;
  patientId: string;
  doctorId: string;
  scheduledAt: string;
  reason?: string;
  status: 'PENDING' | 'CONFIRMED' | 'CANCELLED' | 'COMPLETED';
  createdAt: string;
  updatedAt: string;
  patientName?: string;
  doctorName?: string;
}

export interface CreateAppointmentRequest {
  appointmentDate: string;
  timeSlot: string;
}

export interface PatientQueueEntry {
  id: number;
  tokenNumber: number;
  status: 'waiting' | 'in-progress' | 'done';
  queueDate: string;
  appointmentId: number;
  appointment: {
    patient: {
      name: string;
      phone: string;
    };
  };
}

export interface PatientAppointment {
  id: number;
  appointmentDate: string;
  timeSlot: string;
  status: string;
  patientId: number;
  clinicId: number;
  createdAt: string;
  queueEntry: PatientQueueEntry;
}

export interface PrescriptionItem {
  medicineName?: string;
  name?: string;
  dosage: string;
  frequency?: string;
  duration: string;
  notes?: string;
}

export interface Prescription {
  id: string;
  appointmentId: string;
  doctorId: string;
  patientId: string;
  clinicId: string;
  items?: PrescriptionItem[];
  medicines?: PrescriptionItem[];
  notes?: string;
  createdAt: string;
}

export interface CreatePrescriptionRequest {
  items: PrescriptionItem[];
  notes?: string;
}

export interface PrescriptionMedicinePayload {
  name: string;
  dosage: string;
  duration: string;
}

export interface CreatePrescriptionPayload {
  medicines: PrescriptionMedicinePayload[];
  notes?: string;
}

export interface Report {
  id: string;
  appointmentId: string;
  doctorId: string;
  patientId: string;
  clinicId: string;
  diagnosis: string;
  testRecommended?: string;
  test_recommended?: string;
  remarks: string;
  createdAt: string;
}

export interface CreateReportRequest {
  diagnosis: string;
  testRecommended: string;
  remarks: string;
}

export interface MyAppointmentWithDetails extends Appointment {
  prescriptions?: Prescription[];
  reports?: Report[];
}

