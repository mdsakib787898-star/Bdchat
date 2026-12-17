alter table public.profiles add column if not exists is_demo boolean not null default false;

insert into auth.users (id, instance_id, aud, role, is_anonymous, created_at, updated_at)
select ('d0000000-0000-4000-8000-0000000000' || lpad(n::text, 2, '0'))::uuid,
  '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', true, now(), now()
from generate_series(1, 12) n
on conflict (id) do nothing;

insert into public.profiles (id, name, g, age, area, ints, bio, is_demo) values
('d0000000-0000-4000-8000-000000000001','নবনীতা','f',24,'ধানমন্ডি','{"বই পড়া","গান","ভ্রমণ"}','বই আর চায়ের কাপ হলে আমার দিন ভালো যায়।',true),
('d0000000-0000-4000-8000-000000000002','সাদিয়া','f',26,'উত্তরা','{"রান্না","সিনেমা"}','নতুন রেসিপি বানাতে আর পুরোনো সিনেমা দেখতে ভালোবাসি।',true),
('d0000000-0000-4000-8000-000000000003','তানিয়া','f',22,'মিরপুর','{"ফটোগ্রাফি","ভ্রমণ"}','ক্যামেরা হাতে ঘুরে বেড়াতে পছন্দ করি।',true),
('d0000000-0000-4000-8000-000000000004','ফারজানা','f',28,'গুলশান','{"বই পড়া","সিনেমা","গান"}','কাজের ফাঁকে গান শুনি, ছুটির দিনে বই পড়ি।',true),
('d0000000-0000-4000-8000-000000000005','মীম','f',23,'বাড্ডা','{"ক্রিকেট","ফুটবল","গান"}','খেলার দিনে টিভির সামনে থেকে নড়ি না।',true),
('d0000000-0000-4000-8000-000000000006','রুমানা','f',25,'মোহাম্মদপুর','{"রান্না","ভ্রমণ"}','নতুন জায়গার খাবার চেখে দেখাই আমার শখ।',true),
('d0000000-0000-4000-8000-000000000007','আরিফ','m',27,'ধানমন্ডি','{"ক্রিকেট","গান","বই পড়া"}','অফিসের পর ক্রিকেট আর গিটার নিয়ে সময় কাটে।',true),
('d0000000-0000-4000-8000-000000000008','রাকিব','m',25,'মিরপুর','{"ফুটবল","সিনেমা"}','ফুটবল আর মুভি নাইট আমার প্রিয়।',true),
('d0000000-0000-4000-8000-000000000009','সাকিব','m',29,'উত্তরা','{"ভ্রমণ","ফটোগ্রাফি"}','সুযোগ পেলেই ব্যাগ গুছিয়ে বেরিয়ে পড়ি।',true),
('d0000000-0000-4000-8000-000000000010','তানভীর','m',30,'বনানী','{"বই পড়া","রান্না"}','সপ্তাহান্তে রান্না করি আর বই পড়ি।',true),
('d0000000-0000-4000-8000-000000000011','ইমরান','m',26,'মতিঝিল','{"গান","ক্রিকেট"}','গান শুনতে শুনতে হাঁটতে ভালো লাগে।',true),
('d0000000-0000-4000-8000-000000000012','নাঈম','m',24,'বাড্ডা','{"ফটোগ্রাফি","সিনেমা","ফুটবল"}','ছবি তুলি, গল্প শুনি।',true)
on conflict (id) do nothing;

create or replace function public.bot_reply() returns trigger
language plpgsql security definer set search_path = public as $$
declare
  c public.chats%rowtype; bot uuid; bg text; n int; txt text;
  f text[] := array['ওয়ালাইকুম আসসালাম! মেসেজ করার জন্য ধন্যবাদ। আপনি কেমন আছেন?','আমি ভালো আছি। আপনি কোন এলাকায় থাকেন?','শুনে ভালো লাগলো। আপনার কী করতে ভালো লাগে?','আমারও এটা পছন্দ! আপনার সম্পর্কে আরও বলুন।','একটু ব্যস্ত আছি, পরে আবার কথা বলি?'];
  m text[] := array['ওয়ালাইকুম আসসালাম! কথা বলতে পেরে ভালো লাগছে। আপনার দিন কেমন কাটছে?','আমি ভালো আছি। আপনি কোথায় থাকেন?','বাহ, মজার তো! আপনি আর কী পছন্দ করেন?','আমারও ঠিক এমনটাই মনে হয়। ছুটির দিনে কী করেন?','আজ একটু ব্যস্ত, পরে আবার কথা হবে।'];
begin
  if exists (select 1 from profiles where id = new.sender and is_demo) then return new; end if;
  select * into c from chats where id = new.chat_id;
  if not found then return new; end if;
  bot := case when new.sender = c.a then c.b else c.a end;
  select g into bg from profiles where id = bot and is_demo;
  if bg is null then return new; end if;
  if cardinality(c.blocked_by) > 0 then return new; end if;
  select count(*) into n from messages where chat_id = new.chat_id and sender = bot;
  txt := case when bg = 'f' then f[(n % 5) + 1] else m[(n % 5) + 1] end;
  insert into messages (chat_id, sender, body) values (new.chat_id, bot, txt);
  update chats set last_text = txt, last_from = bot, last_at = now() where id = new.chat_id;
  return new;
end $$;

drop trigger if exists bot_reply_trg on public.messages;
create trigger bot_reply_trg after insert on public.messages
for each row execute function public.bot_reply();
