# CampusBeat

CampusBeat là ứng dụng Android dành cho sinh viên Bách khoa. Ứng dụng gom ba loại nội dung vào một nơi: **video YouTube** về học tập và đời sống sinh viên, **nhạc Jamendo** để nghe khi học, và **bản tin** về học bổng, việc làm, công tác xã hội, sự kiện.

Khách không cần tài khoản vẫn xem, nghe và đọc được. Người dùng đăng ký bằng email để lưu nội dung vào Thư viện. Quản trị viên đăng bản tin và thêm video, bài hát ngay trong ứng dụng.

<p align="center">
  <img src="docs/acceptance/screens/tc01-s01-home.jpg" width="160" alt="Trang chủ">
  <img src="docs/acceptance/screens/tc17-s06.jpg" width="160" alt="Đang phát">
  <img src="docs/acceptance/screens/tc03-top.jpg" width="160" alt="Bản tin">
  <img src="docs/acceptance/screens/tc13-restored.jpg" width="160" alt="Thư viện">
  <img src="docs/acceptance/screens/tc12-filled.jpg" width="160" alt="Soạn bản tin">
</p>

## Mục lục

- [Tính năng](#tính-năng)
- [Công nghệ](#công-nghệ)
- [Cấu trúc thư mục](#cấu-trúc-thư-mục)
- [Cài đặt lần đầu](#cài-đặt-lần-đầu)
  - [Bước 1. Cài công cụ](#bước-1-cài-công-cụ)
  - [Bước 2. Lấy mã nguồn](#bước-2-lấy-mã-nguồn)
  - [Bước 3. Đặt các file .env](#bước-3-đặt-các-file-env)
  - [Bước 4. Chạy Supabase](#bước-4-chạy-supabase)
  - [Bước 5. Chạy Edge Functions](#bước-5-chạy-edge-functions)
  - [Bước 6. Tạo máy ảo và chạy ứng dụng](#bước-6-tạo-máy-ảo-và-chạy-ứng-dụng)
- [Chạy hằng ngày](#chạy-hằng-ngày)
- [Tài khoản và dữ liệu mẫu](#tài-khoản-và-dữ-liệu-mẫu)
- [Kiểm thử](#kiểm-thử)
- [Xử lý sự cố](#xử-lý-sự-cố)
- [Tài liệu dự án](#tài-liệu-dự-án)

## Tính năng

Ứng dụng có ba tab **Trang chủ**, **Thư viện** và **Tài khoản**.

| Vai trò | Làm được gì |
| --- | --- |
| Khách | Xem video YouTube nhúng ngay trong app. Nghe nhạc Jamendo theo danh sách, tiếp tục phát khi tắt màn hình và điều khiển trên màn khóa. Đọc bản tin theo chuyên mục. Tìm kiếm không cần gõ dấu. |
| Người dùng | Đăng ký bằng mã OTP 6 số gửi qua email. Lưu video, bài hát, bản tin và mở lại trong Thư viện. Khách bấm Lưu được chuyển sang đăng nhập rồi quay về đúng mục đang xem. |
| Quản trị viên | Mở **Quản lý nội dung** trong tab Tài khoản. Soạn, sửa, gỡ và đăng lại bản tin kèm ảnh bìa. Thêm video hoặc bài hát bằng cách dán liên kết YouTube hay Jamendo, có xem trước và báo trùng. |

Đặc tả đầy đủ 14 màn hình (S01–S14), 24 API (A01–A24) và 18 ca nghiệm thu nằm trong [báo cáo đặc tả](docs/report/report.pdf). Kết quả nghiệm thu nằm trong [biên bản nghiệm thu](docs/acceptance/README.md).

## Công nghệ

| Phần | Công nghệ |
| --- | --- |
| Ứng dụng | React Native 0.88, TypeScript, Expo SDK 58, expo-router, TanStack Query |
| Media | YouTube IFrame Player qua `react-native-webview`; `expo-audio` cho nhạc nền và màn khóa |
| Backend | Supabase: Postgres, Auth (OTP email), Storage (ảnh bìa), Edge Functions (Deno) |
| Nguồn nội dung | YouTube Data API v3, Jamendo API v3 |
| Kiểm thử | pgTAP cho quyền dữ liệu, script API cho ca nghiệm thu, Android Studio Emulator |

Mọi thao tác ghi đều được kiểm tra quyền ở backend. Khóa YouTube, Jamendo và service role chỉ nằm ở phía máy chủ, ứng dụng chỉ giữ publishable key.

## Cấu trúc thư mục

| Đường dẫn | Nội dung |
| --- | --- |
| `mobile/src/app/` | Màn hình S01–S14 theo expo-router |
| `mobile/src/components/` | Thành phần giao diện dùng chung, trình phát YouTube |
| `mobile/src/lib/` | Gọi RPC và Edge Functions, kiểu dữ liệu theo hợp đồng API |
| `mobile/src/providers/` | Phiên đăng nhập, vai trò và trình phát nhạc |
| `supabase/migrations/` | Lược đồ, quyền và RPC A01–A24 |
| `supabase/functions/` | Edge Functions: phát nhạc, ảnh bìa, xem trước và thêm liên kết |
| `supabase/seed.sql`, `supabase/covers/` | Tài khoản, nội dung và ảnh bìa mẫu |
| `supabase/tests/` | Kiểm thử pgTAP và script nghiệm thu API |
| `docs/report/` | Nguồn LaTeX và [PDF đặc tả](docs/report/report.pdf), ảnh thiết kế S01–S14 |
| `docs/acceptance/` | Biên bản nghiệm thu TC01–TC18 và ảnh chụp |
| `docs/design/` | [Preview 14 màn hình](docs/design/campusbeat-android-preview.png) và gói nhập Figma |
| `docs/IMPLEMENTATION_PLAN.md` | Kế hoạch triển khai và phân công nhóm |
| `docs/reference/`, `docs/archive/` | Tài liệu tham chiếu và bản cũ, chỉ để tra cứu |

## Cài đặt lần đầu

Toàn bộ hệ thống chạy trên máy của bạn: Supabase chạy trong Docker, ứng dụng chạy trên Android Studio Emulator. Lần đầu mất khoảng 30–60 phút, phần lớn là thời gian tải.

**Máy cần có:**
- RAM từ 16 GB (tối thiểu 8 GB, khi đó máy ảo chạy chậm).
- Còn trống **ít nhất 25 GB** ổ đĩa: Android SDK và NDK khoảng 10 GB, image Docker khoảng 5 GB, bộ nhớ đệm Gradle và npm khoảng 5 GB.
- Kết nối Internet trong lần cài đầu tiên.

### Bước 1. Cài công cụ

Cần năm công cụ:

| Công cụ | Phiên bản | Dùng để |
| --- | --- | --- |
| Git | bất kỳ | Tải mã nguồn |
| Node.js | từ 22.13 | Chạy Expo và Supabase CLI |
| JDK | 17 | Biên dịch ứng dụng Android |
| Android Studio | bản mới nhất | Android SDK và máy ảo |
| Docker Desktop | bản mới nhất | Chạy Supabase local |

<details open>
<summary><b>macOS</b></summary>

1. Cài [Homebrew](https://brew.sh) nếu chưa có, rồi chạy trong **Terminal**:

   ```sh
   brew install git node
   brew install --cask zulu@17 android-studio docker-desktop
   ```

2. Mở **Docker Desktop** một lần, chấp nhận điều khoản và chờ biểu tượng cá voi trên thanh menu báo đang chạy.

3. Mở **Android Studio** và đi hết trình hướng dẫn cài đặt (chọn **Standard**). Sau đó vào **Settings → Languages & Frameworks → Android SDK**:
   - Tab **SDK Platforms**: tick **Android 16.0 (API 36)** hoặc mới hơn.
   - Tab **SDK Tools**: tick **Android SDK Build-Tools**, **Android SDK Platform-Tools**, **Android Emulator**. Bấm **Apply**.

4. Thêm biến môi trường vào cuối file `~/.zshrc` (mở bằng `open -e ~/.zshrc`):

   ```sh
   export JAVA_HOME=$(/usr/libexec/java_home -v 17)
   export ANDROID_HOME="$HOME/Library/Android/sdk"
   export PATH="$JAVA_HOME/bin:$ANDROID_HOME/platform-tools:$ANDROID_HOME/emulator:$PATH"
   ```

   Đóng Terminal, mở lại rồi kiểm tra:

   ```sh
   node -v          # v22.13 trở lên
   java -version    # phải là 17
   adb version
   docker info      # không báo lỗi kết nối
   ```

</details>

<details open>
<summary><b>Windows 10/11</b></summary>

1. Mở **PowerShell** và chạy:

   ```powershell
   winget install --id Git.Git -e
   winget install --id OpenJS.NodeJS.LTS -e
   winget install --id Microsoft.OpenJDK.17 -e
   winget install --id Google.AndroidStudio -e
   winget install --id Docker.DockerDesktop -e
   ```

   Docker Desktop cần WSL 2. Nếu Docker báo thiếu WSL, mở PowerShell bằng **Run as administrator**, chạy `wsl --install` rồi khởi động lại máy.

2. Cho phép PowerShell chạy `npm` và `npx` (chỉ làm một lần):

   ```powershell
   Set-ExecutionPolicy -Scope CurrentUser RemoteSigned
   ```

3. Mở **Docker Desktop** một lần, chấp nhận điều khoản và chờ góc dưới trái báo **Engine running**.

4. Mở **Android Studio** và đi hết trình hướng dẫn cài đặt (chọn **Standard**). Sau đó vào **File → Settings → Languages & Frameworks → Android SDK**:
   - Tab **SDK Platforms**: tick **Android 16.0 (API 36)** hoặc mới hơn.
   - Tab **SDK Tools**: tick **Android SDK Build-Tools**, **Android SDK Platform-Tools**, **Android Emulator** và **Android Emulator hypervisor driver**. Bấm **Apply**.

5. Đặt biến môi trường cố định cho tài khoản của bạn. Đổi đường dẫn JDK nếu thư mục cài của bạn khác (xem trong `C:\Program Files\Microsoft\`):

   ```powershell
   $sdk = "$env:LOCALAPPDATA\Android\Sdk"
   $jdk = (Get-ChildItem "C:\Program Files\Microsoft\jdk-17*" | Select-Object -First 1).FullName
   [Environment]::SetEnvironmentVariable("ANDROID_HOME", $sdk, "User")
   [Environment]::SetEnvironmentVariable("JAVA_HOME", $jdk, "User")
   $path = [Environment]::GetEnvironmentVariable("Path", "User")
   [Environment]::SetEnvironmentVariable("Path", "$path;$jdk\bin;$sdk\platform-tools;$sdk\emulator", "User")
   ```

   Đóng **tất cả** cửa sổ PowerShell, mở lại rồi kiểm tra:

   ```powershell
   node -v          # v22.13 trở lên
   java -version    # phải là 17
   adb version
   docker info      # không báo lỗi kết nối
   ```

</details>

Trên Linux, cài các công cụ tương ứng bằng trình quản lý gói, đặt `ANDROID_HOME` thường là `$HOME/Android/Sdk` và cho `docker` chạy không cần `sudo`.

### Bước 2. Lấy mã nguồn

```sh
git clone https://github.com/fluoxetines73/campus-beat.git
cd campus-beat
```

> **Windows:** clone vào một đường dẫn ngắn như `C:\dev\campus-beat`. Đường dẫn dài (ví dụ trong `Desktop\Đồ án\...` hoặc OneDrive) làm bước biên dịch Android báo lỗi tên file dài quá 260 ký tự. Tránh đường dẫn có dấu tiếng Việt hoặc khoảng trắng.
>
> ```powershell
> mkdir C:\dev; cd C:\dev
> git clone https://github.com/fluoxetines73/campus-beat.git
> cd campus-beat
> ```

Từ đây trở đi, **mọi lệnh đều chạy từ thư mục gốc `campus-beat`** trừ khi có ghi `cd mobile`.

### Bước 3. Đặt các file .env

Dự án dùng ba file cấu hình riêng. Các file này chứa khóa nên **không có trên GitHub**. Trưởng nhóm gửi riêng cho bạn, hoặc bạn tự tạo từ file mẫu `*.example` nằm cùng thư mục.

```
campus-beat/
├── .env                       ← (tùy chọn) SMTP Gmail để gửi OTP tới hộp thư thật
├── mobile/
│   └── .env.local             ← (bắt buộc) địa chỉ và publishable key Supabase cho app
└── supabase/
    └── functions/
        └── .env               ← (bắt buộc) khóa YouTube và Jamendo cho Edge Functions
```

| File | Đặt ở đâu | Nội dung | Thiếu thì sao |
| --- | --- | --- | --- |
| `mobile/.env.local` | Trong thư mục `mobile`, cạnh `package.json` | `EXPO_PUBLIC_SUPABASE_URL`, `EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | App không kết nối được backend, Trang chủ báo lỗi |
| `supabase/functions/.env` | Trong thư mục `supabase/functions`, cạnh các thư mục hàm | `YOUTUBE_API_KEY`, `JAMENDO_CLIENT_ID` | Lệnh chạy Edge Functions báo `not found`. Thiếu khóa Jamendo thì không phát được nhạc; thiếu khóa YouTube thì quản trị viên không thêm được video |
| `.env` | Thư mục gốc `campus-beat`, cạnh `README.md` | `SMTP_USER`, `SMTP_PASS`, `SUPABASE_AUTH_EMAIL_SMTP_ENABLED` | Không sao. Mã OTP vào hộp thư giả lập Mailpit tại `http://127.0.0.1:54324` |

**Nếu nhận file zip** (ví dụ `campusbeat-env.zip`) có sẵn thư mục `mobile/` và `supabase/` bên trong: giải nén **thẳng vào thư mục gốc `campus-beat`**. Các file tự vào đúng chỗ, không cần đổi tên.

```sh
# macOS (Terminal, đang ở thư mục campus-beat)
unzip ~/Downloads/campusbeat-env.zip -d .
```

```powershell
# Windows (PowerShell, đang ở thư mục campus-beat)
Expand-Archive "$HOME\Downloads\campusbeat-env.zip" -DestinationPath . -Force
```

Không giải nén bằng cách nhấp đúp trong Finder hay File Explorer: cách này tạo thêm một thư mục `campusbeat-env` và file sẽ nằm sai chỗ.

**Nếu nhận file qua Zalo, Messenger, email...**, ứng dụng chat hay đổi tên file. Ví dụ `.env.local` thành `env.local`, `.env.txt` hoặc `env (1)`. Sau khi chép vào đúng thư mục, đổi lại tên **chính xác** như bảng trên, có dấu chấm ở đầu và không có đuôi `.txt`.

- **macOS:** Finder ẩn file bắt đầu bằng dấu chấm. Nhấn `Cmd + Shift + .` để hiện. Đổi tên trong Terminal cho chắc, ví dụ `mv ~/Downloads/env.local mobile/.env.local`.
- **Windows:** trong File Explorer, bật **View → Show → File name extensions** và **Hidden items** để thấy đuôi thật. Đổi tên trong PowerShell cho chắc, ví dụ `Move-Item "$HOME\Downloads\env.local.txt" mobile\.env.local`.

Kiểm tra cả ba file đã đúng chỗ:

```sh
# macOS
ls -a . mobile supabase/functions | grep env
```

```powershell
# Windows
Get-ChildItem -Force . , mobile , supabase\functions -Filter *.env*
```

Kết quả phải có `.env.local` trong `mobile`, `.env` trong `supabase/functions`, và `.env` ở thư mục gốc nếu bạn dùng SMTP. Các file `.env.example` là file mẫu, giữ nguyên.

<details>
<summary><b>Tự tạo các file nếu không có ai gửi</b></summary>

```sh
# macOS
cp mobile/.env.example mobile/.env.local
cp supabase/functions/.env.example supabase/functions/.env
cp .env.example .env            # chỉ khi cần SMTP thật
```

```powershell
# Windows
Copy-Item mobile\.env.example mobile\.env.local
Copy-Item supabase\functions\.env.example supabase\functions\.env
Copy-Item .env.example .env     # chỉ khi cần SMTP thật
```

Rồi điền giá trị:

- **`mobile/.env.local`**
  - Giữ `EXPO_PUBLIC_SUPABASE_URL=http://10.0.2.2:54321`. Trong máy ảo Android, `10.0.2.2` là địa chỉ của máy tính đang chạy máy ảo. [Tài liệu Android](https://developer.android.com/studio/run/emulator-networking-address)
  - Điền `EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY` bằng giá trị **Publishable** in ra ở [Bước 4](#bước-4-chạy-supabase). Key local giống nhau trên mọi máy, nên dùng chung file của bạn cùng nhóm được.
- **`supabase/functions/.env`**
  - `YOUTUBE_API_KEY`: vào [Google Cloud Console](https://console.cloud.google.com), tạo project, bật **YouTube Data API v3** trong *APIs & Services → Library*, rồi tạo khóa ở *Credentials → Create credentials → API key*. Nên giới hạn khóa chỉ dùng YouTube Data API v3.
  - `JAMENDO_CLIENT_ID`: đăng ký trên [Jamendo Developer Portal](https://devportal.jamendo.com), vào *My Applications → Add application*, sao chép **Client ID**.
- **`.env`** (tùy chọn)
  - Bật xác minh 2 bước cho Gmail, tạo App Password tại https://myaccount.google.com/apppasswords.
  - Điền `SMTP_USER` là địa chỉ Gmail, `SMTP_PASS` là mật khẩu 16 ký tự viết liền.
  - Giữ dòng `SUPABASE_AUTH_EMAIL_SMTP_ENABLED=true`. Đặt `#` ở đầu dòng này để tắt và quay về Mailpit.
  - Sửa file này xong phải chạy `supabase stop` rồi `supabase start` để có hiệu lực.

</details>

> **Giữ bí mật các file này.** Không commit, không đăng lên nhóm chat công khai. `.gitignore` đã chặn cả ba file, `git status` sẽ không liệt kê chúng. File `.env` gốc chứa mật khẩu ứng dụng Gmail: ai có file này gửi được thư dưới tên tài khoản đó. Mỗi người nên tự tạo App Password của mình nếu cần SMTP.

### Bước 4. Chạy Supabase

Đảm bảo Docker Desktop đang chạy, rồi:

```sh
npx --yes supabase@3.4.0 start
```

Lần đầu lệnh này tải khoảng 5 GB image Docker, mất 5–15 phút. Supabase tự áp dụng migration, tạo tài khoản mẫu và tải ảnh bìa mẫu. Khi xong, lệnh in ra bảng địa chỉ. Xem lại bất cứ lúc nào bằng:

```sh
npx --yes supabase@3.4.0 status
```

| Địa chỉ | Dùng để |
| --- | --- |
| `http://127.0.0.1:54321` | API mà app gọi (trong máy ảo là `http://10.0.2.2:54321`) |
| `http://127.0.0.1:54323` | **Supabase Studio**: xem bảng, dữ liệu, tài khoản |
| `http://127.0.0.1:54324` | **Mailpit**: hộp thư giả lập, đọc mã OTP khi chưa bật SMTP |

Dòng **Publishable** trong bảng là key cho `mobile/.env.local`. Nếu bạn đã nhận file từ trưởng nhóm thì không cần làm gì thêm.

Supabase tiếp tục chạy nền trong Docker cho đến khi bạn tắt bằng `npx --yes supabase@3.4.0 stop`. Dữ liệu vẫn được giữ giữa các lần tắt mở.

### Bước 5. Chạy Edge Functions

Mở **một terminal riêng** tại thư mục gốc và để lệnh sau chạy suốt lúc dùng app:

```sh
npx --yes supabase@3.4.0 functions serve --env-file supabase/functions/.env
```

Lệnh này phục vụ các hàm phát nhạc Jamendo, ảnh bìa bản tin, xem trước và thêm liên kết. Thấy dòng `Serving functions on http://127.0.0.1:54321/functions/v1/<function-name>` là được. Nếu tắt terminal này, ảnh bìa không hiện, nhạc không phát và màn quản trị báo lỗi kết nối.

### Bước 6. Tạo máy ảo và chạy ứng dụng

**Tạo máy ảo (một lần):**

1. Mở Android Studio. Ở màn hình chào chọn **More Actions → Virtual Device Manager**, hoặc trong dự án chọn **Tools → Device Manager**.
2. Bấm **+** (Create Virtual Device), chọn **Medium Phone** hoặc **Pixel 8**, bấm **Next**.
3. Chọn system image **API 36** hoặc **API 37** loại **Google Play** hoặc **Google APIs**, bấm tải về.
   - Máy Intel hoặc AMD (đa số máy Windows): chọn bản **x86_64**.
   - Mac Apple Silicon (M1–M4): chọn bản **arm64-v8a**.
4. Bấm **Finish**, rồi bấm **▶** để khởi động. Chờ máy ảo vào màn hình chính.

Kiểm tra máy tính thấy máy ảo:

```sh
adb devices
# List of devices attached
# emulator-5554   device
```

**Biên dịch và cài app (lần đầu mất 5–15 phút):** mở terminal thứ ba và chạy:

```sh
cd mobile
npm ci
npm run android
```

Expo sinh thư mục `mobile/android`, biên dịch bản development build, cài lên máy ảo và bật Metro. Khi xong, app CampusBeat tự mở. **Trang chủ** hiện ba nhóm Video, Nhạc và Bản tin. Nếu hiện, mọi phần đã kết nối đúng.

Giữ terminal này chạy. Sửa code trong `mobile/src/` thì app tự tải lại. Nhấn `r` trong terminal để tải lại thủ công, `m` để mở menu dev.

## Chạy hằng ngày

Sau lần cài đầu, mỗi lần làm việc chỉ cần:

1. Mở **Docker Desktop**, rồi khởi động máy ảo từ Device Manager.
2. **Terminal 1**, tại thư mục gốc:
   ```sh
   npx --yes supabase@3.4.0 start
   npx --yes supabase@3.4.0 functions serve --env-file supabase/functions/.env
   ```
3. **Terminal 2**:
   ```sh
   cd mobile
   npm start
   ```
   Nhấn `a` để mở app đã cài trên máy ảo.

Chạy lại `npm run android` thay cho `npm start` khi: vừa `git pull` có thay đổi `package.json` hoặc `app.json`, thêm thư viện có mã Android, hoặc gỡ app khỏi máy ảo. Chạy `npm ci` trước nếu `package-lock.json` thay đổi.

Sau khi `git pull` có migration mới trong `supabase/migrations/`, chạy `npx --yes supabase@3.4.0 db reset` để dựng lại cơ sở dữ liệu.

Kết thúc buổi làm: `Ctrl + C` ở hai terminal, rồi `npx --yes supabase@3.4.0 stop`.

## Tài khoản và dữ liệu mẫu

`supabase/seed.sql` tạo sẵn ba tài khoản đã xác nhận email, cùng mật khẩu **`CampusBeat123`**:

| Email | Vai trò |
| --- | --- |
| `admin@campusbeat.test` | Quản trị viên: thấy **Quản lý nội dung** trong tab Tài khoản |
| `u1@campusbeat.test` | Người dùng U1, đã lưu sẵn một video, một bài hát, một bản tin |
| `u2@campusbeat.test` | Người dùng U2, Thư viện trống |

Dữ liệu mẫu có 5 video YouTube cho phép nhúng, 6 bài Jamendo giấy phép Creative Commons và 6 bản tin, mỗi chuyên mục ít nhất một bài.

**Đăng ký tài khoản mới:** nhập email bất kỳ (ví dụ `sv.moi@campusbeat.test`) trong app. Mở Mailpit tại `http://127.0.0.1:54324` để lấy mã 6 số. Nếu đã bật SMTP ở file `.env` gốc thì mã gửi tới hộp thư thật. Thư gửi dồn trong thời gian ngắn có thể bị xếp vào mục Thư rác.

**Dựng lại dữ liệu từ đầu:** `npx --yes supabase@3.4.0 db reset`. Lệnh này xóa mọi tài khoản và nội dung đã tạo thêm.

## Kiểm thử

| Lệnh | Chạy ở | Kiểm tra |
| --- | --- | --- |
| `npm run typecheck` | `mobile/` | Kiểu TypeScript |
| `npm run lint` | `mobile/` | Quy tắc ESLint của Expo |
| `npm test` | `mobile/` | 21 unit test Jest cho quy tắc hàng đợi nhạc (`src/lib/queue.ts`) |
| `npx --yes supabase@3.4.0 test db` | Thư mục gốc | 64 test pgTAP về quyền khách, người dùng, quản trị viên, chuẩn hóa tìm kiếm và kích thước trang |
| `bash supabase/tests/acceptance/api.sh` | Thư mục gốc | 76 kiểm tra API cho các ca nghiệm thu, gọi YouTube và Jamendo thật |

Script API cần Supabase và Edge Functions đang chạy, cùng `curl` và `jq`. Trên Windows, chạy script trong **Git Bash** và cài `jq` bằng `winget install jqlang.jq`. Script ghi dữ liệu thử nên chạy `db reset` trước và sau khi chạy.

Các ca giao diện chạy theo [biên bản nghiệm thu](docs/acceptance/README.md) trên máy ảo.

## Xử lý sự cố

| Hiện tượng | Nguyên nhân thường gặp | Cách xử lý |
| --- | --- | --- |
| Trang chủ báo không kết nối được máy chủ | Supabase chưa chạy, hoặc `mobile/.env.local` sai tên hoặc sai chỗ | Chạy `supabase status`. Kiểm tra lại [Bước 3](#bước-3-đặt-các-file-env). Sau khi sửa `.env.local`, tắt Metro và chạy `npm start -- --clear`. |
| Android 17: app báo *Failed to connect to /10.0.2.2:8081*, hoặc Trang chủ đứng mãi ở “Đang tải danh mục” | App bị từ chối quyền truy cập mạng cục bộ nên không gọi được Metro và Supabase trên máy tính | `adb shell pm grant dev.campusbeat.mobile android.permission.ACCESS_LOCAL_NETWORK`, rồi mở lại app. |
| Ảnh bìa không hiện, nhạc không phát, quản trị báo lỗi kết nối | Edge Functions chưa chạy | Chạy lệnh ở [Bước 5](#bước-5-chạy-edge-functions) trong một terminal riêng. |
| Lỗi `provider_not_configured` | Thiếu hoặc sai khóa trong `supabase/functions/.env` | Kiểm tra tên biến và giá trị, rồi tắt và chạy lại `functions serve`. |
| `functions serve` báo `.env: not found` | `supabase/functions/.env` chưa có hoặc sai tên (ví dụ `env.txt`) | Đặt file đúng chỗ, đúng tên `.env`. |
| `supabase start` báo không kết nối được Docker | Docker Desktop chưa mở | Mở Docker Desktop, chờ báo đang chạy rồi thử lại. |
| Windows: `supabase start` báo cổng 54321–54324 bị chiếm | Windows giữ dải cổng cho Hyper-V | Mở PowerShell bằng quyền admin: `net stop winnat`, chạy lại `supabase start`, rồi `net start winnat`. |
| Windows: `npx` báo *running scripts is disabled* | Chính sách chạy script của PowerShell | `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned` |
| `npm run android` báo *SDK location not found* | Chưa đặt `ANDROID_HOME` | Làm lại phần biến môi trường ở [Bước 1](#bước-1-cài-công-cụ) và mở terminal mới. |
| Biên dịch báo lỗi Java hoặc *Unsupported class file major version* | Terminal đang dùng JDK khác 17 | `java -version` phải là 17. Đặt lại `JAVA_HOME`. |
| Windows: lỗi CMake *Filename longer than 260 characters* | Thư mục dự án nằm sâu | Clone lại vào `C:\dev\campus-beat`. |
| Biên dịch báo *No space left on device* | Hết dung lượng ổ đĩa | Dọn trống ít nhất 25 GB rồi chạy lại `npm run android`. |
| `adb devices` không liệt kê máy ảo | Máy ảo chưa khởi động xong, hoặc `adb` không có trong PATH | Chờ máy ảo vào màn hình chính. Kiểm tra `adb version`. Thử `adb kill-server` rồi `adb devices`. |
| App hiện màn đỏ *Unable to load script* | Metro chưa chạy | Chạy `npm start` trong `mobile/` rồi nhấn `a`. |
| Video báo không phát được | Chủ video chặn nhúng, hoặc máy ảo không có Internet | Thử video khác. Kiểm tra máy ảo mở được trang web. |
| Không nhận được mã OTP | SMTP đang tắt nên mã vào Mailpit; hoặc thư vào Thư rác | Mở `http://127.0.0.1:54324`, hoặc tìm `CampusBeat` trong mục Thư rác. |

## Tài liệu dự án

- [Báo cáo đặc tả (PDF)](docs/report/report.pdf). Nguồn LaTeX nằm trong `docs/report/`. Ảnh thiết kế S01–S14 nằm trong `docs/report/graphics/ui/`.
- [Biên bản nghiệm thu TC01–TC18](docs/acceptance/README.md)
- [Kế hoạch triển khai và phân công nhóm](docs/IMPLEMENTATION_PLAN.md)
- [Hướng dẫn làm việc cho trợ lý lập trình](AGENTS.md)

### Biên dịch đặc tả

Cần TeX Live hoặc MiKTeX có XeLaTeX và `latexmk`:

```sh
cd docs/report
latexmk -xelatex -interaction=nonstopmode -halt-on-error report.tex
```

### Quy trình đóng góp

Tạo nhánh từ `main` cho từng phần việc, ví dụ `feat/ten-tinh-nang`, rồi mở pull request để nhóm review. Mô tả trong pull request cần ghi phần đã làm, các lệnh kiểm tra đã chạy, và kết quả trên máy ảo nếu thay đổi liên quan đến giao diện hoặc luồng ứng dụng.
