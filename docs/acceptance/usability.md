# Phiếu thử tính khả dụng

Theo [mục Thử tính khả dụng](../report/chapters/c9_testing/testing.tex) của báo cáo (Mục 7.6). Mỗi người tham gia khoảng 10–15 phút.

## Tổ chức

- **Người điều phối** (một thành viên nhóm): đọc nhiệm vụ, quan sát, ghi chép. Không chỉ cách làm. Chỉ nhắc khi người thử bị kẹt quá 1 phút hoặc tự hỏi; mỗi lần nhắc đánh dấu vào cột “Số lần nhắc”.
- **Người tham gia:** ít nhất 5 sinh viên chưa từng dùng app, và 1 người đóng vai biên tập viên (theo Bảng Yếu tố đánh giá ở Chương 1 của báo cáo).
- **Thiết bị:** máy ảo chạy app theo [README](../../README.md). Trước mỗi người, chạy `npx --yes supabase@3.4.0 db reset` để về dữ liệu seed, rồi đóng và mở lại app.
- Nhắc người thử nói to điều mình đang nghĩ (“tôi đang tìm nút…”). Ghi nguyên văn những câu đáng chú ý.

## Nhiệm vụ

Đọc nguyên văn câu trong ngoặc kép, không giải thích thêm.

**Sinh viên** (bắt đầu ở trạng thái khách, chưa đăng nhập):

| Mã | Nhiệm vụ | Hoàn thành khi |
| --- | --- | --- |
| SV1 | “Tìm một thông báo học bổng và cho biết hạn nộp hồ sơ.” | Nói đúng hạn nộp ghi trong bài |
| SV2 | “Lưu một video bạn thích, rồi mở lại video đó trong Thư viện.” Khi app yêu cầu đăng nhập, đưa tài khoản `u2@campusbeat.test` / `CampusBeat123`. | Video xuất hiện trong Thư viện và mở được |
| SV3 | “Nghe một bài nhạc. Đang nghe thì mở một video xem vài giây, sau đó nghe tiếp bài nhạc.” | Nhạc phát tiếp sau khi rời video |

**Biên tập viên** (đưa tài khoản `admin@campusbeat.test` / `CampusBeat123`):

| Mã | Nhiệm vụ | Hoàn thành khi |
| --- | --- | --- |
| BT1 | “Thêm video này vào app.” Đưa link `https://youtu.be/jNQXAC9IVRw`. | Video có trong danh mục |
| BT2 | “Đăng một bản tin mới thuộc chuyên mục Sự kiện, sau đó gỡ bản tin đó xuống.” | Bản tin đã đăng rồi ở trạng thái đã gỡ |

## Phiếu ghi cho mỗi người

Sao chép bảng này cho từng người tham gia.

Người tham gia: P…  Vai: ☐ Sinh viên ☐ Biên tập  Đã dùng app tương tự: ☐ Có ☐ Không  Ngày: ………

| Mã | Kết quả | Thời gian | Số lần nhắc | Chỗ chần chừ / bấm nhầm | Câu nói đáng chú ý |
| --- | --- | --- | --- | --- | --- |
| | ☐ Tự hoàn thành ☐ Hoàn thành có nhắc ☐ Bỏ dở | | | | |
| | ☐ Tự hoàn thành ☐ Hoàn thành có nhắc ☐ Bỏ dở | | | | |
| | ☐ Tự hoàn thành ☐ Hoàn thành có nhắc ☐ Bỏ dở | | | | |

Câu hỏi sau buổi thử:
1. Phần nào dễ nhất? Phần nào khó hoặc gây bối rối nhất?
2. Có lúc nào bạn không chắc app đã lưu, đã đăng hay đang phát chưa?
3. Bạn có dùng app này không? Vì sao?

## Tổng hợp

| Vấn đề | Nhiệm vụ | Số người gặp | Mức độ | Hướng sửa |
| --- | --- | --- | --- | --- |
| | | | ☐ Chặn hoàn thành ☐ Hiểu sai trạng thái ☐ Gây chậm ☐ Góp ý | |

Ưu tiên sửa lỗi **chặn hoàn thành** và lỗi làm **hiểu sai trạng thái** trước. Sửa xong, chạy lại đúng nhiệm vụ đó và ghi kết quả vào bảng này.
