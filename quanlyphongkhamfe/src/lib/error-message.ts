import { isAxiosError } from 'axios';

export function getErrorMessage(error: unknown): string {
    if (isAxiosError<{ message?: string | string[] }>(error)) {
        const message = error.response?.data?.message;
        if (Array.isArray(message)) return message.join(', ');
        if (message) return message;
    }

    if (error instanceof Error) return error.message;
    return 'Đã xảy ra lỗi. Vui lòng thử lại.';
}
