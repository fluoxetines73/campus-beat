# Hướng dẫn làm việc với CampusBeat

- Đọc `README.md` và phần liên quan trong `docs/report/` trước khi triển khai. Nguồn đặc tả là `docs/report/report.tex` và các chương trong `docs/report/chapters/`. Dùng ảnh S01–S14 trong `docs/report/graphics/ui/` để đối chiếu giao diện. Tài liệu trong `docs/archive/` phục vụ tra cứu lịch sử.
- Đặt mã React Native, TypeScript và Expo trong `mobile/`. Đặt cấu hình Supabase, migration, seed và Edge Functions trong `supabase/`. Kiểm tra thay đổi ứng dụng trên Android Studio Emulator theo tiêu chí nghiệm thu của đặc tả.
- Giữ đúng quyền truy cập của khách, người dùng và quản trị viên. Kiểm tra quyền ở backend cho thao tác ghi. Thư viện chỉ đọc và ghi dữ liệu của tài khoản đang đăng nhập.
- Lưu khóa riêng của nhà cung cấp và Supabase service role ở phía máy chủ. Khi cần mô tả biến môi trường, thêm tên biến và giá trị mẫu vào tệp `.env.example`.
- Tái sử dụng mã và thành phần có sẵn khi triển khai. Giữ thay đổi trong phạm vi nhánh và chạy các lệnh kiểm tra tương ứng sau khi công cụ phát triển được thiết lập.
- Khi sửa đặc tả, cập nhật nguồn LaTeX và biên dịch từ `docs/report/`. Kiểm tra lại mục lục, số hình và các trang đã thay đổi trước khi cập nhật `docs/report/report.pdf`.

## Viết và chỉnh sửa báo cáo LaTeX

Đây là báo cáo bài tập lớn môn Phát triển ứng dụng trên thiết bị di động (CO3043) của Trường Đại học Bách khoa – ĐHQG-HCM. CampusBeat là ứng dụng Android dùng React Native, TypeScript, Expo development build và Supabase. Sinh viên có thể xem video YouTube nhúng, nghe nhạc Jamendo, đọc bản tin và lưu nội dung vào Thư viện cá nhân. Quản trị viên quản lý nội dung ngay trong ứng dụng.

Giảng viên hướng dẫn là TS. Phan Trần Minh Khuê. Nhóm 9 gồm Nguyễn Tấn Đạt (2352234), Trần Nguyên Anh (2352069) và Võ Quốc Phong (2352913).

- Viết tiếng Việt có dấu. Dùng câu ngắn, rõ nghĩa và giữ văn phong của các mục hiện có. Tránh các tính từ quảng cáo như “tiên tiến”, “toàn diện”, “vượt trội”.
- Chỉ sửa phần thuộc phạm vi công việc. Giữ nguyên nội dung, thứ tự và định dạng của phần khác. Không định dạng lại các dòng không liên quan. Giữ nguyên nội dung Lời cảm ơn.
- Không tự đặt số liệu, kết quả, phần trăm hay phiên bản. Khi thiếu thông tin, dùng `\DIEN{mô tả thông tin cần điền}`.
- Dùng lại các gói và macro đã khai báo trong phần mở đầu (preamble). Chỉ thêm gói khi cần và nêu lý do trong báo cáo cuối công việc.
- Mỗi phần sau bắt đầu ở một trang mới, theo đúng thứ tự: Bìa → Danh sách thành viên và mức đóng góp → Lời cảm ơn → Tóm tắt → Mục lục → Danh sách hình vẽ → Danh sách bảng → Danh mục từ viết tắt → Mục 1.
- Sau mỗi lần sửa báo cáo, chạy `latexmk -xelatex -interaction=nonstopmode -halt-on-error report.tex` từ `docs/report/` đến khi bản biên dịch ổn định. Kiểm tra PDF không còn dấu `??` và nhật ký biên dịch không có lỗi mới hoặc cảnh báo mới về tham chiếu hay trích dẫn chưa xác định.
- Khi bàn giao, báo cáo ngắn gọn các tệp đã sửa, thay đổi chính, các vị trí còn `\DIEN{...}` và những điểm cần người duyệt.
