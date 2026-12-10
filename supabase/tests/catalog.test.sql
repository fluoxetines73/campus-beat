begin;
create extension if not exists pgtap with schema extensions;
set local search_path = public, extensions;
select plan(5);

-- Bỏ dữ liệu seed trong transaction để test chỉ dùng dữ liệu của mình.
delete from private.saved_items;
delete from private.items;

insert into private.items (id, kind, title, published_at, status, withdrawn_at)
values
  ('10000000-0000-4000-8000-000000000001', 'video', 'Test 1', now(), 'published', null),
  ('10000000-0000-4000-8000-000000000002', 'video', 'Test 2', now(), 'published', null),
  ('10000000-0000-4000-8000-000000000003', 'video', 'Test 3', now(), 'published', null),
  ('10000000-0000-4000-8000-000000000004', 'video', 'Test 4', now(), 'published', null),
  ('10000000-0000-4000-8000-000000000005', 'video', 'Test gỡ', now(), 'withdrawn', now());

set local role anon;
select is(jsonb_array_length(public.get_home()->'videos'), 3, 'Trang chủ trả tối đa ba video');
select is(public.get_home()->'videos'->0->>'title', 'Test 4', 'Dùng ID giảm dần khi trùng thời điểm');
select ok(not (public.get_home()->'videos' @> '[{"title":"Test gỡ"}]'), 'Khách không thấy mục đã gỡ');
select is(public.get_home()->'tracks', '[]'::jsonb, 'Trả mảng rỗng cho nhóm chưa có dữ liệu');
reset role;
select ok(not has_table_privilege('anon', 'private.items', 'SELECT'), 'Khách không có quyền đọc bảng trực tiếp');
select * from finish();
rollback;
