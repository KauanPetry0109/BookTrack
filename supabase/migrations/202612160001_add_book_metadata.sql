alter table public.books
  add column if not exists publisher text,
  add column if not exists published_date text;
