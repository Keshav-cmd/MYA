-- RLS is enabled on every application table. Catalog reads are public;
-- personal data is owner-only unless a profile is explicitly public.

alter table public.profiles enable row level security;
alter table public.books enable row level security;
alter table public.book_sources enable row level security;
alter table public.user_books enable row level security;
alter table public.collections enable row level security;
alter table public.collection_books enable row level security;
alter table public.user_preferences enable row level security;
alter table public.ai_requests enable row level security;
alter table public.recommendations enable row level security;
alter table public.recommendation_feedback enable row level security;
alter table public.rate_limits enable row level security;
alter table public.product_events enable row level security;

revoke all on public.profiles, public.books, public.book_sources, public.user_books,
  public.collections, public.collection_books, public.user_preferences, public.ai_requests,
  public.recommendations, public.recommendation_feedback, public.rate_limits, public.product_events
  from anon, authenticated;

grant select on public.profiles, public.books, public.book_sources to anon, authenticated;
grant insert, update, delete on public.profiles to authenticated;
grant select, insert, update, delete on public.user_books, public.collections,
  public.collection_books, public.user_preferences, public.recommendation_feedback to authenticated;
grant select, delete on public.ai_requests to authenticated;
grant select on public.recommendations to authenticated;
grant all on public.profiles, public.books, public.book_sources, public.user_books,
  public.collections, public.collection_books, public.user_preferences, public.ai_requests,
  public.recommendations, public.recommendation_feedback, public.rate_limits, public.product_events
  to service_role;

create policy profiles_read on public.profiles for select to anon, authenticated
  using (id = (select auth.uid()) or (is_public = true and username is not null));
create policy profiles_insert_own on public.profiles for insert to authenticated
  with check (id = (select auth.uid()));
create policy profiles_update_own on public.profiles for update to authenticated
  using (id = (select auth.uid())) with check (id = (select auth.uid()));
create policy profiles_delete_own on public.profiles for delete to authenticated
  using (id = (select auth.uid()));

create policy books_public_read on public.books for select to anon, authenticated using (true);
create policy book_sources_public_read on public.book_sources for select to anon, authenticated using (true);

create policy user_books_owner on public.user_books for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy collections_owner on public.collections for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy preferences_owner on public.user_preferences for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

create policy collection_books_owner on public.collection_books for all to authenticated
  using (exists (
    select 1 from public.collections c
    where c.id = collection_books.collection_id and c.user_id = (select auth.uid())
  ))
  with check (exists (
    select 1 from public.collections c
    where c.id = collection_books.collection_id and c.user_id = (select auth.uid())
  ));

create policy ai_requests_read_own on public.ai_requests for select to authenticated
  using (user_id = (select auth.uid()));
create policy ai_requests_delete_own on public.ai_requests for delete to authenticated
  using (user_id = (select auth.uid()));
create policy recommendations_read_own on public.recommendations for select to authenticated
  using (user_id = (select auth.uid()));

create policy feedback_owner on public.recommendation_feedback for all to authenticated
  using (user_id = (select auth.uid()) and exists (
    select 1 from public.recommendations r
    where r.id = recommendation_feedback.recommendation_id and r.user_id = (select auth.uid())
  ))
  with check (user_id = (select auth.uid()) and exists (
    select 1 from public.recommendations r
    where r.id = recommendation_feedback.recommendation_id and r.user_id = (select auth.uid())
  ));

-- rate_limits and product_events intentionally have no client policies or grants.
-- Server-side service-role operations are the only writers/readers.
