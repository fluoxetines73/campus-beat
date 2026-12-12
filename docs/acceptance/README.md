# Biên bản nghiệm thu CampusBeat

Ngày chạy: 11/12/2026. Kịch bản theo [Chương 7 Kiểm thử và đánh giá](../report/chapters/c9_testing/testing.tex). Kết quả: **18/18 ca kiểm thử đạt**, ứng dụng đáp ứng **11/11 ca sử dụng**. TC08 đạt với hộp thư thật. Buổi [thử tính khả dụng](#phần-chưa-tự-động-hóa-được) với người dùng chưa thực hiện.

## Môi trường

| Thành phần | Giá trị |
| --- | --- |
| Máy ảo | Android Studio Emulator, AVD `Medium_Phone_API_37.0`, ảnh Google Play |
| Android | 17 (API 37) |
| Android System WebView | 145.0.7632.218 |
| Ứng dụng | Expo development build (debug), Expo SDK 58 (`expo` 58.1.0), React Native 0.88.1, `expo-audio` 58.0.12, `react-native-webview` 14.0.1 |
| Mã nguồn | Nhánh `feat/acceptance`, tách từ `main` sau PR #1 |
| Backend | Supabase CLI 3.4.0 chạy local, app gọi `http://10.0.2.2:54321`; Edge Runtime 1.79.5 |
| Nguồn ngoài | YouTube Data API v3 và Jamendo API v3 với khóa thật |
| Email OTP | Mailpit local `http://127.0.0.1:54324` khi phát triển; TC08 chạy lại qua SMTP Gmail (`smtp.gmail.com:587`, App Password) tới hộp thư trường thật |

## Dữ liệu thử

- `supabase/seed.sql`: `admin@campusbeat.test`, `u1@campusbeat.test` (đã lưu một mục mỗi loại), `u2@campusbeat.test`, cùng mật khẩu `CampusBeat123`. Có 5 video, 6 bài Jamendo và 6 bản tin, mỗi chuyên mục ít nhất một bài. Bài “Học bổng Khuyến học Bách khoa học kỳ 2/2026” có hạn nộp và liên kết gốc.
- Tài khoản tạo mới trong lúc thử qua OTP: `sv.moi@`, `sv.tc09@`, `sv.a11y@campusbeat.test`.
- Mục mô phỏng lỗi chỉ thêm tạm rồi xóa: video có ID YouTube không tồn tại (TC04), bài Jamendo có ID không tồn tại (TC16).
- Chạy `npx --yes supabase@3.4.0 db reset` để về lại dữ liệu seed.

## Cách chạy lại

1. Chạy Supabase và Edge Functions theo [README](../../README.md#1-chạy-supabase).
2. Phần API: `bash supabase/tests/acceptance/api.sh`, sau đó `db reset`. Kết quả lần chạy này: [api-result.txt](api-result.txt), 76/76 kiểm tra đạt. Script không in token.
3. Phần quyền ở cơ sở dữ liệu: `npx --yes supabase@3.4.0 test db`, 53 test pgTAP đạt khi nghiệm thu. Ngày 12/12/2026 nhóm thêm 11 test cho chuẩn hóa tìm kiếm và kích thước trang (`search.test.sql`), nâng tổng số lên 64.
4. Phần quy tắc hàng đợi nhạc: `npm test` trong `mobile/`, 21 unit test Jest.
5. Phần giao diện: làm theo cột “Cách kiểm tra” trên máy ảo. Ảnh chụp nằm trong [`screens/`](screens/).

**Chạy lại ngày 12/12/2026.** Sau khi tách quy tắc hàng đợi sang `mobile/src/lib/queue.ts`, nhóm chạy lại hai ca dùng trực tiếp hàng đợi trên cùng AVD. Cả hai đạt.

- **TC05:** hết bài A, app bỏ qua B đã gỡ, phát C và báo “Đã bỏ qua bài không còn khả dụng.” Hết C thì phiên phát chuyển sang `STOPPED`. Ảnh: [Bỏ qua B](screens/tc05-rerun.jpg), [Hết danh sách](screens/tc05-end-rerun.jpg).
- **TC07:** ở S03 sau 6 giây nhạc vẫn phát. Bấm phát video thì nhạc tạm dừng ở 43,5 giây và chỉ còn luồng âm thanh của video. Rời S03 thì không còn luồng nào phát. Bấm Phát tiếp thì nhạc chạy lại từ 43,5 giây. Ảnh: [Video phát](screens/tc07-video-rerun.jpg), [Sau khi rời](screens/tc07-after-rerun.jpg).

## Kết quả từng ca

| Ca | Kết quả | Cách kiểm tra | Bằng chứng |
| --- | --- | --- | --- |
| TC01 | Đạt | A01 trả đúng ba mục mới nhất mỗi nhóm theo thứ tự. Trên S01, ba tab đúng tên; “Xem tất cả” mở S02, S04, S05. | [S01](screens/tc01-s01-home.jpg), [S02](screens/tc01-s02.jpg), `api-result.txt` |
| TC02 | Đạt | API: tìm theo tiêu đề, tên kênh, tên bài, nghệ sĩ; không dấu kết hợp chuyên mục; trang 2 mục đi hết 6 bản tin không lặp; con trỏ sai bị từ chối. Giao diện: “hoc bong” + Học bổng trả 2 bài; từ vô nghĩa hiện thông báo rỗng, “Xóa tìm kiếm” khôi phục danh mục. | [Rỗng](screens/tc02-empty.jpg), [Lọc S05](screens/tc02-s05.jpg) |
| TC03 | Đạt | S11 hiển thị ảnh bìa, chuyên mục và ngày giờ, tiêu đề, toàn văn có dấu, đơn vị, liên kết gốc. Bấm “Xem thông báo gốc” mở trình duyệt. | [Đầu bài](screens/tc03-top.jpg), [Cuối bài](screens/tc03-end.jpg) |
| TC04 | Đạt | Video seed phát tại chỗ có hình và tiếng; Android ghi nhận 1 luồng âm thanh, rời S03 còn 0. Video có ID không tồn tại hiện thông báo lỗi theo mã kèm nút Thử lại, không báo là mục đã gỡ. Không gặp mã 153 với origin `https://dev.campusbeat.mobile`. | [Đang phát](screens/tc04-play.jpg), [Lỗi IFrame](screens/tc04-err.jpg) |
| TC05 | Đạt | Phát A từ Trang chủ (hàng đợi A/B/C), admin gỡ B, tua A tới cuối: app bỏ qua B, phát C và báo “Đã bỏ qua bài không còn khả dụng”. Hết C thì dừng (STOPPED). | [Bỏ qua B](screens/tc05.jpg), [Hết danh sách](screens/tc05-end.jpg) |
| TC06 | Đạt | Bấm Home và khóa máy: nhạc phát nền hơn 3 phút, tự sang bài kế khi đang khóa. Bảng media của Android hiển thị đúng bài; tạm dừng và phát lại từ bảng này và từ `media_session dispatch` đều có tác dụng; mở lại app thấy cùng bài và trạng thái. | [Bảng media](screens/tc06-controls.jpg) |
| TC07 | Đạt | Đang nghe, mở S03 và chờ 6 giây: nhạc vẫn phát. Bấm phát video: nhạc tạm dừng, chỉ còn 1 luồng âm thanh. Rời S03: video dừng, nhạc không tự phát. Bấm Phát tiếp: nhạc chạy lại đúng vị trí 7,9 giây. | [Video phát](screens/tc07-video.jpg), [Sau khi rời](screens/tc07-after.jpg) |
| TC08 | Đạt (hộp thư thật) | Lượt Mailpit: đăng ký, nhận thư “Mã xác nhận CampusBeat” có mã 6 số, mã sai và mã cũ bị từ chối, mã mới cấp phiên, đăng nhập lại bằng mật khẩu. Lượt SMTP thật do thành viên nhóm chạy trên máy ảo với email trường (`…+tc08b@hcmut.edu.vn`): xem bảng thời gian bên dưới. | [S09](screens/tc08-s09.jpg), [Mã sai](screens/tc08-wrong.jpg), [Mã cũ](screens/tc08-old.jpg), [Có phiên](screens/tc08-ok.jpg), [Đăng nhập lại](screens/tc08-relogin.jpg) |
| TC09 | Đạt | Nhánh S03: khách bấm Lưu, đăng nhập, quay về đúng video với “Đã lưu”. Nhánh S11: tài khoản mới đi qua S09, chuyển sang trình duyệt rồi quay lại nhập mã, về đúng bản tin với “Đã lưu”. Mỗi nhánh đúng một dòng lưu. | [S09](screens/tc09-s09.jpg), [Về đúng bài](screens/tc09-back.jpg) |
| TC10 | Đạt | Bấm Lưu rồi “Quay lại trang trước” ở S08; lần khác buộc dừng app ở S08. Đăng nhập sau đó: không có dòng lưu. Admin gỡ bài giữa lúc khách đăng nhập: app báo mục không còn khả dụng, A05 trả 404, không tạo dòng lưu. | [S08](screens/tc10-s08.jpg), [Sau khi hủy](screens/tc10-cancel.jpg), [Mục bị gỡ](screens/tc10-withdrawn.jpg) |
| TC11 | Đạt | API: lưu lặp giữ ngày lưu ban đầu và một dòng; bỏ lưu lặp thành công; U2 không thấy mục của U1. Giao diện: lưu lúc mất mạng hiện lỗi và nút “Thử lưu lại”, phiên vẫn giữ; có mạng bấm lại hai lần, chỉ một dòng lưu. | [Lỗi](screens/tc11-fail.jpg), [Thử lại](screens/tc11-retry.jpg), [Nút thu gọn](screens/tc11-compact.jpg) |
| TC12 | Đạt | Đăng khi để trống hiện lỗi sát từng trường. Chọn ảnh từ thư viện máy, cắt 16:9, tải lên `covers/<uid>/<uuid>.jpg` (A21), đăng bài. Sửa giữ ID và thời điểm công bố, thời điểm cập nhật do máy chủ đặt. Phiên khác đọc được bài. | [Lỗi trường](screens/tc12-errors.jpg), [Đã chọn ảnh](screens/tc12-picked.jpg), [Đã đăng](screens/tc12-posted.jpg), [Đã sửa](screens/tc12-edited.jpg), [Công khai](screens/tc12-public-s11.jpg) |
| TC13 | Đạt | Admin gỡ ba mục U1 đã lưu: danh mục mất mục, A03/A13/A14 trả 404. Thư viện U1 hiện ba dòng giữ chỗ “đã được gỡ” với nút Bỏ lưu. Bỏ lưu một dòng, phục hồi cả ba: hai dòng còn lưu hiện lại cùng ID, dòng đã bỏ không quay lại. | [Giữ chỗ](screens/tc13-library.jpg), [Phục hồi](screens/tc13-restored.jpg) |
| TC14 | Đạt | Xem trước YouTube và Jamendo có tên, kênh/nghệ sĩ, thời lượng; thêm xong xuất hiện trong danh mục. URL ngoài nguồn, `http://`, ID không tồn tại báo lỗi tương ứng. URL khác dạng cùng ID và lặp lệnh thêm báo trùng; mỗi ID nguồn một mục. | [Xem trước](screens/tc14-preview.jpg), [Báo trùng](screens/tc14-duplicate.jpg), `api-result.txt` |
| TC15 | Đạt | Khách nhận 401, U1 nhận 403 với A15/A16/A17/A19/A20/A24. U1 không tải được ảnh bìa; admin không tải được vào thư mục người khác. Bảng không lộ qua REST, schema `private` bị chặn, không truyền được ID chủ Thư viện. Xóa quyền admin: phiên cũ nhận 403 ngay, A12 trả `user`. | `api-result.txt` |
| TC16 | Đạt | Bài Jamendo mất stream: A13 trả 422, trình phát báo “Nguồn Jamendo của bài này hiện không khả dụng”, bài vẫn trong danh mục. Mất mạng khi mở S04: báo lỗi có nút Thử lại; có mạng bấm lại thì tải được. Gửi lại lệnh tạo bản tin cùng UUID trả bản đã ghi, không tạo bản thứ hai. | [Mất mạng](screens/tc16-offline.jpg), [Thử lại](screens/tc16-retry.jpg), [Mất stream](screens/tc16-lost.jpg) |
| TC17 | Đạt | Cỡ chữ hệ thống 130%: S05, S06, S09, S10 không cắt chữ, nút chính vẫn bấm được khi bàn phím mở. Đọc cây accessibility bằng uiautomator: mọi phần tử bấm được có nhãn tiếng Việt và vai trò, vùng chạm từ 48dp (chip 40dp có `hitSlop` lên 48dp), thanh tua đọc “Vị trí phát, 1:11 trên 3:09”. Đã xác nhận tên, vai trò và thứ tự đọc bằng TalkBack. | [S05](screens/tc17-s05.jpg), [S06](screens/tc17-s06.jpg), [S09](screens/tc17-s09.jpg), [S10](screens/tc17-s10.jpg) |
| TC18 | Đạt | Mở form sửa trên app, phiên admin khác ghi trước qua API. Gửi bản cũ: app báo “Bản tin đã thay đổi”, giữ biểu mẫu; chọn Tải lại thấy bản đã cam kết; API trả 409 cho cả sửa và gỡ bằng phiên bản cũ. | [Xung đột](screens/tc18-conflict.jpg), [Tải lại](screens/tc18-reloaded.jpg) |

### TC08 với hộp thư thật (11/12/2026, giờ Việt Nam)

Đối chiếu log Supabase Auth với hộp thư nhận. Mọi lệnh gửi đều trả 200 sau khoảng 3–4 giây (thời gian Gmail nhận thư); không lệnh nào bị giới hạn tốc độ (429).

| Giờ | Thao tác | Kết quả máy chủ | Hộp thư nhận |
| --- | --- | --- | --- |
| 17:19 | Đăng ký bằng email trường | Gửi thư | Hộp thư đến; nhập đúng mã, tạo tài khoản lúc 17:20 |
| 17:22 | Đăng ký `+tc08b` | Gửi thư | Thư rác |
| 17:23 | Gửi lại mã | Gửi thư | Hộp thư đến |
| 17:26 | Gửi lại mã | Gửi thư | Hộp thư đến |
| 17:26 | Nhập mã cũ | 403 `otp_expired`, app báo lỗi | |
| 17:27 | Gửi lại mã | Gửi thư | Thư rác |
| 17:27 | Nhập mã cũ | 403 `otp_expired`, app báo lỗi | |
| 17:29 | Gửi lại mã | Gửi thư | Hộp thư đến |
| 17:29 | Nhập mã mới nhất | 200, cấp phiên | |
| 17:33 | Đăng xuất | 204 | |
| 17:33 | Đăng nhập sai mật khẩu hai lần | 400 `invalid_credentials` | |
| 17:33 | Đăng nhập đúng mật khẩu | 200, cấp phiên | |

Hai thư gửi dồn trong vài phút bị bộ lọc của hộp thư trường xếp vào Thư rác (“tương tự các thư đã bị xác định là thư rác”), vì gửi từ Gmail cá nhân ra tên miền khác với nội dung gần giống nhau. Đây là hành vi của hộp thư nhận, không phải lỗi ứng dụng. Khi triển khai thật nên dùng dịch vụ gửi thư giao dịch có tên miền riêng đã cấu hình SPF/DKIM.

## Lỗi phát hiện và đã sửa trong lúc nghiệm thu

| Ca | Lỗi | Cách sửa |
| --- | --- | --- |
| TC09 | Sau khi đăng nhập để lưu từ màn Đang phát, app đóng luôn màn đó và về Trang chủ. | Chỉ đóng các màn `auth/*` ở đỉnh Stack (`mobile/src/lib/auth-flow.ts`). |
| TC06 | Khi tự chuyển bài lúc app ở nền, `setActiveForLockScreen` khởi động lại foreground service; Android 12+ từ chối (`startForeground() not allowed`) và một phút sau dừng service vì app “idle”. | Bật điều khiển màn khóa một lần khi người dùng bấm phát, các lần sau dùng `updateLockScreenMetadata` (`mobile/src/providers/player.tsx`). Chạy lại: chuyển bài khi khóa máy, logcat không còn lỗi. |
| TC17 | Khung YouTube không có nhãn TalkBack; nhãn tab lẫn ký tự icon (`, Trang chủ`); chip lọc chạm được 40dp; ô tìm kiếm 44dp. | Khung phát thành nút “Trình phát YouTube: <tên>” chạm hai lần để phát/tạm dừng; `tabBarAccessibilityLabel`; `hitSlop` cho chip; ô tìm kiếm cao 48dp. |
| TC11 | Nút Lưu thu gọn trên thanh tiêu đề thất bại mà không báo gì. | Hiện hộp thoại lỗi khi lưu hoặc bỏ lưu thất bại (`mobile/src/components/save-button.tsx`). |
| — | README thiếu bước chạy Edge Functions; thiếu bước này ảnh bìa, nhạc và màn quản trị không chạy. | Thêm lệnh `functions serve --env-file` vào README. |

## Quan sát trên máy ảo, không phải lỗi ứng dụng

- **TC04:** với ID video không tồn tại, IFrame YouTube trả mã 150 thay vì 100. App hiển thị đúng theo mã nhận được (“Chủ video không cho phép phát trong ứng dụng khác”).
- **TC06:** trong một lượt khóa máy, logcat ghi lệnh tạm dừng từ `com.android.systemui` (`MediaSessionRecord:pause`) khi không có ai thao tác. App giữ đúng bài và trạng thái; bấm phát thì chạy tiếp. Lượt chạy chính phát liên tục hơn 3 phút.
- **TC17:** đổi cỡ chữ hệ thống khi app đang mở làm Android tạo lại activity, app quay về Trang chủ.
- **Quyền mạng cục bộ trên Android 17 (12/12/2026):** quyền `ACCESS_LOCAL_NETWORK` của app trên AVD ở trạng thái bị từ chối. App vẫn ra Internet được nhưng không kết nối được tới `10.0.2.2`, nên dev build báo *Failed to connect to /10.0.2.2:8081* hoặc Trang chủ đứng ở “Đang tải danh mục”. Cấp lại quyền bằng `adb shell pm grant dev.campusbeat.mobile android.permission.ACCESS_LOCAL_NETWORK` thì app chạy bình thường. Bản dùng Supabase trên mây không gọi địa chỉ mạng cục bộ nên không cần quyền này.
- **TC12:** `adb input text` không gõ được tiếng Việt có dấu nên bản tin thử dùng chữ không dấu. Tiếng Việt có dấu đã kiểm tra qua dữ liệu seed và API (TC03).

## Phần chưa tự động hóa được

1. **TC17 với TalkBack:** sự kiện chạm gửi qua adb đi thẳng vào app, không qua chế độ khám phá bằng chạm, nên không lái TalkBack tự động được. Võ Quốc Phong đã kiểm tra thủ công bằng TalkBack trên S05, S06, S09 và S10 theo [phiếu kiểm tra TalkBack](talkback.md).
2. **Thử tính khả dụng:** buổi thử có người điều phối với sinh viên và người biên tập theo [mục thử tính khả dụng](../report/chapters/c9_testing/testing.tex) cần nhóm tổ chức, dùng [phiếu thử tính khả dụng](usability.md). Chưa thực hiện tại thời điểm nộp báo cáo.
