begin;
create extension if not exists pgtap with schema extensions;
set local search_path = public, extensions;
select extensions.plan(3);

select set_config('mya_test.user_a', gen_random_uuid()::text, true);
select set_config('mya_test.user_b', gen_random_uuid()::text, true);
select set_config('mya_test.book', gen_random_uuid()::text, true);
select set_config('mya_test.book_extra', gen_random_uuid()::text, true);
select set_config('mya_test.collection_a', gen_random_uuid()::text, true);
select set_config('mya_test.collection_b', gen_random_uuid()::text, true);
select set_config('mya_test.request_a', gen_random_uuid()::text, true);
select set_config('mya_test.request_b', gen_random_uuid()::text, true);
select set_config('mya_test.recommendation_a', gen_random_uuid()::text, true);
select set_config('mya_test.recommendation_b', gen_random_uuid()::text, true);

insert into auth.users (id, email, aud, role, created_at, updated_at)
values
  (current_setting('mya_test.user_a')::uuid, 'mya-rls-' || current_setting('mya_test.user_a') || '@example.invalid', 'authenticated', 'authenticated', now(), now()),
  (current_setting('mya_test.user_b')::uuid, 'mya-rls-' || current_setting('mya_test.user_b') || '@example.invalid', 'authenticated', 'authenticated', now(), now());

update public.profiles set username = 'rls_a_' || left(replace(current_setting('mya_test.user_a'), '-', ''), 8), bio = 'Public test profile', is_public = true where id = current_setting('mya_test.user_a')::uuid;
update public.profiles set username = 'rls_b_' || left(replace(current_setting('mya_test.user_b'), '-', ''), 8), bio = 'Private test profile' where id = current_setting('mya_test.user_b')::uuid;

insert into public.books (id, catalog_key, title, authors) values (current_setting('mya_test.book')::uuid, 'rls:' || current_setting('mya_test.book'), 'RLS fixture', array['Test author']), (current_setting('mya_test.book_extra')::uuid, 'rls:' || current_setting('mya_test.book_extra'), 'RLS second fixture', array['Test author']);
insert into public.book_sources (book_id, provider, external_id, field_provenance) values (current_setting('mya_test.book')::uuid, 'google_books', 'rls-' || current_setting('mya_test.book'), '{"title":"google_books"}'::jsonb);
insert into public.user_books (user_id, book_id, private_note) values (current_setting('mya_test.user_a')::uuid, current_setting('mya_test.book')::uuid, 'A private note'), (current_setting('mya_test.user_b')::uuid, current_setting('mya_test.book')::uuid, 'B private note');
insert into public.collections (id, user_id, name) values (current_setting('mya_test.collection_a')::uuid, current_setting('mya_test.user_a')::uuid, 'A collection'), (current_setting('mya_test.collection_b')::uuid, current_setting('mya_test.user_b')::uuid, 'B collection');
insert into public.collection_books (collection_id, book_id) values (current_setting('mya_test.collection_a')::uuid, current_setting('mya_test.book')::uuid), (current_setting('mya_test.collection_b')::uuid, current_setting('mya_test.book')::uuid);
insert into public.user_preferences (user_id, interests) values (current_setting('mya_test.user_a')::uuid, array['fiction']), (current_setting('mya_test.user_b')::uuid, array['science']);
insert into public.ai_requests (id, user_id, status) values (current_setting('mya_test.request_a')::uuid, current_setting('mya_test.user_a')::uuid, 'succeeded'), (current_setting('mya_test.request_b')::uuid, current_setting('mya_test.user_b')::uuid, 'succeeded');
insert into public.recommendations (id, request_id, user_id, book_id, rank, reason) values (current_setting('mya_test.recommendation_a')::uuid, current_setting('mya_test.request_a')::uuid, current_setting('mya_test.user_a')::uuid, current_setting('mya_test.book')::uuid, 1, 'Test reason A'), (current_setting('mya_test.recommendation_b')::uuid, current_setting('mya_test.request_b')::uuid, current_setting('mya_test.user_b')::uuid, current_setting('mya_test.book')::uuid, 1, 'Test reason B');
insert into public.recommendation_feedback (recommendation_id, user_id, value) values (current_setting('mya_test.recommendation_a')::uuid, current_setting('mya_test.user_a')::uuid, 1), (current_setting('mya_test.recommendation_b')::uuid, current_setting('mya_test.user_b')::uuid, -1);

do $$
begin
  if (select count(*) from pg_tables where schemaname = 'public' and rowsecurity and tablename = any(array['profiles','books','book_sources','user_books','collections','collection_books','user_preferences','ai_requests','recommendations','recommendation_feedback','rate_limits','product_events'])) <> 12 then
    raise exception 'RLS is not enabled on every MYA table';
  end if;
  if (select count(*) from public.profiles where id in (current_setting('mya_test.user_a')::uuid, current_setting('mya_test.user_b')::uuid)) <> 2 then
    raise exception 'Signup trigger did not create both profiles';
  end if;
  if has_table_privilege('anon', 'public.user_books', 'SELECT') or has_table_privilege('anon', 'public.rate_limits', 'SELECT') or has_table_privilege('authenticated', 'public.product_events', 'SELECT') then
    raise exception 'Private table grants are too broad';
  end if;
end;
$$;
select extensions.ok(true, 'all tables have RLS, private grants are restricted, and signup creates profiles');

set local role anon;
do $$
begin
  if (select count(*) from public.books where id = current_setting('mya_test.book')::uuid) <> 1 then raise exception 'Catalog is not publicly readable'; end if;
  if (select count(*) from public.profiles where id = current_setting('mya_test.user_a')::uuid) <> 1 then raise exception 'Opted-in profile is not public'; end if;
  if (select count(*) from public.profiles where id = current_setting('mya_test.user_b')::uuid) <> 0 then raise exception 'Private profile leaked to anon'; end if;
end;
$$;
reset role;
select extensions.ok(true, 'anonymous users can read catalog and opted-in profiles only');

set local role authenticated;
select set_config('request.jwt.claim.sub', current_setting('mya_test.user_a'), true);
select set_config('request.jwt.claims', json_build_object('sub', current_setting('mya_test.user_a'), 'role', 'authenticated')::text, true);
do $$
declare affected integer;
begin
  if (select count(*) from public.user_books where user_id = current_setting('mya_test.user_a')::uuid) <> 1 then raise exception 'Owner cannot read own shelf'; end if;
  if (select count(*) from public.user_books where user_id = current_setting('mya_test.user_b')::uuid) <> 0 then raise exception 'Other user shelf leaked'; end if;
  if (select count(*) from public.collections where user_id = current_setting('mya_test.user_b')::uuid) <> 0 then raise exception 'Other user collection leaked'; end if;
  if (select count(*) from public.collection_books where collection_id = current_setting('mya_test.collection_b')::uuid) <> 0 then raise exception 'Other user collection books leaked'; end if;
  if (select count(*) from public.user_preferences where user_id = current_setting('mya_test.user_b')::uuid) <> 0 then raise exception 'Other user preferences leaked'; end if;
  if (select count(*) from public.ai_requests where user_id = current_setting('mya_test.user_b')::uuid) <> 0 then raise exception 'Other user AI request leaked'; end if;
  if (select count(*) from public.recommendations where user_id = current_setting('mya_test.user_b')::uuid) <> 0 then raise exception 'Other user recommendation leaked'; end if;
  if (select count(*) from public.recommendation_feedback where user_id = current_setting('mya_test.user_b')::uuid) <> 0 then raise exception 'Other user feedback leaked'; end if;
  update public.user_books set private_note = 'changed by another user' where user_id = current_setting('mya_test.user_b')::uuid;
  get diagnostics affected = row_count;
  if affected <> 0 then raise exception 'Cross-user shelf update succeeded'; end if;
  delete from public.collections where user_id = current_setting('mya_test.user_b')::uuid;
  get diagnostics affected = row_count;
  if affected <> 0 then raise exception 'Cross-user collection delete succeeded'; end if;
  begin
    insert into public.user_books (user_id, book_id) values (current_setting('mya_test.user_b')::uuid, current_setting('mya_test.book_extra')::uuid);
    raise exception 'Cross-user shelf insert succeeded';
  exception when insufficient_privilege then null;
  end;
  begin
    insert into public.collection_books (collection_id, book_id) values (current_setting('mya_test.collection_b')::uuid, current_setting('mya_test.book_extra')::uuid);
    raise exception 'Cross-user collection book insert succeeded';
  exception when insufficient_privilege then null;
  end;
end;
$$;
reset role;
select extensions.ok(true, 'one authenticated user cannot read or change another user’s private data');

select * from extensions.finish();
rollback;
