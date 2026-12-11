-- API danh mục (A02, A03), Thư viện (A04–A06, A22), quản trị (A15–A17, A24),
-- RPC nội bộ cho Edge Functions và chính sách ảnh bìa (A21).
--
-- Mỗi nhóm RPC có một role chủ sở hữu riêng, không BYPASSRLS, không sở hữu bảng.
-- Các hàm private.* chạy với quyền của RPC gọi chúng, nên RLS của role chủ sở hữu
-- quyết định dòng nào đọc hoặc ghi được.

create extension if not exists unaccent with schema extensions;

do $$
begin
  if not exists (select 1 from pg_roles where rolname = 'campusbeat_admin') then
    create role campusbeat_admin nologin noinherit nobypassrls;
  end if;
  if not exists (select 1 from pg_roles where rolname = 'campusbeat_service') then
    create role campusbeat_service nologin noinherit nobypassrls;
  end if;
end;
$$;
grant campusbeat_admin, campusbeat_service to current_user;
grant usage on schema private to campusbeat_admin, campusbeat_service;
grant usage on schema extensions
  to campusbeat_catalog_reader, campusbeat_account, campusbeat_admin, campusbeat_service;
grant execute on function private.current_user_id(), private.is_admin() to campusbeat_admin;

-- ---------------------------------------------------------------------------
-- Hàm dùng chung
-- ---------------------------------------------------------------------------

-- Gộp chữ hoa/thường và dấu tiếng Việt cho tìm kiếm theo chuỗi con.
create function private.normalize_text(p_text text)
returns text
language sql
stable
set search_path = ''
as $$
  select lower(extensions.unaccent('extensions.unaccent'::regdictionary, coalesce(p_text, '')));
$$;

-- PostgREST chuyển SQLSTATE PTxxx thành mã HTTP xxx.
create function private.fail(p_code text, p_message text, p_detail text default null)
returns void
language plpgsql
set search_path = ''
as $$
begin
  raise exception using errcode = p_code, message = p_message, detail = coalesce(p_detail, '');
end;
$$;

create function private.page_limit(p_limit integer)
returns integer
language plpgsql
immutable
set search_path = ''
as $$
begin
  if p_limit is null or p_limit < 1 or p_limit > 50 then
    perform private.fail('PT400', 'invalid_input', 'p_limit');
  end if;
  return p_limit;
end;
$$;

-- Cursor có đúng hai khóa at (timestamp) và id (UUID).
create function private.parse_cursor(p_cursor jsonb, out at timestamptz, out id uuid)
language plpgsql
stable
set search_path = ''
as $$
begin
  if p_cursor is null or p_cursor = 'null'::jsonb then
    return;
  end if;
  if jsonb_typeof(p_cursor) <> 'object'
     or (select array_agg(k order by k) from jsonb_object_keys(p_cursor) k) <> array['at', 'id'] then
    perform private.fail('PT400', 'invalid_input', 'p_cursor');
  end if;
  at := (p_cursor ->> 'at')::timestamptz;
  id := (p_cursor ->> 'id')::uuid;
  if at is null or id is null then
    perform private.fail('PT400', 'invalid_input', 'p_cursor');
  end if;
exception
  when invalid_text_representation or invalid_datetime_format or datetime_field_overflow then
    perform private.fail('PT400', 'invalid_input', 'p_cursor');
end;
$$;

create function private.require_user()
returns uuid
language plpgsql
stable
set search_path = ''
as $$
declare
  v_user_id uuid := private.current_user_id();
begin
  if v_user_id is null then
    perform private.fail('PT401', 'auth_required');
  end if;
  return v_user_id;
end;
$$;

create function private.require_admin()
returns uuid
language plpgsql
stable
set search_path = ''
as $$
declare
  v_user_id uuid := private.require_user();
begin
  if not private.is_admin() then
    perform private.fail('PT403', 'forbidden');
  end if;
  return v_user_id;
end;
$$;

-- Card. Bản tin trỏ ảnh tới A14, hoặc A18 trong phản hồi quản trị.
create function private.card_json(p_item_id uuid, p_admin boolean default false)
returns jsonb
language sql
stable
set search_path = ''
as $$
  select jsonb_build_object(
    'id', item.id,
    'kind', item.kind,
    'title', item.title,
    'published_at', item.published_at,
    'artwork_url', case
      when item.kind = 'article' then
        case when p_admin then '/functions/v1/admin-cover?item_id=' else '/functions/v1/article-cover?item_id=' end
        || item.id
      else media.artwork_url
    end,
    'creator', media.creator,
    'category', article.category
  )
  from private.items item
  left join private.media media on media.item_id = item.id
  left join private.articles article on article.item_id = item.id
  where item.id = p_item_id;
$$;

-- Detail = Card & { media, article }. Một nhánh có giá trị, nhánh còn lại null.
create function private.detail_json(p_item_id uuid, p_admin boolean default false)
returns jsonb
language sql
stable
set search_path = ''
as $$
  select private.card_json(item.id, p_admin) || jsonb_build_object(
    'media', case when media.item_id is null then null else jsonb_build_object(
      'provider', media.provider,
      'external_id', media.external_id,
      'source_url', media.source_url,
      'duration_s', media.duration_s,
      'license_url', media.license_url
    ) end,
    'article', case when article.item_id is null then null else jsonb_build_object(
      'body', article.body,
      'organization', article.organization,
      'source_url', article.source_url
    ) end
  )
  from private.items item
  left join private.media media on media.item_id = item.id
  left join private.articles article on article.item_id = item.id
  where item.id = p_item_id;
$$;

-- AdminDetail = Detail & { status, updated_at, withdrawn_at, cover_path }.
create function private.admin_detail_json(p_item_id uuid)
returns jsonb
language sql
stable
set search_path = ''
as $$
  select private.detail_json(item.id, true) || jsonb_build_object(
    'status', item.status,
    'updated_at', item.updated_at,
    'withdrawn_at', item.withdrawn_at,
    'cover_path', article.cover_path
  )
  from private.items item
  left join private.articles article on article.item_id = item.id
  where item.id = p_item_id;
$$;

revoke all on function
  private.normalize_text(text), private.fail(text, text, text), private.page_limit(integer),
  private.parse_cursor(jsonb), private.require_user(), private.require_admin(),
  private.card_json(uuid, boolean), private.detail_json(uuid, boolean), private.admin_detail_json(uuid)
from public;
grant execute on function
  private.normalize_text(text), private.fail(text, text, text), private.page_limit(integer),
  private.parse_cursor(jsonb), private.card_json(uuid, boolean), private.detail_json(uuid, boolean)
to campusbeat_catalog_reader, campusbeat_account, campusbeat_admin;
grant execute on function private.require_user() to campusbeat_account, campusbeat_admin;
grant execute on function private.require_admin(), private.admin_detail_json(uuid) to campusbeat_admin;
grant execute on function private.fail(text, text, text) to campusbeat_service;

-- ---------------------------------------------------------------------------
-- A02, A03. Danh mục công khai
-- ---------------------------------------------------------------------------

create function public.list_catalog(
  p_kind text,
  p_q text default '',
  p_category text default null,
  p_limit integer default 20,
  p_cursor jsonb default null
)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_limit integer := private.page_limit(p_limit);
  v_query text := btrim(coalesce(p_q, ''));
  v_at timestamptz;
  v_id uuid;
  v_rows jsonb;
  v_next jsonb;
begin
  if p_kind is null or p_kind not in ('video', 'track', 'article') then
    perform private.fail('PT400', 'invalid_input', 'p_kind');
  end if;
  if p_category is not null and (p_kind <> 'article'
     or p_category not in ('scholarship', 'job', 'volunteer', 'event', 'other')) then
    perform private.fail('PT400', 'invalid_input', 'p_category');
  end if;
  if char_length(v_query) > 120 then
    perform private.fail('PT400', 'invalid_input', 'p_q');
  end if;
  select cursor.at, cursor.id into v_at, v_id from private.parse_cursor(p_cursor) cursor;
  v_query := private.normalize_text(v_query);

  with page as (
    select item.id, item.published_at,
      row_number() over (order by item.published_at desc, item.id desc) as position
    from private.items item
    left join private.media media on media.item_id = item.id
    left join private.articles article on article.item_id = item.id
    where item.kind = p_kind
      and item.status = 'published'
      and (p_category is null or article.category = p_category)
      and (v_at is null or (item.published_at, item.id) < (v_at, v_id))
      and (v_query = ''
        or strpos(private.normalize_text(item.title), v_query) > 0
        or strpos(private.normalize_text(media.creator), v_query) > 0
        or strpos(private.normalize_text(article.organization), v_query) > 0)
    order by item.published_at desc, item.id desc
    limit v_limit + 1
  )
  select
    coalesce(jsonb_agg(private.card_json(page.id) order by page.position)
      filter (where page.position <= v_limit), '[]'::jsonb),
    case when count(*) > v_limit then (
      select jsonb_build_object('at', last.published_at, 'id', last.id)
      from page last where last.position = v_limit
    ) end
  into v_rows, v_next
  from page;

  return jsonb_build_object('rows', v_rows, 'next_cursor', v_next);
end;
$$;

create function public.get_item(p_item_id uuid)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_detail jsonb;
begin
  select private.detail_json(item.id) into v_detail
  from private.items item
  where item.id = p_item_id and item.status = 'published';
  if v_detail is null then
    perform private.fail('PT404', 'not_found');
  end if;
  return v_detail;
end;
$$;

-- ---------------------------------------------------------------------------
-- A04–A06, A22. Thư viện của tài khoản đang đăng nhập
-- ---------------------------------------------------------------------------

grant select on private.items, private.media, private.articles to campusbeat_account;
grant select, insert, delete on private.saved_items to campusbeat_account;

-- Mục đã gỡ chỉ đọc được khi tài khoản còn dòng lưu, để hiển thị dòng giữ chỗ.
create policy account_reads_visible_items on private.items
  for select to campusbeat_account using (
    status = 'published'
    or exists (
      select 1 from private.saved_items saved
      where saved.item_id = items.id and saved.user_id = private.current_user_id()
    )
  );
create policy account_reads_published_media on private.media
  for select to campusbeat_account using (
    exists (select 1 from private.items where id = media.item_id and status = 'published')
  );
create policy account_reads_published_articles on private.articles
  for select to campusbeat_account using (
    exists (select 1 from private.items where id = articles.item_id and status = 'published')
  );
create policy account_reads_own_saved on private.saved_items
  for select to campusbeat_account using (user_id = private.current_user_id());
create policy account_inserts_own_saved on private.saved_items
  for insert to campusbeat_account with check (user_id = private.current_user_id());
create policy account_deletes_own_saved on private.saved_items
  for delete to campusbeat_account using (user_id = private.current_user_id());

create function public.list_saved(
  p_kind text default null,
  p_limit integer default 20,
  p_cursor jsonb default null
)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_user_id uuid := private.require_user();
  v_limit integer := private.page_limit(p_limit);
  v_at timestamptz;
  v_id uuid;
  v_rows jsonb;
  v_next jsonb;
begin
  if p_kind is not null and p_kind not in ('video', 'track', 'article') then
    perform private.fail('PT400', 'invalid_input', 'p_kind');
  end if;
  select cursor.at, cursor.id into v_at, v_id from private.parse_cursor(p_cursor) cursor;

  with page as (
    select saved.item_id, saved.saved_at, item.kind, item.status,
      row_number() over (order by saved.saved_at desc, saved.item_id desc) as position
    from private.saved_items saved
    join private.items item on item.id = saved.item_id
    where saved.user_id = v_user_id
      and (p_kind is null or item.kind = p_kind)
      and (v_at is null or (saved.saved_at, saved.item_id) < (v_at, v_id))
    order by saved.saved_at desc, saved.item_id desc
    limit v_limit + 1
  )
  select
    coalesce(jsonb_agg(jsonb_build_object(
      'item_id', page.item_id,
      'kind', page.kind,
      'saved_at', page.saved_at,
      'status', page.status,
      'item', case when page.status = 'published' then private.card_json(page.item_id) end
    ) order by page.position) filter (where page.position <= v_limit), '[]'::jsonb),
    case when count(*) > v_limit then (
      select jsonb_build_object('at', last.saved_at, 'id', last.item_id)
      from page last where last.position = v_limit
    ) end
  into v_rows, v_next
  from page;

  return jsonb_build_object('rows', v_rows, 'next_cursor', v_next);
end;
$$;

-- Lưu lặp giữ ngày lưu ban đầu. Mục đã gỡ trả 404 và không tạo dòng lưu.
create function public.save_item(p_item_id uuid)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_user_id uuid := private.require_user();
  v_saved_at timestamptz;
begin
  if not exists (select 1 from private.items where id = p_item_id and status = 'published') then
    perform private.fail('PT404', 'not_found');
  end if;

  -- Khóa ngoại giữ khóa KEY SHARE trên mục, chặn admin_set_status (FOR UPDATE) đến khi
  -- giao dịch kết thúc. Kiểm tra lại sau khi ghi để không lưu mục vừa bị gỡ.
  insert into private.saved_items (user_id, item_id)
  values (v_user_id, p_item_id)
  on conflict (user_id, item_id) do nothing;

  if not exists (select 1 from private.items where id = p_item_id and status = 'published') then
    perform private.fail('PT404', 'not_found');
  end if;

  select saved_at into v_saved_at
  from private.saved_items
  where user_id = v_user_id and item_id = p_item_id;

  return jsonb_build_object('item_id', p_item_id, 'saved_at', v_saved_at, 'saved', true);
end;
$$;

create function public.unsave_item(p_item_id uuid)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_user_id uuid := private.require_user();
begin
  delete from private.saved_items where user_id = v_user_id and item_id = p_item_id;
  return jsonb_build_object('item_id', p_item_id, 'saved', false);
end;
$$;

create function public.get_saved_state(p_item_id uuid)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_user_id uuid := private.require_user();
  v_saved_at timestamptz;
begin
  select saved_at into v_saved_at
  from private.saved_items
  where user_id = v_user_id and item_id = p_item_id;
  return jsonb_build_object('item_id', p_item_id, 'saved', v_saved_at is not null, 'saved_at', v_saved_at);
end;
$$;

-- ---------------------------------------------------------------------------
-- A15–A17, A24. Quản trị
-- ---------------------------------------------------------------------------

grant select on private.admins to campusbeat_admin;
grant select, insert, update on private.items, private.media, private.articles to campusbeat_admin;
grant usage on schema storage to campusbeat_admin;
grant select on storage.objects to campusbeat_admin;

create policy admin_reads_own_admin_row on private.admins
  for select to campusbeat_admin using (user_id = private.current_user_id());
create policy admin_manages_items on private.items
  for all to campusbeat_admin using (private.is_admin()) with check (private.is_admin());
create policy admin_manages_media on private.media
  for all to campusbeat_admin using (private.is_admin()) with check (private.is_admin());
create policy admin_manages_articles on private.articles
  for all to campusbeat_admin using (private.is_admin()) with check (private.is_admin());
create policy admin_checks_covers on storage.objects
  for select to campusbeat_admin using (bucket_id = 'covers');

create function public.admin_list_items(
  p_kind text default null,
  p_status text default null,
  p_limit integer default 20,
  p_cursor jsonb default null
)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_limit integer;
  v_at timestamptz;
  v_id uuid;
  v_rows jsonb;
  v_next jsonb;
begin
  perform private.require_admin();
  v_limit := private.page_limit(p_limit);
  if p_kind is not null and p_kind not in ('video', 'track', 'article') then
    perform private.fail('PT400', 'invalid_input', 'p_kind');
  end if;
  if p_status is not null and p_status not in ('published', 'withdrawn') then
    perform private.fail('PT400', 'invalid_input', 'p_status');
  end if;
  select cursor.at, cursor.id into v_at, v_id from private.parse_cursor(p_cursor) cursor;

  with page as (
    select item.id, item.updated_at, item.status,
      row_number() over (order by item.updated_at desc, item.id desc) as position
    from private.items item
    where (p_kind is null or item.kind = p_kind)
      and (p_status is null or item.status = p_status)
      and (v_at is null or (item.updated_at, item.id) < (v_at, v_id))
    order by item.updated_at desc, item.id desc
    limit v_limit + 1
  )
  select
    coalesce(jsonb_agg(private.card_json(page.id, true)
      || jsonb_build_object('status', page.status, 'updated_at', page.updated_at)
      order by page.position) filter (where page.position <= v_limit), '[]'::jsonb),
    case when count(*) > v_limit then (
      select jsonb_build_object('at', last.updated_at, 'id', last.id)
      from page last where last.position = v_limit
    ) end
  into v_rows, v_next
  from page;

  return jsonb_build_object('rows', v_rows, 'next_cursor', v_next);
end;
$$;

create function public.admin_get_item(p_item_id uuid)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_detail jsonb;
begin
  perform private.require_admin();
  v_detail := private.admin_detail_json(p_item_id);
  if v_detail is null then
    perform private.fail('PT404', 'not_found');
  end if;
  return v_detail;
end;
$$;

-- Ảnh bìa mới phải do chính admin này tải lên, nằm trong thư mục của họ và chưa được
-- bản tin khác dùng.
create function private.check_new_cover(p_path text, p_item_id uuid)
returns void
language plpgsql
stable
set search_path = ''
as $$
begin
  if p_path !~ ('^' || private.current_user_id()::text || '/[^/]+\.(jpg|jpeg|png|webp)$')
     or not exists (select 1 from storage.objects where bucket_id = 'covers' and name = p_path) then
    perform private.fail('PT400', 'invalid_input', 'cover_path');
  end if;
  if exists (select 1 from private.articles where cover_path = p_path and item_id <> p_item_id) then
    perform private.fail('PT409', 'conflict', 'cover_path');
  end if;
end;
$$;
revoke all on function private.check_new_cover(text, uuid) from public;
grant execute on function private.check_new_cover(text, uuid) to campusbeat_admin;

create function public.admin_write_article(
  p_mode text,
  p_item_id uuid,
  p_article jsonb,
  p_expected_updated_at timestamptz default null
)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_title text;
  v_category text;
  v_body text;
  v_cover text;
  v_organization text;
  v_source text;
  v_item private.items;
  v_article private.articles;
  v_found boolean;
begin
  perform private.require_admin();

  if p_mode is null or p_mode not in ('create', 'edit') then
    perform private.fail('PT400', 'invalid_input', 'p_mode');
  end if;
  if p_item_id is null then
    perform private.fail('PT400', 'invalid_input', 'p_item_id');
  end if;
  if p_article is null or jsonb_typeof(p_article) <> 'object' then
    perform private.fail('PT400', 'invalid_input', 'p_article');
  end if;

  v_title := btrim(p_article ->> 'title');
  v_category := p_article ->> 'category';
  v_body := btrim(p_article ->> 'body');
  v_cover := btrim(p_article ->> 'cover_path');
  v_organization := nullif(btrim(p_article ->> 'organization'), '');
  v_source := nullif(btrim(p_article ->> 'source_url'), '');

  if coalesce(v_title, '') = '' or char_length(v_title) > 160 then
    perform private.fail('PT400', 'invalid_input', 'title');
  end if;
  if v_category is null or v_category not in ('scholarship', 'job', 'volunteer', 'event', 'other') then
    perform private.fail('PT400', 'invalid_input', 'category');
  end if;
  if coalesce(v_body, '') = '' or char_length(v_body) > 20000 then
    perform private.fail('PT400', 'invalid_input', 'body');
  end if;
  if coalesce(v_cover, '') = '' then
    perform private.fail('PT400', 'invalid_input', 'cover_path');
  end if;
  if char_length(v_organization) > 160 then
    perform private.fail('PT400', 'invalid_input', 'organization');
  end if;
  if v_source is not null and (v_source !~* '^https://[^\s/]+' or char_length(v_source) > 2048) then
    perform private.fail('PT400', 'invalid_input', 'source_url');
  end if;

  select * into v_item from private.items where id = p_item_id for update;
  v_found := found;

  if p_mode = 'create' then
    if v_found then
      -- Gửi lặp cùng UUID và cùng dữ liệu trả bản ghi hiện tại.
      select * into v_article from private.articles where item_id = p_item_id;
      if v_item.kind = 'article' and v_item.status = 'published' and v_item.title = v_title
         and v_article.category = v_category and v_article.body = v_body
         and v_article.cover_path = v_cover
         and v_article.organization is not distinct from v_organization
         and v_article.source_url is not distinct from v_source then
        return private.admin_detail_json(p_item_id);
      end if;
      perform private.fail('PT409', 'conflict', 'p_item_id');
    end if;

    perform private.check_new_cover(v_cover, p_item_id);
    begin
      insert into private.items (id, kind, title) values (p_item_id, 'article', v_title);
      insert into private.articles (item_id, category, body, cover_path, organization, source_url)
      values (p_item_id, v_category, v_body, v_cover, v_organization, v_source);
    exception when unique_violation then
      perform private.fail('PT409', 'conflict', 'p_item_id');
    end;
    return private.admin_detail_json(p_item_id);
  end if;

  -- Sửa: kiểm tra phiên bản để không ghi đè lặng lẽ (TC18).
  if p_expected_updated_at is null then
    perform private.fail('PT400', 'invalid_input', 'p_expected_updated_at');
  end if;
  if not v_found or v_item.kind <> 'article' then
    perform private.fail('PT404', 'not_found');
  end if;
  if v_item.updated_at <> p_expected_updated_at then
    perform private.fail('PT409', 'conflict', 'updated_at');
  end if;

  select * into v_article from private.articles where item_id = p_item_id;
  if v_cover <> v_article.cover_path then
    perform private.check_new_cover(v_cover, p_item_id);
  end if;

  begin
    update private.items set title = v_title, updated_at = now() where id = p_item_id;
    update private.articles
    set category = v_category, body = v_body, cover_path = v_cover,
        organization = v_organization, source_url = v_source
    where item_id = p_item_id;
  exception when unique_violation then
    perform private.fail('PT409', 'conflict', 'cover_path');
  end;
  return private.admin_detail_json(p_item_id);
end;
$$;

create function public.admin_set_status(
  p_item_id uuid,
  p_status text,
  p_expected_updated_at timestamptz
)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_item private.items;
begin
  perform private.require_admin();
  if p_status is null or p_status not in ('published', 'withdrawn') then
    perform private.fail('PT400', 'invalid_input', 'p_status');
  end if;

  select * into v_item from private.items where id = p_item_id for update;
  if not found then
    perform private.fail('PT404', 'not_found');
  end if;
  if v_item.status = p_status then
    return private.admin_detail_json(p_item_id);
  end if;
  if p_expected_updated_at is null or v_item.updated_at <> p_expected_updated_at then
    perform private.fail('PT409', 'conflict', 'updated_at');
  end if;

  update private.items
  set status = p_status,
      withdrawn_at = case when p_status = 'withdrawn' then now() end,
      updated_at = now()
  where id = p_item_id;
  return private.admin_detail_json(p_item_id);
end;
$$;

-- ---------------------------------------------------------------------------
-- RPC nội bộ cho Edge Functions. Chỉ service_role được gọi.
-- ---------------------------------------------------------------------------

grant select on private.admins, private.articles to campusbeat_service;
grant select, insert on private.items, private.media to campusbeat_service;

create policy service_reads_admins on private.admins
  for select to campusbeat_service using (true);
create policy service_reads_items on private.items
  for select to campusbeat_service using (true);
create policy service_inserts_items on private.items
  for insert to campusbeat_service with check (true);
create policy service_reads_media on private.media
  for select to campusbeat_service using (true);
create policy service_inserts_media on private.media
  for insert to campusbeat_service with check (true);
create policy service_reads_articles on private.articles
  for select to campusbeat_service using (true);

-- Đường dẫn ảnh bìa cho A14 (chỉ bản tin công khai) và A18 (cả hai trạng thái).
create function public.internal_cover_path(p_item_id uuid, p_published_only boolean)
returns text
language sql
stable
security definer
set search_path = ''
as $$
  select article.cover_path
  from private.articles article
  join private.items item on item.id = article.item_id
  where article.item_id = p_item_id
    and (not p_published_only or item.status = 'published');
$$;

-- Tra nguồn đã có trong danh mục cho A19/A20.
create function public.internal_find_media(p_provider text, p_external_id text)
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select jsonb_build_object('item_id', item.id, 'status', item.status)
  from private.media media
  join private.items item on item.id = media.item_id
  where media.provider = p_provider and media.external_id = p_external_id;
$$;

-- A20 ghi mục media đã được Edge Function xác minh với nhà cung cấp. Kiểm tra lại tư
-- cách admin của người gọi trong cùng giao dịch.
create function public.internal_add_media(p_user_id uuid, p_media jsonb)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_item_id uuid;
  v_provider text := p_media ->> 'provider';
  v_existing jsonb;
begin
  if not exists (select 1 from private.admins where user_id = p_user_id) then
    perform private.fail('PT403', 'forbidden');
  end if;
  if v_provider is null or v_provider not in ('youtube', 'jamendo') then
    perform private.fail('PT400', 'invalid_input', 'provider');
  end if;

  begin
    insert into private.items (kind, title)
    values (case v_provider when 'youtube' then 'video' else 'track' end, btrim(p_media ->> 'title'))
    returning id into v_item_id;

    insert into private.media (item_id, provider, external_id, creator, source_url,
      artwork_url, duration_s, license_url)
    values (v_item_id, v_provider, p_media ->> 'external_id', btrim(p_media ->> 'creator'),
      p_media ->> 'source_url', p_media ->> 'artwork_url',
      (p_media ->> 'duration_s')::integer, p_media ->> 'license_url');
  exception when unique_violation then
    select jsonb_build_object('item_id', item.id, 'status', item.status) into v_existing
    from private.media media
    join private.items item on item.id = media.item_id
    where media.provider = v_provider and media.external_id = p_media ->> 'external_id';
    perform private.fail('PT409', 'duplicate_media', v_existing::text);
  end;

  return jsonb_build_object('item_id', v_item_id);
end;
$$;

-- ---------------------------------------------------------------------------
-- A21. Admin tải ảnh bìa vào thư mục <auth.uid()>/ của bucket riêng tư covers.
-- ---------------------------------------------------------------------------

create policy covers_admin_upload on storage.objects
  for insert to authenticated with check (
    bucket_id = 'covers'
    and name ~ ('^' || (select auth.uid())::text || '/[0-9a-f-]{36}\.(jpg|jpeg|png|webp)$')
    and (select public.get_account_role() ->> 'role') = 'admin'
  );
create policy covers_admin_read_own on storage.objects
  for select to authenticated using (
    bucket_id = 'covers'
    and name like ((select auth.uid())::text || '/%')
    and (select public.get_account_role() ->> 'role') = 'admin'
  );

-- ---------------------------------------------------------------------------
-- Chủ sở hữu và quyền EXECUTE
-- ---------------------------------------------------------------------------

grant create on schema public
  to campusbeat_catalog_reader, campusbeat_account, campusbeat_admin, campusbeat_service;

alter function public.list_catalog(text, text, text, integer, jsonb) owner to campusbeat_catalog_reader;
alter function public.get_item(uuid) owner to campusbeat_catalog_reader;
alter function public.list_saved(text, integer, jsonb) owner to campusbeat_account;
alter function public.save_item(uuid) owner to campusbeat_account;
alter function public.unsave_item(uuid) owner to campusbeat_account;
alter function public.get_saved_state(uuid) owner to campusbeat_account;
alter function public.admin_list_items(text, text, integer, jsonb) owner to campusbeat_admin;
alter function public.admin_get_item(uuid) owner to campusbeat_admin;
alter function public.admin_write_article(text, uuid, jsonb, timestamptz) owner to campusbeat_admin;
alter function public.admin_set_status(uuid, text, timestamptz) owner to campusbeat_admin;
alter function public.internal_cover_path(uuid, boolean) owner to campusbeat_service;
alter function public.internal_find_media(text, text) owner to campusbeat_service;
alter function public.internal_add_media(uuid, jsonb) owner to campusbeat_service;

revoke create on schema public
  from campusbeat_catalog_reader, campusbeat_account, campusbeat_admin, campusbeat_service;

revoke all on function
  public.list_catalog(text, text, text, integer, jsonb), public.get_item(uuid),
  public.list_saved(text, integer, jsonb), public.save_item(uuid), public.unsave_item(uuid),
  public.get_saved_state(uuid),
  public.admin_list_items(text, text, integer, jsonb), public.admin_get_item(uuid),
  public.admin_write_article(text, uuid, jsonb, timestamptz), public.admin_set_status(uuid, text, timestamptz),
  public.internal_cover_path(uuid, boolean), public.internal_find_media(text, text),
  public.internal_add_media(uuid, jsonb)
from public, anon, authenticated, service_role;

grant execute on function public.list_catalog(text, text, text, integer, jsonb), public.get_item(uuid)
  to anon, authenticated;
grant execute on function
  public.list_saved(text, integer, jsonb), public.save_item(uuid), public.unsave_item(uuid),
  public.get_saved_state(uuid),
  public.admin_list_items(text, text, integer, jsonb), public.admin_get_item(uuid),
  public.admin_write_article(text, uuid, jsonb, timestamptz), public.admin_set_status(uuid, text, timestamptz)
  to authenticated;
grant execute on function
  public.internal_cover_path(uuid, boolean), public.internal_find_media(text, text),
  public.internal_add_media(uuid, jsonb)
  to service_role;
