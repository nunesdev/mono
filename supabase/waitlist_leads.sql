-- ============================================================================
-- Mono (meumono.com.br) — Lista de Espera
-- Referência versionada de schema, RLS e RPC para Supabase
-- ============================================================================

create extension if not exists pgcrypto;

create table if not exists public.waitlist_leads (
  id uuid primary key default gen_random_uuid(),
  email text not null,
  plan text not null check (plan in ('single_1', 'kit_2')),
  platform text not null check (platform in ('iphone', 'android')),
  name text,
  whatsapp text,
  utm_source text,
  utm_medium text,
  utm_campaign text,
  utm_content text,
  utm_term text,
  referrer text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Índice único case-insensitive por e-mail
create unique index if not exists waitlist_leads_email_lower_uidx
  on public.waitlist_leads (lower(email));

-- Segurança: RLS habilitado e acesso direto à tabela revogado para anon/authenticated
alter table public.waitlist_leads enable row level security;

revoke all on table public.waitlist_leads from public;
revoke all on table public.waitlist_leads from anon;
revoke all on table public.waitlist_leads from authenticated;

-- RPC pública controlada (security definer) com upsert por e-mail
create or replace function public.submit_waitlist_lead(
  p_email text,
  p_plan text,
  p_platform text,
  p_name text default null,
  p_whatsapp text default null,
  p_utm_source text default null,
  p_utm_medium text default null,
  p_utm_campaign text default null,
  p_utm_content text default null,
  p_utm_term text default null,
  p_referrer text default null
)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_email text;
  v_plan text;
  v_platform text;
  v_lead_id uuid;
begin
  v_email := lower(trim(coalesce(p_email, '')));
  v_plan := trim(coalesce(p_plan, ''));
  v_platform := lower(trim(coalesce(p_platform, '')));

  if v_email = '' or v_email !~ '^[^\s@]+@[^\s@]+\.[^\s@]{2,}$' then
    raise exception 'invalid_email' using errcode = '22023';
  end if;

  if v_plan not in ('single_1', 'kit_2') then
    raise exception 'invalid_plan' using errcode = '22023';
  end if;

  if v_platform not in ('iphone', 'android') then
    raise exception 'invalid_platform' using errcode = '22023';
  end if;

  insert into public.waitlist_leads (
    email,
    plan,
    platform,
    name,
    whatsapp,
    utm_source,
    utm_medium,
    utm_campaign,
    utm_content,
    utm_term,
    referrer,
    created_at,
    updated_at
  )
  values (
    v_email,
    v_plan,
    v_platform,
    nullif(trim(coalesce(p_name, '')), ''),
    nullif(trim(coalesce(p_whatsapp, '')), ''),
    nullif(trim(coalesce(p_utm_source, '')), ''),
    nullif(trim(coalesce(p_utm_medium, '')), ''),
    nullif(trim(coalesce(p_utm_campaign, '')), ''),
    nullif(trim(coalesce(p_utm_content, '')), ''),
    nullif(trim(coalesce(p_utm_term, '')), ''),
    nullif(trim(coalesce(p_referrer, '')), ''),
    now(),
    now()
  )
  on conflict ((lower(email)))
  do update set
    plan = excluded.plan,
    platform = excluded.platform,
    name = coalesce(excluded.name, public.waitlist_leads.name),
    whatsapp = coalesce(excluded.whatsapp, public.waitlist_leads.whatsapp),
    utm_source = coalesce(excluded.utm_source, public.waitlist_leads.utm_source),
    utm_medium = coalesce(excluded.utm_medium, public.waitlist_leads.utm_medium),
    utm_campaign = coalesce(excluded.utm_campaign, public.waitlist_leads.utm_campaign),
    utm_content = coalesce(excluded.utm_content, public.waitlist_leads.utm_content),
    utm_term = coalesce(excluded.utm_term, public.waitlist_leads.utm_term),
    referrer = coalesce(excluded.referrer, public.waitlist_leads.referrer),
    updated_at = now()
  returning id into v_lead_id;

  return v_lead_id;
end;
$$;

revoke all on function public.submit_waitlist_lead(
  text, text, text, text, text, text, text, text, text, text, text
) from public;

revoke all on function public.submit_waitlist_lead(
  text, text, text, text, text, text, text, text, text, text, text
) from authenticated;

grant execute on function public.submit_waitlist_lead(
  text, text, text, text, text, text, text, text, text, text, text
) to anon;
