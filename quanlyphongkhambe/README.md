# Quản lý phòng khám

Backend NestJS dùng MongoDB (Mongoose), JWT và RBAC cho bệnh nhân, bác sĩ và
nhân viên lễ tân.

## Chạy ứng dụng

Yêu cầu Node.js và MongoDB đang chạy.

```bash
npm install
MONGODB_URI=mongodb://127.0.0.1:27017/clinic \
JWT_SECRET=replace-with-a-long-random-secret \
npm run start:dev
```

Mặc định API chạy tại `http://localhost:3000/api`. Không dùng JWT secret mặc
định trong môi trường triển khai.
Frontend mặc định được phép gọi API từ `http://localhost:3000`; nếu frontend
chạy ở origin khác, cấu hình `FRONTEND_URL` khi khởi động backend.

Để tạo tài khoản lễ tân ban đầu, cấu hình `RECEPTIONIST_EMAIL` và
`RECEPTIONIST_PASSWORD` khi khởi động. Ứng dụng sẽ tạo tài khoản lễ tân một lần
nếu email chưa tồn tại. Không có API đăng ký công khai cho vai trò nhân viên.
Bác sĩ được lễ tân tạo qua `POST /api/doctors`.

## API

Gửi token sau khi đăng nhập trong header `Authorization: Bearer <accessToken>`.

| Method  | Endpoint                        | Quyền                     | Chức năng                             |
| ------- | ------------------------------- | ------------------------- | ------------------------------------- |
| `POST`  | `/api/auth/register`            | Công khai                 | Đăng ký tài khoản bệnh nhân           |
| `POST`  | `/api/auth/login`               | Công khai                 | Đăng nhập                             |
| `GET`   | `/api/patients/me`              | Bệnh nhân                 | Xem hồ sơ cá nhân                     |
| `GET`   | `/api/patients`                 | Bác sĩ, lễ tân            | Danh sách bệnh nhân                   |
| `POST`  | `/api/patients`                 | Lễ tân                    | Tiếp nhận/đăng ký bệnh nhân           |
| `PATCH` | `/api/patients/:id`             | Lễ tân                    | Cập nhật thông tin bệnh nhân          |
| `GET`   | `/api/doctors`                  | Bệnh nhân, bác sĩ, lễ tân | Danh sách bác sĩ                      |
| `POST`  | `/api/doctors`                  | Lễ tân                    | Tạo tài khoản bác sĩ                  |
| `POST`  | `/api/appointments`             | Bệnh nhân                 | Đăng ký lịch khám                     |
| `GET`   | `/api/appointments`             | Bệnh nhân, bác sĩ, lễ tân | Xem lịch theo quyền                   |
| `PATCH` | `/api/appointments/:id/confirm` | Lễ tân                    | Xác nhận lịch                         |
| `PATCH` | `/api/appointments/:id/cancel`  | Bệnh nhân, lễ tân         | Hủy lịch                              |
| `POST`  | `/api/medical-records`          | Bác sĩ                    | Ghi kết quả khám cho lịch đã xác nhận |
| `GET`   | `/api/medical-records`          | Bệnh nhân, bác sĩ         | Xem lịch sử khám theo quyền           |

Vai trò chỉ được kiểm soát ở backend; đăng ký công khai luôn tạo bệnh nhân.
Lịch khám lưu trạng thái `pending`, `confirmed`, `cancelled` hoặc `completed`.
Lịch hẹn được tính theo khung 30 phút; không thể tạo lịch trùng khung giờ cho
cùng bác sĩ hoặc bệnh nhân nếu lịch trước đang chờ xác nhận/đã xác nhận.
