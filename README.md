# CampusBeat

CampusBeat là đồ án ứng dụng Android cho sinh viên Bách khoa. Khách có thể xem video YouTube, nghe nhạc Jamendo và đọc bản tin. Người dùng đăng nhập để lưu nội dung. Quản trị viên quản lý nội dung ngay trong ứng dụng.

Ứng dụng Android dùng React Native, TypeScript và Expo SDK 58. Supabase cung cấp xác thực, dữ liệu và ảnh bìa. Nhóm phát triển và nghiệm thu trên Android Studio Emulator.

| Đường dẫn                          | Nội dung                                                                            |
| ---------------------------------- | ----------------------------------------------------------------------------------- |
| [mobile/](mobile/)                 | Ứng dụng Expo, điều hướng và kết nối Supabase                                        |
| [supabase/](supabase/)             | Cấu hình local, migration, dữ liệu mẫu và kiểm thử cơ sở dữ liệu                     |
| [docs/report/](docs/report/)       | Nguồn LaTeX và [PDF đặc tả hiện hành](docs/report/report.pdf)                       |
| [docs/design/](docs/design/)       | [Preview 14 màn hình](docs/design/campusbeat-android-preview.png) và gói nhập Figma |
| [docs/reference/](docs/reference/) | Slide học phần và báo cáo tham chiếu                                                |
| [docs/archive/](docs/archive/)     | Báo cáo, ghi chú và bản khởi đầu Flutter trước đây                                  |

Ứng dụng có ba tab **Trang chủ**, **Thư viện** và **Tài khoản**:

- Khách xem video YouTube nhúng, nghe nhạc Jamendo (phát nền, điều khiển trên màn khóa), tìm kiếm không dấu và đọc bản tin theo chuyên mục.
- Người dùng đăng ký bằng mã OTP qua email, lưu nội dung và mở lại trong Thư viện. Khách bấm Lưu sẽ được chuyển sang đăng nhập rồi quay lại đúng mục.
- Quản trị viên mở **Quản lý nội dung** từ tab Tài khoản để soạn, sửa, gỡ, đăng lại bản tin và thêm video hoặc bài hát từ liên kết.

| Thư mục | Nội dung |
| --- | --- |
| `mobile/src/app/` | Màn hình theo expo-router (S01–S14) |
| `mobile/src/lib/` | Gọi RPC và Edge Functions, kiểu dữ liệu theo hợp đồng API |
| `mobile/src/providers/` | Phiên đăng nhập, vai trò và trình phát nhạc |
| `supabase/migrations/` | Lược đồ, quyền, RPC A01–A24 |
| `supabase/functions/` | Edge Functions A13, A14, A18–A20 |
| `supabase/tests/` | Kiểm thử pgTAP cho quyền và API |

Xem [kế hoạch triển khai và phân công nhóm](docs/IMPLEMENTATION_PLAN.md) để biết đầu việc, người phụ trách và thứ tự tích hợp.

## Chạy trên Windows, macOS và Linux

Cài [Node.js](https://nodejs.org/) từ 22.13 trở lên, JDK 17, [Android Studio](https://developer.android.com/studio) và Docker. Trên Windows và macOS có thể dùng [Docker Desktop](https://docs.docker.com/desktop/). Trong **SDK Manager**, cài Android SDK Platform 37, Build-Tools, Platform-Tools và Android Emulator. Trong **Device Manager**, tạo và khởi động một máy ảo Android, chẳng hạn API 36 với Google APIs. Chọn system image phù hợp với kiến trúc máy, chẳng hạn arm64 trên Apple Silicon. [Hướng dẫn Expo cho máy ảo Android](https://docs.expo.dev/get-started/set-up-your-environment/?buildEnv=local&device=simulated&mode=development-build&platform=android)

### Windows (PowerShell)

Nếu Android SDK dùng vị trí mặc định, chạy các lệnh sau trong terminal dành cho ứng dụng. Nếu SDK nằm ở nơi khác, lấy đường dẫn **Android SDK Location** trong Android Studio.

```powershell
$env:ANDROID_HOME = "$env:LOCALAPPDATA\Android\Sdk"
$env:Path = "$env:ANDROID_HOME\platform-tools;$env:Path"
java -version
adb devices
```

Nếu `java -version` chưa báo Java 17, đặt `JAVA_HOME` tới thư mục cài JDK 17 và thêm `%JAVA_HOME%\bin` vào Path của Windows.

### macOS (Terminal)

```sh
export JAVA_HOME=$(/usr/libexec/java_home -v 17)
export ANDROID_HOME="$HOME/Library/Android/sdk"
export PATH="$JAVA_HOME/bin:$ANDROID_HOME/platform-tools:$PATH"
java -version
adb devices
```

Trên Linux, dùng các lệnh tương tự và đặt `ANDROID_HOME` theo vị trí SDK thực tế, thường là `$HOME/Android/Sdk`. Đặt JDK 17 trên `PATH` hoặc qua `JAVA_HOME`. Trước khi chạy ứng dụng, `adb devices` phải liệt kê máy ảo với trạng thái `device`.

### 1. Chạy Supabase

Mở Docker, sau đó chạy từ thư mục gốc của repo. Lần đầu CLI tải các image và áp dụng migration cùng dữ liệu mẫu.

```sh
npx --yes supabase@3.4.0 start
npx --yes supabase@3.4.0 status
```

Sao chép **Publishable key** từ kết quả `status`. Supabase Studio mở tại `http://127.0.0.1:54323`. Hộp thư OTP local mở tại `http://127.0.0.1:54324`. Muốn gửi OTP tới hộp thư thật (TC08), sao chép `.env.example` thành `.env` ở thư mục gốc, điền `SMTP_USER` và `SMTP_PASS` (Gmail App Password), rồi chạy lại `supabase stop` và `supabase start`. [Hướng dẫn Supabase local](https://supabase.com/docs/guides/local-development/cli/getting-started)

#### Tài khoản và dữ liệu mẫu

`supabase/seed.sql` tạo ba tài khoản đã xác nhận email, cùng mật khẩu `CampusBeat123`:

| Email | Vai trò |
| --- | --- |
| `admin@campusbeat.test` | Quản trị viên |
| `u1@campusbeat.test` | Tài khoản thường U1, đã lưu sẵn một mục mỗi loại |
| `u2@campusbeat.test` | Tài khoản thường U2 |

Seed có video YouTube cho phép nhúng, bài Jamendo có giấy phép Creative Commons và một bản tin cho mỗi chuyên mục. Ảnh bìa bản tin nằm trong `supabase/covers/`, CLI tự tải lên bucket `covers` khi `start` hoặc `db reset`. Chạy `npx --yes supabase@3.4.0 db reset` để dựng lại dữ liệu từ đầu.

#### Khóa nhà cung cấp

Edge Functions đọc khóa YouTube và Jamendo từ `supabase/functions/.env`. Tạo file từ mẫu rồi điền giá trị thật. File này không được commit.

```sh
cp supabase/functions/.env.example supabase/functions/.env
```

- `YOUTUBE_API_KEY`: tạo trong Google Cloud Console, bật **YouTube Data API v3** và giới hạn khóa chỉ dùng API này.
- `JAMENDO_CLIENT_ID`: lấy **Client ID** của ứng dụng trên [Jamendo Developer Portal](https://devportal.jamendo.com).

Mở một terminal riêng và giữ lệnh sau chạy trong lúc dùng app. Lệnh phục vụ các hàm phát nhạc, ảnh bìa và thêm liên kết tại `http://127.0.0.1:54321/functions/v1/`. Thiếu bước này, ảnh bìa bản tin không hiện, nhạc không phát và màn quản trị báo lỗi kết nối.

```sh
npx --yes supabase@3.4.0 functions serve --env-file supabase/functions/.env
```

### 2. Cấu hình và chạy ứng dụng

Từ thư mục gốc, dùng lệnh tương ứng với terminal của bạn.

```powershell
# Windows
Copy-Item mobile/.env.example mobile/.env.local
```

```sh
# macOS và Linux
cp mobile/.env.example mobile/.env.local
```

Điền publishable key vào `EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY`. Giữ `EXPO_PUBLIC_SUPABASE_URL=http://10.0.2.2:54321` khi dùng Supabase local trên Android Studio Emulator. Địa chỉ `10.0.2.2` trỏ về máy đang chạy trình giả lập. Chỉ dùng publishable key trong ứng dụng. [Mạng của Android Emulator](https://developer.android.com/studio/run/emulator-networking-address)

Trong terminal đã cấu hình JDK và SDK, chạy từ thư mục gốc.

```sh
cd mobile
npm ci
npm run android
```

Expo tạo dự án Android, biên dịch và cài development build lên máy ảo đang mở. Màn hình **Trang chủ** hiển thị ba nhóm video, nhạc và bản tin mẫu khi app kết nối được với Supabase. Các lần sau dùng `npm start` để bật Metro, rồi nhấn `a` để mở bản đã cài. Chạy lại `npm run android` khi thay đổi cấu hình hoặc thư viện có mã Android. [Cách Expo biên dịch ứng dụng cục bộ](https://docs.expo.dev/guides/local-app-development/)

### Kiểm tra khi phát triển

Chạy `npm run typecheck` và `npm run lint` trong `mobile/`. Khi Supabase đang chạy, dùng `npx --yes supabase@3.4.0 test db` từ thư mục gốc để kiểm tra quyền đọc và dữ liệu danh mục. Khi Edge Functions cũng đang chạy, `bash supabase/tests/acceptance/api.sh` kiểm tra phần API của các ca nghiệm thu, gồm cả gọi YouTube và Jamendo thật. Script ghi dữ liệu thử nên chạy `db reset` sau đó. Kết quả nghiệm thu nằm trong [`docs/acceptance/`](docs/acceptance/README.md). Dừng backend bằng `npx --yes supabase@3.4.0 stop`.

Mỗi thành viên tạo nhánh từ `main` cho phần việc của mình và mở pull request để nhóm review. Trong pull request, ghi phần đã làm, các bước kiểm tra và kết quả trên máy ảo Android nếu thay đổi liên quan đến giao diện hoặc luồng ứng dụng.

## Biên dịch đặc tả

Để biên dịch đặc tả bằng XeLaTeX và BibTeX, chạy từ thư mục gốc của repo.

```sh
cd docs/report
latexmk -xelatex -interaction=nonstopmode -halt-on-error report.tex
```
