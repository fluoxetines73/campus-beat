create schema private;
revoke all on schema private from public, anon, authenticated;

create table private.admins (
  user_id uuid primary key references auth.users(id) on delete cascade
);

create table private.items (
  id uuid primary key default gen_random_uuid(),
  kind text not null check (kind in ('video', 'track', 'article')),
  title text not null check (btrim(title) <> ''),
  status text not null default 'published' check (status in ('published', 'withdrawn')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  published_at timestamptz not null default now(),
  withdrawn_at timestamptz,
  check ((status = 'withdrawn') = (withdrawn_at is not null))
);

create table private.media (
  item_id uuid primary key references private.items(id) on delete cascade,
  provider text not null check (provider in ('youtube', 'jamendo')),
  external_id text not null check (btrim(external_id) <> ''),
  creator text not null check (btrim(creator) <> ''),
  source_url text not null,
  artwork_url text,
  duration_s integer,
  license_url text,
  checked_at timestamptz not null default now(),
  unique (provider, external_id),
  check (
    (provider = 'youtube' and duration_s is null and license_url is null)
    or (provider = 'jamendo' and duration_s is not null and duration_s > 0
        and license_url is not null and btrim(license_url) <> '')
  )
);

create table private.articles (
  item_id uuid primary key references private.items(id) on delete cascade,
  category text not null check (category in ('scholarship', 'job', 'volunteer', 'event', 'other')),
  body text not null check (btrim(body) <> ''),
  cover_path text not null unique check (btrim(cover_path) <> ''),
  organization text,
  source_url text
);

create table private.saved_items (
  user_id uuid not null references auth.users(id) on delete cascade,
  item_id uuid not null references private.items(id),
  saved_at timestamptz not null default now(),
  primary key (user_id, item_id)
);

create index items_catalog_idx on private.items (kind, status, published_at desc, id desc);
create index saved_items_user_idx on private.saved_items (user_id, saved_at desc, item_id desc);

alter table private.admins enable row level security;
alter table private.items enable row level security;
alter table private.media enable row level security;
alter table private.articles enable row level security;
alter table private.saved_items enable row level security;
revoke all on all tables in schema private from public, anon, authenticated;

-- Only this no-login role can read the rows needed by the public catalog RPC.
do $$
begin
  if not exists (select 1 from pg_roles where rolname = 'campusbeat_catalog_reader') then
    create role campusbeat_catalog_reader nologin noinherit nobypassrls;
  end if;
end;
$$;
grant campusbeat_catalog_reader to current_user;
grant usage on schema private to campusbeat_catalog_reader;
grant select on private.items, private.media, private.articles to campusbeat_catalog_reader;

create policy catalog_reads_published_items on private.items
  for select to campusbeat_catalog_reader using (status = 'published');

create policy catalog_reads_published_media on private.media
  for select to campusbeat_catalog_reader using (
    exists (select 1 from private.items where id = media.item_id and status = 'published')
  );

create policy catalog_reads_published_articles on private.articles
  for select to campusbeat_catalog_reader using (
    exists (select 1 from private.items where id = articles.item_id and status = 'published')
  );

grant usage, create on schema public to campusbeat_catalog_reader;

create function public.get_home()
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  with kinds(kind, response_key) as (
    values ('video', 'videos'), ('track', 'tracks'), ('article', 'articles')
  )
  select jsonb_object_agg(kinds.response_key, coalesce(cards.items, '[]'::jsonb))
  from kinds
  cross join lateral (
    select jsonb_agg(
      jsonb_build_object(
        'id', item.id,
        'kind', item.kind,
        'title', item.title,
        'published_at', item.published_at,
        'artwork_url', case
          when item.kind = 'article' then '/functions/v1/article-cover?item_id=' || item.id
          else media.artwork_url
        end,
        'creator', media.creator,
        'category', article.category
      ) order by item.published_at desc, item.id desc
    ) as items
    from (
      select id, kind, title, published_at
      from private.items
      where kind = kinds.kind and status = 'published'
      order by published_at desc, id desc
      limit 3
    ) item
    left join private.media media on media.item_id = item.id
    left join private.articles article on article.item_id = item.id
  ) cards;
$$;

alter function public.get_home() owner to campusbeat_catalog_reader;
revoke create on schema public from campusbeat_catalog_reader;
revoke all on function public.get_home() from public, anon, authenticated;
grant execute on function public.get_home() to anon, authenticated;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('covers', 'covers', false, 5242880, array['image/jpeg', 'image/png', 'image/webp']);
