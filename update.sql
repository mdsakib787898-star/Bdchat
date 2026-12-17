-- কথা: ছবি, ভয়েস ও প্রোফাইল ছবির আপডেট (একবার চালান)
alter table public.profiles add column if not exists photo text;
grant insert (photo), update (photo) on public.profiles to authenticated;

alter table public.messages add column if not exists kind text not null default 'text';
alter table public.messages add column if not exists media_url text;
alter table public.messages add column if not exists duration int;
grant insert (kind, media_url, duration) on public.messages to authenticated;

insert into storage.buckets (id, name, public) values ('avatars','avatars',true) on conflict (id) do nothing;
insert into storage.buckets (id, name, public) values ('chat-media','chat-media',true) on conflict (id) do nothing;

drop policy if exists "avatars read" on storage.objects;
drop policy if exists "avatars upload own" on storage.objects;
drop policy if exists "avatars update own" on storage.objects;
drop policy if exists "media read" on storage.objects;
drop policy if exists "media upload members" on storage.objects;

create policy "avatars read" on storage.objects for select using (bucket_id='avatars');
create policy "avatars upload own" on storage.objects for insert to authenticated
  with check (bucket_id='avatars' and (storage.foldername(name))[1]=auth.uid()::text);
create policy "avatars update own" on storage.objects for update to authenticated
  using (bucket_id='avatars' and (storage.foldername(name))[1]=auth.uid()::text);
create policy "media read" on storage.objects for select using (bucket_id='chat-media');
create policy "media upload members" on storage.objects for insert to authenticated
  with check (bucket_id='chat-media' and exists (
    select 1 from public.chats c
    where c.id=(storage.foldername(name))[1] and auth.uid() in (c.a,c.b) and cardinality(c.blocked_by)=0));

create or replace function public.msg_touch() returns trigger language plpgsql security definer set search_path=public as $$
begin
  update public.chats set
    last_text = case new.kind when 'image' then 'ছবি' when 'voice' then 'ভয়েস মেসেজ' else new.body end,
    last_from = new.sender, last_at = new.created_at
  where id = new.chat_id;
  return new;
end $$;
drop trigger if exists aa_msg_touch_trg on public.messages;
create trigger aa_msg_touch_trg after insert on public.messages for each row execute function public.msg_touch();
