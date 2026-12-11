-- Dữ liệu mẫu cho môi trường local và nghiệm thu.
-- Mật khẩu chung của ba tài khoản mẫu: CampusBeat123
--   admin@campusbeat.test  quản trị viên
--   u1@campusbeat.test     tài khoản thường U1
--   u2@campusbeat.test     tài khoản thường U2

-- Tài khoản đã xác nhận email. Các cột token để chuỗi rỗng vì Supabase Auth không nhận null.
insert into auth.users (
  instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
  raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
  confirmation_token, recovery_token, email_change_token_new, email_change_token_current,
  email_change, phone_change, phone_change_token, reauthentication_token
)
select
  '00000000-0000-0000-0000-000000000000', account.id, 'authenticated', 'authenticated', account.email,
  extensions.crypt('CampusBeat123', extensions.gen_salt('bf')), now(),
  '{"provider":"email","providers":["email"]}', '{}', now(), now(),
  '', '', '', '', '', '', '', ''
from (values
  ('a0000000-0000-4000-8000-000000000001'::uuid, 'admin@campusbeat.test'),
  ('a0000000-0000-4000-8000-000000000002'::uuid, 'u1@campusbeat.test'),
  ('a0000000-0000-4000-8000-000000000003'::uuid, 'u2@campusbeat.test')
) as account(id, email);

insert into auth.identities (id, user_id, provider_id, provider, identity_data, last_sign_in_at, created_at, updated_at)
select gen_random_uuid(), id, id::text, 'email',
  jsonb_build_object('sub', id::text, 'email', email, 'email_verified', true), now(), now(), now()
from auth.users
where email like '%@campusbeat.test';

insert into private.admins (user_id) values ('a0000000-0000-4000-8000-000000000001');

-- Video YouTube công khai, cho phép nhúng (kiểm tra bằng YouTube Data API ngày 2026-12-10).
insert into private.items (id, kind, title, published_at, created_at, updated_at) values
  ('11000000-0000-4000-8000-000000000001', 'video', '[BK-OISP] Khám phá Trường ĐH Bách khoa', '2026-12-08T02:00:00Z', '2026-12-08T02:00:00Z', '2026-12-08T02:00:00Z'),
  ('11000000-0000-4000-8000-000000000002', 'video', '3 tips on how to study effectively', '2026-12-05T09:00:00Z', '2026-12-05T09:00:00Z', '2026-12-05T09:00:00Z'),
  ('11000000-0000-4000-8000-000000000003', 'video', 'How to practice effectively...for just about anything', '2026-12-01T09:00:00Z', '2026-12-01T09:00:00Z', '2026-12-01T09:00:00Z'),
  ('11000000-0000-4000-8000-000000000004', 'video', 'The missing ingredient in how we learn', '2026-11-26T09:00:00Z', '2026-11-26T09:00:00Z', '2026-11-26T09:00:00Z'),
  ('11000000-0000-4000-8000-000000000005', 'video', 'Điều cần học đầu tiên đó là cách tự học', '2026-11-20T12:00:00Z', '2026-11-20T12:00:00Z', '2026-11-20T12:00:00Z');

insert into private.media (item_id, provider, external_id, creator, source_url, artwork_url) values
  ('11000000-0000-4000-8000-000000000001', 'youtube', 'oeM-g6u6Jd8', 'QUỐC TẾ BÁCH KHOA HCM', 'https://www.youtube.com/watch?v=oeM-g6u6Jd8', 'https://i.ytimg.com/vi/oeM-g6u6Jd8/hqdefault.jpg'),
  ('11000000-0000-4000-8000-000000000002', 'youtube', 'TjPFZaMe2yw', 'TED-Ed', 'https://www.youtube.com/watch?v=TjPFZaMe2yw', 'https://i.ytimg.com/vi/TjPFZaMe2yw/hqdefault.jpg'),
  ('11000000-0000-4000-8000-000000000003', 'youtube', 'f2O6mQkFiiw', 'TED-Ed', 'https://www.youtube.com/watch?v=f2O6mQkFiiw', 'https://i.ytimg.com/vi/f2O6mQkFiiw/hqdefault.jpg'),
  ('11000000-0000-4000-8000-000000000004', 'youtube', 'mA1lnxfqHk8', 'TED-Ed', 'https://www.youtube.com/watch?v=mA1lnxfqHk8', 'https://i.ytimg.com/vi/mA1lnxfqHk8/hqdefault.jpg'),
  ('11000000-0000-4000-8000-000000000005', 'youtube', 'RuLzuuKi4-E', 'Beyond Limits', 'https://www.youtube.com/watch?v=RuLzuuKi4-E', 'https://i.ytimg.com/vi/RuLzuuKi4-E/hqdefault.jpg');

-- Bài Jamendo có giấy phép Creative Commons phi thương mại (tra Jamendo API ngày 2026-12-10).
-- Ba bài dài hơn ba phút để thử nghe nền.
insert into private.items (id, kind, title, published_at, created_at, updated_at) values
  ('12000000-0000-4000-8000-000000000001', 'track', 'Lofi and Coffee', '2026-12-09T03:00:00Z', '2026-12-09T03:00:00Z', '2026-12-09T03:00:00Z'),
  ('12000000-0000-4000-8000-000000000002', 'track', 'Cricket Hymn, Pt. I', '2026-12-06T03:00:00Z', '2026-12-06T03:00:00Z', '2026-12-06T03:00:00Z'),
  ('12000000-0000-4000-8000-000000000003', 'track', 'Lo-Fi Dream Hip-Hop', '2026-12-02T03:00:00Z', '2026-12-02T03:00:00Z', '2026-12-02T03:00:00Z'),
  ('12000000-0000-4000-8000-000000000004', 'track', 'Lo-Fi Hip-Hop', '2026-11-28T03:00:00Z', '2026-11-28T03:00:00Z', '2026-11-28T03:00:00Z'),
  ('12000000-0000-4000-8000-000000000005', 'track', 'v etom momente', '2026-11-24T03:00:00Z', '2026-11-24T03:00:00Z', '2026-11-24T03:00:00Z'),
  ('12000000-0000-4000-8000-000000000006', 'track', 'Calm Lo Fi', '2026-11-18T03:00:00Z', '2026-11-18T03:00:00Z', '2026-11-18T03:00:00Z');

insert into private.media (item_id, provider, external_id, creator, source_url, artwork_url, duration_s, license_url) values
  ('12000000-0000-4000-8000-000000000001', 'jamendo', '1897489', 'Jon J. Morin', 'https://www.jamendo.com/track/1897489', 'https://usercontent.jamendo.com?type=album&id=460754&width=300&trackid=1897489', 189, 'http://creativecommons.org/licenses/by-nc-nd/3.0/'),
  ('12000000-0000-4000-8000-000000000002', 'jamendo', '1156051', 'Townhouse Woods', 'https://www.jamendo.com/track/1156051', 'https://usercontent.jamendo.com?type=album&id=138697&width=300&trackid=1156051', 199, 'http://creativecommons.org/licenses/by-nc-sa/3.0/'),
  ('12000000-0000-4000-8000-000000000003', 'jamendo', '1641226', 'Anton Vlasov', 'https://www.jamendo.com/track/1641226', 'https://usercontent.jamendo.com?type=album&id=400447&width=300&trackid=1641226', 132, 'http://creativecommons.org/licenses/by-nc-nd/3.0/'),
  ('12000000-0000-4000-8000-000000000004', 'jamendo', '1639304', 'Anton Vlasov', 'https://www.jamendo.com/track/1639304', 'https://usercontent.jamendo.com?type=album&id=396914&width=300&trackid=1639304', 140, 'http://creativecommons.org/licenses/by-nc-nd/3.0/'),
  ('12000000-0000-4000-8000-000000000005', 'jamendo', '1913150', 'kbkbts.', 'https://www.jamendo.com/track/1913150', 'https://usercontent.jamendo.com?type=album&id=468099&width=300&trackid=1913150', 199, 'http://creativecommons.org/licenses/by-nc-nd/3.0/'),
  ('12000000-0000-4000-8000-000000000006', 'jamendo', '1877711', 'Mit-Rich', 'https://www.jamendo.com/track/1877711', 'https://usercontent.jamendo.com?type=album&id=451528&width=300&trackid=1877711', 106, 'http://creativecommons.org/licenses/by-nc-nd/3.0/');

-- Bản tin mẫu, mỗi chuyên mục ít nhất một bài. Ảnh bìa nằm trong supabase/covers.
insert into private.items (id, kind, title, published_at, created_at, updated_at) values
  ('13000000-0000-4000-8000-000000000001', 'article', 'Học bổng Khuyến học Bách khoa học kỳ 2/2026', '2026-12-09T01:00:00Z', '2026-12-09T01:00:00Z', '2026-12-09T01:00:00Z'),
  ('13000000-0000-4000-8000-000000000002', 'article', 'Thực tập sinh phần mềm mùa hè 2027', '2026-12-07T01:00:00Z', '2026-12-07T01:00:00Z', '2026-12-07T01:00:00Z'),
  ('13000000-0000-4000-8000-000000000003', 'article', 'Tuyển tình nguyện viên Xuân tình nguyện 2027', '2026-12-04T01:00:00Z', '2026-12-04T01:00:00Z', '2026-12-04T01:00:00Z'),
  ('13000000-0000-4000-8000-000000000004', 'article', 'Ngày hội câu lạc bộ sinh viên Bách khoa', '2026-11-30T01:00:00Z', '2026-11-30T01:00:00Z', '2026-11-30T01:00:00Z'),
  ('13000000-0000-4000-8000-000000000005', 'article', 'Lịch mở cửa thư viện dịp cuối kỳ', '2026-11-25T01:00:00Z', '2026-11-25T01:00:00Z', '2026-11-25T01:00:00Z'),
  ('13000000-0000-4000-8000-000000000006', 'article', 'Học bổng doanh nghiệp đồng hành cùng sinh viên', '2026-11-19T01:00:00Z', '2026-11-19T01:00:00Z', '2026-11-19T01:00:00Z');

insert into private.articles (item_id, category, body, cover_path, organization, source_url) values
  ('13000000-0000-4000-8000-000000000001', 'scholarship',
   E'Phòng Công tác Sinh viên thông báo nhận hồ sơ Học bổng Khuyến học học kỳ 2 năm học 2026–2027 dành cho sinh viên chính quy có kết quả học tập từ khá trở lên và hoàn cảnh khó khăn.\n\nĐiều kiện: điểm trung bình tích lũy từ 7,0; điểm rèn luyện từ 70; không bị kỷ luật trong năm học.\n\nHồ sơ gồm đơn đăng ký theo mẫu, bảng điểm có xác nhận của Phòng Đào tạo và giấy xác nhận hoàn cảnh gia đình của địa phương.\n\nHạn nộp: 17h00 ngày 31/12/2026 tại Phòng Công tác Sinh viên (cơ sở 1) hoặc qua cổng thông tin sinh viên.\n\nMỗi suất học bổng trị giá 5.000.000 đồng. Danh sách sinh viên được nhận sẽ công bố trước ngày 20/01/2027.',
   'a0000000-0000-4000-8000-000000000001/13000000-0000-4000-8000-000000000001.jpg',
   'Phòng Công tác Sinh viên', 'https://hcmut.edu.vn'),
  ('13000000-0000-4000-8000-000000000002', 'job',
   E'Một công ty phần mềm tại TP.HCM tuyển thực tập sinh lập trình di động và web cho chương trình mùa hè 2027.\n\nYêu cầu: sinh viên năm 3 hoặc năm 4 ngành Khoa học hoặc Kỹ thuật máy tính, biết JavaScript hoặc TypeScript, ưu tiên đã làm dự án React Native.\n\nQuyền lợi: phụ cấp hằng tháng, có người hướng dẫn, cơ hội nhận chính thức sau kỳ thực tập.\n\nỨng viên gửi CV qua Trung tâm Hỗ trợ Sinh viên và Quan hệ Doanh nghiệp trước ngày 15/02/2027.',
   'a0000000-0000-4000-8000-000000000001/13000000-0000-4000-8000-000000000002.jpg',
   'Trung tâm Hỗ trợ Sinh viên và Quan hệ Doanh nghiệp', null),
  ('13000000-0000-4000-8000-000000000003', 'volunteer',
   E'Đoàn Thanh niên trường tuyển tình nguyện viên tham gia chiến dịch Xuân tình nguyện 2027 tại các tỉnh miền Tây.\n\nHoạt động gồm dạy học cho trẻ em, sửa chữa điện dân dụng và tổ chức chương trình Tết cho bà con.\n\nSinh viên đăng ký theo đơn vị khoa, thời gian dự kiến từ 05/01/2027 đến 15/01/2027. Ban tổ chức hỗ trợ chi phí đi lại và chỗ ở.',
   'a0000000-0000-4000-8000-000000000001/13000000-0000-4000-8000-000000000003.jpg',
   'Đoàn Thanh niên trường', null),
  ('13000000-0000-4000-8000-000000000004', 'event',
   E'Ngày hội câu lạc bộ sinh viên diễn ra tại sân trường cơ sở 2 vào sáng chủ nhật tuần này.\n\nHơn 40 câu lạc bộ học thuật, văn nghệ và thể thao sẽ giới thiệu hoạt động và nhận thành viên mới.\n\nSinh viên đăng ký tại khu vực đón tiếp để nhận bản đồ gian hàng và phiếu tham gia trò chơi.',
   'a0000000-0000-4000-8000-000000000001/13000000-0000-4000-8000-000000000004.jpg',
   'Hội Sinh viên trường', null),
  ('13000000-0000-4000-8000-000000000005', 'other',
   E'Thư viện trung tâm mở cửa kéo dài đến 22h00 từ thứ hai đến thứ bảy trong ba tuần ôn thi cuối kỳ.\n\nSinh viên mang thẻ sinh viên khi vào phòng tự học. Khu vực thảo luận nhóm cần đặt chỗ trước trên cổng thông tin thư viện.',
   'a0000000-0000-4000-8000-000000000001/13000000-0000-4000-8000-000000000005.jpg',
   'Thư viện trung tâm', null),
  ('13000000-0000-4000-8000-000000000006', 'scholarship',
   E'Chương trình học bổng doanh nghiệp đồng hành dành cho sinh viên năm nhất và năm hai có thành tích học tập tốt.\n\nSinh viên nộp bài luận ngắn về định hướng nghề nghiệp cùng bảng điểm học kỳ gần nhất.\n\nHạn nộp: 15/01/2027.',
   'a0000000-0000-4000-8000-000000000001/13000000-0000-4000-8000-000000000006.jpg',
   'Phòng Công tác Sinh viên', null);

-- U1 đã lưu sẵn một mục mỗi loại để kiểm tra Thư viện.
insert into private.saved_items (user_id, item_id, saved_at) values
  ('a0000000-0000-4000-8000-000000000002', '11000000-0000-4000-8000-000000000002', '2026-12-09T10:00:00Z'),
  ('a0000000-0000-4000-8000-000000000002', '12000000-0000-4000-8000-000000000001', '2026-12-09T11:00:00Z'),
  ('a0000000-0000-4000-8000-000000000002', '13000000-0000-4000-8000-000000000001', '2026-12-09T12:00:00Z');
