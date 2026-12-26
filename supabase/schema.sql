-- Best App — The Goddess Experience
-- Supabase / PostgreSQL schema (ready for RLS)

create extension if not exists "uuid-ossp";

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text,
  fitness_level text check (fitness_level in ('beginner','intermediate','advanced')),
  primary_goal text,
  available_equipment text[] default '{}',
  preferred_units text default 'metric',
  dietary_preferences text[] default '{}',
  allergies text[] default '{}',
  food_dislikes text[] default '{}',
  height_cm numeric,
  current_weight_kg numeric,
  target_weight_kg numeric,
  birth_year int,
  onboarding_completed boolean default false,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

alter table public.profiles enable row level security;
create policy "Users manage own profile"
  on public.profiles for all
  using (auth.uid() = id)
  with check (auth.uid() = id);

create table if not exists public.workouts (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  description text,
  exercises jsonb not null default '[]',
  estimated_duration_min int,
  difficulty text,
  is_template boolean default false,
  scheduled_date date,
  completed_at timestamptz,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

alter table public.workouts enable row level security;
create policy "Users manage own workouts"
  on public.workouts for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create table if not exists public.daily_nutrition (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references auth.users(id) on delete cascade,
  date date not null,
  entries jsonb not null default '[]',
  water_ml int default 0,
  calorie_target int default 2000,
  protein_target_g int default 140,
  carbs_target_g int default 200,
  fat_target_g int default 65,
  unique(user_id, date)
);

alter table public.daily_nutrition enable row level security;
create policy "Users manage own nutrition"
  on public.daily_nutrition for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create table if not exists public.body_metrics (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references auth.users(id) on delete cascade,
  date date not null,
  weight_kg numeric,
  body_fat_pct numeric,
  measurements jsonb,
  photo_path text,
  notes text,
  created_at timestamptz default now()
);

alter table public.body_metrics enable row level security;
create policy "Users manage own metrics"
  on public.body_metrics for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create table if not exists public.ai_messages (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null check (role in ('user','assistant','system')),
  content text not null,
  created_at timestamptz default now()
);

alter table public.ai_messages enable row level security;
create policy "Users manage own AI messages"
  on public.ai_messages for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);
