import { apiClient, unwrapResponse } from '@/lib/api-client';
import type {
    ApiResponse,
    Patient,
    PublicUser,
    RegisterRequest,
    UpdatePatientRequest,
} from '@/types/api';

export const patientsService = {
    async getProfile(): Promise<Patient> {
        return unwrapResponse(
            await apiClient.get<ApiResponse<Patient>>('/patients/me'),
        );
    },

    async list(): Promise<Patient[]> {
        return unwrapResponse(
            await apiClient.get<ApiResponse<Patient[]>>('/patients'),
        );
    },

    async create(request: RegisterRequest): Promise<PublicUser> {
        return unwrapResponse(
            await apiClient.post<ApiResponse<PublicUser>>(
                '/patients',
                request,
            ),
        );
    },

    async update(id: string, request: UpdatePatientRequest): Promise<Patient> {
        return unwrapResponse(
            await apiClient.patch<ApiResponse<Patient>>(
                `/patients/${id}`,
                request,
            ),
        );
    },
};
