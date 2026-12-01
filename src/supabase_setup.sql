-- ============================================================================
-- PORTFOLIO ADMIN & VISITOR ANALYTICS SCHEMA (SUPABASE + GOOGLE OAUTH + RLS)
-- Run once in Supabase Dashboard -> SQL Editor -> New Query -> Run
-- ============================================================================

-- 1. Authorized Administrators Table
create table if not exists public.admin_allowlist (
  email text primary key,
  is_primary boolean not null default false,
  added_by text,
  created_at timestamptz not null default now(),
  constraint admin_email_lowercase check (email = lower(trim(email)))
);

-- Seed primary administrator
insert into public.admin_allowlist (email, is_primary, added_by)
values ('namlehoang.work@gmail.com', true, 'system')
on conflict (email) do update set is_primary = true;

-- 2. Visitor Sessions Table (One row per browsing session)
create table if not exists public.analytics_sessions (
  session_id uuid primary key,
  visitor_id text not null check (char_length(visitor_id) between 8 and 80),
  is_returning boolean not null default false,
  started_at timestamptz not null default now(),
  last_seen_at timestamptz not null default now(),
  entry_page text not null check (entry_page in ('business', 'portfolio')),
  last_page text not null check (last_page in ('business', 'portfolio')),
  visited_business boolean not null default false,
  visited_portfolio boolean not null default false,
  business_ms integer not null default 0 check (business_ms >= 0 and business_ms <= 14400000),
  portfolio_ms integer not null default 0 check (portfolio_ms >= 0 and portfolio_ms <= 14400000),
  total_engaged_ms integer not null default 0 check (total_engaged_ms >= 0 and total_engaged_ms <= 14400000),
  business_scroll_pct smallint not null default 0 check (business_scroll_pct between 0 and 100),
  portfolio_scroll_pct smallint not null default 0 check (portfolio_scroll_pct between 0 and 100),
  section_dwell jsonb not null default '{}'::jsonb,
  referrer_source text not null default 'Direct' check (char_length(referrer_source) <= 64),
  referrer_url text check (referrer_url is null or char_length(referrer_url) <= 500),
  utm_source text check (utm_source is null or char_length(utm_source) <= 100),
  utm_medium text check (utm_medium is null or char_length(utm_medium) <= 100),
  utm_campaign text check (utm_campaign is null or char_length(utm_campaign) <= 100),
  device_type text not null default 'desktop' check (device_type in ('desktop', 'mobile', 'tablet')),
  viewport_w integer check (viewport_w is null or (viewport_w between 100 and 10000)),
  viewport_h integer check (viewport_h is null or (viewport_h between 100 and 10000)),
  timezone text check (timezone is null or char_length(timezone) <= 80),
  language text check (language is null or char_length(language) <= 32)
);

create index if not exists idx_analytics_sessions_started_at
  on public.analytics_sessions (started_at desc);

create index if not exists idx_analytics_sessions_visitor_id
  on public.analytics_sessions (visitor_id);

-- 3. Granular Visitor Interaction Events Table
create table if not exists public.analytics_events (
  id bigint generated always as identity primary key,
  session_id uuid not null references public.analytics_sessions(session_id) on delete cascade,
  visitor_id text not null check (char_length(visitor_id) between 8 and 80),
  page text not null check (page in ('business', 'portfolio')),
  event_type text not null check (char_length(event_type) between 2 and 64),
  target_id text check (target_id is null or char_length(target_id) <= 120),
  target_label text check (target_label is null or char_length(target_label) <= 200),
  duration_ms integer check (duration_ms is null or (duration_ms >= 0 and duration_ms <= 7200000)),
  meta jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists idx_analytics_events_created_at
  on public.analytics_events (created_at desc);

create index if not exists idx_analytics_events_session_id
  on public.analytics_events (session_id);

create index if not exists idx_analytics_events_type
  on public.analytics_events (event_type);

-- 4. Admin Authorization Helper (Strict Google OAuth + Allowlist Check)
create or replace function public.is_portfolio_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select
    auth.role() = 'authenticated'
    and coalesce(auth.jwt() -> 'app_metadata' ->> 'provider', '') = 'google'
    and exists (
      select 1
      from public.admin_allowlist a
      where a.email = lower(trim(coalesce(auth.jwt() ->> 'email', '')))
    );
$$;

-- 5. Enable Row Level Security (Default Deny Everything)
alter table public.admin_allowlist enable row level security;
alter table public.analytics_sessions enable row level security;
alter table public.analytics_events enable row level security;

-- Revoke all direct table access from anon (visitors can ONLY call safe write-only RPCs)
revoke all on public.admin_allowlist from anon;
revoke all on public.analytics_sessions from anon;
revoke all on public.analytics_events from anon;

-- Policies for admin_allowlist
drop policy if exists "Admins can view allowlist" on public.admin_allowlist;
create policy "Admins can view allowlist"
  on public.admin_allowlist for select
  to authenticated
  using (public.is_portfolio_admin());

drop policy if exists "Admins can add admins" on public.admin_allowlist;
create policy "Admins can add admins"
  on public.admin_allowlist for insert
  to authenticated
  with check (public.is_portfolio_admin() and is_primary = false);

drop policy if exists "Admins can remove non-primary admins" on public.admin_allowlist;
create policy "Admins can remove non-primary admins"
  on public.admin_allowlist for delete
  to authenticated
  using (public.is_portfolio_admin() and is_primary = false);

-- Policies for analytics_sessions (Admins only for read/cleanup)
drop policy if exists "Admins can read sessions" on public.analytics_sessions;
create policy "Admins can read sessions"
  on public.analytics_sessions for select
  to authenticated
  using (public.is_portfolio_admin());

drop policy if exists "Admins can delete sessions" on public.analytics_sessions;
create policy "Admins can delete sessions"
  on public.analytics_sessions for delete
  to authenticated
  using (public.is_portfolio_admin());

-- Policies for analytics_events (Admins only for read/cleanup)
drop policy if exists "Admins can read events" on public.analytics_events;
create policy "Admins can read events"
  on public.analytics_events for select
  to authenticated
  using (public.is_portfolio_admin());

drop policy if exists "Admins can delete events" on public.analytics_events;
create policy "Admins can delete events"
  on public.analytics_events for delete
  to authenticated
  using (public.is_portfolio_admin());

-- 6. Safe Write-Only Ingestion RPCs (SECURITY DEFINER — anon cannot read any rows)
create or replace function public.track_session_ping(
  p_session_id uuid,
  p_visitor_id text,
  p_is_returning boolean default false,
  p_entry_page text default 'business',
  p_current_page text default 'business',
  p_visited_business boolean default false,
  p_visited_portfolio boolean default false,
  p_business_ms integer default 0,
  p_portfolio_ms integer default 0,
  p_business_scroll_pct smallint default 0,
  p_portfolio_scroll_pct smallint default 0,
  p_section_dwell jsonb default '{}'::jsonb,
  p_referrer_source text default 'Direct',
  p_referrer_url text default null,
  p_utm_source text default null,
  p_utm_medium text default null,
  p_utm_campaign text default null,
  p_device_type text default 'desktop',
  p_viewport_w integer default null,
  p_viewport_h integer default null,
  p_timezone text default null,
  p_language text default null
)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_entry text := case when p_entry_page = 'portfolio' then 'portfolio' else 'business' end;
  v_curr text := case when p_current_page = 'portfolio' then 'portfolio' else 'business' end;
  v_dev text := case when p_device_type in ('mobile', 'tablet') then p_device_type else 'desktop' end;
  v_biz_ms integer := greatest(0, least(coalesce(p_business_ms, 0), 14400000));
  v_port_ms integer := greatest(0, least(coalesce(p_portfolio_ms, 0), 14400000));
  v_biz_scroll smallint := greatest(0, least(coalesce(p_business_scroll_pct, 0), 100));
  v_port_scroll smallint := greatest(0, least(coalesce(p_portfolio_scroll_pct, 0), 100));
  v_dwell jsonb := case when jsonb_typeof(coalesce(p_section_dwell, '{}'::jsonb)) = 'object'
                        and char_length(p_section_dwell::text) <= 2000
                   then p_section_dwell else '{}'::jsonb end;
begin
  if p_session_id is null or p_visitor_id is null or char_length(trim(p_visitor_id)) < 8 then
    return;
  end if;

  insert into public.analytics_sessions (
    session_id,
    visitor_id,
    is_returning,
    started_at,
    last_seen_at,
    entry_page,
    last_page,
    visited_business,
    visited_portfolio,
    business_ms,
    portfolio_ms,
    total_engaged_ms,
    business_scroll_pct,
    portfolio_scroll_pct,
    section_dwell,
    referrer_source,
    referrer_url,
    utm_source,
    utm_medium,
    utm_campaign,
    device_type,
    viewport_w,
    viewport_h,
    timezone,
    language
  ) values (
    p_session_id,
    left(trim(p_visitor_id), 80),
    coalesce(p_is_returning, false),
    now(),
    now(),
    v_entry,
    v_curr,
    coalesce(p_visited_business, v_entry = 'business' or v_curr = 'business'),
    coalesce(p_visited_portfolio, v_entry = 'portfolio' or v_curr = 'portfolio'),
    v_biz_ms,
    v_port_ms,
    least(v_biz_ms + v_port_ms, 14400000),
    v_biz_scroll,
    v_port_scroll,
    v_dwell,
    left(coalesce(nullif(trim(p_referrer_source), ''), 'Direct'), 64),
    left(nullif(trim(coalesce(p_referrer_url, '')), ''), 500),
    left(nullif(trim(coalesce(p_utm_source, '')), ''), 100),
    left(nullif(trim(coalesce(p_utm_medium, '')), ''), 100),
    left(nullif(trim(coalesce(p_utm_campaign, '')), ''), 100),
    v_dev,
    p_viewport_w,
    p_viewport_h,
    left(nullif(trim(coalesce(p_timezone, '')), ''), 80),
    left(nullif(trim(coalesce(p_language, '')), ''), 32)
  )
  on conflict (session_id) do update set
    last_seen_at = now(),
    last_page = excluded.last_page,
    visited_business = analytics_sessions.visited_business or excluded.visited_business,
    visited_portfolio = analytics_sessions.visited_portfolio or excluded.visited_portfolio,
    business_ms = greatest(analytics_sessions.business_ms, excluded.business_ms),
    portfolio_ms = greatest(analytics_sessions.portfolio_ms, excluded.portfolio_ms),
    total_engaged_ms = least(
      greatest(analytics_sessions.business_ms, excluded.business_ms)
      + greatest(analytics_sessions.portfolio_ms, excluded.portfolio_ms),
      14400000
    ),
    business_scroll_pct = greatest(analytics_sessions.business_scroll_pct, excluded.business_scroll_pct),
    portfolio_scroll_pct = greatest(analytics_sessions.portfolio_scroll_pct, excluded.portfolio_scroll_pct),
    section_dwell = case
      when jsonb_typeof(excluded.section_dwell) = 'object' and excluded.section_dwell <> '{}'::jsonb
      then analytics_sessions.section_dwell || excluded.section_dwell
      else analytics_sessions.section_dwell
    end
  where analytics_sessions.visitor_id = excluded.visitor_id;
end;
$$;

create or replace function public.track_visit_event(
  p_session_id uuid,
  p_visitor_id text,
  p_page text,
  p_event_type text,
  p_target_id text default null,
  p_target_label text default null,
  p_duration_ms integer default null,
  p_meta jsonb default '{}'::jsonb
)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_page text := case when p_page = 'portfolio' then 'portfolio' else 'business' end;
  v_meta jsonb := case when jsonb_typeof(coalesce(p_meta, '{}'::jsonb)) = 'object'
                       and char_length(p_meta::text) <= 1000
                  then p_meta else '{}'::jsonb end;
  v_dur integer := case when p_duration_ms is null then null
                        else greatest(0, least(p_duration_ms, 7200000)) end;
begin
  if p_session_id is null or p_visitor_id is null or p_event_type is null then
    return;
  end if;

  -- Only accept events linked to an existing matching session + visitor
  if not exists (
    select 1
    from public.analytics_sessions s
    where s.session_id = p_session_id
      and s.visitor_id = left(trim(p_visitor_id), 80)
  ) then
    return;
  end if;

  insert into public.analytics_events (
    session_id,
    visitor_id,
    page,
    event_type,
    target_id,
    target_label,
    duration_ms,
    meta
  ) values (
    p_session_id,
    left(trim(p_visitor_id), 80),
    v_page,
    left(trim(p_event_type), 64),
    left(nullif(trim(coalesce(p_target_id, '')), ''), 120),
    left(nullif(trim(coalesce(p_target_label, '')), ''), 200),
    v_dur,
    v_meta
  );
end;
$$;

-- Restrict RPC execution cleanly
revoke all on function public.track_session_ping from public;
grant execute on function public.track_session_ping to anon, authenticated;

revoke all on function public.track_visit_event from public;
grant execute on function public.track_visit_event to anon, authenticated;

revoke all on function public.is_portfolio_admin from public;
grant execute on function public.is_portfolio_admin to authenticated;
