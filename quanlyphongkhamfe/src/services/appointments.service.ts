import { apiClient, unwrapResponse } from '@/lib/api-client';
import type {
    ApiResponse,
    Appointment,
    CreateAppointmentRequest,
} from '@/types/api';

export const appointmentsService = {
    async create(request: CreateAppointmentRequest): Promise<Appointment> {
        return unwrapResponse(
            await apiClient.post<ApiResponse<Appointment>>(
                '/appointments',
                request,
            ),
        );
    },

    async list(): Promise<Appointment[]> {
        return unwrapResponse(
            await apiClient.get<ApiResponse<Appointment[]>>('/appointments'),
        );
    },

    async confirm(id: string): Promise<Appointment> {
        return unwrapResponse(
            await apiClient.patch<ApiResponse<Appointment>>(
                `/appointments/${id}/confirm`,
            ),
        );
    },

    async cancel(id: string): Promise<Appointment> {
        return unwrapResponse(
            await apiClient.patch<ApiResponse<Appointment>>(
                `/appointments/${id}/cancel`,
            ),
        );
    },
};
