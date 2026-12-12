Trên máy Linux có kết nối đến PostgreSQL, đặt refresh.py trong /opt/campusbeat-youtube. Tạo venv ở /opt/campusbeat-youtube/venv và cài psycopg[binary]>=3.2,<4 trong venv. Tạo /etc/campusbeat/youtube.env với quyền 0600 cho root, gồm DATABASE_URL và YOUTUBE_API_KEY. Tài khoản PostgreSQL cần quyền đọc, cập nhật các hàng liên quan trong private.media và private.items qua RLS.

Chép hai unit vào /etc/systemd/system, chạy `systemctl daemon-reload`, `systemctl start campusbeat-youtube.service` rồi `systemctl enable --now campusbeat-youtube.timer`. Xem kết quả bằng `journalctl -u campusbeat-youtube.service`.

Tác vụ kiểm tra hàng ngày, làm mới từng lô 50 video khi metadata đủ 21 ngày tuổi. Lỗi mạng, API hoặc dữ liệu không hợp lệ sẽ rollback lô hiện tại để thử lại. Video bị gỡ, đặt riêng tư hoặc cấm nhúng sẽ bị ẩn. Quản trị viên có thể xuất bản lại sau khi nguồn khả dụng.
