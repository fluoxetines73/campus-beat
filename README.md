# CampusBeat

CampusBeat là đồ án ứng dụng Android cho sinh viên Bách khoa. Khách có thể xem video YouTube, nghe nhạc Jamendo và đọc bản tin. Người dùng đăng nhập để lưu nội dung. Quản trị viên quản lý nội dung ngay trong ứng dụng.

Nhóm sẽ dùng React Native, TypeScript và Expo cho ứng dụng, cùng Supabase cho xác thực, dữ liệu và ảnh bìa. Bản nghiệm thu chạy trên Android Studio Emulator.

| Đường dẫn | Nội dung |
| --- | --- |
| [mobile/](mobile/) | Vị trí khởi tạo ứng dụng Expo |
| [supabase/](supabase/) | Vị trí đặt migration, seed và Edge Functions |
| [docs/report/](docs/report/) | Nguồn LaTeX và [PDF đặc tả hiện hành](docs/report/report.pdf) |
| [docs/design/](docs/design/) | [Preview 14 màn hình](docs/design/campusbeat-android-preview.png) và gói nhập Figma |
| [docs/reference/](docs/reference/) | Slide học phần và báo cáo tham chiếu |
| [docs/archive/](docs/archive/) | Báo cáo, ghi chú và bản khởi đầu Flutter trước đây |

Ứng dụng và backend sẽ được khởi tạo trong các nhánh triển khai. Đọc đặc tả trước khi bắt đầu một luồng nghiệp vụ. Dùng mã màn hình, ca sử dụng và API trong báo cáo để đối chiếu thay đổi.

Mỗi thành viên tạo nhánh từ `main` cho phần việc của mình và mở pull request để nhóm review. Trong pull request, ghi phần đã làm, các bước kiểm tra và kết quả trên máy ảo Android nếu thay đổi liên quan đến giao diện hoặc luồng ứng dụng.

Để biên dịch đặc tả bằng XeLaTeX và BibTeX, chạy từ thư mục gốc của repo.

```sh
cd docs/report
latexmk -xelatex -interaction=nonstopmode -halt-on-error report.tex
```
