-- Notifications table
create table if not exists notifications (
  id           uuid primary key default gen_random_uuid(),
  user_id      uuid not null references profiles(id) on delete cascade,
  type         text not null check (type in ('chef_live', 'new_video')),
  title        text not null,
  body         text,
  link         text,
  read         boolean not null default false,
  created_at   timestamptz not null default now()
);

create index notifications_user_id_read_idx on notifications(user_id, read);
create index notifications_created_at_idx on notifications(created_at desc);

-- RLS
alter table notifications enable row level security;

create policy "Users see own notifications"
  on notifications for select
  using (auth.uid() = user_id);

create policy "Users update own notifications"
  on notifications for update
  using (auth.uid() = user_id);

-- Service role can insert notifications (fan-out from API routes)
create policy "Service role inserts notifications"
  on notifications for insert
  with check (true);
