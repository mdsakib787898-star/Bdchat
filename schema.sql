-- কথা: Supabase ডেটাবেস সেটআপ
-- Supabase > SQL Editor > New query-তে পুরোটা বসিয়ে Run চাপুন।

-- ১. টেবিল
create table public.profiles (
  id uuid primary key references auth.users on delete cascade,
  name text not null check (char_length(name) between 1 and 24),
  g text not null check (g in ('m','f')),
  age int not null check (age >= 18 and age <= 70),
  area text default '',
  ints text[] default '{}',
  bio text default '' check (char_length(bio) <= 140),
  ver boolean not null default false,
  created_at timestamptz not null default now()
);

create table public.private_info (
  id uuid primary key references auth.users on delete cascade,
  phone text
);

create table public.chats (
  id text primary key,
  a uuid not null references auth.users on delete cascade,
  b uuid not null references auth.users on delete cascade,
  started_by uuid not null,
  blocked_by uuid[] not null default '{}',
  last_text text not null default '',
  last_from uuid,
  last_at timestamptz not null default now(),
  unique (a, b)
);

create table public.messages (
  id bigint generated always as identity primary key,
  chat_id text not null references public.chats(id) on delete cascade,
  sender uuid not null,
  body text not null check (char_length(body) between 1 and 500),
  created_at timestamptz not null default now()
);
create index messages_chat_idx on public.messages (chat_id, created_at);

create table public.blocks (
  owner uuid not null references auth.users on delete cascade,
  other uuid not null,
  primary key (owner, other)
);

create table public.likes (
  owner uuid not null references auth.users on delete cascade,
  other uuid not null,
  primary key (owner, other)
);

create table public.reports (
  id bigint generated always as identity primary key,
  by uuid not null,
  against uuid not null,
  reason text not null,
  created_at timestamptz not null default now()
);

-- ২. নিরাপত্তা চালু (RLS)
alter table public.profiles enable row level security;
alter table public.private_info enable row level security;
alter table public.chats enable row level security;
alter table public.messages enable row level security;
alter table public.blocks enable row level security;
alter table public.likes enable row level security;
alter table public.reports enable row level security;

-- প্রোফাইল: সবাই দেখতে পারবে, শুধু নিজেরটা বদলাতে পারবে
create policy "profiles read" on public.profiles for select to authenticated using (true);
create policy "profiles insert own" on public.profiles for insert to authenticated with check (id = auth.uid());
create policy "profiles update own" on public.profiles for update to authenticated using (id = auth.uid()) with check (id = auth.uid());
create policy "profiles delete own" on public.profiles for delete to authenticated using (id = auth.uid());

-- নম্বর শুধু নিজে দেখতে পারবে
create policy "private own" on public.private_info for all to authenticated using (id = auth.uid()) with check (id = auth.uid());

-- চ্যাট: শুধু দুজন সদস্য। চ্যাট শুরু করতে পারবে শুধু মেয়েরা।
create policy "chats read" on public.chats for select to authenticated using (auth.uid() in (a, b));
create policy "chats start by girls" on public.chats for insert to authenticated
  with check (
    auth.uid() in (a, b) and started_by = auth.uid() and a <> b
    and exists (select 1 from public.profiles p where p.id = auth.uid() and p.g = 'f')
  );
create policy "chats update members" on public.chats for update to authenticated
  using (auth.uid() in (a, b)) with check (auth.uid() in (a, b));

-- মেসেজ: শুধু চ্যাটের সদস্য পড়তে ও পাঠাতে পারবে, ব্লক থাকলে পাঠানো যাবে না
create policy "messages read" on public.messages for select to authenticated
  using (exists (select 1 from public.chats c where c.id = chat_id and auth.uid() in (c.a, c.b)));
create policy "messages send" on public.messages for insert to authenticated
  with check (
    sender = auth.uid()
    and exists (select 1 from public.chats c where c.id = chat_id and auth.uid() in (c.a, c.b) and cardinality(c.blocked_by) = 0)
  );

-- ব্লক ও পছন্দ: শুধু নিজের
create policy "blocks own" on public.blocks for all to authenticated using (owner = auth.uid()) with check (owner = auth.uid());
create policy "likes own" on public.likes for all to authenticated using (owner = auth.uid()) with check (owner = auth.uid());

-- রিপোর্ট: শুধু জমা দেওয়া যাবে। আপনি Table Editor-এ দেখতে পাবেন।
create policy "reports send" on public.reports for insert to authenticated with check (by = auth.uid());

-- ৩. কে কোন কলাম বদলাতে পারবে (যেমন নিজে নিজেকে "যাচাইকৃত" বানানো যাবে না)
revoke all on all tables in schema public from anon;
revoke insert, update on public.profiles from authenticated;
grant insert (id, name, g, age, area, ints, bio) on public.profiles to authenticated;
grant update (name, age, area, ints, bio) on public.profiles to authenticated;
revoke update on public.chats from authenticated;
grant update (last_text, last_from, last_at, blocked_by) on public.chats to authenticated;
revoke update, delete on public.messages from authenticated;

-- ৪. লাইভ আপডেট চালু
alter publication supabase_realtime add table public.chats, public.messages;
