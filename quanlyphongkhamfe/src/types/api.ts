export type UserRole = 'patient' | 'doctor' | 'receptionist';
export type Gender = 'male' | 'female' | 'other';
export type AppointmentStatus =
    | 'pending'
    | 'confirmed'
    | 'cancelled'
    | 'completed';

export interface ApiEnvelope<T> {
    data: T;
}

export type ApiResponse<T> = T | ApiEnvelope<T>;

export interface PublicUser {
    id: string;
    patientCode?: string;
    name: string;
    email: string;
    role: UserRole;
    phone?: string;
    dateOfBirth?: string;
    gender?: Gender;
    address?: string;
    specialty?: string;
}

export interface LoginResponse {
    accessToken: string;
    user: PublicUser;
}

export interface RegisterRequest {
    name: string;
    email: string;
    password: string;
    phone?: string;
    dateOfBirth?: string;
    gender?: Gender;
    address?: string;
}

export interface LoginRequest {
    email: string;
    password: string;
}

export interface Doctor {
    _id: string;
    name: string;
    specialty: string;
    phone?: string;
    address?: string;
}

export interface CreateDoctorRequest {
    name: string;
    email: string;
    password: string;
    specialty: string;
    phone?: string;
    address?: string;
}

export interface Patient {
    _id: string;
    patientCode?: string;
    name: string;
    email: string;
    role: 'patient';
    phone?: string;
    dateOfBirth?: string;
    gender?: Gender;
    address?: string;
}

export type UpdatePatientRequest = Partial<
    Pick<
        Patient,
        'name' | 'email' | 'phone' | 'dateOfBirth' | 'gender' | 'address'
    >
>;

export interface CreateAppointmentRequest {
    doctorId: string;
    scheduledAt: string;
    reason: string;
}

export interface Appointment {
    _id: string;
    patientId:
        | string
        | Pick<Patient, '_id' | 'patientCode' | 'name' | 'phone'>;
    doctorId: string | Pick<Doctor, '_id' | 'name' | 'specialty'>;
    scheduledAt: string;
    reason: string;
    status: AppointmentStatus;
}

export interface CreateMedicalRecordRequest {
    appointmentId: string;
    diagnosis: string;
    prescription?: string;
    notes?: string;
}

export interface MedicalRecord {
    _id: string;
    appointmentId:
        | string
        | Pick<Appointment, '_id' | 'scheduledAt' | 'reason'>;
    patientId: string | Pick<Patient, '_id' | 'patientCode' | 'name'>;
    doctorId: string | Pick<Doctor, '_id' | 'name' | 'specialty'>;
    diagnosis: string;
    prescription?: string;
    notes?: string;
    createdAt?: string;
    updatedAt?: string;
}
