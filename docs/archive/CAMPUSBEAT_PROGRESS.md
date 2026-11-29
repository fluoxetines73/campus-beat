# CampusBeat — tiến độ báo cáo và biên bản kiểm tra

Ghi chú lưu trữ. Các mốc bên dưới mô tả phiên bản cũ. Xem [đặc tả Android hiện hành](../report/report.pdf) để triển khai.

## Bàn giao ngày 12/11/2026 — thông tin bìa và tên báo cáo

Điền giảng viên Phan Trần Minh Khuê và MSSV 2352913 cho Võ Quốc Phong trên bìa và bảng thành viên. Bìa dùng tên “Báo cáo ứng dụng di động” và nội dung gọi CampusBeat là ứng dụng.

[CampusBeat_Report.pdf](CampusBeat_Report.pdf) và report.pdf là cùng bản 49 trang A4, SHA-256 `942b86974a233911396c10a7773f4726cb641ada7be5c539a8a1085e347dd53b`. Đã biên dịch bằng Tectonic và BibTeX, kiểm tra bìa, bảng thành viên và các trang thay đổi. Bản trước khi sửa nằm tại `C:\Users\LENOVO\.codex\visualizations\2026\11\11\01a1ca41-3034-7832-9f1a-d79a6060196c\campusbeat-qa\2026-11-12-metadata\checkpoint\report`. Các mốc bên dưới ghi lịch sử.


## Bàn giao ngày 11/11/2026 — phản biện và đối chiếu CO3043

**Bản hiện hành:** [CampusBeat_Report.pdf](CampusBeat_Report.pdf) và report.pdf là cùng bản 49 trang A4, 318.939 byte, SHA-256 `94f17c2da3cab43dd62194359391b86582480af61eaf983c193d13ff43d6aca0`. Tectonic 0.17.0 chạy với bộ gói đã lưu và BibTeX. Đã kiểm tra ảnh toàn bộ trang, mục lục, sơ đồ, bảng, tham chiếu và danh mục 60 nguồn. Log không có tràn hộp, tham chiếu/trích dẫn chưa giải quyết hay ký tự thiếu. Các thông báo môi trường đã được ghi trong biên bản review.

**Đã thực hiện:** rà cả 11 chương và 13 PDF học phần, gồm hình và đáp án 12 bài nhận diện lỗi UI. Chỉnh nguồn LaTeX và BibTeX theo [biên bản phản biện](CAMPUSBEAT_REVIEW.md). Làm rõ quyền Auth/RPC/Storage, GET của bản thu dùng chung, phạm vi Focus ngoại tuyến, chốt và đồng bộ chống trùng, UI S01–S09, điều kiện TestFlight/App Review và bảo trì. Giữ các mã FR/UC/NFR/S/TC, hai hành trình MVP, cấu trúc chương và định hướng iPhone/HCMUT.

**Còn chờ:** tên giảng viên, MSSV Võ Quốc Phong, ảnh Figma thật, khảo sát, dữ liệu có căn cứ sử dụng, người duyệt, SMTP, mã ứng dụng và bằng chứng iPhone. TC01–TC13 vẫn chưa chạy. Bản hiện hành dùng để bảo vệ phân tích–thiết kế.

**Khôi phục và kiểm tra:** bản sao thư mục report trước khi sửa nằm tại `C:\Users\LENOVO\.codex\visualizations\2026\11\11\01a1ca41-3034-7832-9f1a-d79a6060196c\campusbeat-qa\checkpoint\report`. Log, tệp phụ, chữ trích xuất và ảnh cuối lần lượt ở `C:\Users\LENOVO\.codex\visualizations\2026\11\11\01a1ca41-3034-7832-9f1a-d79a6060196c\campusbeat-qa\build` và `C:\Users\LENOVO\.codex\visualizations\2026\11\11\01a1ca41-3034-7832-9f1a-d79a6060196c\campusbeat-qa\delivery`. Các mốc dưới đây là lịch sử.


## Bàn giao ngày 10/11/2026 — hoàn tất cập nhật báo cáo iOS/HCMUT

**PDF hiện hành:** `D:\mobile\report\CampusBeat_Report.pdf`, **44 trang A4**, **293.649 byte**. Đã biên dịch bằng Tectonic và BibTeX, xem ảnh trang rồi mới thay bản PDF cũ. `report.pdf` có cùng nội dung. Metadata ghi lúc tạo **15:05:03 (UTC+7), ngày 10/11/2026**; thời gian ghi tệp là 15:05:08, mới hơn toàn bộ nguồn LaTeX/BibTeX. SHA-256 của cả hai PDF và bản đã kiểm tra là `810e32c9e49eb6e7e2de1e4b2c60ca72184a5f423ddf49182b0694ee54abe645`.

**Phạm vi hoàn tất là báo cáo phân tích–thiết kế.** React Native + TypeScript là frontend chính thức, chỉ iOS/iPhone và chỉ phục vụ sinh viên HCMUT. Đề xuất Expo development build; giữ Supabase Auth, PostgreSQL, Data API và Storage. Danh sách email được duyệt tại máy chủ kết hợp xác nhận hộp thư là phương án thí điểm, chưa phải tích hợp SSO của trường. MVP yêu cầu phát nhạc tiền cảnh; phát nền liên tục cần cấu hình và kiểm chứng riêng.

### Công việc đã tiếp tục và kết quả kiểm tra

Đã khôi phục trực tiếp từ nguồn và kết quả Product/Business/Architecture còn lưu. Không có Git trong thư mục nên không có Git diff. Đã đọc lại 11 chương, tệp chính, tài liệu tham khảo, các tệp ví dụ của mẫu và PDF; chỉ sửa phần còn thiếu hoặc chưa nhất quán. Hoàn thiện quy tắc bản nhạc dùng chung giữa các playlist trong UC08, NFR05, luồng vận hành, truy vết và TC10. Làm rõ cấp tài khoản biên tập qua danh sách vận hành phía máy chủ, giao dịch gắn quyền sinh viên không được ghi đè chủ khác, và đối chiếu email Auth hiện hành; bổ sung nhánh đổi email vào TC09.

Kiểm tra trực quan phát hiện tên đề tài dài đẩy dòng địa điểm/ngày ra trang sau dù log không báo tràn. Đã giảm riêng cỡ chữ tên đề tài trong `report.tex`, dựng lại và xác nhận toàn bộ bìa nằm ở trang 1. Trang 2 trống theo chế độ in hai mặt của mẫu. Đã sửa độ rộng nút StudentAdmission và nhãn Auth. Lớp `hcmut-report.cls`, gói `codespace.sty`, logo, tên học phần, tên thành viên, MSSV và chỗ chờ giảng viên khớp ZIP gốc.

**Bằng chứng bản cuối:** 11 chương, 7 sơ đồ TikZ, 1 hình gồm hai khung chờ ảnh Figma, 10 bảng có chú thích và 38 tài liệu tham khảo đều được trích dẫn. Có đủ FR01–FR08, UC01–UC08, NFR01–NFR05, S01–S09 và TC01–TC13; ma trận chứa đủ mã FR/UC/TC. Không có tham chiếu thiếu, nhãn trùng, khóa BibTeX thiếu hoặc thừa. PDF có 44 liên kết URI. Quét cả nguồn `.tex`/`.bib` và phần chữ trích xuất không còn Flutter, Dart, Android, Kotlin, TalkBack, University, “trường thí điểm”, “đa trường”, “sinh viên trường khác” hoặc “chọn trường”. Đã kiểm tra ngữ cảnh React Native, TypeScript, iOS, iPhone và HCMUT ở các chương; Windows Focus trong chương 2 là sản phẩm đối sánh.

Đã dựng ảnh toàn bộ 44 trang và xem bố cục; kiểm tra riêng bìa (tr. 1), mục lục/danh mục (tr. 4–6), Use Case (tr. 12), kiến trúc (tr. 16), hai hoạt động (tr. 20–21), ERD (tr. 22–23), điều hướng (tr. 27), khung Figma (tr. 30), bảng dài TC (tr. 33–35), lộ trình (tr. 41) và tài liệu tham khảo (tr. 42–44). Không thấy chữ bị cắt, nút sơ đồ chồng chữ hoặc lỗi dấu tiếng Việt. Log cuối không có Overfull, Underfull, tham chiếu chưa giải quyết, nhãn trùng hoặc ký tự thiếu. Những thông báo môi trường còn lại là Fontconfig, `inputenc` bị bộ máy Unicode bỏ qua, mẫu ngắt từ tiếng Việt của `babel` và mã hóa chú thích trong `anyfontsize.sty`; bản dựng vẫn hoàn tất và chữ đã kiểm tra hiển thị đúng.

### Audit 12 hạng mục của lần chuyển đổi

COMPLETE dưới đây xác nhận phần đặc tả và tài liệu đã cập nhật, không xác nhận phần mềm đã được triển khai. Trạng thái chạy TC01–TC13 vẫn là **CHƯA CHẠY**.

| STT | Hạng mục | Trạng thái báo cáo | Bằng chứng và giới hạn |
|---|---|---|---|
| 01 | React Native + TypeScript | COMPLETE | Tóm tắt; ch. 1, 4, 9–11. Ch. 4 §4.2 chọn Expo development build, so sánh với dự án React Native tự quản lý iOS; giữ backend phù hợp. |
| 02 | iOS thay nền tảng cũ | COMPLETE | Toàn bộ chương và metadata giới hạn iPhone; ch. 10 §10.3 nêu macOS/Xcode, EAS Build, bản Simulator và bản ký trên iPhone. |
| 03 | UI/UX iOS | COMPLETE về đặc tả | Ch. 3 NFR04, ch. 7 §7.1/7.5, TC12: Safe Area, Tab Bar, ngăn xếp, Dynamic Type, VoiceOver, vùng chạm 44 × 44 pt. Hai khung Figma vẫn chờ ảnh thật. |
| 04 | Người dùng HCMUT | COMPLETE | Bìa/tóm tắt; ch. 1–3 và 7: sinh viên HCMUT có quyền; chưa đăng nhập chỉ xem giới thiệu và thủ tục tài khoản. |
| 05 | Xác thực sinh viên | COMPLETE về phương án thí điểm | Ch. 4 §4.3, ch. 5 §5.1, ch. 6 §6.2/6.3, ch. 10 §10.4, TC01/TC09. Miền trường đã đối chiếu; danh sách email chính xác đã xét tư cách + xác nhận hộp thư. Không suy ra tư cách sinh viên chỉ từ tên miền, không tuyên bố tích hợp SSO. |
| 06 | Phạm vi một trường | COMPLETE | Ch. 1 §1.4, ch. 6, ch. 10 §10.5, ch. 11: cả MVP, cộng đồng và dài hạn đều trong HCMUT; dùng khoa/ngành, bỏ chọn trường và thực thể University. |
| 07 | Kiến trúc | COMPLETE | Hình 4.1, ch. 4 §4.1–4.3: RN/hooks/Context/repository, SQLite/Keychain, Auth/RLS, phát tệp riêng dùng JWT, khôi phục phiên từ mốc thời gian iOS. |
| 08 | ERD và API | COMPLETE | Hình 6.1–6.2, ch. 6: StudentProfile, StudentAdmission, Faculty/Major, PK/FK; gắn quyền không ghi đè chủ, phân biệt hạn đăng ký và giờ sự kiện, quyền Track dùng chung và đồng bộ chống trùng. |
| 09 | Use Case và luồng | COMPLETE | Ch. 3, 5, 7, 8: 8 UC, 2 activity, điều hướng qua xác thực; FR/UC/TC truy vết đủ. UC08 phân biệt ẩn playlist với thu hồi quyền bản thu. |
| 10 | Kiểm thử iOS | COMPLETE về kế hoạch | Ch. 9: 13 ca chưa chạy; phân biệt kiểm thử TypeScript, Simulator và iPhone thật. Có vòng đời, âm thanh, VoiceOver, quyền đọc, đổi email, JWT cũ và Track dùng chung. |
| 11 | Tài liệu tham khảo | COMPLETE | 38 nguồn được dùng, không có khóa thiếu/thừa; bổ sung React Native, TypeScript, Expo, Apple, HCMUT và Supabase; loại nguồn công nghệ cũ không còn phù hợp. |
| 12 | PDF cuối | COMPLETE | Hai PDF đã thay bằng cùng bản 44 trang sau khi kiểm tra ảnh và log; mã SHA-256 ở đầu tệp; toàn bộ nội dung hiện hành có trong bản xuất. |

### Danh sách tệp của đợt chuyển đổi nối tiếp

| Tệp nguồn đã cập nhật | Nội dung |
|---|---|
| report.tex | Tên đề tài đầy đủ, metadata, tóm tắt và cỡ chữ riêng của tên đề tài để bìa không tràn. |
| introduction.tex | Đối tượng HCMUT, năm nhóm chức năng, phạm vi iPhone và lộ trình trong một trường. |
| relative_work.tex | Nguồn HCMUT, ví dụ lịch sử học bổng/câu lạc bộ, giới hạn tuyên bố tích hợp. |
| requirement_analys.tex | Tác nhân/UC, quyền đọc, NFR iOS và quyền bản nhạc dùng chung. |
| architecture.tex | Kiến trúc RN/TS, lựa chọn Expo, quyền truy cập và vòng đời iOS. |
| workflows.tex | Tiếp nhận sinh viên, luồng iPhone, phục hồi phiên và thu hồi bản nhạc. |
| data_api.tex | Hai ERD, xét duyệt và kích hoạt tài khoản, khoa/ngành, API và quyền tệp riêng. |
| uiux.tex | Điều hướng, 9 màn hình, tiêu chí Apple và khung ảnh Figma iPhone. |
| traceability.tex | Ánh xạ FR/UC/NFR/TC theo phạm vi và quy tắc mới. |
| testing.tex | 13 kịch bản iOS, điều kiện môi trường, quyền sinh viên và media. |
| constraints.tex | Dữ liệu HCMUT, xác thực, môi trường iOS, SMTP, quyền nội dung và cộng đồng. |
| conclusion.tex | Kết luận và lộ trình sáu tuần cho RN/TS, iPhone, HCMUT. |
| campusbeat.bib | Bộ tài liệu tham khảo hiện hành gồm 38 nguồn. |
| README.txt | Công nghệ, phạm vi và trạng thái kế hoạch kiểm thử; cách biên dịch. |
| [CAMPUSBEAT_PROGRESS.md](CAMPUSBEAT_PROGRESS.md) | Nhật ký từng mốc, audit hiện hành, bằng chứng PDF và các việc chờ. |

Đầu ra cập nhật: `CampusBeat_Report.pdf` và `report.pdf`. Tài liệu gốc `../report.zip`, lớp mẫu, logo và các tệp ví dụ không bị sửa. Các chỉnh sửa cuối sau khôi phục tập trung vào bìa, chương 4/6/9/10, README và tiến độ; các sửa nghiệp vụ ở chương 3/5/8/9 đã được xác nhận từ phần việc tiếp nối.

### Những việc còn chờ đầu vào hoặc giai đoạn triển khai

- Điền tên giảng viên và MSSV Võ Quốc Phong hiện vẫn là chỗ chờ trong mẫu; không suy đoán hoặc tự thay thông tin này.
- Xuất ảnh Figma thật cho S03/S05 và S06/S09; chuẩn bị dữ liệu demo đã duyệt nguồn/quyền và khảo sát sinh viên.
- Có mã ứng dụng, phương án ký/build khả dụng và iPhone thật rồi mới chạy TC01–TC13. Khả năng giữ JWT khi tải/tua media, gián đoạn âm thanh và khôi phục iOS chưa có bằng chứng triển khai. Phát nền liên tục chưa thuộc nghiệm thu MVP.
- Trước thử người dùng thật, hoàn tất danh sách sinh viên được duyệt, người vận hành, SMTP và quyền sử dụng nội dung theo phương án đã nêu.

**Không còn việc chỉnh sửa hoặc biên dịch bắt buộc đang dở trong phạm vi báo cáo được yêu cầu.** Hồ sơ QA gồm log, BibTeX, chữ trích xuất, ảnh trang và contact sheet nằm tại `C:\Users\LENOVO\.codex\visualizations\2026\11\09\01a1c0e5-84cd-7983-89bf-a125c584098b\campusbeat-qa\ios-hcmut-20261110`. Nếu tiếp tục, lấy mốc bàn giao đầu tệp này làm trạng thái hiện hành; các mốc dưới là lịch sử.

## Nhật ký khôi phục và kiểm tra ngày 10/11/2026

Đã đối chiếu bản bàn giao 39 trang ngày 09/11 với yêu cầu đổi sang React Native + TypeScript, iPhone và cộng đồng sinh viên HCMUT. Những thay đổi ảnh hưởng đến tóm tắt, phạm vi, tài khoản, quyền đọc và phát, hai ERD, các luồng, kế hoạch kiểm thử và lộ trình. Tệp PDF ngày 09/11 được giữ trong thư mục dự án trong lúc soạn và kiểm tra bản mới. MyBK và cổng Khoa KH&KT Máy tính đã được đối chiếu về email trường. Phương án thử nghiệm kiểm tra danh sách địa chỉ được duyệt phía máy chủ và xác nhận hộp thư. Bảng audit và mã kiểm tra bản bàn giao mới sẽ cập nhật sau khi kiểm tra PDF.

**Mốc khôi phục sau gián đoạn:** đã đọc lại yêu cầu tiếp tục, nguồn chính, nhật ký và kết quả ba lượt review. Thư mục không có Git, nên không có Git diff; dùng nguồn thực tế, ZIP mẫu và nhật ký biên dịch để đối chiếu. Mười một chương, `report.tex` và `refs/campusbeat.bib` đã có thay đổi cho phạm vi mới. Quét toàn bộ `.tex` và `.bib` không thấy Flutter, Dart, Android, Kotlin, TalkBack, University, “trường thí điểm”, “đa trường”, “sinh viên trường khác” hoặc “chọn trường”.

**Biên dịch:** bản nháp mới đã tạo thành công, 44 trang, tại `C:\Users\LENOVO\.codex\visualizations\2026\11\09\01a1c0e5-84cd-7983-89bf-a125c584098b\campusbeat-qa\ios-hcmut-20261110\report.pdf`. Đã mở rộng nút StudentAdmission để xử lý cảnh báo tràn chữ của lần dựng này; cần dựng lại và kiểm tra ảnh trang. Hai PDF trong thư mục dự án vẫn là bản 39 trang ngày 09/11, chưa thay thế.

**Còn làm:** chốt sự nhất quán UC08/NFR05/TC10 về bản nhạc dùng chung giữa các playlist; kiểm tra bản biên dịch cuối, hình/bảng/tham chiếu và thông tin bìa; chỉ sau đó chép PDF đã kiểm chứng vào thư mục báo cáo và hoàn thiện audit. Các ca TC01–TC13 chưa chạy trên ứng dụng. Các chỗ chờ thông tin bìa, ảnh Figma và dữ liệu demo thật vẫn còn.

**Mốc biên dịch sau rà soát:** UC08/NFR05, chương 5, ma trận chương 8 và TC10 đã thống nhất quy tắc bản nhạc dùng chung. Làm rõ nhánh cấp tài khoản biên tập tin cậy, giao dịch gắn quyền sinh viên không ghi đè chủ đã có và kiểm tra email Auth hiện hành; TC09 bao phủ thay đổi email. Sửa nhãn Auth, độ rộng nút ERD, câu thu hồi quyền ở chương 10 và README. Tectonic/BibTeX hoàn tất lúc 15:03:24 (UTC+7), 44 trang A4, 293.710 byte tại đường dẫn nháp nêu trên. Log không có Overfull, Underfull, tham chiếu chưa giải quyết, nhãn trùng hoặc ký tự thiếu. Đang dựng và xem ảnh trang, chưa thay PDF bàn giao.

## Lịch sử trước khi đổi phạm vi — các mốc ngày 09/11/2026

Các phần bên dưới lưu lại kết quả của bản cũ để truy vết. Những mô tả về công nghệ, nền tảng, nhiều trường, quyền khách và số trang trong lịch sử không phải đặc tả hiện hành. Đặc tả hiện hành là nguồn LaTeX và mốc cập nhật ngày 10/11 ở đầu tệp. Các đường dẫn lịch sử trỏ tới tên tệp đang được tiếp tục chỉnh sửa, không phải bản chụp bất biến.

## Kết quả bàn giao — đã kiểm tra ngày 09/11/2026

**Bản đọc cuối** là [CampusBeat_Report.pdf](CampusBeat_Report.pdf), 39 trang A4, 268.084 byte. Metadata ghi thời điểm tạo **23:04:25 (UTC+7)**. report.pdf là cùng bản biên dịch. SHA-256 của cả hai tệp là `7f5f4354a916d15a60460919df7ddedbb4400d6968f090e79ce1f876bf7ed82c`.

**Audit 71 hạng mục** có 68 COMPLETE, 2 PARTIAL và 1 NOT APPLICABLE. E05 cần bộ dữ liệu demo thực đã duyệt quyền. F02 cần hai giá trị thật còn thiếu trong mẫu bìa. D11 là màn cộng đồng thuộc Phase 2. Các ca TC01–TC13 vẫn chưa chạy trên ứng dụng. Trạng thái COMPLETE ở các ca sử dụng và phần kiểm thử nói đến đặc tả và kế hoạch.

| Tệp sửa hoặc tạo trong lần tiếp tục | Thay đổi đã kiểm tra |
|---|---|
| Giới thiệu | Gỡ hai câu lặp lại nhu cầu giải trí đã trình bày ở mục 1.1. |
| Yêu cầu, luồng nghiệp vụ | Hoàn thiện UC và hậu điều kiện, xác nhận email, xử lý nguồn bị gián đoạn, hạn còn mơ hồ, thu hồi và xung đột phiên. Sửa nhánh quyết định và nút hợp nhất của hoạt động tra cứu. |
| Kiến trúc, dữ liệu và API | Nối luồng Auth, kiểm tra quyền media tại máy chủ, cấp URL, khóa PK/FK, quan hệ trường–ngành và vòng đời dữ liệu cá nhân. |
| Giao diện, kiểm thử | Đặc tả trạng thái phản hồi của các màn hình. Bổ sung tình huống trong các mã TC hiện có, giữ nguyên 13 mã và tính truy vết. |
| Tính khả thi, BibTeX | Đối chiếu hạn mức lưu trữ, băng thông, thư xác nhận, quyền phát và rủi ro đồng hồ. Bổ sung bốn trang tài liệu chính thức. |
| README, tệp tiến độ này | Ghi tên bản bàn giao, cách tái tạo và trạng thái từng hạng mục qua các mốc. |
| [PDF bàn giao](CampusBeat_Report.pdf), PDF mặc định | Xuất từ cùng bản biên dịch, xác minh trực tiếp sau khi chép. |

Đã so sánh với bản ZIP gốc. Các trường thông tin nhóm/học phần trong `report.tex`, lớp `hcmut-report.cls`, gói `codespace.sty` và logo trường khớp bản gốc. Mười một tệp chương đều được nhập đúng. Không phát hiện thuật ngữ nghiệp vụ của đề tài cũ trong nguồn đang biên dịch hoặc phần chữ trích xuất từ PDF.

Đã dựng ảnh từ toàn bộ 39 trang bằng Poppler và kiểm tra bìa (tr. 1), mục lục và danh mục hình/bảng (tr. 4–6), ca sử dụng (tr. 11), kiến trúc (tr. 15), hoạt động (tr. 18–19), hai ERD (tr. 21–22), điều hướng (tr. 25), vị trí ảnh Figma (tr. 28), bảng dài (tr. 30–33), kết luận (tr. 36–37) và tài liệu tham khảo (tr. 38–39). Trang 2 trống theo thiết kế in hai mặt. Các nhãn hình, tiêu đề bảng tiếp trang và dấu tiếng Việt hiển thị được. Không có `Overfull`, tham chiếu chưa giải quyết, nhãn trùng hoặc ký tự bị thiếu trong log cuối.

Tectonic chạy từ thư mục có `report.tex`, dùng bộ gói đã lưu trên máy, gọi BibTeX rồi lặp TeX đến khi các tệp tham chiếu ổn định. Log có thông báo Fontconfig không tìm được cấu hình mặc định, `inputenc` bị bỏ qua bởi bộ máy Unicode, `babel` thiếu mẫu ngắt từ tiếng Việt và cảnh báo mã hóa trong gói `anyfontsize`. Phông Latin Modern đã nhúng trong PDF. Đã kiểm tra phần chữ trích xuất và ảnh trang thực tế.

Các bước tiếp theo của **nhóm triển khai** là điền đúng hai thông tin bìa, xuất ảnh Figma cho S03/S05 và S06/S09, chuẩn bị các tệp có quyền cùng hồ sơ nguồn, và ghi kết quả khảo sát/kiểm thử khi có bản Android. Khi nguồn hoặc thông tin bìa thay đổi, dùng lệnh ở README để tái tạo bản bàn giao.

## Khôi phục ngày 09/11/2026 (giờ Việt Nam)

Đã đối chiếu yêu cầu gốc, kết quả audit Product/Business/Architecture trong lịch sử, mã nguồn đang dùng và bản mẫu `../report.zip`. Trước bước này, dự án chưa có tệp tiến độ hoặc bản PDF mang tên bàn giao. Thư mục không có Git. Việc so sánh dựa trên các tệp thực tế, bản lưu ZIP và nhật ký biên dịch.

- **P0 đã xác minh.** Bản cũ `report.pdf` mở được, gồm 35 trang A4. Metadata PDF ghi 22:38:54, hệ thống tệp ghi sửa lần cuối 22:39:02, tạo bản sao trong dự án lúc 22:39:24. Nguồn LaTeX mới nhất lúc 22:38:46. Bản xuất dự phòng tại `D:\mobile\report\CampusBeat_Report.pdf` đã được kiểm tra 35 trang, 248.458 byte, SHA-256 `f492e93aab0f206af10190a595b9074988d49f3602468b75bc968f0611852f91`. Đây là bản trước các sửa đổi P1.
- **Đã có trong báo cáo trước P1.** 11 chương, 8 FR và 8 UC, 5 NFR, 9 màn hình, 13 ca kiểm thử dự kiến, 6 sơ đồ TikZ, 2 khung ảnh Figma, 14 nguồn trích dẫn. PDF có đủ liên kết thư mục tài liệu tham khảo. Mẫu bìa, dữ liệu học phần, danh sách và MSSV trong nguồn khớp ZIP. Trang 2 trống theo chế độ in hai mặt. Các ví dụ trong `chapters/example/` và `code/example.py` thuộc template và không được biên dịch.
- **Phạm vi sản phẩm đã xác định.** MVP Android, một trường, danh mục video/playlist/tin đã duyệt, thư viện chung, tin cơ hội có nguồn và hạn, Pomodoro 25/5 với nhạc tùy chọn, lịch sử riêng đồng bộ sau khi có mạng. Cộng đồng có kiểm duyệt thuộc giai đoạn hai. Nhiều trường và đề xuất hành vi thuộc dài hạn.
- **Kết quả audit trước khi sửa.** Chi tiết hạn nộp, quyền phát và kiểm tra tài khoản đã có trong văn bản nhưng chưa đi xuyên suốt ERD, API, UC, UI và ca kiểm thử. Cần bổ sung quan hệ trường/ngành/hồ sơ, bước xác nhận email, cấp lại URL phát theo quyền hiện tại, phân biệt hạn không rõ với không có hạn, và điều kiện xử lý khi nguồn lỗi. Hạn mức vận hành và tình huống ghi trùng khác nội dung cần được đối chiếu với thiết kế.
- **Tiếp theo.** Chỉ sửa các đoạn và sơ đồ liên quan, cập nhật ma trận audit, biên dịch lại bằng Tectonic, đối chiếu PDF cuối rồi cập nhật hai tên PDF. Chưa xác nhận hoàn tất P1/P2 ở mốc này.
- **Cần đầu vào thật khi có.** Tên giảng viên và MSSV Võ Quốc Phong đang là chỗ chờ của mẫu. Nhóm bổ sung ảnh Figma cho S03/S05 và S06/S09, dữ liệu demo đã xác minh quyền, kết quả khảo sát và bằng chứng chạy các ca TC01–TC13 trong giai đoạn triển khai.

## Mốc P1 — đã đối chiếu nguồn đã sửa

- Chương 4 và 6 đã bổ sung xác nhận email, kiểm tra quyền và cấp lại URL ở máy chủ, ERD tài khoản–trường–ngành với PK/FK. Chương 7 đã mô tả trạng thái chờ thư, lỗi nguồn ngoài, lỗi đọc dữ liệu cá nhân và lịch sử có xung đột.
- Chương 10 đã đối chiếu dự toán với bảng giá và điều kiện gửi thư, thêm giả định đồng hồ thiết bị. Đã bổ sung bốn tài liệu Supabase vào `refs/campusbeat.bib`, bỏ đoạn lặp ở mục 1.2 và cập nhật hướng dẫn bàn giao trong `README.txt`.
- Tại mốc này bản PDF P0 vẫn là bản phục hồi. Các bước còn lại gồm xác nhận sửa UC/hoạt động/ca kiểm thử, chạy lại Tectonic và xem các trang vừa thay đổi.

## Mốc xuất PDF sau sửa nghiệp vụ

Đã đối chiếu các thay đổi ở chương 3, 5, 9. Tám FR, tám UC, năm NFR và 13 TC tiếp tục có đối ứng trong chương 8. Tectonic và BibTeX đã biên dịch lại đủ lượt từ `report.tex`. Hai tệp `CampusBeat_Report.pdf` và `report.pdf` trong thư mục dự án hiện có cùng SHA-256 `7f5f4354a916d15a60460919df7ddedbb4400d6968f090e79ce1f876bf7ed82c`, 39 trang và 268.084 byte. Kiểm tra trực quan bản này đang thực hiện.

## Bảng audit chi tiết

Hai cột trạng thái ghi nhận khi khôi phục bản 35 trang và khi kiểm tra bản bàn giao 39 trang. Các bằng chứng dưới đây trỏ đến tệp và mục của phiên bản hiện hành. Dấu gạch ngang nghĩa là không còn công việc thuộc phạm vi phân tích–thiết kế của hạng mục đó.

| STT | Hạng mục | Khi khôi phục | Trạng thái | Bằng chứng | Công việc còn thiếu |
|---|---|---|---|---|---|
| A01 | Bối cảnh và vấn đề | COMPLETE | COMPLETE | Tình huống giữa hai tiết, chuyển ứng dụng, nghiên cứu về gián đoạn và thông báo học bổng thật. Ch. 1 §1.1 | Khảo sát tại trường thí điểm khi có nguyên mẫu. |
| A02 | Đối tượng người dùng | COMPLETE | COMPLETE | Sinh viên tại một trường, hoàn cảnh tân sinh viên và sinh viên tìm thực tập, vai trò người biên tập. Ch. 1 §1.2 | — |
| A03 | Mục tiêu và giá trị | COMPLETE | COMPLETE | Nhiệm vụ tìm cơ hội, học từ playlist và cách quan sát khả năng hoàn thành trên nguyên mẫu. Ch. 1 §1.3, §1.5 | — |
| A04 | Điểm khác biệt | COMPLETE | COMPLETE | Đối sánh YouTube, Spotify, Windows Focus và nguồn trường với hai hành trình của CampusBeat. Ch. 2 §2.1–2.3 | — |
| A05 | Video, Music, News | COMPLETE | COMPLETE | Video mở nguồn hoặc phát bản có quyền, playlist có danh sách bài, tin có tóm tắt và nguồn. Ch. 3 §3.2, UC03, Ch. 7 §7.2, S05 | — |
| A06 | Study Companion | COMPLETE | COMPLETE | Phiên có nhạc hoặc im lặng, phục hồi khi mở lại, lịch sử và thống kê tuần. Ch. 5 §5.2–5.3 | — |
| A07 | Focus Mode và Pomodoro | COMPLETE | COMPLETE | Màn học riêng, 25 phút học, tùy chọn nghỉ 5 phút, dừng sớm chỉ ghi phần đã qua. Ch. 7 §7.2–7.3, S06, Ch. 5 §5.2 | — |
| A08 | Campus Community | COMPLETE | COMPLETE | Chia sẻ trong một trường ở giai đoạn hai, có báo cáo, người duyệt, quy trình ẩn và phản hồi. Ch. 10 §10.3, Ch. 1 Bảng 1.1 | — |
| A09 | Campus News | COMPLETE | COMPLETE | Nguồn thật của trường minh họa hạn nộp khác ngày đăng và ngữ cảnh ngành/học bổng. Ch. 2 §2.2, Ch. 3 UC07 | — |
| A10 | Personalization | COMPLETE | COMPLETE | Ưu tiên nhãn sở thích, ngành, trường, sau đó thứ tự biên tập và mã ổn định. Có lý do gợi ý. Ch. 4 §4.3 | — |
| A11 | Student Profile | COMPLETE | COMPLETE | Hồ sơ tùy chọn, sở thích chỉnh được, thư viện và lịch sử gắn với tài khoản. Ch. 7 §7.2, S08–S09, Ch. 6 §6.2 | — |
| A12 | Chức năng sáng tạo bổ sung | COMPLETE | COMPLETE | Bắt đầu học từ playlist, đối chiếu hạn ngay khi mở lại mục, chống đếm trùng sau mất mạng. Ch. 1 §1.3, Ch. 5 §5.1–5.3 | — |
| A13 | Phạm vi MVP | COMPLETE | COMPLETE | Một trường, Android, tám FR cho hành trình từ khám phá đến lưu hoặc ghi nhận phiên. Ch. 1 §1.4, Ch. 3 §3.2 | — |
| A14 | Phase 2 | COMPLETE | COMPLETE | Chia sẻ và theo dõi chủ đề, nguồn được phép, gợi ý theo phản hồi và điều kiện kiểm duyệt. Ch. 1 §1.4, Ch. 10 §10.3 | — |
| A15 | Future Development | COMPLETE | COMPLETE | Nhiều trường, phân quyền và gợi ý từ hành vi cần có dữ liệu, sự đồng ý và năng lực vận hành. Ch. 1 §1.4, Ch. 11 §11.2 | — |
| A16 | Tính khả thi sản phẩm | PARTIAL | COMPLETE | Phép tính 18 MB/lượt được so với gói Free tại ngày tra cứu, có dự phòng băng thông và điều kiện gửi email. Ch. 10 §10.1–10.3, Ch. 11 §11.2 | — |
| B01 | Danh sách Actor | COMPLETE | COMPLETE | Người xem, sinh viên có tài khoản và biên tập viên có quyền, trách nhiệm riêng. Ch. 3 §3.1 | — |
| B02 | Danh sách Use Case | COMPLETE | COMPLETE | Tám ca UC01–UC08 từ tài khoản tới xuất bản, phân biệt quyền công khai và cá nhân. Ch. 3 §3.2 | — |
| B03 | Use Case Diagram | COMPLETE | COMPLETE | Tám ca và ba tác nhân, ranh giới hệ thống và kế thừa quyền của người xem. Ch. 3 Hình 3.1 | — |
| B04 | Đặc tả Use Case quan trọng | PARTIAL | COMPLETE | UC05–UC07 phân biệt kích hoạt, điều kiện, luồng chính, thay thế và hậu điều kiện. UC06 tách kết thúc phiên, gửi và đọc lịch sử. Ch. 3 §3.2, UC05–UC07, Ch. 5 §5.3 | — |
| B05 | Luồng chính và thay thế | PARTIAL | COMPLETE | Nhánh ngày mơ hồ giữ nguyên văn. Gửi lại cùng UUID khác dữ liệu giữ bản đã xác nhận và ngừng thử tự động. Ch. 3 §3.2, Ch. 5 §5.1–5.3 | — |
| B06 | Yêu cầu chức năng | COMPLETE | COMPLETE | FR01–FR08 có hành vi quan sát được và có dòng tương ứng trong ma trận. Ch. 3 §3.2, Ch. 8 Bảng 8.1 | — |
| B07 | Yêu cầu phi chức năng | COMPLETE | COMPLETE | Năm mục tiêu kiểm chứng được về độ trễ, phiên, quyền, tiếp cận và xuất bản. Ch. 3 §3.3, Ch. 8 §8.2 | — |
| B08 | Quy trình nghiệp vụ | PARTIAL | COMPLETE | Hình 5.1 hợp nhất hai nhánh hạn xác định/chưa xác định trước khi mở nguồn. Hình 5.2 thể hiện chốt một khoảng tập trung. Ch. 5 §5.1–5.4 | — |
| B09 | Các trường hợp ngoại lệ | PARTIAL | COMPLETE | TC01, TC03, TC06, TC07 và TC10 nêu cách xử lý thư hết hạn, nguồn lỗi, hai bản cùng UUID, hạn mơ hồ và quyền phát bị rút. Ch. 5 §5.1–5.4, Ch. 9 §9.2 | — |
| C01 | Kiến trúc tổng thể | COMPLETE | COMPLETE | Phân định trách nhiệm cho ứng dụng, xác thực, API, cơ sở dữ liệu, lưu tệp và biên tập. Ch. 4 §4.1, Hình 4.1 | — |
| C02 | Mobile Frontend | COMPLETE | COMPLETE | Flutter, view model, repository, bộ phát riêng và lưu phiên cục bộ được đề xuất cho Android. Ch. 4 §4.1–4.2 | — |
| C03 | Backend/API | PARTIAL | COMPLETE | Hợp đồng RPC và Edge Function media_url có quyền gọi, đầu vào, kiểm tra mã tệp và phản hồi. Có đọc lại hồ sơ sau đăng nhập. Ch. 6 §6.3 | — |
| C04 | Database | COMPLETE | COMPLETE | PostgreSQL cho dữ liệu dùng chung/cá nhân, SQLite cho giao dịch cục bộ và hàng chờ. Ch. 4 §4.2, Ch. 6 §6.2 | — |
| C05 | Authentication | PARTIAL | COMPLETE | Đăng ký chờ email xác nhận, callback đã cho phép và SDK kiểm tra phiên hợp lệ trước khi mở dữ liệu riêng. Ch. 3 UC01, Ch. 4 §4.3, Ch. 6 §6.3 | — |
| C06 | Thiết kế dữ liệu | PARTIAL | COMPLETE | Đã mô tả quyền, phạm vi, hiệu lực và chứng từ cho video lưu nội bộ hoặc từng Track, cùng quan hệ khi xóa/thu hồi. Ch. 6 §6.1–6.2 | — |
| C07 | ERD | PARTIAL | COMPLETE | Hai ERD ở trang 21–22 thể hiện PK/FK và ràng buộc Content, Track, StudySession, Auth User, Profile, University và Major. Ch. 6 §6.1 | — |
| C08 | Activity Diagram | NEED REVIEW | COMPLETE | Sơ đồ cơ hội đã sửa nhánh hạn mơ hồ và nút hợp nhất. Đối chiếu với quy tắc tại mục 6.1, trang 18–19. Ch. 5 Hình 5.1–5.2 | — |
| C09 | Navigation Flow | COMPLETE | COMPLETE | S01–S09, bốn tab và hai hành trình sử dụng đã được mô tả. Ch. 7 Hình 7.1, §7.3 | — |
| C10 | Phân tích lựa chọn công nghệ | COMPLETE | COMPLETE | So sánh Flutter/Kotlin, PostgreSQL/Firestore, SQLite/tệp, ghi rõ trạng thái đề xuất. Ch. 4 §4.2, Bảng 4.1 | — |
| C11 | Bảo mật và quyền riêng tư | PARTIAL | COMPLETE | RLS theo chủ sở hữu, quyền biên tập, khóa ký ở máy chủ, thời hạn URL cũ và khóa quyền ghi khi xóa tài khoản đã được đối chiếu. Ch. 4 §4.3, Ch. 10 §10.3 | — |
| D01 | Onboarding | COMPLETE | COMPLETE | Khách bỏ qua được giới thiệu và sở thích, duyệt danh mục trước khi đăng nhập. Ch. 7 §7.1–7.2, S01 | — |
| D02 | Login/Register | PARTIAL | COMPLETE | S02 phân biệt gửi đăng ký, chờ thư, link lỗi/hết hạn, gửi lại có giới hạn và trở về thao tác trước sau khi xác thực. Ch. 7 §7.1–7.2, S02, Ch. 3 UC01 | — |
| D03 | Home | COMPLETE | COMPLETE | Trang Khám phá có ba loại nội dung và danh mục biên tập khi chưa có sở thích. Ch. 7 §7.1–7.2, S03 | — |
| D04 | Video | COMPLETE | COMPLETE | Chi tiết video có nguồn và hành động xem tương ứng quyền. Ch. 7 §7.2, S05, Ch. 3 UC03 | — |
| D05 | Music | COMPLETE | COMPLETE | Danh sách bài, phát hoặc vào phiên học với playlist đã chọn. Ch. 7 §7.2–7.3, S05/S06 | — |
| D06 | News | COMPLETE | COMPLETE | Lọc chuyên mục, ngành, cơ hội còn hạn và mở thông báo chính thức. Ch. 7 §7.2–7.3, S04/S05 | — |
| D07 | Focus/Pomodoro | COMPLETE | COMPLETE | Chuẩn bị, đếm giờ, màn kết quả, dừng sớm, nghỉ và chờ đồng bộ. Ch. 7 §7.2–7.4, S06 | — |
| D08 | Search | COMPLETE | COMPLETE | Giữ từ khóa/bộ lọc và phân biệt truy vấn rỗng với lỗi mạng. Ch. 7 §7.2, S04 | — |
| D09 | Saved Content | COMPLETE | COMPLETE | Lưu/bỏ lưu, lọc theo loại và xem trạng thái khi mở lại. Ch. 7 §7.2–7.4, S07 | — |
| D10 | Profile | COMPLETE | COMPLETE | Sửa tùy chọn, đăng xuất, đi đến lịch sử riêng và trạng thái đồng bộ. Ch. 7 §7.2, S08/S09 | — |
| D11 | Giao diện Community | NOT APPLICABLE | NOT APPLICABLE | Cộng đồng chỉ mở ở Phase 2 khi có người kiểm duyệt. Ch. 1 §1.4, Ch. 10 §10.3 | Màn hình cộng đồng nằm ngoài phạm vi UI của MVP. |
| D12 | Navigation | COMPLETE | COMPLETE | Bốn tab Khám phá, Tập trung, Thư viện và Hồ sơ có các điểm vào cụ thể. Ch. 7 §7.1, Hình 7.1 | — |
| D13 | Loading, empty và error | PARTIAL | COMPLETE | Đã có Home trống, lỗi tải lần đầu của dữ liệu riêng, nguồn ngoài gián đoạn, phiên chờ gửi và trạng thái Cần đối chiếu. Ch. 7 §7.4 | — |
| E01 | Nguồn video | COMPLETE | COMPLETE | Video tự quay có quyền hình/âm thanh hoặc liên kết về nguồn chính thức. Ch. 10 §10.1, Bảng 10.1 | — |
| E02 | Nguồn nhạc và bản quyền | COMPLETE | COMPLETE | Kiểm tra quyền từng bản, ghi công CC BY nếu áp dụng, có phương án học im lặng. Ch. 10 §10.1–10.2 | — |
| E03 | Nguồn tin tức | COMPLETE | COMPLETE | Tin biên tập và dẫn về đơn vị phát hành. Có ví dụ học bổng thật đã hết hạn. Ch. 10 §10.1, Ch. 2 §2.2 | — |
| E04 | API tích hợp | PARTIAL | COMPLETE | Edge Function xin URL từ Storage sau khi kiểm tra quyền và bài trong playlist. Có điều kiện SMTP và xử lý callback trong Auth. Ch. 6 §6.3, Ch. 10 §10.2 | — |
| E05 | Dữ liệu demo | PARTIAL | PARTIAL | Có kế hoạch 3 video, 2 playlist với 4 bản âm thanh, 6 tin và một thông báo lịch sử thật. Ch. 10 §10.1, Ch. 2 §2.2 | Nhóm cần tập hợp danh mục thực, bằng chứng quyền và ngày kiểm tra. Chưa có bộ media đã duyệt. |
| E06 | Giới hạn và rủi ro | PARTIAL | COMPLETE | Báo cáo phân tích băng thông, quota lưu trữ và gửi thư, dịch vụ/nguồn gián đoạn, đồng hồ một thiết bị và phương án thí điểm. Ch. 10 §10.2–10.3, Ch. 5 §5.2 | — |
| E07 | Khả năng triển khai đồ án | COMPLETE | COMPLETE | Kế hoạch đề xuất sáu tuần cho ba người, mốc nghiệm thu và kịch bản demo ngắn. Ch. 11 §11.1–11.2 | — |
| F01 | Trang bìa | COMPLETE | COMPLETE | Bố cục, trường, khoa, học phần và logo đối chiếu bản ZIP, tiêu đề chuyển sang CampusBeat. lệnh coverpage, mẫu bìa | — |
| F02 | Thông tin thành viên | PARTIAL | PARTIAL | Ba tên, hai MSSV số và trường xxxxxxx khớp mẫu. Giảng viên cũng giữ chuỗi chờ nhập. advisor, stuname và Member list | Nhóm cung cấp tên giảng viên và MSSV Võ Quốc Phong trước khi nộp bản chính thức. |
| F03 | Tên đề tài | COMPLETE | COMPLETE | Tên CampusBeat và đầy đủ tên tiếng Việt ở bìa, metadata, tóm tắt. title và metadata PDF | — |
| F04 | Mục lục | COMPLETE | COMPLETE | Mục lục có 11 chương và tài liệu tham khảo. Có cả danh sách hình, bảng. tableofcontents | — |
| F05 | Cấu trúc chương mục | COMPLETE | COMPLETE | Thứ tự 11 tệp chuyên môn khớp sườn cũ. Các ví dụ mẫu đứng ngoài bản biên dịch. 11 lệnh input | — |
| F06 | Bảng biểu | COMPLETE | COMPLETE | Ma trận yêu cầu và longtable kiểm thử có tiêu đề cột lặp khi sang trang. Ch. 8 Bảng 8.1, Ch. 9 Bảng 9.1 | — |
| F07 | Hình ảnh | COMPLETE | COMPLETE | Logo đúng mẫu, hai khung chờ ảnh Figma có tên màn và nội dung cần xuất. logo, Ch. 7 §7.5 | Hai khung Figma ở trang 28 chờ bản xuất thật theo yêu cầu ban đầu. |
| F08 | Sơ đồ | NEED REVIEW | COMPLETE | Bảy sơ đồ TikZ gồm ca sử dụng, kiến trúc, hai hoạt động, hai ERD và điều hướng. Đã xem bản PDF và kiểm tra số hình tại trang 6. Ch. 3 Hình 3.1, Ch. 4 Hình 4.1, Ch. 5 §5.1–5.2, Ch. 6 §6.1, Ch. 7 Hình 7.1 | — |
| F09 | Trích dẫn | COMPLETE | COMPLETE | 18 khóa được dùng khớp với 18 bản ghi BibTeX. Đủ 18 URL nguồn trong liên kết nhúng ở bản PDF cuối. khóa BibTeX, bibliography | — |
| F10 | Tài liệu tham khảo | COMPLETE | COMPLETE | 18 nguồn gồm bài nghiên cứu, thông báo trường và tài liệu chính thức. Các nguồn hạn mức và quyền truy cập được ghi ngày tra cứu. nguồn học thuật, trường và nhà cung cấp | — |
| F11 | Kết luận | COMPLETE | COMPLETE | Phân biệt đầu ra thiết kế với bản chạy, minh chứng và nghiệm thu ứng dụng. Ch. 11 §11.1 | — |
| F12 | Hướng phát triển | COMPLETE | COMPLETE | Có mốc MVP, cộng đồng, nhiều trường và điều kiện cần cho từng bước. Ch. 1 §1.4, Ch. 11 §11.2 | — |
| F13 | Nội dung còn sót đề tài cũ | COMPLETE | COMPLETE | Quét nguồn chuyên môn, BibTeX và text PDF. Các ví dụ template không tham gia build. 11 lệnh input, toàn tệp | — |
| F14 | Tính nhất quán | PARTIAL | COMPLETE | Truy vết đủ 8 FR, 8 UC, 5 NFR và 13 TC. Hạn mơ hồ, quyền phát, xác nhận email và xung đột phiên đã nhất quán trong đặc tả và ca thử. Ch. 8 §8.1–8.2, Ch. 5 §5.1, Ch. 6 §6.1–6.3 | — |
| F15 | Trạng thái biên dịch | COMPLETE | COMPLETE | Tectonic/BibTeX đã cập nhật mục lục và số hình. Hai tệp PDF cuối cùng trùng SHA-256, mở được 39 trang và mới hơn mọi nguồn tham gia build. bản biên dịch, tệp chính | — |
