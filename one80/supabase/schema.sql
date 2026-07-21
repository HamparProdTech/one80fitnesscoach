-- Transformation Preview — Supabase schema
-- Run this once in the Supabase SQL Editor (Project > SQL Editor > New query).

create extension if not exists "pgcrypto";

create table if not exists public.leads (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  first_name text not null,
  last_name text not null,
  email text not null,
  age_range text,
  primary_goal text,
  height_cm numeric,
  weight_kg numeric,
  goal_weight_kg numeric,
  goals text,
  challenges text,
  front_photo_url text,
  side_photo_url text,
  goal_image_url text,
  future_image_url text,
  body_fat_low numeric,
  body_fat_high numeric,
  body_fat_confidence text,
  lean_mass_kg numeric,
  goal_body_fat_pct numeric,
  email_sent boolean not null default false,
  booked_call boolean not null default false
);

alter table public.leads enable row level security;
-- No public policies added on purpose: only the service_role key (used server-side
-- in the API routes) can read/write this table. The anon key has zero access.

-- Private storage bucket for uploaded + generated photos.
insert into storage.buckets (id, name, public)
values ('transformation-photos', 'transformation-photos', false)
on conflict (id) do nothing;

-- No storage policies added either — all photo access goes through signed URLs
-- created server-side with the service_role key.

-- ─────────────────────────────────────────────────────────────────────────
-- Migration: admin dashboard + settings (run this block if you already ran
-- everything above in an earlier session — it's safe to run more than once).
-- ─────────────────────────────────────────────────────────────────────────

alter table public.leads add column if not exists future_body_fat_pct numeric;

-- Single-row table of admin-tunable knobs for the AI transformation logic.
create table if not exists public.app_settings (
  id int primary key default 1,
  goal_lean_intensity int not null default 5,
  future_lean_intensity int not null default 8,
  goal_muscle_intensity int not null default 5,
  future_muscle_intensity int not null default 7,
  goal_bf_aggressiveness int not null default 5,
  future_bf_aggressiveness int not null default 5,
  booking_link text,
  coach_notification_email text,
  updated_at timestamptz not null default now(),
  constraint app_settings_singleton check (id = 1)
);

insert into public.app_settings (id) values (1)
on conflict (id) do nothing;

alter table public.app_settings enable row level security;
-- No public policies added on purpose: only the service_role key (used server-side
-- in the admin API routes) can read/write this table.
