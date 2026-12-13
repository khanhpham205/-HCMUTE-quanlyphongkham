import { apiClient, unwrapResponse } from '@/lib/api-client';
import type {
    ApiResponse,
    CreateDoctorRequest,
    Doctor,
    PublicUser,
} from '@/types/api';

export const doctorsService = {
    async list(): Promise<Doctor[]> {
        return unwrapResponse(
            await apiClient.get<ApiResponse<Doctor[]>>('/doctors'),
        );
    },

    async create(request: CreateDoctorRequest): Promise<PublicUser> {
        return unwrapResponse(
            await apiClient.post<ApiResponse<PublicUser>>(
                '/doctors',
                request,
            ),
        );
    },
};
