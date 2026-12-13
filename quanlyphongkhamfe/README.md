This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Kết nối backend

Các lời gọi API nằm trong `src/services`, dùng axios client tại
`src/lib/api-client.ts`. Client mặc định gọi `http://localhost:3000/api`; có thể
ghi đè bằng biến môi trường `NEXT_PUBLIC_API_URL`. JWT sau đăng nhập/đăng ký
được lưu trong Zustand và tự gửi qua header `Authorization: Bearer <token>`.
Service đọc payload từ `response.data` và cũng hỗ trợ response được bọc thêm
`{ data: ... }`.

Trang `/` hỗ trợ đăng nhập và đăng ký bệnh nhân. Sau khi đăng nhập, `/dashboard`
hiển thị chức năng theo vai trò: bệnh nhân đặt/hủy lịch và xem hồ sơ; bác sĩ
xem lịch, bệnh nhân và ghi hồ sơ khám; lễ tân quản lý bệnh nhân, bác sĩ và lịch
hẹn.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
