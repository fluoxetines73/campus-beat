-- Danh tính và vai trò dùng chung cho các RPC có phiên.
--
-- Role tùy biến không được cấp quyền trên schema auth, nên hàm đọc ID người dùng
-- trực tiếp từ JWT mà PostgREST đặt vào request.jwt.claims. Chỉ token của vai trò
-- authenticated mới được coi là có phiên.
create function private.current_user_id()
returns uuid
language sql
stable
set search_path = ''
as $$
  select case
    when claims ->> 'role' = 'authenticated' and claims ->> 'sub' is not null
      then (claims ->> 'sub')::uuid
  end
  from (select nullif(current_setting('request.jwt.claims', true), '')::jsonb as claims) request;
$$;

-- Chạy với quyền của chủ sở hữu RPC gọi nó. Chủ sở hữu chỉ thấy dòng admin của chính
-- người gọi, nên kết quả luôn phản ánh quyền hiện tại kể cả khi phiên cũ còn hiệu lực.
create function private.is_admin()
returns boolean
language sql
stable
set search_path = ''
as $$
  select exists (
    select 1 from private.admins where user_id = private.current_user_id()
  );
$$;

revoke all on function private.current_user_id() from public;
revoke all on function private.is_admin() from public;

-- Chủ sở hữu tối thiểu quyền cho các RPC của tài khoản đang đăng nhập.
do $$
begin
  if not exists (select 1 from pg_roles where rolname = 'campusbeat_account') then
    create role campusbeat_account nologin noinherit nobypassrls;
  end if;
end;
$$;
grant campusbeat_account to current_user;
grant usage on schema private to campusbeat_account;
grant execute on function private.current_user_id(), private.is_admin()
  to campusbeat_account, campusbeat_catalog_reader;
grant select on private.admins to campusbeat_account;

create policy account_reads_own_admin_row on private.admins
  for select to campusbeat_account using (user_id = private.current_user_id());

-- A12. Chỉ điều khiển cách trình bày. Mọi thao tác ghi vẫn tự kiểm tra quyền.
create function public.get_account_role()
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if private.current_user_id() is null then
    raise exception using errcode = 'PT401', message = 'auth_required';
  end if;
  return jsonb_build_object('role', case when private.is_admin() then 'admin' else 'user' end);
end;
$$;

grant create on schema public to campusbeat_account;
alter function public.get_account_role() owner to campusbeat_account;
revoke create on schema public from campusbeat_account;
revoke all on function public.get_account_role() from public, anon, authenticated;
grant execute on function public.get_account_role() to authenticated;
