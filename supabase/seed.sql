-- Video mẫu dùng trong tài liệu YouTube IFrame Player API.
insert into private.items (id, kind, title, published_at)
values ('2765e159-b9ba-4dd8-8129-fe71c01d20f8', 'video', 'Video mẫu YouTube IFrame Player API', '2026-11-29T00:00:00Z');

insert into private.media (item_id, provider, external_id, creator, source_url)
values (
  '2765e159-b9ba-4dd8-8129-fe71c01d20f8',
  'youtube',
  'M7lc1UVf-VE',
  'YouTube Developers',
  'https://www.youtube.com/watch?v=M7lc1UVf-VE'
);
