# Hướng dẫn làm việc với CampusBeat

- Đọc `README.md` và phần liên quan trong `docs/report/` trước khi triển khai. Nguồn đặc tả là `docs/report/report.tex` và các chương trong `docs/report/chapters/`. Dùng ảnh S01–S14 trong `docs/report/graphics/ui/` để đối chiếu giao diện. Tài liệu trong `docs/archive/` phục vụ tra cứu lịch sử.
- Đặt mã React Native, TypeScript và Expo trong `mobile/`. Đặt cấu hình Supabase, migration, seed và Edge Functions trong `supabase/`. Kiểm tra thay đổi ứng dụng trên Android Studio Emulator theo tiêu chí nghiệm thu của đặc tả.
- Giữ đúng quyền truy cập của khách, người dùng và quản trị viên. Kiểm tra quyền ở backend cho thao tác ghi. Thư viện chỉ đọc và ghi dữ liệu của tài khoản đang đăng nhập.
- Lưu khóa riêng của nhà cung cấp và Supabase service role ở phía máy chủ. Khi cần mô tả biến môi trường, thêm tên biến và giá trị mẫu vào tệp `.env.example`.
- Tái sử dụng mã và thành phần có sẵn khi triển khai. Giữ thay đổi trong phạm vi nhánh và chạy các lệnh kiểm tra tương ứng sau khi công cụ phát triển được thiết lập.
- Khi sửa đặc tả, cập nhật nguồn LaTeX và biên dịch từ `docs/report/`. Kiểm tra lại mục lục, số hình và các trang đã thay đổi trước khi cập nhật `docs/report/report.pdf`.
