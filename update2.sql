-- কথা: ব্যাকগ্রাউন্ড ছবি ও বন্ধুর অনুরোধ (একবার চালান)
alter table public.profiles add column if not exists cover text;
grant insert (cover), update (cover) on public.profiles to authenticated;

create table if not exists public.friend_requests (
  id uuid primary key default gen_random_uuid(),
  from_id uuid not null references auth.users on delete cascade,
  to_id uuid not null references auth.users on delete cascade,
  status text not null default 'pending' check (status in ('pending','accepted')),
  created_at timestamptz not null default now(),
  unique (from_id, to_id),
  check (from_id <> to_id)
);
alter table public.friend_requests enable row level security;

drop policy if exists "fr read" on public.friend_requests;
drop policy if exists "fr send" on public.friend_requests;
drop policy if exists "fr accept" on public.friend_requests;
drop policy if exists "fr delete" on public.friend_requests;
create policy "fr read" on public.friend_requests for select to authenticated using (auth.uid() in (from_id, to_id));
create policy "fr send" on public.friend_requests for insert to authenticated with check (from_id = auth.uid());
create policy "fr accept" on public.friend_requests for update to authenticated using (to_id = auth.uid()) with check (to_id = auth.uid());
create policy "fr delete" on public.friend_requests for delete to authenticated using (auth.uid() in (from_id, to_id));
grant select, delete on public.friend_requests to authenticated;
grant insert (from_id, to_id) on public.friend_requests to authenticated;
grant update (status) on public.friend_requests to authenticated;

-- ডেমো অ্যাকাউন্ট সাথে সাথে অনুরোধ গ্রহণ করবে
create or replace function public.fr_demo_accept() returns trigger language plpgsql security definer set search_path=public as $$
begin
  if exists (select 1 from public.profiles p where p.id = new.to_id and p.is_demo) then
    new.status := 'accepted';
  end if;
  return new;
end $$;
drop trigger if exists fr_demo_accept_trg on public.friend_requests;
create trigger fr_demo_accept_trg before insert on public.friend_requests for each row execute function public.fr_demo_accept();

do $$ begin
  alter publication supabase_realtime add table public.friend_requests;
exception when duplicate_object then null; end $$;
