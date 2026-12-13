'use client';

import {
    useCallback,
    useEffect,
    useState,
    type FormEvent,
    type ReactNode,
} from 'react';
import { useRouter } from 'next/navigation';
import { appointmentsService } from '@/services/appointments.service';
import { authService } from '@/services/auth.service';
import { doctorsService } from '@/services/doctors.service';
import { medicalRecordsService } from '@/services/medical-records.service';
import { patientsService } from '@/services/patients.service';
import { getErrorMessage } from '@/lib/error-message';
import { useAuthStore } from '@/store/auth-store';
import type {
    Appointment,
    AppointmentStatus,
    Doctor,
    MedicalRecord,
    Patient,
    PublicUser,
    RegisterRequest,
    UpdatePatientRequest,
    UserRole,
} from '@/types/api';

interface DashboardData {
    doctors: Doctor[];
    patients: Patient[];
    appointments: Appointment[];
    medicalRecords: MedicalRecord[];
    profile: Patient | null;
}

const initialData: DashboardData = {
    doctors: [],
    patients: [],
    appointments: [],
    medicalRecords: [],
    profile: null,
};

async function fetchDashboardData(user: PublicUser): Promise<DashboardData> {
    if (user.role === 'patient') {
        const [doctors, appointments, profile, medicalRecords] =
            await Promise.all([
                doctorsService.list(),
                appointmentsService.list(),
                patientsService.getProfile(),
                medicalRecordsService.list(),
            ]);
        return {
            doctors,
            appointments,
            profile,
            medicalRecords,
            patients: [],
        };
    }

    if (user.role === 'doctor') {
        const [doctors, appointments, patients, medicalRecords] =
            await Promise.all([
                doctorsService.list(),
                appointmentsService.list(),
                patientsService.list(),
                medicalRecordsService.list(),
            ]);
        return {
            doctors,
            appointments,
            patients,
            medicalRecords,
            profile: null,
        };
    }

    const [doctors, appointments, patients] = await Promise.all([
        doctorsService.list(),
        appointmentsService.list(),
        patientsService.list(),
    ]);
    return {
        doctors,
        appointments,
        patients,
        medicalRecords: [],
        profile: null,
    };
}

function roleLabel(role: UserRole): string {
    if (role === 'patient') return 'Bệnh nhân';
    if (role === 'doctor') return 'Bác sĩ';
    return 'Lễ tân';
}

function statusLabel(status: AppointmentStatus): string {
    const labels: Record<AppointmentStatus, string> = {
        pending: 'Chờ xác nhận',
        confirmed: 'Đã xác nhận',
        cancelled: 'Đã hủy',
        completed: 'Đã khám',
    };
    return labels[status];
}

function formatDate(value: string): string {
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return value;
    return new Intl.DateTimeFormat('vi-VN', {
        dateStyle: 'medium',
        timeStyle: 'short',
    }).format(date);
}

function relationName(value: string | { name?: string }): string {
    return typeof value === 'string' ? value : value.name ?? '—';
}

function Section({
    id,
    title,
    description,
    children,
}: {
    id?: string;
    title: string;
    description?: string;
    children: ReactNode;
}) {
    return (
        <section
            className="scroll-mt-24 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm sm:p-6"
            id={id}
        >
            <div className="mb-5">
                <h2 className="text-lg font-bold text-slate-900">{title}</h2>
                {description && (
                    <p className="mt-1 text-sm leading-6 text-slate-500">
                        {description}
                    </p>
                )}
            </div>
            {children}
        </section>
    );
}

function Input({
    label,
    name,
    type = 'text',
    required = false,
    defaultValue,
    placeholder,
    step,
}: {
    label: string;
    name: string;
    type?: string;
    required?: boolean;
    defaultValue?: string;
    placeholder?: string;
    step?: number;
}) {
    return (
        <label className="grid gap-1.5 text-sm font-medium text-slate-700">
            {label}
            <input
                className="h-10 min-w-0 rounded-lg border border-slate-200 bg-white px-3 text-sm outline-none transition focus:border-teal-700 focus:ring-4 focus:ring-teal-700/10"
                defaultValue={defaultValue}
                name={name}
                placeholder={placeholder}
                required={required}
                step={step}
                type={type}
            />
        </label>
    );
}

function StatusBadge({ status }: { status: AppointmentStatus }) {
    const color: Record<AppointmentStatus, string> = {
        pending: 'bg-amber-50 text-amber-800',
        confirmed: 'bg-blue-50 text-blue-800',
        cancelled: 'bg-slate-100 text-slate-600',
        completed: 'bg-emerald-50 text-emerald-800',
    };
    return (
        <span
            className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${color[status]}`}
        >
            {statusLabel(status)}
        </span>
    );
}

export default function DashboardPage() {
    const router = useRouter();
    const accessToken = useAuthStore((state) => state.accessToken);
    const user = useAuthStore((state) => state.user);
    const [data, setData] = useState<DashboardData>(initialData);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState('');
    const [notice, setNotice] = useState('');

    const loadDashboard = useCallback(async (): Promise<boolean> => {
        if (!user) return false;

        try {
            const nextData = await fetchDashboardData(user);
            setData(nextData);
            setError('');
            return true;
        } catch (loadError) {
            setError(getErrorMessage(loadError));
            return false;
        } finally {
            setLoading(false);
        }
    }, [user]);

    useEffect(() => {
        if (accessToken && user) {
            const activeUser = user;
            let active = true;
            async function loadInitialData() {
                try {
                    const nextData = await fetchDashboardData(activeUser);
                    if (active) {
                        setData(nextData);
                        setError('');
                    }
                } catch (loadError) {
                    if (active) setError(getErrorMessage(loadError));
                } finally {
                    if (active) setLoading(false);
                }
            }
            void loadInitialData();
            return () => {
                active = false;
            };
        } else {
            router.replace('/');
        }
    }, [accessToken, router, user]);

    async function perform(
        action: () => Promise<unknown>,
        successMessage: string,
    ) {
        setSaving(true);
        setError('');
        setNotice('');
        try {
            await action();
            const refreshed = await loadDashboard();
            setNotice(
                refreshed
                    ? successMessage
                    : `${successMessage} Dữ liệu mới nhất chưa tải được.`,
            );
        } catch (actionError) {
            setError(getErrorMessage(actionError));
        } finally {
            setSaving(false);
        }
    }

    function handleLogout() {
        authService.logout();
        router.replace('/');
    }

    async function handleBookAppointment(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        const form = event.currentTarget;
        const values = new FormData(form);
        const scheduledAt = String(values.get('scheduledAt') ?? '');
        await perform(
            async () => {
                await appointmentsService.create({
                    doctorId: String(values.get('doctorId') ?? ''),
                    scheduledAt: new Date(scheduledAt).toISOString(),
                    reason: String(values.get('reason') ?? '').trim(),
                });
                form.reset();
            },
            'Đã gửi yêu cầu đặt lịch.',
        );
    }

    async function handleCreatePatient(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        const form = event.currentTarget;
        const values = new FormData(form);
        const value = (key: string) => String(values.get(key) ?? '').trim();
        const request: RegisterRequest = {
            name: value('name'),
            email: value('email'),
            password: value('password'),
            ...(value('phone') ? { phone: value('phone') } : {}),
            ...(value('address') ? { address: value('address') } : {}),
        };
        await perform(async () => {
            await patientsService.create(request);
            form.reset();
        }, 'Đã tạo hồ sơ bệnh nhân.');
    }

    async function handleCreateDoctor(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        const form = event.currentTarget;
        const values = new FormData(form);
        const value = (key: string) => String(values.get(key) ?? '').trim();
        await perform(async () => {
            await doctorsService.create({
                name: value('name'),
                email: value('email'),
                password: value('password'),
                specialty: value('specialty'),
                ...(value('phone') ? { phone: value('phone') } : {}),
                ...(value('address') ? { address: value('address') } : {}),
            });
            form.reset();
        }, 'Đã tạo tài khoản bác sĩ.');
    }

    async function handleUpdatePatient(
        event: FormEvent<HTMLFormElement>,
        patientId: string,
    ) {
        event.preventDefault();
        const form = event.currentTarget;
        const values = new FormData(form);
        const request: UpdatePatientRequest = {
            name: String(values.get('name') ?? '').trim(),
            email: String(values.get('email') ?? '').trim(),
            phone: String(values.get('phone') ?? '').trim(),
        };
        await perform(
            () => patientsService.update(patientId, request),
            'Đã cập nhật thông tin bệnh nhân.',
        );
    }

    async function handleCreateMedicalRecord(
        event: FormEvent<HTMLFormElement>,
    ) {
        event.preventDefault();
        const form = event.currentTarget;
        const values = new FormData(form);
        await perform(async () => {
            await medicalRecordsService.create({
                appointmentId: String(values.get('appointmentId') ?? ''),
                diagnosis: String(values.get('diagnosis') ?? '').trim(),
                ...(String(values.get('prescription') ?? '').trim()
                    ? {
                          prescription: String(
                              values.get('prescription') ?? '',
                          ).trim(),
                      }
                    : {}),
                ...(String(values.get('notes') ?? '').trim()
                    ? { notes: String(values.get('notes') ?? '').trim() }
                    : {}),
            });
            form.reset();
        }, 'Đã lưu hồ sơ khám.');
    }

    if (!accessToken || !user) {
        return (
            <main className="grid min-h-screen place-items-center text-sm text-slate-500">
                Đang mở phòng khám...
            </main>
        );
    }

    const isPatient = user.role === 'patient';
    const isDoctor = user.role === 'doctor';
    const isReceptionist = user.role === 'receptionist';
    const confirmedAppointments = data.appointments.filter(
        (appointment) => appointment.status === 'confirmed',
    );

    return (
        <main className="min-h-screen bg-[#f4f7f8]">
            <header className="sticky top-0 z-10 border-b border-slate-200 bg-white/95 backdrop-blur">
                <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-8">
                    <a className="flex items-center gap-3" href="#top">
                        <span className="grid h-10 w-10 place-items-center rounded-xl bg-[#123b36] text-xl font-bold text-white">
                            +
                        </span>
                        <span>
                            <span className="block text-sm font-bold tracking-wide text-[#123b36]">
                                AN TÂM CLINIC
                            </span>
                            <span className="block text-xs text-slate-500">
                                Hệ thống quản lý phòng khám
                            </span>
                        </span>
                    </a>
                    <div className="flex items-center gap-3">
                        <div className="hidden text-right sm:block">
                            <p className="text-sm font-semibold text-slate-800">
                                {user.name}
                            </p>
                            <p className="text-xs text-slate-500">
                                {roleLabel(user.role)}
                            </p>
                        </div>
                        <button
                            className="rounded-lg border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
                            onClick={handleLogout}
                            type="button"
                        >
                            Đăng xuất
                        </button>
                    </div>
                </div>
            </header>

            <div className="mx-auto max-w-7xl px-4 py-8 sm:px-8">
                <section
                    className="mb-7 overflow-hidden rounded-3xl bg-[#123b36] px-6 py-7 text-white sm:px-9 sm:py-9"
                    id="top"
                >
                    <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
                        <div>
                            <p className="text-sm font-semibold text-[#b9e3ce]">
                                {roleLabel(user.role)} · An Tâm Clinic
                            </p>
                            <h1 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">
                                Xin chào, {user.name}
                            </h1>
                            <p className="mt-2 max-w-xl text-sm leading-6 text-white/70">
                                {isPatient
                                    ? 'Theo dõi lịch khám và thông tin chăm sóc sức khỏe của bạn.'
                                    : isDoctor
                                      ? 'Theo dõi lịch hẹn, bệnh nhân và cập nhật kết quả khám.'
                                      : 'Quản lý bệnh nhân, bác sĩ và lịch hẹn tại phòng khám.'}
                            </p>
                        </div>
                        <div className="flex gap-3">
                            <div className="rounded-2xl bg-white/10 px-4 py-3">
                                <p className="text-2xl font-bold">
                                    {data.appointments.length}
                                </p>
                                <p className="text-xs text-white/70">
                                    Lịch khám
                                </p>
                            </div>
                            {(isDoctor || isReceptionist) && (
                                <div className="rounded-2xl bg-white/10 px-4 py-3">
                                    <p className="text-2xl font-bold">
                                        {data.patients.length}
                                    </p>
                                    <p className="text-xs text-white/70">
                                        Bệnh nhân
                                    </p>
                                </div>
                            )}
                        </div>
                    </div>
                </section>

                <nav className="mb-6 flex gap-2 overflow-x-auto pb-1 text-sm">
                    <a
                        className="whitespace-nowrap rounded-full bg-white px-4 py-2 font-semibold text-slate-700 shadow-sm hover:text-teal-800"
                        href="#appointments"
                    >
                        Lịch khám
                    </a>
                    {isPatient && (
                        <a
                            className="whitespace-nowrap rounded-full bg-white px-4 py-2 font-semibold text-slate-700 shadow-sm hover:text-teal-800"
                            href="#doctors"
                        >
                            Bác sĩ
                        </a>
                    )}
                    {(isDoctor || isReceptionist) && (
                        <a
                            className="whitespace-nowrap rounded-full bg-white px-4 py-2 font-semibold text-slate-700 shadow-sm hover:text-teal-800"
                            href="#patients"
                        >
                            Bệnh nhân
                        </a>
                    )}
                    {isDoctor && (
                        <a
                            className="whitespace-nowrap rounded-full bg-white px-4 py-2 font-semibold text-slate-700 shadow-sm hover:text-teal-800"
                            href="#records"
                        >
                            Hồ sơ khám
                        </a>
                    )}
                </nav>

                {error && (
                    <div
                        className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
                        role="alert"
                    >
                        <span>{error}</span>
                        <button
                            className="font-semibold underline"
                            onClick={() => void loadDashboard()}
                            type="button"
                        >
                            Tải lại
                        </button>
                    </div>
                )}
                {notice && (
                    <p
                        className="mb-4 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800"
                        role="status"
                    >
                        {notice}
                    </p>
                )}

                {loading ? (
                    <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
                        Đang tải dữ liệu...
                    </div>
                ) : (
                    <div className="grid items-start gap-5 lg:grid-cols-2">
                        {isPatient && data.profile && (
                            <Section
                                description="Thông tin tài khoản bệnh nhân của bạn."
                                title="Hồ sơ cá nhân"
                            >
                                <div className="grid gap-3 sm:grid-cols-2">
                                    <Info label="Họ và tên" value={data.profile.name} />
                                    <Info label="Mã bệnh nhân" value={data.profile.patientCode ?? '—'} />
                                    <Info label="Email" value={data.profile.email} />
                                    <Info label="Điện thoại" value={data.profile.phone ?? '—'} />
                                </div>
                            </Section>
                        )}

                        {isPatient && (
                            <Section
                                description="Mỗi lịch khám tính 30 phút. Không thể đặt trùng giờ với lịch đang chờ hoặc đã xác nhận."
                                title="Đặt lịch khám"
                            >
                                <form
                                    className="grid gap-3"
                                    onSubmit={handleBookAppointment}
                                >
                                    <label className="grid gap-1.5 text-sm font-medium text-slate-700">
                                        Bác sĩ
                                        <select
                                            className="h-10 rounded-lg border border-slate-200 bg-white px-3 text-sm outline-none focus:border-teal-700 focus:ring-4 focus:ring-teal-700/10"
                                            name="doctorId"
                                            required
                                        >
                                            <option value="">
                                                Chọn bác sĩ
                                            </option>
                                            {data.doctors.map((doctor) => (
                                                <option
                                                    key={doctor._id}
                                                    value={doctor._id}
                                                >
                                                    {doctor.name} ·{' '}
                                                    {doctor.specialty}
                                                </option>
                                            ))}
                                        </select>
                                    </label>
                                    <Input
                                        label="Ngày và giờ khám"
                                        name="scheduledAt"
                                        required
                                        step={1800}
                                        type="datetime-local"
                                    />
                                    <label className="grid gap-1.5 text-sm font-medium text-slate-700">
                                        Lý do khám
                                        <textarea
                                            className="min-h-20 rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-teal-700 focus:ring-4 focus:ring-teal-700/10"
                                            name="reason"
                                            required
                                        />
                                    </label>
                                    <button
                                        className="h-10 rounded-lg bg-[#123b36] px-4 text-sm font-semibold text-white hover:bg-[#19534b] disabled:opacity-60"
                                        disabled={saving || !data.doctors.length}
                                        type="submit"
                                    >
                                        Gửi yêu cầu đặt lịch
                                    </button>
                                </form>
                            </Section>
                        )}

                        {(isDoctor || isReceptionist) && (
                            <Section
                                description={
                                    isDoctor
                                        ? 'Danh sách bệnh nhân có lịch sử dụng phòng khám.'
                                        : 'Tiếp nhận bệnh nhân mới và cập nhật thông tin liên hệ.'
                                }
                                id="patients"
                                title={`Bệnh nhân (${data.patients.length})`}
                            >
                                {isReceptionist && (
                                    <form
                                        className="mb-5 grid gap-3 rounded-xl bg-slate-50 p-4 sm:grid-cols-2"
                                        onSubmit={handleCreatePatient}
                                    >
                                        <Input
                                            label="Họ và tên"
                                            name="name"
                                            required
                                        />
                                        <Input
                                            label="Email"
                                            name="email"
                                            required
                                            type="email"
                                        />
                                        <Input
                                            label="Mật khẩu tạm thời"
                                            name="password"
                                            required
                                            type="password"
                                        />
                                        <Input
                                            label="Điện thoại"
                                            name="phone"
                                        />
                                        <div className="sm:col-span-2">
                                            <Input
                                                label="Địa chỉ"
                                                name="address"
                                            />
                                        </div>
                                        <button
                                            className="h-10 rounded-lg bg-[#123b36] px-4 text-sm font-semibold text-white hover:bg-[#19534b] disabled:opacity-60 sm:col-span-2"
                                            disabled={saving}
                                            type="submit"
                                        >
                                            Thêm bệnh nhân
                                        </button>
                                    </form>
                                )}
                                {data.patients.length === 0 ? (
                                    <Empty text="Chưa có bệnh nhân." />
                                ) : (
                                    <div className="grid gap-3">
                                        {data.patients.map((patient) => (
                                            <div
                                                className="rounded-xl border border-slate-100 p-4"
                                                key={patient._id}
                                            >
                                                <div className="mb-3 flex items-start justify-between gap-3">
                                                    <div>
                                                        <p className="font-semibold text-slate-800">
                                                            {patient.name}
                                                        </p>
                                                        <p className="mt-1 text-xs text-slate-500">
                                                            {patient.patientCode ??
                                                                'Chưa có mã'}{' '}
                                                            ·{' '}
                                                            {patient.email}
                                                        </p>
                                                    </div>
                                                    <span className="text-xs text-slate-500">
                                                        {patient.phone ?? '—'}
                                                    </span>
                                                </div>
                                                {isReceptionist && (
                                                    <form
                                                        className="grid gap-2 border-t border-slate-100 pt-3 sm:grid-cols-[1fr_1fr_1fr_auto]"
                                                        onSubmit={(event) =>
                                                            void handleUpdatePatient(
                                                                event,
                                                                patient._id,
                                                            )
                                                        }
                                                    >
                                                        <input
                                                            aria-label="Họ và tên"
                                                            className="h-9 min-w-0 rounded-lg border border-slate-200 px-2.5 text-sm"
                                                            defaultValue={
                                                                patient.name
                                                            }
                                                            name="name"
                                                        />
                                                        <input
                                                            aria-label="Email"
                                                            className="h-9 min-w-0 rounded-lg border border-slate-200 px-2.5 text-sm"
                                                            defaultValue={
                                                                patient.email
                                                            }
                                                            name="email"
                                                            type="email"
                                                        />
                                                        <input
                                                            aria-label="Điện thoại"
                                                            className="h-9 min-w-0 rounded-lg border border-slate-200 px-2.5 text-sm"
                                                            defaultValue={
                                                                patient.phone ??
                                                                ''
                                                            }
                                                            name="phone"
                                                        />
                                                        <button
                                                            className="h-9 rounded-lg border border-slate-200 px-3 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-60"
                                                            disabled={saving}
                                                            type="submit"
                                                        >
                                                            Lưu
                                                        </button>
                                                    </form>
                                                )}
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </Section>
                        )}

                        {isReceptionist && (
                            <Section
                                description="Tạo tài khoản bác sĩ và xem danh sách đang hoạt động."
                                id="doctors"
                                title={`Bác sĩ (${data.doctors.length})`}
                            >
                                <form
                                    className="mb-5 grid gap-3 rounded-xl bg-slate-50 p-4 sm:grid-cols-2"
                                    onSubmit={handleCreateDoctor}
                                >
                                    <Input
                                        label="Họ và tên"
                                        name="name"
                                        required
                                    />
                                    <Input
                                        label="Chuyên khoa"
                                        name="specialty"
                                        required
                                    />
                                    <Input
                                        label="Email"
                                        name="email"
                                        required
                                        type="email"
                                    />
                                    <Input
                                        label="Mật khẩu"
                                        name="password"
                                        required
                                        type="password"
                                    />
                                    <Input label="Điện thoại" name="phone" />
                                    <Input label="Địa chỉ" name="address" />
                                    <button
                                        className="h-10 rounded-lg bg-[#123b36] px-4 text-sm font-semibold text-white hover:bg-[#19534b] disabled:opacity-60 sm:col-span-2"
                                        disabled={saving}
                                        type="submit"
                                    >
                                        Tạo tài khoản bác sĩ
                                    </button>
                                </form>
                                <DoctorList doctors={data.doctors} />
                            </Section>
                        )}

                        {isPatient && (
                            <Section
                                description="Bác sĩ đang tiếp nhận lịch khám."
                                id="doctors"
                                title={`Danh sách bác sĩ (${data.doctors.length})`}
                            >
                                <DoctorList doctors={data.doctors} />
                            </Section>
                        )}

                        <Section
                            description={
                                isPatient
                                    ? 'Lịch khám của bạn; lịch chờ hoặc đã xác nhận có thể hủy.'
                                    : isDoctor
                                      ? 'Lịch khám của bệnh nhân được phân công cho bạn.'
                                      : 'Xác nhận hoặc hủy lịch theo yêu cầu.'
                            }
                            id="appointments"
                            title={`Lịch khám (${data.appointments.length})`}
                        >
                            {data.appointments.length === 0 ? (
                                <Empty text="Chưa có lịch khám." />
                            ) : (
                                <div className="grid gap-3">
                                    {data.appointments.map((appointment) => (
                                        <AppointmentCard
                                            appointment={appointment}
                                            key={appointment._id}
                                            onCancel={() =>
                                                void perform(
                                                    () =>
                                                        appointmentsService.cancel(
                                                            appointment._id,
                                                        ),
                                                    'Đã hủy lịch khám.',
                                                )
                                            }
                                            onConfirm={() =>
                                                void perform(
                                                    () =>
                                                        appointmentsService.confirm(
                                                            appointment._id,
                                                        ),
                                                    'Đã xác nhận lịch khám.',
                                                )
                                            }
                                            role={user.role}
                                            saving={saving}
                                        />
                                    ))}
                                </div>
                            )}
                        </Section>

                        {isDoctor && (
                            <Section
                                description="Chỉ có thể ghi kết quả cho lịch đã xác nhận."
                                title="Tạo hồ sơ khám"
                            >
                                {confirmedAppointments.length === 0 ? (
                                    <Empty text="Không có lịch đã xác nhận để ghi kết quả." />
                                ) : (
                                    <form
                                        className="grid gap-3"
                                        onSubmit={handleCreateMedicalRecord}
                                    >
                                        <label className="grid gap-1.5 text-sm font-medium text-slate-700">
                                            Lịch khám
                                            <select
                                                className="h-10 rounded-lg border border-slate-200 bg-white px-3 text-sm"
                                                name="appointmentId"
                                                required
                                            >
                                                {confirmedAppointments.map(
                                                    (appointment) => (
                                                        <option
                                                            key={appointment._id}
                                                            value={
                                                                appointment._id
                                                            }
                                                        >
                                                            {relationName(
                                                                appointment.patientId,
                                                            )}{' '}
                                                            ·{' '}
                                                            {formatDate(
                                                                appointment.scheduledAt,
                                                            )}
                                                        </option>
                                                    ),
                                                )}
                                            </select>
                                        </label>
                                        <label className="grid gap-1.5 text-sm font-medium text-slate-700">
                                            Chẩn đoán
                                            <textarea
                                                className="min-h-20 rounded-lg border border-slate-200 px-3 py-2 text-sm"
                                                name="diagnosis"
                                                required
                                            />
                                        </label>
                                        <label className="grid gap-1.5 text-sm font-medium text-slate-700">
                                            Đơn thuốc
                                            <textarea
                                                className="min-h-16 rounded-lg border border-slate-200 px-3 py-2 text-sm"
                                                name="prescription"
                                            />
                                        </label>
                                        <label className="grid gap-1.5 text-sm font-medium text-slate-700">
                                            Ghi chú
                                            <textarea
                                                className="min-h-16 rounded-lg border border-slate-200 px-3 py-2 text-sm"
                                                name="notes"
                                            />
                                        </label>
                                        <button
                                            className="h-10 rounded-lg bg-[#123b36] px-4 text-sm font-semibold text-white hover:bg-[#19534b] disabled:opacity-60"
                                            disabled={saving}
                                            type="submit"
                                        >
                                            Lưu kết quả khám
                                        </button>
                                    </form>
                                )}
                            </Section>
                        )}

                        {(isDoctor || isPatient) && (
                            <Section
                                description="Thông tin được lưu sau mỗi lần khám."
                                id="records"
                                title={`Hồ sơ khám (${data.medicalRecords.length})`}
                            >
                                {data.medicalRecords.length === 0 ? (
                                    <Empty text="Chưa có hồ sơ khám." />
                                ) : (
                                    <div className="grid gap-3">
                                        {data.medicalRecords.map((record) => (
                                            <article
                                                className="rounded-xl border border-slate-100 p-4"
                                                key={record._id}
                                            >
                                                <div className="flex flex-wrap items-start justify-between gap-2">
                                                    <p className="font-semibold text-slate-800">
                                                        {record.diagnosis}
                                                    </p>
                                                    <span className="text-xs text-slate-500">
                                                        {record.createdAt
                                                            ? formatDate(
                                                                  record.createdAt,
                                                              )
                                                            : ''}
                                                    </span>
                                                </div>
                                                <p className="mt-2 text-sm text-slate-600">
                                                    Bác sĩ:{' '}
                                                    {relationName(
                                                        record.doctorId,
                                                    )}
                                                    {isDoctor && (
                                                        <>
                                                            {' '}
                                                            · Bệnh nhân:{' '}
                                                            {relationName(
                                                                record.patientId,
                                                            )}
                                                        </>
                                                    )}
                                                </p>
                                                {record.prescription && (
                                                    <p className="mt-2 text-sm text-slate-600">
                                                        <strong>Đơn thuốc:</strong>{' '}
                                                        {record.prescription}
                                                    </p>
                                                )}
                                                {record.notes && (
                                                    <p className="mt-1 text-sm text-slate-500">
                                                        {record.notes}
                                                    </p>
                                                )}
                                            </article>
                                        ))}
                                    </div>
                                )}
                            </Section>
                        )}
                    </div>
                )}

                <footer className="py-8 text-center text-xs text-slate-400">
                    An Tâm Clinic · Quản lý phòng khám
                </footer>
            </div>
        </main>
    );
}

function Info({ label, value }: { label: string; value: string }) {
    return (
        <div className="rounded-xl bg-slate-50 px-4 py-3">
            <p className="text-xs text-slate-500">{label}</p>
            <p className="mt-1 break-words text-sm font-semibold text-slate-800">
                {value}
            </p>
        </div>
    );
}

function Empty({ text }: { text: string }) {
    return (
        <p className="rounded-xl bg-slate-50 px-4 py-5 text-center text-sm text-slate-500">
            {text}
        </p>
    );
}

function DoctorList({ doctors }: { doctors: Doctor[] }) {
    if (doctors.length === 0) return <Empty text="Chưa có bác sĩ." />;
    return (
        <div className="grid gap-2 sm:grid-cols-2">
            {doctors.map((doctor) => (
                <div
                    className="rounded-xl border border-slate-100 px-4 py-3"
                    key={doctor._id}
                >
                    <p className="font-semibold text-slate-800">
                        {doctor.name}
                    </p>
                    <p className="mt-1 text-sm text-teal-800">
                        {doctor.specialty}
                    </p>
                    {doctor.phone && (
                        <p className="mt-1 text-xs text-slate-500">
                            {doctor.phone}
                        </p>
                    )}
                </div>
            ))}
        </div>
    );
}

function AppointmentCard({
    appointment,
    role,
    saving,
    onConfirm,
    onCancel,
}: {
    appointment: Appointment;
    role: UserRole;
    saving: boolean;
    onConfirm: () => void;
    onCancel: () => void;
}) {
    const canCancel =
        (role === 'patient' || role === 'receptionist') &&
        (appointment.status === 'pending' ||
            appointment.status === 'confirmed');
    const canConfirm =
        role === 'receptionist' && appointment.status === 'pending';

    return (
        <article className="rounded-xl border border-slate-100 p-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                    <p className="font-semibold text-slate-800">
                        {appointment.reason}
                    </p>
                    <p className="mt-1 text-sm text-slate-500">
                        {formatDate(appointment.scheduledAt)}
                    </p>
                </div>
                <StatusBadge status={appointment.status} />
            </div>
            <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-500">
                <span>
                    Bệnh nhân: {relationName(appointment.patientId)}
                </span>
                <span>Bác sĩ: {relationName(appointment.doctorId)}</span>
            </div>
            {(canConfirm || canCancel) && (
                <div className="mt-4 flex gap-2 border-t border-slate-100 pt-3">
                    {canConfirm && (
                        <button
                            className="rounded-lg bg-teal-800 px-3 py-2 text-xs font-semibold text-white hover:bg-teal-900 disabled:opacity-60"
                            disabled={saving}
                            onClick={onConfirm}
                            type="button"
                        >
                            Xác nhận
                        </button>
                    )}
                    {canCancel && (
                        <button
                            className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50 disabled:opacity-60"
                            disabled={saving}
                            onClick={onCancel}
                            type="button"
                        >
                            Hủy lịch
                        </button>
                    )}
                </div>
            )}
        </article>
    );
}
