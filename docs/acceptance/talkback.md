# Phiếu kiểm tra TC17 với TalkBack

Tự động hóa không lái được TalkBack: lệnh chạm qua adb đi thẳng vào app, không qua chế độ khám phá bằng chạm. Phiếu này để một người nghe TalkBack đọc thật và ghi kết quả. Mất khoảng 15–20 phút.

Người kiểm tra: ………………  Ngày: ………………  Máy ảo / Android: ………………  Commit: ………………

## Chuẩn bị

1. Chạy app theo [README](../../README.md#cài-đặt-lần-đầu), đã có dữ liệu seed (`npx --yes supabase@3.4.0 db reset`).
2. Bật loa máy tính, vì máy ảo phát tiếng qua loa máy tính.
3. Bật TalkBack: trong máy ảo vào **Settings → Accessibility → TalkBack → Use TalkBack**, hoặc chạy:

   ```sh
   adb shell settings put secure enabled_accessibility_services com.google.android.marvin.talkback/com.google.android.marvin.talkback.TalkBackService
   ```

   Nếu máy ảo không có TalkBack, dùng system image loại **Google Play**.

| Thao tác | Trong cửa sổ máy ảo |
| --- | --- |
| Chọn và nghe một phần tử | Click 1 lần |
| Kích hoạt (bấm) phần tử đang chọn | Double-click, hoặc `Alt + Enter` |
| Sang phần tử kế / quay lại | `Alt + →` / `Alt + ←` |
| Cuộn | `Alt + ↓` / `Alt + ↑` |

Ở mỗi màn, đi lần lượt bằng `Alt + →` từ trên xuống dưới. Ghi **Đạt** nếu TalkBack đọc đúng nội dung và vai trò (ví dụ “… nút”, “… đã chọn”), thứ tự đọc hợp lý và không bỏ sót phần tử bấm được.

## Kiểm tra

| Màn | Cách mở | TalkBack phải đọc được | Kết quả | Ghi chú (đọc sai, bỏ sót, thứ tự lạ) |
| --- | --- | --- | --- | --- |
| S01 Trang chủ | Mở app | Tên từng mục, “Xem tất cả”, tab “Trang chủ / Thư viện / Tài khoản” không lẫn ký tự lạ | ☐ Đạt ☐ Không | |
| S05 Bản tin | Trang chủ → “Xem tất cả” ở mục Bản tin | Ô tìm kiếm, từng chuyên mục kèm trạng thái đã chọn, mỗi bản tin gồm tiêu đề, chuyên mục, ngày | ☐ Đạt ☐ Không | |
| S03 Video | Mở một video | “Trình phát YouTube: <tên video>”, kích hoạt thì video phát hoặc tạm dừng; nút “Lưu video” | ☐ Đạt ☐ Không | |
| S06 Đang phát | Phát một bài nhạc → chạm thanh nhạc phía dưới | “Thu gọn”, “Lưu bài hát”, “Vị trí phát, m:ss trên m:ss”, “Bài trước”, “Phát / Tạm dừng”, “Bài tiếp theo” | ☐ Đạt ☐ Không | |
| S09 Nhập mã | Tài khoản → Đăng ký bằng email bất kỳ | Ô “Mã xác nhận”, “Xác nhận”, “Gửi lại mã sau … giây”, “Hủy”. Nhập sai `111111`: TalkBack **tự đọc** câu báo lỗi | ☐ Đạt ☐ Không | |
| S10 Thư viện | Đăng nhập `u1@campusbeat.test` / `CampusBeat123` → tab Thư viện | Các bộ lọc kèm trạng thái đã chọn, mỗi mục gồm tiêu đề và loại, nút “Bỏ lưu” | ☐ Đạt ☐ Không | |
| S11 Bài đọc | Mở một bản tin | Tiêu đề, chuyên mục, ngày, nội dung, “Xem thông báo gốc”, “Lưu bản tin” | ☐ Đạt ☐ Không | |

## Kết thúc

Tắt TalkBack trước khi dùng máy ảo bình thường:

```sh
adb shell settings put secure enabled_accessibility_services '""'
```

Gửi lại phiếu đã điền, hoặc ghi kết quả vào mục TC17 của [biên bản nghiệm thu](README.md). Ghi mỗi lỗi theo mẫu: *màn, phần tử, TalkBack đọc gì, mong đợi gì*.
