# CampusBeat — phản biện báo cáo CO3043

Cập nhật ngày 12/11/2026. Báo cáo dùng tên “Báo cáo ứng dụng di động”. Bìa và bảng thành viên đã có thông tin do nhóm cung cấp. Xem nhật ký tiến độ để đối chiếu bản PDF mới nhất. Biên bản dưới đây ghi kết quả rà soát ngày 11/11/2026.

Ngày rà soát 11/11/2026. Mốc đầu vào là hai bản PDF trùng SHA-256, 44 trang A4, cùng nguồn report.tex và 11 chương được \input. Workspace có nguồn báo cáo, slide, tài nguyên mẫu và report.zip. Không có repository Git hoặc mã ứng dụng trong cây tệp khảo sát. Checkpoint gồm toàn bộ thư mục report trước khi sửa, kể cả hai PDF.

## Nhận định

Bản đầu vào có hai hành trình có thể nghiệm thu, phạm vi HCMUT/iPhone nhất quán, phân tách hạn nộp với ngày sự kiện, ghi phiên theo UUID và kế hoạch 13 ca ghi rõ chưa chạy. Điểm yếu nằm ở các ranh giới khó triển khai: đăng ký và cấp vai trò, quyền khi gọi kho tệp trực tiếp, khôi phục khi chưa xác thực lại được, và phản hồi giao diện có thể nghiệm thu. Số chương trong tài liệu này chỉ chương báo cáo. Số trang slide là trang vật lý của PDF, bắt đầu từ 1.

## Đối chiếu giáo trình với báo cáo trước sửa

| Tệp và trang PDF | Kiến thức, ví dụ hoặc giới hạn áp dụng | Vị trí và mức đáp ứng | Vấn đề và hướng cải thiện |
|---|---|---|---|
| Mobile Dev - Chapter 0 .pdf, 5–10, 14 | Chất lượng sản phẩm, React Native/Expo. Bài phòng trọ là đề tài ví dụ. | Ch. 1, 4, 9–11, tốt về sườn | Định nghĩa đầu ra phân tích–thiết kế và điều kiện chuyển sang bản chạy. |
| Mobile Dev - Chapter 1.pdf, 8–14, 16–18; Chapter1_.pdf, 6–16 | Tác vụ ngắn, mạng gián đoạn, nền tảng, kiến trúc nhiều tầng và MVP. Số liệu thị trường ở slide gốc tr. 3–7 và so sánh chuyển đổi tr. 15 phụ thuộc mẫu và thời điểm. | Ch. 1–2, 4, 10–11, một phần | Bổ sung lý do mobile/iOS gắn hai hành trình, phạm vi kiểm chứng và chi phí cơ hội. |
| Mobile Dev - Chapter 2.pdf, 4–5, 10–12, 16–26; Chapter2_.pdf, 2, 6–21, 24–39 | Nhu cầu → ưu tiên → user story → user flow → wireframe/mockup/prototype → đánh giá. FreshCart, persona, số liệu khảo sát và kết quả sử dụng là ví dụ của bài giảng. | Ch. 1–3, 5, 7–9, 11, một phần | Giữ hai hoàn cảnh làm giả định, nối hai user story với ca thử, cụ thể hóa UX, bảo mật và khả năng vận hành. Giữ hai vị trí Figma chờ minh chứng. |
| Mobile Dev - Chapter 3.pdf, 4–19; Chapter_3_Mobile_App_Design_EN_with_examples_final.pdf, 6–23, 26–41, 46–51 | Thành phần, luồng, truy cập, trạng thái. Ví dụ Compose, mô phỏng chạm và animation minh họa nguyên tắc. | Ch. 7, 9, một phần | Kiểm từng S01–S09. Dùng điểm iOS, Dynamic Type, VoiceOver và các tỷ lệ đo theo cặp màu. |
| Chapter_3_Knowledge_Check_Spot_the_UI_Problems.pdf, 3–27 | 12 màn hình sai, mỗi màn có trang đáp án. Tr. 4, 8, 12, 14, 16, 18, 22, 24, 26 áp dụng trực tiếp theo ngữ cảnh. | Ch. 7, 9, một phần | Bổ sung nhãn bền vững, bàn phím, bước quay lại, thứ bậc nút, lỗi cạnh trường, trạng thái offline và kiểm tra VoiceOver. Trang 18 minh họa cache có dữ liệu cũ. Đặc tả CampusBeat chỉ lưu bền phiên học, do quyền tin/media có thể bị thu hồi. |
| Mobile Dev - Chapter 4.pdf, 3–13 | Tách trình bày, nghiệp vụ, dữ liệu. MVC, MVP, MVVM, VIPER, MVI, Redux là các mẫu minh họa. | Ch. 4–6, một phần | Chỉ rõ nguồn trạng thái và ranh giới tin cậy, dùng hooks, Context, dịch vụ và repository đang có trong thiết kế. |
| Mobile Dev - Chapter 5.pdf, 9–13, 16–23 | Tài nguyên HTTP, phân trang, lỗi, cache. Nhận định PATCH luôn lũy đẳng ở tr. 17 cần điều kiện. Stateless tr. 13 nói về ngữ cảnh mỗi request, vẫn có tài nguyên bền như lịch sử. | Ch. 6, 8–9, một phần | Phân biệt Data API/RPC/Edge Function, chỉ định quyền, hợp đồng JSON, con trỏ, ánh xạ lỗi và tính lũy đẳng theo nghiệp vụ. Đối chiếu RFC 9110 §9.2.2, RFC 5789 §2. |
| Mobile Dev - Chapter 6.pdf, 3–5, 8–13, 15–17 | Vòng đời scene iOS, vòng đời thành phần React, trạng thái cục bộ/chia sẻ/máy chủ/môi trường. Redux là một phương án. | Ch. 4–7, 9, khá | Làm rõ lúc active/inactive/background, tiến trình tạm ngưng và mở lại, xử lý mất mạng và bảo toàn tài khoản. |
| Mobile Dev - Chapter 7.pdf, 8–11, 13–21 | Chi phí năng lượng, sai số, quyền và lấy mẫu. Bảng cảm biến là tham khảo. | Ch. 10, ngầm định | Ghi lý do không xin quyền cảm biến. Hai hành trình chỉ cần thời gian, thao tác người dùng và dữ liệu HCMUT. |
| Mobile Dev - Chapter 8.pdf, 9–12, 16–24 | Ký, phân phối, cập nhật, bảo trì, báo cáo crash. Tr. 10 gắn 299 USD với tổ chức quá rộng, đây là Enterprise Program. Tr. 16 là ví dụ công cụ OTA tại thời điểm soạn slide. | Ch. 10–11, một phần | Tách ad hoc, TestFlight và App Review, nêu điều kiện riêng tư/xóa tài khoản và quy trình chẩn đoán có kiểm soát. |

Đã đọc nội dung chữ và kiểm tra trực quan các trang minh họa của cả 13 PDF. Với bộ Knowledge Check, đã xem 12 màn hình, 12 trang giải và bảng tổng hợp 48 lỗi ở tr. 27. Q2/Q4/Q7 chuyển thành nguyên tắc giảm nhập, tách hành động khó đảo ngược và phản hồi sớm. Q9 cung cấp cách kiểm tra theme khi có thiết kế tương ứng. Q10 cung cấp nguyên tắc tối thiểu hóa dữ liệu, còn cổng xác thực HCMUT có lý do về phạm vi thí điểm. Các đề xuất bàn phím điện thoại, tải video lên, quyền vị trí, theme động và biểu mẫu đặt vé nằm ngoài chức năng CampusBeat.

## Audit trước chỉnh sửa

| Mã và mức | Vị trí | Nhận định và cơ sở | Cách xử lý |
|---|---|---|---|
| A01 CRITICAL | Ch. 4 §4.3, ch. 6 §6.2–6.3, TC08/09 | Hook nhận email, nhưng danh sách vận hành chưa đặc tả ranh giới giữa cho tạo Auth User và cấp vai trò. Tài khoản có JWT và quyền đọc bảng gốc/RPC có thể bỏ qua kiểm tra ứng dụng nếu cấu hình grants/RLS sai. Căn cứ Supabase Auth Hooks, Securing your API, RLS. | Gắn quyền biên tập bằng UID trong danh sách riêng do quản trị viên cấp; kiểm tra quyền hiện hành trên cả RPC và đường gọi trực tiếp. Mở rộng ca kiểm thử trực tiếp và phân quyền. |
| A02 CRITICAL | UC03/08, NFR05, ch. 4–6, TC10 | URL đối tượng dùng chung không mang ngữ cảnh playlist. Khi A bị ẩn mà B còn đủ điều kiện, Storage vẫn có thể phục vụ URL đã biết của Track. Phản hồi HTTP đã mở và byte đã đệm cũng không được thu hồi từ máy khách. Căn cứ Supabase Storage Downloads và Access Control. | Giữ quy tắc Track dùng chung. Phân biệt yêu cầu mở playlist và GET trực tiếp. Thử URL cũ ở hai thời điểm, cấm signed URL cho đường phát MVP và nghiệm thu trên iPhone. |
| A03 HIGH | UC05/06, ch. 4–7, TC05/06/09 | Điều hướng khóa khi hết phiên chưa giải thích lúc mở nguội ngoại tuyến; yêu cầu chống trùng chưa chỉ rõ cạnh tranh và lỗi xác nhận. Slide Ch. 6 tr. 3–5, 8–13; UIKit/AppState. | Chỉ phục hồi phiên đang diễn ra của danh tính cục bộ chưa đăng xuất, chưa biết bị thu hồi. Chốt cục bộ nguyên tử, tách tái xác thực và lỗi mạng, kiểm thử kết thúc lặp/đồng thời. |
| A04 HIGH | Ch. 6 §6.3, ch. 8–9 | Thiếu mã lỗi phân loại, ví dụ JSON, quy tắc con trỏ khi lọc/quyền thay đổi, và đường sửa/xóa bookmark của mục ẩn. Slide Ch. 5 tr. 16–23 và PostgREST Errors. | Bổ sung hợp đồng và kiểm thử theo đường gọi, giữ khóa/nhãn của bảng và API hiện có. |
| A05 HIGH | Ch. 7, NFR04, TC12 | S01/S02 và S08/S09 gộp, thiếu tiêu đề/đường quay lại theo màn, bàn phím/nhãn biểu mẫu, thứ bậc nút, cách xử lý trạng thái và tiêu chí tương phản. Sơ đồ thiếu lối tắt playlist → Focus → Lịch sử. Slide thiết kế EN tr. 8–12, 18–20, 26–41; Knowledge Check tr. 4, 8, 12, 16, 18, 24. | Đặc tả từng màn S01–S09 và nối hai lối tắt, sửa phép thử. Dùng tiêu chí iOS/HIG, tính tương phản trên màu đề xuất. |
| A06 HIGH | Ch. 10 §10.3–10.5, ch. 11 | Có build ad hoc nhưng thiếu cổng TestFlight, App Review, xóa tài khoản trong ứng dụng khi phát hành, chẩn đoán và trách nhiệm bảo trì. Slide Ch. 8 tr. 9–12, 16–24; Apple TestFlight, App Review, App Privacy. | Tách khỏi nghiệm thu MVP, ghi mốc và điều kiện, dùng log đã lọc. |
| A07 MEDIUM | Ch. 1–3, 11 | Nhu cầu HCMUT là giả định hợp lý. Chưa nêu hệ quả nếu hai hành trình ít giá trị hơn công cụ đang dùng, hoặc người vận hành không duy trì nguồn. Slide Ch. 1 tr. 8–9, 16–18; Chapter2_.pdf tr. 2, 12–16, 20, 34–39. | Nêu trade-off native/cross-platform/web, hai user story và cách đo ba trụ cột; giữ điều kiện thí điểm. |
| A08 MEDIUM | Ch. 5 §5.5, ch. 6 §6.1, ch. 10 | Thiếu nhịp rà soát tin và tiêu chí phân biệt hết hạn, nguồn lỗi tạm và thu hồi. Không thấy quyết định về cảm biến. | Ghi quy trình nguồn và người phụ trách; nêu lý do không yêu cầu quyền cảm biến. |
| A09 MEDIUM | Ch. 4–6, 8–9 | Dữ liệu lịch sử cần bất biến khi đổi danh mục; biểu đồ cần nêu giả thiết và nhánh lỗi rõ. | Giữ ERD và hoạt động chính, chú thích phạm vi; thêm ca truy cập mục ẩn, xung đột, xác nhận lại quyền. |
| A10 LOW | Tóm tắt, ch. 7, 9, danh mục nguồn | Tóm tắt dùng thì có thể đọc như mô tả bản chạy. Khung Figma cần xác định tình trạng. Trang đối sánh, slide và nguồn kỹ thuật cần phân vai. | Chỉ rõ trạng thái đặc tả, giữ vị trí Figma, dẫn nguồn sát nhận định, kiểm tra build và phân trang. |


## Thay đổi theo chương

| Tệp | Thay đổi đã thực hiện | Nội dung giữ lại |
|---|---|---|
| report.tex | Tóm tắt xác định đầu ra hiện hành là đặc tả và kế hoạch kiểm thử. | Bìa, tên nhóm, MSSV hiện có, vị trí chờ, mục lục, danh mục và 11 lệnh nhập chương. |
| introduction.tex | Lý do chọn iPhone, hai user story từ giả định, cách thu bằng chứng về trải nghiệm, bảo mật và vận hành. | Hai hành trình, nhóm người dùng HCMUT, thứ tự MVP/cộng đồng/dài hạn. |
| relative_work.tex | Cách dùng đối sánh làm mốc trong thử nghiệm, đặt bảng trước phần phân tích ví dụ. | Nguồn đối sánh YouTube, Spotify, Windows Focus và thông báo HCMUT. Ví dụ lịch sử giữ đúng ngày theo nguồn. |
| requirement_analys.tex | Phạm vi khôi phục ngoại tuyến, thời điểm có hiệu lực của thu hồi và ngưỡng tương phản. | Ba tác nhân, sơ đồ Use Case, FR01–FR08, UC01–UC08 và NFR01–NFR05. |
| architecture.tex | Trách nhiệm ba tầng, lý do dùng RN/TS và Context, cấp vai trò theo UID và vòng đời iOS. Công cụ vận hành đi qua Auth/Data API trong sơ đồ. | Expo development build, Supabase, SQLite/Keychain, hai dịch vụ điều phối phát và Focus. |
| workflows.tex | Ghi nguyên tử, khôi phục có điều kiện, chặn phản hồi cũ, phân biệt hết hạn và thu hồi, lịch rà nguồn. | Hai activity diagram, luồng chính, nhãn hạn mơ hồ, nghỉ 5 phút và tính tuần theo phần giao nhau. |
| data_api.tex | Hợp đồng JSON/HTTP, khóa và con trỏ, quy tắc xử lý lỗi, các quyền API/Storage, mục đã lưu bị ẩn và xung đột ghi. | Hai ERD, UUID theo chủ, dữ liệu khoa/ngành, quan hệ Track dùng chung và bộ RPC/Edge Function đề xuất. |
| uiux.tex | Rà 9 màn, mô tả thành phần/luồng/trạng thái/trợ năng, làm rõ lối tắt trong sơ đồ và tiêu chí đo. | Bốn tab, hai hành trình, bảng màu và hai vị trí chờ ảnh Figma. |
| traceability.tex | Liên kết quyền mở playlist và đọc tệp, lỗi lưu, thời điểm chốt và TC12 xuyên màn. | Truy vết cả 8 FR/UC và 5 NFR. |
| testing.tex | Ca thử thêm nhánh gọi trực tiếp, tranh chấp ghi, hỏng giao dịch cục bộ, đổi JWT/tua, trả lời muộn và kiểm tra VoiceOver. | Giữ TC01–TC13 và trạng thái chưa chạy. Giữ thử tách tuần 600/900 giây. |
| constraints.tex | Người phụ trách duyệt/tái kiểm tra, giới hạn dò địa chỉ, lý do không dùng cảm biến, TestFlight, App Review, riêng tư và bảo trì. | Mô hình biên tập thủ công, dự toán băng thông, quyền nội dung, phạm vi iPhone và giới hạn thí điểm. |
| conclusion.tex | Ưu tiên bản thử đi hết hai hành trình với danh mục nhỏ, điều kiện mở thí điểm và phát hành. | Lộ trình sáu tuần dưới dạng giả định, công việc cần bằng chứng và kịch bản trình diễn. |
| refs/campusbeat.bib | Bổ sung slide và nguồn chính thức. Kiểm tra khóa trích dẫn, DOI theo bản của nhà xuất bản và các nguồn kỹ thuật liên quan. | Giữ các nguồn còn hỗ trợ trực tiếp cho nội dung. |

## Đối chiếu kỹ thuật và câu hỏi bảo vệ

- **Vì sao cần bản cài iPhone?** Giá trị mobile tập trung vào phiên học ngắn có gián đoạn, bộ phát và thao tác VoiceOver. Tin, tìm kiếm và liên kết gốc cũng có thể phục vụ qua web. Hai hành trình cần được so với công cụ người dùng đang dùng trước khi mở rộng.
- **Ai có thể truy cập và ai cấp quyền?** Xét tư cách theo danh sách đợt thử và xác nhận hộp thư. Quyền sinh viên dựa trên UID, email Auth hiện hành và hiệu lực xét duyệt. Quyền biên tập do người vận hành cấp riêng theo UID. Tình trạng đăng ký có thể bị dò theo địa chỉ qua khác biệt phản hồi trực tiếp, nên cần giới hạn tần suất và kiểm tra lạm dụng.
- **Ẩn playlist có tác động gì đến bài dùng chung?** Yêu cầu mở qua playlist bị ẩn thất bại. GET đã xác thực tới đối tượng vẫn được phép nếu còn playlist đủ điều kiện. Thu hồi bản thu chặn yêu cầu mới sau khi quyền mất hiệu lực. Byte đã tải và phản hồi đang mở có thể còn dùng. TC03/09/10 phải kiểm tra trực tiếp GET, Range nếu có, đổi JWT và thử tạo URL ký sẵn bằng quyền sinh viên.
- **Điều gì xảy ra nếu iOS dừng JavaScript?** SQLite lưu mốc trước khi đếm, lúc trở lại tính lại từ mốc. Chỉ phục hồi phiên cũ theo điều kiện danh tính cục bộ. Khi có mạng, quyền và bản ghi trên máy chủ được kiểm tra lại. Phép tính giả định đồng hồ hệ thống ổn định, còn số phút là thời gian được bộ đếm ghi nhận. TC05/06/09/13 bao phủ các nhánh phục hồi, chống lặp và tuần Việt Nam.
- **Tin trễ hạn hoặc bị rút có giống nhau không?** Tin hết hạn và còn công bố đọc được với nhãn. Tin bị ẩn chỉ còn trạng thái để bỏ lưu, không trả thông tin chi tiết. Lỗi kết nối yêu cầu thử lại. Mốc đóng tại nguồn và giờ sự kiện là hai trường khác nhau. TC04/07/08/10 kiểm tra các nhánh chính.
- **Có thể phát hành ngay không?** Phần thiết kế có mốc thử nội bộ và điều kiện App Review. Hiện chưa có bản ký, hồ sơ quyền nội dung hay ca nghiệm thu chạy thực tế.

## Nguồn kiểm chứng chính

- Chuẩn HTTP và lỗi RPC. [RFC 9110 §9.2.2](https://www.rfc-editor.org/rfc/rfc9110.html#name-idempotent-methods), [RFC 5789 §2](https://www.rfc-editor.org/rfc/rfc5789.html#section-2), [PostgREST Errors](https://docs.postgrest.org/en/stable/references/errors.html).
- Quyền đăng ký, Data API và Storage. [Supabase Auth Hooks](https://supabase.com/docs/guides/auth/auth-hooks), [Securing your API](https://supabase.com/docs/guides/api/securing-your-api), [Private buckets](https://supabase.com/docs/guides/storage/serving/downloads), [Storage Helper Functions](https://supabase.com/docs/guides/storage/schema/helper-functions#storageallow_only_operation).
- Vòng đời và bộ phát. [UIKit](https://developer.apple.com/documentation/uikit/preparing-your-ui-to-run-in-the-background), [React Native AppState](https://reactnative.dev/docs/appstate), [Expo Audio](https://docs.expo.dev/versions/latest/sdk/audio/), [Expo Video](https://docs.expo.dev/versions/latest/sdk/video/).
- Khả năng tiếp cận. 44 × 44 pt là kích thước mặc định Apple khuyến nghị cho điều khiển iOS và là ngưỡng nhóm chọn. HIG hiện hành có mức tối thiểu riêng. Các ngưỡng 4,5:1 và 3:1 được dùng làm tiêu chí thiết kế; hai cặp màu tĩnh đã tính ra 13,38:1 và 7,82:1. Số liệu chạm, % phóng to và kết quả thử người dùng trong slide thuộc ví dụ minh họa. [Apple HIG Accessibility](https://developer.apple.com/design/human-interface-guidelines/accessibility), [WCAG 2.2 SC 1.4.3](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html), [WCAG 2.2 SC 1.4.11](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html).
- Phân phối và bảo trì. Tr. 16 của Chapter 8 minh họa Visual Studio App Center/CodePush. Dịch vụ App Center đã ngừng, còn cách triển khai OTA tương thích runtime cần theo tài liệu nền tảng hiện hành. [Microsoft App Center Retirement](https://learn.microsoft.com/en-us/appcenter/retirement), [Expo Runtime Versions](https://docs.expo.dev/eas-update/runtime-versions/), [Apple TestFlight](https://developer.apple.com/testflight/), [App Review Guidelines](https://developer.apple.com/app-store/review/guidelines/), [Xóa tài khoản](https://developer.apple.com/help/app-review/guideline-reference/5-1-1-account-deletion).
- Đầu vào HCMUT. Đã kiểm tra trực tiếp văn bản học bổng và các hướng dẫn về miền email. Nội dung BizTech Talk được đối chiếu qua phần văn bản được lập chỉ mục của cẩm nang OISP và bài của đơn vị tổ chức. Máy chủ OISP trả lỗi khi tải trực tiếp tài liệu ở lượt rà soát này. [Thông báo 216/TB-CTSV](https://fme.hcmut.edu.vn/wp-content/uploads/2025/09/2025.09.08_216_TB-CTSV_Thong-bao-du-tuyen-hoc-bong-Taisei-Oncho-nam-hoc-2025-2026.pdf), [MyBK](https://mybk.hcmut.edu.vn/bksi/public/en/blog/huong-dan-sinh-vien-quen-mat-khau-bknetid), [CSEeL](https://elearning-cse.hcmut.edu.vn/), [Cẩm nang OISP 2024](https://oisp.hcmut.edu.vn/wp-content/uploads/2024/05/2.-BK-OISP-Cam-nang-tuyen-sinh-CT-DTQT-2024.pdf).

## Bằng chứng và quyết định còn chờ

| Mốc | Bằng chứng cần có |
|---|---|
| Bảo vệ bản phân tích–thiết kế | Ảnh Figma thật S03/S05 và S06/S09, nguyên mẫu đi được hai luồng cùng nhánh quay lại. Kiểm tra đường dẫn nguồn OISP khi nộp. |
| Xác thực nhu cầu | Phỏng vấn sinh viên HCMUT và thử nguyên mẫu. Ghi số người, cách chọn mẫu, khả năng hoàn thành, trở ngại quan sát được và thay đổi thiết kế. |
| Vận hành thí điểm | Người có trách nhiệm xét duyệt và thu hồi, thời hạn lưu/xóa dữ liệu, danh sách thử hợp lệ, cấu hình SMTP và mẫu nội dung có căn cứ sử dụng. Việc kiểm tra thủ công cần được nhóm thống nhất; quyền truy cập SSO/học vụ chưa được xác nhận. |
| Nghiệm thu ứng dụng | Mã nguồn, bản ký, thiết bị iPhone và log đã lọc của TC01–TC13. Ưu tiên đọc trực tiếp Storage, VoiceOver và chữ lớn, gián đoạn media, mở nguội ngoại tuyến, đổi tài khoản và tranh chấp đồng bộ. |
| Mở rộng hoặc phát hành | Phản hồi thử người dùng, điều kiện ký/phân phối, dữ liệu App Privacy, cách khởi tạo xóa tài khoản trong app, hồ sơ quyền nội dung và người nhận báo cáo lỗi. |


## Kiểm tra bản bàn giao

Tectonic 0.17.0 dùng bộ gói đã lưu tại máy và chạy BibTeX. Bản xuất A4 có 49 trang, 318.939 byte. Hai PDF bàn giao giống nhau, SHA-256 `94f17c2da3cab43dd62194359391b86582480af61eaf983c193d13ff43d6aca0`. Nguồn có 11 chương, 7 sơ đồ TikZ, 1 hình giữ hai vị trí ảnh Figma, 10 bảng có chú thích và 60 khóa BibTeX đều được trích dẫn. Kiểm tra tĩnh xác nhận 33 nhãn không trùng, không thiếu tham chiếu, đủ FR01–FR08, UC01–UC08, NFR01–NFR05, S01–S09 và TC01–TC13. Phần kiểm tra này đánh giá tài liệu và sự nhất quán thiết kế.

Đã dựng ảnh tất cả trang. Kiểm tra bìa và trang trống hai mặt, mục lục/danh mục tr. 4–6, Use Case tr. 12, kiến trúc tr. 16, hoạt động tr. 20–21, ERD tr. 23–24, API tr. 27–28, UI tr. 29–34, ma trận tr. 34–35, bảng kiểm thử tr. 36–39, lộ trình tr. 45 và tài liệu tham khảo tr. 46–49. Log không báo tràn, thiếu ký tự, tham chiếu hoặc trích dẫn chưa giải quyết. Còn thông báo môi trường về Fontconfig, mã hóa chú thích trong anyfontsize, inputenc với bộ máy Unicode và mẫu ngắt từ tiếng Việt của babel. Đã kiểm tra hiển thị dấu tiếng Việt. Mẫu lớp, logo và tệp ví dụ trùng bản checkpoint.

**Mức sẵn sàng:** bản báo cáo có thể dùng để bảo vệ phương án phân tích–thiết kế và giải thích các đánh đổi. Bằng chứng Figma, khảo sát, dữ liệu có quyền, cấu hình Supabase và kết quả chạy trên iPhone còn cần cho nghiệm thu sản phẩm.
