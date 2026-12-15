-- ============================================================
-- 学习网站 Supabase 建表 SQL
-- 用法：Supabase 控制台 → SQL Editor → New query → 粘贴全部 → Run
-- 只需执行一次。重复执行也安全（幂等）。
-- ============================================================

-- 每位用户一行，data 里存学习记录 JSON：
-- { attempts:[], exams:[], wrongIds:[], favorites:[], imported:[], settings:{} }
create table if not exists public.user_data (
  user_id    uuid primary key references auth.users (id) on delete cascade,
  data       jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

-- 开启行级安全（RLS）
alter table public.user_data enable row level security;

-- 策略：登录用户只能读写自己的那一行
drop policy if exists "user_data_select_own" on public.user_data;
create policy "user_data_select_own"
  on public.user_data for select
  to authenticated
  using (auth.uid() = user_id);

drop policy if exists "user_data_insert_own" on public.user_data;
create policy "user_data_insert_own"
  on public.user_data for insert
  to authenticated
  with check (auth.uid() = user_id);

drop policy if exists "user_data_update_own" on public.user_data;
create policy "user_data_update_own"
  on public.user_data for update
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "user_data_delete_own" on public.user_data;
create policy "user_data_delete_own"
  on public.user_data for delete
  to authenticated
  using (auth.uid() = user_id);

-- 可选：答题明细表（便于以后做统计；当前前端只用 user_data，不建也不影响使用）
create table if not exists public.attempts (
  id          bigint generated always as identity primary key,
  user_id     uuid not null references auth.users (id) on delete cascade,
  question_id text not null,
  subject     text,
  correct     boolean not null,
  created_at  timestamptz not null default now()
);
alter table public.attempts enable row level security;
drop policy if exists "attempts_all_own" on public.attempts;
create policy "attempts_all_own"
  on public.attempts for all
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- 表权限（新版 Supabase 建表后需显式授权，否则 permission denied）
grant select, insert, update, delete on public.user_data to authenticated;
grant select, insert, update, delete on public.attempts to authenticated;
