begin;
create extension if not exists pgtap with schema extensions;
set local search_path = public, extensions;
select plan(11);

-- Chuẩn hóa chuỗi tìm kiếm (private.normalize_text) ---------------------------
select is(private.normalize_text('Học Bổng Khuyến Học'), 'hoc bong khuyen hoc', 'Bỏ dấu và đổi về chữ thường');
select is(private.normalize_text('ĐẠI HỌC Đà Nẵng'), 'dai hoc da nang', 'Chữ Đ/đ đổi thành d');
select is(private.normalize_text('Ứng dụng ữ ỹ ộ'), 'ung dung u y o', 'Dấu chồng (móc và thanh) đều được bỏ');
select is(private.normalize_text(null), '', 'Giá trị null thành chuỗi rỗng');

-- Dữ liệu riêng của test.
delete from private.saved_items;
delete from private.items;

insert into private.items (id, kind, title, published_at)
select ('40000000-0000-4000-8000-' || lpad(n::text, 12, '0'))::uuid, 'video',
  case when n = 1 then 'Đồ án Điện tử' else 'Video ' || n end,
  timestamptz '2026-12-01' + n * interval '1 minute'
from generate_series(1, 21) n;
insert into private.media (item_id, provider, external_id, creator, source_url)
select ('40000000-0000-4000-8000-' || lpad(n::text, 12, '0'))::uuid, 'youtube', 's' || n,
  case when n = 2 then 'Đoàn Thanh niên' else 'Kênh thử' end, 'https://youtu.be/s' || n
from generate_series(1, 21) n;

set local role anon;
select set_config('request.jwt.claims', '{"role":"anon"}', true);

-- Tìm kiếm qua A02 --------------------------------------------------------------
select is(list_catalog('video', 'do an dien tu')->'rows'->0->>'title', 'Đồ án Điện tử',
  'Truy vấn không dấu tìm được tiêu đề có chữ Đ');
select is(jsonb_array_length(list_catalog('video', 'ĐỒ ÁN')->'rows'), 1,
  'Truy vấn viết hoa có dấu cho cùng kết quả');
select is(jsonb_array_length(list_catalog('video', '   doan thanh nien  ')->'rows'), 1,
  'Bỏ khoảng trắng hai đầu và tìm theo tên kênh có chữ Đ');

-- Kích thước trang (NFR07) ------------------------------------------------------
select is(jsonb_array_length(list_catalog('video')->'rows'), 20, 'Mặc định trả 20 mục mỗi trang');
select isnt(list_catalog('video')->'next_cursor', 'null'::jsonb, 'Còn mục thì trả con trỏ trang sau');
select is(jsonb_array_length(list_catalog('video', '', null, 50)->'rows'), 21, 'Chấp nhận tối đa 50 mục mỗi trang');
select throws_ok($$select list_catalog('video', '', null, 0)$$, 'PT400', 'invalid_input', 'Từ chối kích thước trang 0');
reset role;

select * from finish();
rollback;
