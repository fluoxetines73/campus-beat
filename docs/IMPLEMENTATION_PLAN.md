# Kế hoạch triển khai CampusBeat

Mục tiêu là bàn giao bản MVP Android có đủ luồng xem video, nghe nhạc, đọc bản tin, xác thực tài khoản, lưu nội dung và quản trị. Ứng dụng dùng React Native, TypeScript và Expo trong `mobile/`. Supabase cung cấp xác thực, cơ sở dữ liệu, lưu ảnh và các hàm tích hợp trong `supabase/`.

Kế hoạch dựa trên [đặc tả Android](report/report.pdf), [hợp đồng API](report/chapters/c6_data_api/data_api.tex), [14 màn hình](design/campusbeat-android-preview.png) và [kịch bản nghiệm thu](report/chapters/c9_testing/testing.tex). Phân công dưới đây là đề xuất theo ba thành viên ghi trong báo cáo. Nhóm dùng các mốc theo đầu ra để xếp lịch theo ngày nộp.

## Ba vai trò chính

| Thành viên | Vai trò | Đầu ra chịu trách nhiệm |
| --- | --- | --- |
| Nguyễn Tấn Đạt | Nền tảng ứng dụng, tài khoản và Thư viện | Khung Expo, điều hướng, xác thực, lưu nội dung theo tài khoản và bản Android để nghiệm thu |
| Trần Nguyên Anh | Trải nghiệm nội dung và tích hợp media | Trang chủ, tìm kiếm, đọc bản tin, phát YouTube và Jamendo, xác minh liên kết media |
| Võ Quốc Phong | Backend nội dung và quản trị | Supabase, lược đồ và quyền, API danh mục, quy trình đăng và gỡ nội dung trong ứng dụng |

## Đầu việc theo vai trò

### Nguyễn Tấn Đạt · Nền tảng, tài khoản và Thư viện

- [x] **Khởi tạo ứng dụng và giao diện chung.** Tạo dự án Expo TypeScript, cấu hình kết nối Supabase, các thành phần giao diện dùng chung và ba tab Trang chủ, Thư viện, Tài khoản. Bàn giao tuyến màn hình và cách nhận phiên đăng nhập để hai thành viên còn lại gắn tính năng. Xong khi cả nhóm chạy được cùng bản phát triển trên Android Emulator.
- [x] **Hoàn thiện tài khoản và xác thực email** (S07–S09, A07–A11, A23). Làm đăng ký, nhập và gửi lại OTP, đăng nhập, đăng xuất và lưu phiên an toàn. Phối hợp với Phong để thử SMTP thật và dùng A12 cho lối vào quản trị. Xong khi OTP hợp lệ mở phiên, OTP sai hoặc hết hạn có phản hồi và đăng xuất xóa trạng thái riêng (TC08, TC09).
- [x] **Hoàn thiện Thư viện và luồng tự lưu** (S10, A04–A06, A22). Làm API và chính sách cho mục lưu của từng tài khoản, bộ lọc, lưu và bỏ lưu. Cung cấp thao tác Lưu dùng chung cho các màn của Nguyên Anh. Nếu khách xác thực thành công, thực hiện yêu cầu đang chờ và chỉ hiện Đã lưu sau phản hồi. Xong khi hủy luồng, thử lưu lại, đổi tài khoản và mục bị gỡ đều có kết quả đúng (TC09–TC11, phần Thư viện của TC13 và TC15).

### Trần Nguyên Anh · Nội dung và phát media

- [x] **Làm Trang chủ, danh mục và màn đọc** (S01–S05, S11). Dùng A01–A03 và A14 do Phong cung cấp để hiển thị ba nhóm nội dung, tìm riêng từng mảng, lọc chuyên mục và đọc toàn văn. Dùng thao tác Lưu của Đạt ở các màn chi tiết. Xong khi khách xem được nội dung công khai, phân trang đúng, gặp lỗi tải có thể thử lại và màn đọc hiển thị đúng thứ tự trong đặc tả (TC01–TC03, phần danh mục của TC16 và bản tin của TC17).
- [x] **Làm trình phát video và nhạc** (S03, S06, A13). Thử YouTube nhúng và phát nhạc nền trên máy ảo từ mốc đầu. Viết A13 để lấy đường dẫn phát Jamendo, rồi hoàn thiện hàng đợi, thanh thu gọn, điều khiển Android và chuyển đổi giữa video với nhạc. Xong khi video có hình và tiếng, Jamendo phát được tiếng khi chuyển màn hoặc khóa máy, và thao tác phát video tạm dừng nhạc đúng lúc (TC04–TC07, phần media của TC13, TC16, TC17).
- [x] **Tích hợp nguồn YouTube và Jamendo cho quản trị** (A19, A20). Làm phần xác minh URL, lấy thông tin xem trước và thêm mục qua backend. Thống nhất với Phong dữ liệu đầu vào, lỗi trùng và đường gọi để S14 dùng được cả hai nguồn. Chọn video và bài hát thật để Phong bổ sung dữ liệu mẫu. Xong khi URL hợp lệ có thông tin đúng, URL sai hoặc nội dung trùng được báo rõ, và mục vừa thêm phát được trong ứng dụng (TC14).

### Võ Quốc Phong · Backend nội dung và quản trị

- [x] **Dựng Supabase, dữ liệu và quyền chung.** Tạo migration, dữ liệu mẫu, quyền khách/người dùng/quản trị viên và A12. Dùng UUID và các kiểu dữ liệu trong đặc tả để Đạt làm Thư viện và Nguyên Anh làm tích hợp media. Chuẩn bị SMTP, hai tài khoản thường, một quản trị viên và dữ liệu mẫu với đầu vào từ hai thành viên. Xong khi dựng lại được môi trường thử và gọi trực tiếp bằng tài khoản thường bị từ chối ở API quản trị (TC15).
- [x] **Làm API công khai, bản tin và ảnh bìa** (A01–A03, A14–A18, A21, A24). Làm danh mục, chi tiết, ảnh bìa và thao tác soạn, sửa, gỡ, đăng lại. Chia sẻ quy tắc trạng thái công bố với Đạt và Nguyên Anh để khi tải lại, Thư viện hiện đúng trạng thái và trình phát bỏ qua mục đã gỡ. Xong khi khách đọc được bản tin đã đăng, chỉ quản trị viên ghi được, ảnh và chi tiết đã gỡ bị chặn, hai lần sửa chồng nhau có xử lý xung đột (TC12, TC13, TC15, TC18).
- [x] **Hoàn thiện màn quản trị** (S12–S14). Gắn quản lý danh sách, biểu mẫu bản tin, chọn ảnh bìa và luồng xem trước liên kết từ A19/A20. Xong khi quản trị viên đăng được bản tin, thêm được video hoặc bài hát, gỡ và phục hồi cùng ID. Kiểm tra trạng thái lỗi của biểu mẫu và thao tác khi bàn phím mở (TC12–TC14, phần quản trị của TC16, TC17).

## Thứ tự triển khai và điểm bàn giao

| Mốc | Ba người làm song song | Điều kiện qua mốc |
| --- | --- | --- |
| **1. Dựng môi trường và thử phần rủi ro** | Đạt dựng Expo và điều hướng. Nguyên Anh thử YouTube nhúng, Jamendo và nhạc nền. Phong dựng Supabase và dữ liệu mẫu. | Cả nhóm chạy được app trên máy ảo, tra cứu được một mục mẫu và có kết quả thử phát thật và gửi OTP. Ghi lại lỗi tích hợp để xử lý trước khi làm đầy đủ giao diện. |
| **2. Nối các luồng chính** | Đạt nối xác thực và Thư viện. Nguyên Anh nối danh mục, bài đọc và trình phát. Phong nối API và màn quản trị. Giao diện có thể dùng dữ liệu mẫu theo hợp đồng trước khi API sẵn sàng. | Chạy được ba luồng trên cùng môi trường. Khách xem, nghe, đọc. Khách lưu nội dung rồi xác thực và thấy mục trong Thư viện. Quản trị viên đăng, sửa, gỡ và đăng lại được một bản tin. |
| **3. Nghiệm thu và bàn giao** | Đạt phụ trách tạo bản Android và tổng hợp kết quả. Nguyên Anh kiểm thử nguồn thật và hành vi hai trình phát. Phong kiểm tra dữ liệu, quyền và quy trình quản trị. Mỗi người kiểm thử chéo ít nhất một luồng do người khác làm. | Ghi kết quả TC01–TC18 trên máy ảo, gồm phiên bản Android, bản dựng, dữ liệu thử và bước tái hiện ca lỗi. Hoàn thành khi các ca bắt buộc đạt theo đặc tả và cả nhóm chạy lại được kịch bản trình diễn. |

Trạng thái ngày 11/12/2026: các đầu việc đã hoàn thành, kết quả TC01–TC18 ghi trong [biên bản nghiệm thu](acceptance/README.md). TC08 đã chạy lại với hộp thư thật qua SMTP Gmail. TalkBack cho TC17 đã được Phong kiểm tra thủ công. Còn lại buổi thử tính khả dụng.

Tạo pull request theo đầu việc, mỗi PR mô tả phần hoàn thành và kết quả kiểm tra. Khi thay đổi ảnh hưởng cả ứng dụng và Supabase, hai người phụ trách thống nhất cách gọi API và dữ liệu thử trước khi gộp.
