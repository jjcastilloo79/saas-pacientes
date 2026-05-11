export type AppointmentStatus = 'scheduled' | 'confirmed' | 'in_progress' | 'completed' | 'cancelled' | 'no_show';
export type AppointmentType = 'consultation' | 'follow_up' | 'procedure' | 'emergency' | 'teleconsultation';

export interface Appointment {
  id: string;
  tenantId: string;
  patientId: string;
  patientName: string;
  patientCode: string;
  doctorId: string;
  doctorName: string;
  type: AppointmentType;
  status: AppointmentStatus;
  scheduledAt: string;
  duration: number; // minutes
  endAt: string;
  reason: string;
  notes?: string;
  diagnosis?: string;
  treatmentPlan?: string;
  followUpDate?: string;
  room?: string;
  fee?: number;
  isPaid: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface AppointmentListItem {
  id: string;
  patientName: string;
  patientCode: string;
  doctorName: string;
  type: AppointmentType;
  status: AppointmentStatus;
  scheduledAt: string;
  duration: number;
  reason: string;
  isPaid: boolean;
}

export interface AppointmentFilters {
  search?: string;
  status?: AppointmentStatus;
  type?: AppointmentType;
  doctorId?: string;
  dateFrom?: string;
  dateTo?: string;
}

export interface AppointmentFormData {
  patientId: string;
  doctorId: string;
  type: AppointmentType;
  scheduledAt: string;
  duration: number;
  reason: string;
  notes?: string;
  room?: string;
  fee?: number;
}
