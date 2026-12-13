import axios, { type AxiosResponse } from 'axios';
import { useAuthStore } from '@/store/auth-store';
import type { ApiEnvelope, ApiResponse } from '@/types/api';

export const apiClient = axios.create({
    baseURL: process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:8080',
    headers: {
        'Content-Type': 'application/json',
    },
});

function isApiEnvelope<T>(
    payload: ApiResponse<T>,
): payload is ApiEnvelope<T> {
    return (
        typeof payload === 'object' &&
        payload !== null &&
        'data' in payload
    );
}

apiClient.interceptors.request.use((config) => {
    const accessToken = useAuthStore.getState().accessToken;
    if (accessToken) {
        config.headers.Authorization = `Bearer ${accessToken}`;
    }
    return config;
});

export function unwrapResponse<T>(
    response: AxiosResponse<ApiResponse<T>>,
): T {
    const payload = response.data;
    if (payload === null || payload === undefined) {
        throw new Error('API returned an empty response.');
    }
    return isApiEnvelope(payload) ? payload.data : payload;
}
