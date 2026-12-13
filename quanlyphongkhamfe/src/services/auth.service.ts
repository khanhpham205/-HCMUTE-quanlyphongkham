import { apiClient, unwrapResponse } from '@/lib/api-client';
import { useAuthStore } from '@/store/auth-store';
import type {
    ApiResponse,
    LoginRequest,
    LoginResponse,
    RegisterRequest,
} from '@/types/api';

export const authService = {
    async login(request: LoginRequest): Promise<LoginResponse> {
        const response = unwrapResponse(
            await apiClient.post<ApiResponse<LoginResponse>>(
                '/auth/login',
                request,
            ),
        );
        if (!response.accessToken || !response.user) {
            throw new Error('Backend trả về dữ liệu đăng nhập không hợp lệ.');
        }
        useAuthStore.getState().setSession(response.accessToken, response.user);
        return response;
    },

    async register(request: RegisterRequest): Promise<LoginResponse> {
        const response = unwrapResponse(
            await apiClient.post<ApiResponse<LoginResponse>>(
                '/auth/register',
                request,
            ),
        );
        if (!response.accessToken || !response.user) {
            throw new Error('Backend trả về dữ liệu đăng ký không hợp lệ.');
        }
        useAuthStore.getState().setSession(response.accessToken, response.user);
        return response;
    },

    logout(): void {
        useAuthStore.getState().clearAccessToken();
    },
};
