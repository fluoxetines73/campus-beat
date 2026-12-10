begin;
create extension if not exists pgtap with schema extensions;
set local search_path = public, extensions;
select plan(39);

-- Dữ liệu riêng của test.
delete from private.saved_items;
delete from private.items;

insert into auth.users (id, email) values
  ('20000000-0000-4000-8000-000000000001', 'test-admin@example.org'),
  ('20000000-0000-4000-8000-000000000002', 'test-u1@example.org'),
  ('20000000-0000-4000-8000-000000000003', 'test-u2@example.org');
insert into private.admins (user_id) values ('20000000-0000-4000-8000-000000000001');

insert into private.items (id, kind, title, published_at) values
  ('30000000-0000-4000-8000-000000000001', 'video', 'Học lập trình', '2026-12-01'),
  ('30000000-0000-4000-8000-000000000002', 'video', 'Hoc lap trinh nang cao', '2026-12-02'),
  ('30000000-0000-4000-8000-000000000003', 'video', 'Giải tích 100%', '2026-12-03'),
  ('30000000-0000-4000-8000-000000000004', 'video', 'Vật lý', '2026-12-03'),
  ('30000000-0000-4000-8000-000000000005', 'article', 'Học bổng Đặng Văn', '2026-12-04'),
  ('30000000-0000-4000-8000-000000000006', 'article', 'Tình nguyện', '2026-12-05');
insert into private.media (item_id, provider, external_id, creator, source_url) values
  ('30000000-0000-4000-8000-000000000001', 'youtube', 'v1', 'Kênh Bách khoa', 'https://youtu.be/v1'),
  ('30000000-0000-4000-8000-000000000002', 'youtube', 'v2', 'Kênh khác', 'https://youtu.be/v2'),
  ('30000000-0000-4000-8000-000000000003', 'youtube', 'v3', 'Kênh khác', 'https://youtu.be/v3'),
  ('30000000-0000-4000-8000-000000000004', 'youtube', 'v4', 'Kênh khác', 'https://youtu.be/v4');
insert into storage.objects (bucket_id, name) values
  ('covers', '20000000-0000-4000-8000-000000000001/a.jpg'),
  ('covers', '20000000-0000-4000-8000-000000000001/b.jpg'),
  ('covers', '20000000-0000-4000-8000-000000000001/c.jpg'),
  ('covers', '20000000-0000-4000-8000-000000000002/u1.jpg');
insert into private.articles (item_id, category, body, cover_path) values
  ('30000000-0000-4000-8000-000000000005', 'scholarship', 'Hạn nộp 31/12', '20000000-0000-4000-8000-000000000001/a.jpg'),
  ('30000000-0000-4000-8000-000000000006', 'volunteer', 'Mùa hè xanh', '20000000-0000-4000-8000-000000000001/b.jpg');

create function pg_temp.login(user_id uuid) returns void language sql as $$
  select set_config('request.jwt.claims',
    jsonb_build_object('sub', user_id, 'role', 'authenticated')::text, true);
$$;

-- A02, A03 với khách -----------------------------------------------------------
set local role anon;
select set_config('request.jwt.claims', '{"role":"anon"}', true);

select is(jsonb_array_length(list_catalog('video', 'hoc lap trinh')->'rows'), 2,
  'Tìm kiếm gộp dấu và chữ hoa/thường');
select is(jsonb_array_length(list_catalog('video', 'bách khoa')->'rows'), 1, 'Tìm theo tên kênh');
select is(jsonb_array_length(list_catalog('video', '100%')->'rows'), 1, 'Ký tự % được tìm như chữ thường');
select is(jsonb_array_length(list_catalog('video', '1_0')->'rows'), 0, 'Ký tự _ không là ký tự đại diện');
select is(jsonb_array_length(list_catalog('article', 'dang van', 'scholarship')->'rows'), 1,
  'Tìm bản tin không dấu kết hợp chuyên mục, gồm chữ Đ');
select is(list_catalog('article', 'không có gì', null), '{"rows":[],"next_cursor":null}'::jsonb,
  'Tìm không có kết quả trả trang rỗng');

select is(list_catalog('video', '', null, 3)->'rows'->0->>'id', '30000000-0000-4000-8000-000000000004',
  'Sắp xếp published_at rồi id giảm dần');
select is(
  (select array_agg(row->>'id') from jsonb_array_elements(
     (list_catalog('video', '', null, 3)->'rows')
     || (list_catalog('video', '', null, 3, list_catalog('video', '', null, 3)->'next_cursor')->'rows')) row),
  array['30000000-0000-4000-8000-000000000004', '30000000-0000-4000-8000-000000000003',
        '30000000-0000-4000-8000-000000000002', '30000000-0000-4000-8000-000000000001'],
  'Hai trang nối tiếp không lặp và không sót');
select is(list_catalog('video', '', null, 4)->'next_cursor', 'null'::jsonb,
  'Trang cuối đủ hàng không trả cursor');

select throws_ok($$select list_catalog('video', '', null, 51)$$, 'PT400', 'invalid_input', 'p_limit tối đa 50');
select throws_ok($$select list_catalog('video', '', 'job')$$, 'PT400', 'invalid_input',
  'Chuyên mục chỉ hợp lệ với bản tin');
select throws_ok($$select list_catalog('video', repeat('a', 121))$$, 'PT400', 'invalid_input',
  'Truy vấn tối đa 120 ký tự');
select throws_ok($$select list_catalog('video', '', null, 20, '{"at":"x","id":"y"}')$$, 'PT400',
  'invalid_input', 'Cursor sai dạng bị từ chối');

select is(get_item('30000000-0000-4000-8000-000000000005')->'article'->>'body', 'Hạn nộp 31/12',
  'A03 trả toàn văn bản tin');
select is(get_item('30000000-0000-4000-8000-000000000001')->'article', 'null'::jsonb,
  'Detail của video có article null');
select throws_ok($$select save_item('30000000-0000-4000-8000-000000000001')$$, '42501', null,
  'Khách không gọi được A05');
reset role;

-- A04–A06, A22 --------------------------------------------------------------------
set local role authenticated;
select pg_temp.login('20000000-0000-4000-8000-000000000002');
select is(save_item('30000000-0000-4000-8000-000000000001')->>'saved', 'true', 'U1 lưu video');
select is(save_item('30000000-0000-4000-8000-000000000005')->>'saved', 'true', 'U1 lưu bản tin');
select is(
  save_item('30000000-0000-4000-8000-000000000001')->>'saved_at',
  get_saved_state('30000000-0000-4000-8000-000000000001')->>'saved_at',
  'Lưu lặp giữ ngày lưu ban đầu');
select is(jsonb_array_length(list_saved()->'rows'), 2, 'U1 thấy hai mục đã lưu');
select is(jsonb_array_length(list_saved('article')->'rows'), 1, 'Lọc Thư viện theo loại');
select is(unsave_item('30000000-0000-4000-8000-000000000001')->>'saved', 'false', 'Bỏ lưu');
select is(unsave_item('30000000-0000-4000-8000-000000000001')->>'saved', 'false', 'Bỏ lưu lặp vẫn thành công');

select pg_temp.login('20000000-0000-4000-8000-000000000003');
select is(list_saved()->'rows', '[]'::jsonb, 'U2 không thấy dữ liệu của U1');
select is(get_saved_state('30000000-0000-4000-8000-000000000005')->>'saved', 'false',
  'Trạng thái lưu tính theo tài khoản');

-- Quản trị ------------------------------------------------------------------------
select throws_ok($$select admin_list_items()$$, 'PT403', 'forbidden', 'Tài khoản thường bị từ chối A15');
select throws_ok($$select private.items from private.items$$, '42501', null, 'Không đọc bảng trực tiếp');
select throws_ok($$select internal_find_media('youtube', 'v1')$$, '42501', null,
  'Tài khoản thường không gọi RPC nội bộ');

select pg_temp.login('20000000-0000-4000-8000-000000000001');
-- Gỡ bản tin U1 đã lưu (TC13).
select is(admin_set_status('30000000-0000-4000-8000-000000000005', 'withdrawn',
  (admin_get_item('30000000-0000-4000-8000-000000000005')->>'updated_at')::timestamptz)->>'status',
  'withdrawn', 'Admin gỡ bản tin');
select throws_ok($$select admin_write_article('create', '30000000-0000-4000-8000-000000000009',
  '{"title":"Tin mới","category":"event","body":"Nội dung","cover_path":"20000000-0000-4000-8000-000000000002/u1.jpg"}')$$,
  'PT400', 'invalid_input', 'Không dùng ảnh của tài khoản khác');
select throws_ok($$select admin_write_article('create', '30000000-0000-4000-8000-000000000009',
  '{"title":"Tin mới","category":"event","body":"Nội dung","cover_path":"20000000-0000-4000-8000-000000000001/b.jpg"}')$$,
  'PT409', 'conflict', 'Không dùng ảnh bản tin khác đang dùng');
select is(admin_write_article('create', '30000000-0000-4000-8000-000000000009',
  '{"title":" Tin mới ","category":"event","body":"Nội dung","cover_path":"20000000-0000-4000-8000-000000000001/c.jpg"}')->>'title',
  'Tin mới', 'Admin đăng bản tin, cắt khoảng trắng');
select is(admin_write_article('create', '30000000-0000-4000-8000-000000000009',
  '{"title":"Tin mới","category":"event","body":"Nội dung","cover_path":"20000000-0000-4000-8000-000000000001/c.jpg"}')->>'status',
  'published', 'Gửi lặp cùng dữ liệu trả bản ghi hiện tại');

-- Hai phiên sửa chồng nhau (TC18).
create temp table edit_version as
  select (admin_get_item('30000000-0000-4000-8000-000000000006')->>'updated_at')::timestamptz as at;
-- Giả lập lần ghi đã cam kết ở phiên khác.
reset role;
update private.items set updated_at = updated_at + interval '1 second'
where id = '30000000-0000-4000-8000-000000000006';
set local role authenticated;
select throws_ok($$select admin_write_article('edit', '30000000-0000-4000-8000-000000000006',
  '{"title":"Sửa cũ","category":"volunteer","body":"x","cover_path":"20000000-0000-4000-8000-000000000001/b.jpg"}',
  (select at from edit_version))$$, 'PT409', 'conflict', 'Bản sửa cũ báo xung đột');

reset role;
select pg_temp.login('20000000-0000-4000-8000-000000000002');
set local role authenticated;
select is((list_saved()->'rows'->0) - 'saved_at',
  '{"item":null,"kind":"article","status":"withdrawn","item_id":"30000000-0000-4000-8000-000000000005"}'::jsonb,
  'Mục đã gỡ chỉ còn dòng giữ chỗ trong Thư viện');
select pg_temp.login('20000000-0000-4000-8000-000000000003');
select throws_ok($$select save_item('30000000-0000-4000-8000-000000000005')$$, 'PT404', 'not_found',
  'Không lưu được mục đã gỡ (A05 trả 404)');
reset role;
select is((select count(*)::int from private.saved_items
  where user_id = '20000000-0000-4000-8000-000000000003' and item_id = '30000000-0000-4000-8000-000000000005'), 0,
  'Không tạo dòng lưu khi mục đã gỡ');
select ok((select status from private.items where id = '30000000-0000-4000-8000-000000000006') = 'published',
  'Bản tin chưa gỡ vẫn công khai');

set local role anon;
select throws_ok($$select get_item('30000000-0000-4000-8000-000000000005')$$, 'PT404', 'not_found',
  'Đọc chi tiết mục đã gỡ trả 404');
reset role;

select * from finish();
rollback;
