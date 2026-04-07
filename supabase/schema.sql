create extension if not exists pgcrypto;

create type public.app_role as enum ('admin', 'recruiter', 'manager');
create type public.job_post_status as enum ('draft', 'published', 'closed');
create type public.application_status as enum (
  'new',
  'screening',
  'interview',
  'technical',
  'offer',
  'hired',
  'rejected',
  'on_hold'
);
create type public.note_visibility as enum ('internal', 'manager_only');
create type public.notification_type as enum (
  'candidate_assigned',
  'status_changed',
  'note_added',
  'mention',
  'interview_scheduled'
);
create type public.invitation_status as enum ('pending', 'accepted', 'expired', 'revoked');
create type public.interview_stage_status as enum (
  'pending',
  'scheduled',
  'completed',
  'cancelled'
);

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null unique,
  full_name text not null,
  avatar_url text,
  role public.app_role not null default 'recruiter',
  job_title text,
  is_active boolean not null default true,
  last_seen_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.team_members (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles(id) on delete cascade,
  invited_email text not null,
  role public.app_role not null,
  status public.invitation_status not null default 'pending',
  invited_by uuid references public.profiles(id) on delete set null,
  joined_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint team_members_user_or_email_check
    check (user_id is not null or invited_email is not null),
  constraint team_members_user_unique unique (user_id)
);

create table if not exists public.job_posts (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  department text,
  location text,
  employment_type text,
  seniority text,
  description text,
  requirements text,
  salary_min numeric(12, 2),
  salary_max numeric(12, 2),
  currency text,
  status public.job_post_status not null default 'draft',
  hiring_manager_id uuid references public.profiles(id) on delete set null,
  created_by uuid not null references public.profiles(id) on delete restrict,
  published_at timestamptz,
  closed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint job_posts_salary_range_check
    check (salary_min is null or salary_max is null or salary_min <= salary_max)
);

create table if not exists public.candidates (
  id uuid primary key default gen_random_uuid(),
  first_name text not null,
  last_name text not null,
  email text,
  phone text,
  linkedin_url text,
  github_url text,
  portfolio_url text,
  current_company text,
  current_position text,
  city text,
  country text,
  summary text,
  source text,
  tags text[] not null default '{}',
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.candidate_applications (
  id uuid primary key default gen_random_uuid(),
  candidate_id uuid not null references public.candidates(id) on delete cascade,
  job_post_id uuid not null references public.job_posts(id) on delete cascade,
  status public.application_status not null default 'new',
  assigned_to uuid references public.profiles(id) on delete set null,
  applied_at timestamptz not null default now(),
  last_status_change_at timestamptz not null default now(),
  rejection_reason text,
  rating numeric(3, 2),
  ai_score numeric(5, 2),
  source text,
  is_public_application boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint candidate_applications_rating_check
    check (rating is null or (rating >= 0 and rating <= 5)),
  constraint candidate_applications_unique unique (candidate_id, job_post_id)
);

create table if not exists public.candidate_files (
  id uuid primary key default gen_random_uuid(),
  candidate_id uuid not null references public.candidates(id) on delete cascade,
  application_id uuid references public.candidate_applications(id) on delete cascade,
  file_name text not null,
  storage_path text not null unique,
  bucket_name text not null default 'candidate-files',
  mime_type text,
  file_size integer,
  file_category text not null default 'cv',
  uploaded_by uuid references public.profiles(id) on delete set null,
  version integer not null default 1,
  created_at timestamptz not null default now(),
  constraint candidate_files_file_size_check
    check (file_size is null or file_size >= 0),
  constraint candidate_files_version_check
    check (version >= 1)
);

create table if not exists public.candidate_notes (
  id uuid primary key default gen_random_uuid(),
  candidate_id uuid not null references public.candidates(id) on delete cascade,
  application_id uuid references public.candidate_applications(id) on delete cascade,
  author_id uuid not null references public.profiles(id) on delete cascade,
  content text not null,
  visibility public.note_visibility not null default 'internal',
  is_pinned boolean not null default false,
  parent_note_id uuid references public.candidate_notes(id) on delete cascade,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.candidate_status_history (
  id uuid primary key default gen_random_uuid(),
  application_id uuid not null references public.candidate_applications(id) on delete cascade,
  from_status public.application_status,
  to_status public.application_status not null,
  changed_by uuid not null references public.profiles(id) on delete restrict,
  reason text,
  created_at timestamptz not null default now()
);

create table if not exists public.interview_stages (
  id uuid primary key default gen_random_uuid(),
  application_id uuid not null references public.candidate_applications(id) on delete cascade,
  stage_name text not null,
  stage_order integer not null,
  status public.interview_stage_status not null default 'pending',
  scheduled_at timestamptz,
  duration_minutes integer,
  interviewer_id uuid references public.profiles(id) on delete set null,
  meeting_url text,
  feedback text,
  score numeric(3, 2),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint interview_stages_order_check
    check (stage_order >= 1),
  constraint interview_stages_duration_check
    check (duration_minutes is null or duration_minutes > 0),
  constraint interview_stages_score_check
    check (score is null or (score >= 0 and score <= 5)),
  constraint interview_stages_unique_order unique (application_id, stage_order)
);

create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  type public.notification_type not null,
  title text not null,
  message text not null,
  entity_type text,
  entity_id uuid,
  is_read boolean not null default false,
  created_at timestamptz not null default now(),
  read_at timestamptz
);

create table if not exists public.audit_logs (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid references public.profiles(id) on delete set null,
  action text not null,
  entity_type text not null,
  entity_id uuid,
  old_values jsonb,
  new_values jsonb,
  ip_address text,
  user_agent text,
  created_at timestamptz not null default now()
);

create index if not exists profiles_role_idx
  on public.profiles(role);

create index if not exists team_members_status_idx
  on public.team_members(status);

create index if not exists team_members_invited_email_idx
  on public.team_members(invited_email);

create index if not exists job_posts_status_idx
  on public.job_posts(status);

create index if not exists job_posts_created_by_idx
  on public.job_posts(created_by);

create index if not exists job_posts_hiring_manager_idx
  on public.job_posts(hiring_manager_id);

create index if not exists candidates_email_idx
  on public.candidates(email);

create index if not exists candidates_tags_idx
  on public.candidates using gin(tags);

create index if not exists candidates_created_by_idx
  on public.candidates(created_by);

create index if not exists candidate_applications_candidate_id_idx
  on public.candidate_applications(candidate_id);

create index if not exists candidate_applications_job_post_id_idx
  on public.candidate_applications(job_post_id);

create index if not exists candidate_applications_status_idx
  on public.candidate_applications(status);

create index if not exists candidate_applications_assigned_to_idx
  on public.candidate_applications(assigned_to);

create index if not exists candidate_applications_applied_at_idx
  on public.candidate_applications(applied_at desc);

create index if not exists candidate_files_candidate_id_idx
  on public.candidate_files(candidate_id);

create index if not exists candidate_files_application_id_idx
  on public.candidate_files(application_id);

create index if not exists candidate_notes_candidate_id_idx
  on public.candidate_notes(candidate_id);

create index if not exists candidate_notes_application_id_idx
  on public.candidate_notes(application_id);

create index if not exists candidate_notes_author_id_idx
  on public.candidate_notes(author_id);

create index if not exists candidate_status_history_application_id_idx
  on public.candidate_status_history(application_id);

create index if not exists candidate_status_history_created_at_idx
  on public.candidate_status_history(created_at desc);

create index if not exists interview_stages_application_id_idx
  on public.interview_stages(application_id);

create index if not exists interview_stages_interviewer_id_idx
  on public.interview_stages(interviewer_id);

create index if not exists notifications_user_id_is_read_idx
  on public.notifications(user_id, is_read);

create index if not exists notifications_created_at_idx
  on public.notifications(created_at desc);

create index if not exists audit_logs_actor_id_idx
  on public.audit_logs(actor_id);

create index if not exists audit_logs_entity_idx
  on public.audit_logs(entity_type, entity_id);

create index if not exists audit_logs_created_at_idx
  on public.audit_logs(created_at desc);

drop trigger if exists set_profiles_updated_at on public.profiles;
create trigger set_profiles_updated_at
before update on public.profiles
for each row
execute function public.set_updated_at();

drop trigger if exists set_team_members_updated_at on public.team_members;
create trigger set_team_members_updated_at
before update on public.team_members
for each row
execute function public.set_updated_at();

drop trigger if exists set_job_posts_updated_at on public.job_posts;
create trigger set_job_posts_updated_at
before update on public.job_posts
for each row
execute function public.set_updated_at();

drop trigger if exists set_candidates_updated_at on public.candidates;
create trigger set_candidates_updated_at
before update on public.candidates
for each row
execute function public.set_updated_at();

drop trigger if exists set_candidate_applications_updated_at on public.candidate_applications;
create trigger set_candidate_applications_updated_at
before update on public.candidate_applications
for each row
execute function public.set_updated_at();

drop trigger if exists set_candidate_notes_updated_at on public.candidate_notes;
create trigger set_candidate_notes_updated_at
before update on public.candidate_notes
for each row
execute function public.set_updated_at();

drop trigger if exists set_interview_stages_updated_at on public.interview_stages;
create trigger set_interview_stages_updated_at
before update on public.interview_stages
for each row
execute function public.set_updated_at();
