-- MYA Phase 1: catalog identity, private library data, and recommendation foundations.
-- No provider payloads or sample books are seeded by this migration.

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  username text unique check (username is null or username ~ '^[a-z0-9_]{3,24}$'),
  bio text check (bio is null or char_length(bio) <= 500),
  avatar_url text,
  is_public boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.books (
  id uuid primary key default gen_random_uuid(),
  catalog_key text not null unique,
  title text check (title is null or char_length(trim(title)) > 0),
  subtitle text,
  description text,
  authors text[] not null default '{}',
  isbn_10 text,
  isbn_13 text,
  publisher text,
  published_date text,
  language text,
  page_count integer check (page_count is null or page_count > 0),
  cover_url text,
  genres text[] not null default '{}',
  metadata_expires_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

comment on column public.books.catalog_key is 'Stable MYA catalog identity; never inferred from an AI response.';
comment on column public.books.title is 'Nullable so an ID-only catalog record can exist while provider metadata is fetched or expired.';
comment on column public.books.published_date is 'Provider-supplied date string; preserves year-only or partial dates without inventing precision.';
comment on column public.books.metadata_expires_at is 'When set, provider-derived metadata must be refreshed or cleared at this time.';

create table public.book_sources (
  id uuid primary key default gen_random_uuid(),
  book_id uuid not null references public.books(id) on delete cascade,
  provider text not null check (provider in ('google_books', 'open_library')),
  external_id text not null,
  external_url text,
  kind text check (kind is null or kind in ('work', 'edition', 'volume')),
  field_provenance jsonb not null default '{}'::jsonb check (jsonb_typeof(field_provenance) = 'object'),
  fetched_at timestamptz not null default now(),
  expires_at timestamptz,
  unique (provider, external_id)
);

comment on column public.book_sources.field_provenance is 'Maps normalized field names to provider/source identifiers and observed timestamps.';

create table public.user_books (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  book_id uuid not null references public.books(id) on delete cascade,
  status text not null default 'want_to_read' check (status in ('want_to_read', 'reading', 'read')),
  favorite boolean not null default false,
  wishlist boolean not null default false,
  progress integer not null default 0 check (progress between 0 and 100),
  rating smallint check (rating is null or rating between 1 and 5),
  private_note text check (private_note is null or char_length(private_note) <= 5000),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, book_id)
);

comment on column public.user_books.progress is 'Reading progress expressed as a percentage from 0 to 100.';

create table public.collections (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null check (char_length(trim(name)) between 1 and 80),
  description text check (description is null or char_length(description) <= 500),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.collection_books (
  id uuid primary key default gen_random_uuid(),
  collection_id uuid not null references public.collections(id) on delete cascade,
  book_id uuid not null references public.books(id) on delete cascade,
  position integer not null default 0 check (position >= 0),
  added_at timestamptz not null default now(),
  unique (collection_id, book_id)
);

create table public.user_preferences (
  user_id uuid primary key references auth.users(id) on delete cascade,
  interests text[] not null default '{}',
  preferred_genres text[] not null default '{}',
  reading_level text check (reading_level is null or reading_level in ('beginner', 'intermediate', 'advanced')),
  preferred_languages text[] not null default '{}',
  avoid_topics text[] not null default '{}',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.ai_requests (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade,
  query_hash text,
  query_length integer check (query_length is null or query_length between 0 and 500),
  provider text,
  model text,
  status text not null default 'pending' check (status in ('pending', 'succeeded', 'failed', 'fallback', 'quota_exceeded')),
  error_code text,
  latency_ms integer check (latency_ms is null or latency_ms >= 0),
  input_tokens integer check (input_tokens is null or input_tokens >= 0),
  output_tokens integer check (output_tokens is null or output_tokens >= 0),
  estimated_cost_usd numeric(12, 6) check (estimated_cost_usd is null or estimated_cost_usd >= 0),
  created_at timestamptz not null default now(),
  completed_at timestamptz
);

comment on table public.ai_requests is 'Operational metrics only; raw personal query text is intentionally not stored.';

create table public.recommendations (
  id uuid primary key default gen_random_uuid(),
  request_id uuid not null references public.ai_requests(id) on delete cascade,
  user_id uuid references auth.users(id) on delete cascade,
  book_id uuid not null references public.books(id) on delete cascade,
  rank integer not null check (rank > 0),
  reason text not null check (char_length(trim(reason)) > 0),
  score numeric(6, 5) check (score is null or score between 0 and 1),
  provider text,
  created_at timestamptz not null default now(),
  unique (request_id, book_id),
  unique (request_id, rank)
);

create table public.recommendation_feedback (
  id uuid primary key default gen_random_uuid(),
  recommendation_id uuid not null references public.recommendations(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  value smallint not null check (value in (-1, 1)),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (recommendation_id, user_id)
);

create table public.rate_limits (
  id uuid primary key default gen_random_uuid(),
  scope text not null check (scope in ('user', 'ip', 'global')),
  key_hash text not null,
  window_seconds integer not null check (window_seconds > 0),
  bucket_start timestamptz not null,
  hits integer not null default 0 check (hits >= 0),
  expires_at timestamptz not null,
  unique (scope, key_hash, window_seconds, bucket_start)
);

comment on table public.rate_limits is 'Server-only counters. IP addresses are hashed; raw IPs and query text are not stored.';

create table public.product_events (
  id uuid primary key default gen_random_uuid(),
  event_name text not null check (event_name in ('search', 'search_to_book_click', 'shelf_add', 'save', 'ai_feedback', 'zero_result', 'returning_user')),
  user_id uuid references auth.users(id) on delete set null,
  book_id uuid references public.books(id) on delete set null,
  request_id uuid references public.ai_requests(id) on delete set null,
  metadata jsonb not null default '{}'::jsonb check (jsonb_typeof(metadata) = 'object'),
  created_at timestamptz not null default now()
);

comment on table public.product_events is 'Aggregatable product metrics. Do not store raw search text, notes, or IP addresses.';

create unique index profiles_username_lower_idx on public.profiles (lower(username)) where username is not null;
create unique index books_isbn_10_unique_idx on public.books (isbn_10) where isbn_10 is not null;
create unique index books_isbn_13_unique_idx on public.books (isbn_13) where isbn_13 is not null;
create index books_title_idx on public.books (lower(title));
create index books_authors_idx on public.books using gin (authors);
create index book_sources_book_idx on public.book_sources (book_id);
create index user_books_user_status_idx on public.user_books (user_id, status);
create index collections_user_idx on public.collections (user_id);
create index collection_books_book_idx on public.collection_books (book_id);
create index ai_requests_user_created_idx on public.ai_requests (user_id, created_at desc);
create index recommendations_request_rank_idx on public.recommendations (request_id, rank);
create index recommendation_feedback_user_idx on public.recommendation_feedback (user_id);
create index rate_limits_expiry_idx on public.rate_limits (expires_at);
create index product_events_name_created_idx on public.product_events (event_name, created_at desc);

create function public.set_updated_at() returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger profiles_updated_at before update on public.profiles for each row execute function public.set_updated_at();
create trigger books_updated_at before update on public.books for each row execute function public.set_updated_at();
create trigger user_books_updated_at before update on public.user_books for each row execute function public.set_updated_at();
create trigger collections_updated_at before update on public.collections for each row execute function public.set_updated_at();
create trigger user_preferences_updated_at before update on public.user_preferences for each row execute function public.set_updated_at();
create trigger recommendation_feedback_updated_at before update on public.recommendation_feedback for each row execute function public.set_updated_at();

create function public.handle_new_user() returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id) values (new.id) on conflict (id) do nothing;
  return new;
end;
$$;

create trigger on_auth_user_created after insert on auth.users for each row execute function public.handle_new_user();
