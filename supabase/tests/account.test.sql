begin;
create extension if not exists pgtap with schema extensions;
set local search_path = public, extensions;
select plan(9);

-- Tài khoản riêng của test, không phụ thuộc seed.
insert into auth.users (id, email) values
  ('20000000-0000-4000-8000-000000000001', 'test-admin@example.org'),
  ('20000000-0000-4000-8000-000000000002', 'test-user@example.org');
insert into private.admins (user_id) values ('20000000-0000-4000-8000-000000000001');

create function pg_temp.login(user_id uuid) returns void language sql as $$
  select set_config('request.jwt.claims',
    jsonb_build_object('sub', user_id, 'role', 'authenticated')::text, true);
$$;

set local role anon;
select set_config('request.jwt.claims', '{"role":"anon"}', true);
select throws_ok('select public.get_account_role()', '42501', null,
  'Khách không được gọi A12');
reset role;

set local role authenticated;
select set_config('request.jwt.claims', '{"role":"authenticated"}', true);
select throws_ok('select public.get_account_role()', 'PT401', 'auth_required',
  'Token không có sub bị coi là chưa đăng nhập');

select pg_temp.login('20000000-0000-4000-8000-000000000002');
select is(public.get_account_role(), '{"role":"user"}'::jsonb, 'Tài khoản thường nhận role user');

select pg_temp.login('20000000-0000-4000-8000-000000000001');
select is(public.get_account_role(), '{"role":"admin"}'::jsonb, 'Admin nhận role admin');

-- Thu hồi quyền có hiệu lực ngay với phiên cũ (TC15).
reset role;
delete from private.admins where user_id = '20000000-0000-4000-8000-000000000001';
set local role authenticated;
select is(public.get_account_role(), '{"role":"user"}'::jsonb, 'Phiên cũ mất quyền admin khi bị thu hồi');

-- Không truy cập trực tiếp bảng hoặc hàm nội bộ.
select throws_ok('select * from private.admins', '42501', null, 'Không đọc trực tiếp bảng admins');
select throws_ok('select private.is_admin()', '42501', null, 'Không gọi trực tiếp hàm nội bộ');
reset role;

select ok(not has_function_privilege('anon', 'public.get_account_role()', 'EXECUTE'),
  'anon không có quyền EXECUTE với A12');
select ok(not (select rolbypassrls from pg_roles where rolname = 'campusbeat_account'),
  'Chủ sở hữu RPC tài khoản không bỏ qua RLS');

select * from finish();
rollback;
