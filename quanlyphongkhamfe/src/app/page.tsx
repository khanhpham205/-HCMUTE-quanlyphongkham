'use client';

import { useEffect, useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { authService } from '@/services/auth.service';
import { getErrorMessage } from '@/lib/error-message';
import { useAuthStore } from '@/store/auth-store';
import type { Gender, RegisterRequest } from '@/types/api';

type AuthMode = 'login' | 'register';

function Field({
    label,
    name,
    type = 'text',
    required = false,
    autoComplete,
}: {
    label: string;
    name: string;
    type?: string;
    required?: boolean;
    autoComplete?: string;
}) {
    return (
        <label className="grid gap-1.5 text-sm font-semibold text-slate-700">
            {label}
            <input
                className="h-11 rounded-xl border border-slate-200 bg-white px-3.5 font-normal outline-none transition focus:border-teal-700 focus:ring-4 focus:ring-teal-700/10"
                name={name}
                type={type}
                required={required}
                autoComplete={autoComplete}
            />
        </label>
    );
}

export default function Home() {
    const router = useRouter();
    const accessToken = useAuthStore((state) => state.accessToken);
    const user = useAuthStore((state) => state.user);
    const [mode, setMode] = useState<AuthMode>('login');
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState('');

    useEffect(() => {
        if (accessToken && user) router.replace('/dashboard');
    }, [accessToken, router, user]);

    async function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        setBusy(true);
        setError('');

        const values = new FormData(event.currentTarget);
        const value = (key: string) => String(values.get(key) ?? '').trim();

        try {
            if (mode === 'login') {
                await authService.login({
                    email: value('email'),
                    password: value('password'),
                });
            } else {
                const genderValue = value('gender');
                const gender: Gender | undefined =
                    genderValue === 'male' ||
                    genderValue === 'female' ||
                    genderValue === 'other'
                        ? genderValue
                        : undefined;
                const request: RegisterRequest = {
                    name: value('name'),
                    email: value('email'),
                    password: value('password'),
                    ...(value('phone') ? { phone: value('phone') } : {}),
                    ...(value('dateOfBirth')
                        ? { dateOfBirth: value('dateOfBirth') }
                        : {}),
                    ...(gender ? { gender } : {}),
                    ...(value('address') ? { address: value('address') } : {}),
                };
                await authService.register(request);
            }

            router.push('/dashboard');
        } catch (submitError) {
            setError(getErrorMessage(submitError));
        } finally {
            setBusy(false);
        }
    }

    return (
        <main className="min-h-screen bg-[#f4f7f8] px-4 py-8 sm:px-8">
            <div className="mx-auto grid min-h-[calc(100vh-4rem)] max-w-6xl overflow-hidden rounded-[2rem] bg-white shadow-[0_24px_80px_-32px_rgba(15,61,55,0.28)] lg:grid-cols-[1.05fr_0.95fr]">
                <section className="relative hidden flex-col justify-between overflow-hidden bg-[#123b36] p-12 text-white lg:flex">
                    <div className="absolute -right-32 -top-32 h-96 w-96 rounded-full border border-white/10" />
                    <div className="absolute -bottom-48 -left-20 h-[30rem] w-[30rem] rounded-full border border-white/10" />
                    <div className="relative flex items-center gap-3">
                        <div className="grid h-11 w-11 place-items-center rounded-2xl bg-[#b9e3ce] text-2xl font-bold text-[#123b36]">
                            +
                        </div>
                        <div>
                            <p className="font-bold tracking-wide">
                                AN TÂM CLINIC
                            </p>
                            <p className="text-xs text-white/65">
                                Chăm sóc sức khỏe tận tâm
                            </p>
                        </div>
                    </div>

                    <div className="relative max-w-md">
                        <p className="mb-4 text-sm font-semibold uppercase tracking-[0.2em] text-[#b9e3ce]">
                            Phòng khám của bạn
                        </p>
                        <h1 className="text-5xl font-semibold leading-[1.12] tracking-tight">
                            Chăm sóc tốt hơn, bắt đầu từ hôm nay.
                        </h1>
                        <p className="mt-6 text-base leading-7 text-white/70">
                            Đặt lịch khám, theo dõi lịch hẹn và xem hồ sơ khám
                            của bạn trong một nơi.
                        </p>
                    </div>

                    <div className="relative flex items-center justify-between border-t border-white/15 pt-5 text-xs text-white/60">
                        <span>Quản lý phòng khám An Tâm</span>
                        <span>© 2026</span>
                    </div>
                </section>

                <section className="flex items-center justify-center px-5 py-10 sm:px-10 lg:px-14">
                    <div className="w-full max-w-md">
                        <div className="mb-8 lg:hidden">
                            <div className="mb-4 grid h-11 w-11 place-items-center rounded-2xl bg-[#123b36] text-2xl font-bold text-white">
                                +
                            </div>
                            <p className="font-bold text-[#123b36]">
                                AN TÂM CLINIC
                            </p>
                        </div>

                        <p className="text-sm font-semibold uppercase tracking-[0.16em] text-teal-800">
                            Chào mừng bạn
                        </p>
                        <h2 className="mt-2 text-3xl font-semibold tracking-tight text-slate-900">
                            {mode === 'login'
                                ? 'Đăng nhập tài khoản'
                                : 'Tạo tài khoản bệnh nhân'}
                        </h2>
                        <p className="mt-2 text-sm leading-6 text-slate-500">
                            {mode === 'login'
                                ? 'Đăng nhập để tiếp tục sử dụng dịch vụ phòng khám.'
                                : 'Tạo tài khoản để đặt lịch và theo dõi hồ sơ khám.'}
                        </p>

                        <div className="mt-7 grid grid-cols-2 rounded-xl bg-slate-100 p-1">
                            <button
                                className={`rounded-lg py-2.5 text-sm font-semibold transition ${
                                    mode === 'login'
                                        ? 'bg-white text-[#123b36] shadow-sm'
                                        : 'text-slate-500 hover:text-slate-800'
                                }`}
                                onClick={() => {
                                    setMode('login');
                                    setError('');
                                }}
                                type="button"
                            >
                                Đăng nhập
                            </button>
                            <button
                                className={`rounded-lg py-2.5 text-sm font-semibold transition ${
                                    mode === 'register'
                                        ? 'bg-white text-[#123b36] shadow-sm'
                                        : 'text-slate-500 hover:text-slate-800'
                                }`}
                                onClick={() => {
                                    setMode('register');
                                    setError('');
                                }}
                                type="button"
                            >
                                Đăng ký
                            </button>
                        </div>

                        <form className="mt-6 grid gap-4" onSubmit={handleSubmit}>
                            {mode === 'register' && (
                                <>
                                    <Field
                                        autoComplete="name"
                                        label="Họ và tên"
                                        name="name"
                                        required
                                    />
                                    <div className="grid gap-4 sm:grid-cols-2">
                                        <Field
                                            autoComplete="tel"
                                            label="Số điện thoại"
                                            name="phone"
                                        />
                                        <Field
                                            label="Ngày sinh"
                                            name="dateOfBirth"
                                            type="date"
                                        />
                                    </div>
                                    <label className="grid gap-1.5 text-sm font-semibold text-slate-700">
                                        Giới tính
                                        <select
                                            className="h-11 rounded-xl border border-slate-200 bg-white px-3.5 font-normal outline-none focus:border-teal-700 focus:ring-4 focus:ring-teal-700/10"
                                            defaultValue=""
                                            name="gender"
                                        >
                                            <option value="">Chọn giới tính</option>
                                            <option value="male">Nam</option>
                                            <option value="female">Nữ</option>
                                            <option value="other">Khác</option>
                                        </select>
                                    </label>
                                    <Field label="Địa chỉ" name="address" />
                                </>
                            )}
                            <Field
                                autoComplete="email"
                                label="Email"
                                name="email"
                                required
                                type="email"
                            />
                            <Field
                                autoComplete={
                                    mode === 'login'
                                        ? 'current-password'
                                        : 'new-password'
                                }
                                label="Mật khẩu"
                                name="password"
                                required
                                type="password"
                            />

                            {mode === 'register' && (
                                <p className="-mt-2 text-xs text-slate-500">
                                    Mật khẩu cần có ít nhất 8 ký tự.
                                </p>
                            )}

                            {error && (
                                <p
                                    className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
                                    role="alert"
                                >
                                    {error}
                                </p>
                            )}

                            <button
                                className="mt-1 flex h-12 items-center justify-center rounded-xl bg-[#123b36] px-5 font-semibold text-white transition hover:bg-[#19534b] disabled:cursor-not-allowed disabled:opacity-60"
                                disabled={busy}
                                type="submit"
                            >
                                {busy
                                    ? 'Đang xử lý...'
                                    : mode === 'login'
                                      ? 'Đăng nhập'
                                      : 'Tạo tài khoản'}
                            </button>
                        </form>

                        <p className="mt-6 text-center text-xs leading-5 text-slate-400">
                            Đăng ký mới sẽ tạo tài khoản bệnh nhân.
                            <br />
                            Tài khoản bác sĩ và lễ tân do quản trị phòng khám
                            cấp.
                        </p>
                    </div>
                </section>
            </div>
        </main>
    );
}
