import { apiClient, unwrapResponse } from '@/lib/api-client';
import type {
    ApiResponse,
    CreateMedicalRecordRequest,
    MedicalRecord,
} from '@/types/api';

export const medicalRecordsService = {
    async create(request: CreateMedicalRecordRequest): Promise<MedicalRecord> {
        return unwrapResponse(
            await apiClient.post<ApiResponse<MedicalRecord>>(
                '/medical-records',
                request,
            ),
        );
    },

    async list(): Promise<MedicalRecord[]> {
        return unwrapResponse(
            await apiClient.get<ApiResponse<MedicalRecord[]>>(
                '/medical-records',
            ),
        );
    },
};
