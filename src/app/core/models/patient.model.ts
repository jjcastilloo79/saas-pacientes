export type Gender = 'male' | 'female' | 'other' | 'prefer_not_to_say';
export type BloodType = 'A+' | 'A-' | 'B+' | 'B-' | 'AB+' | 'AB-' | 'O+' | 'O-' | 'unknown';
export type PatientStatus = 'active' | 'inactive' | 'archived';

export interface Patient {
  id: string;
  tenantId: string;
  patientCode: string;
  firstName: string;
  lastName: string;
  fullName: string;
  email?: string;
  phone?: string;
  phone2?: string;
  dateOfBirth: string;
  age?: number;
  gender: Gender;
  bloodType: BloodType;
  status: PatientStatus;
  address?: PatientAddress;
  emergencyContact?: EmergencyContact;
  medicalInfo?: MedicalInfo;
  insuranceInfo?: InsuranceInfo;
  notes?: string;
  tags?: string[];
  createdAt: string;
  updatedAt: string;
  createdBy: string;
}

export interface PatientAddress {
  street: string;
  city: string;
  state: string;
  zipCode: string;
  country: string;
}

export interface EmergencyContact {
  name: string;
  relationship: string;
  phone: string;
  email?: string;
}

export interface MedicalInfo {
  allergies: string[];
  chronicConditions: string[];
  currentMedications: string[];
  surgicalHistory: string[];
  familyHistory: string[];
}

export interface InsuranceInfo {
  provider: string;
  policyNumber: string;
  groupNumber?: string;
  expiresAt?: string;
}

export interface PatientListItem {
  id: string;
  patientCode: string;
  fullName: string;
  email?: string;
  phone?: string;
  dateOfBirth: string;
  gender: Gender;
  status: PatientStatus;
  lastAppointment?: string;
  totalAppointments: number;
  createdAt: string;
}

export interface PatientFilters {
  search?: string;
  status?: PatientStatus;
  gender?: Gender;
  dateFrom?: string;
  dateTo?: string;
  tags?: string[];
}

export interface PatientFormData {
  firstName: string;
  lastName: string;
  email?: string;
  phone?: string;
  phone2?: string;
  dateOfBirth: string;
  gender: Gender;
  bloodType: BloodType;
  address?: PatientAddress;
  emergencyContact?: EmergencyContact;
  medicalInfo?: MedicalInfo;
  notes?: string;
}
