create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key,
  email text unique,
  name text not null,
  role text not null check (role in ('student', 'teacher')),
  created_at timestamptz not null default now()
);

create table if not exists public.student_progress (
  student_id uuid primary key references public.profiles(id) on delete cascade,
  approved jsonb not null default '[]'::jsonb,
  current_lesson integer not null default 0,
  updated_at timestamptz not null default now()
);

create table if not exists public.teacher_students (
  teacher_id uuid not null references public.profiles(id) on delete cascade,
  student_id uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (teacher_id, student_id)
);

create table if not exists public.submissions (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.profiles(id) on delete cascade,
  student_name text not null,
  lesson_index integer not null,
  lesson_title text not null,
  scores jsonb not null default '{}'::jsonb,
  feedback jsonb not null default '{}'::jsonb,
  analysis jsonb not null default '{}'::jsonb,
  status text not null default 'En revision',
  teacher_reply text not null default '',
  audio_path text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists submissions_student_id_idx on public.submissions(student_id);
create index if not exists submissions_created_at_idx on public.submissions(created_at desc);
create index if not exists teacher_students_teacher_idx on public.teacher_students(teacher_id);
create index if not exists teacher_students_student_idx on public.teacher_students(student_id);

alter table public.profiles enable row level security;
alter table public.student_progress enable row level security;
alter table public.teacher_students enable row level security;
alter table public.submissions enable row level security;

drop policy if exists "profiles_read_authenticated" on public.profiles;
create policy "profiles_read_authenticated"
on public.profiles
for select
to authenticated
using (true);

drop policy if exists "students_manage_own_progress" on public.student_progress;
create policy "students_manage_own_progress"
on public.student_progress
for all
to authenticated
using (auth.uid() = student_id)
with check (auth.uid() = student_id);

drop policy if exists "students_read_own_submissions" on public.submissions;
create policy "students_read_own_submissions"
on public.submissions
for select
to authenticated
using (auth.uid() = student_id);

drop policy if exists "students_insert_own_submissions" on public.submissions;
create policy "students_insert_own_submissions"
on public.submissions
for insert
to authenticated
with check (auth.uid() = student_id);

drop policy if exists "teachers_manage_own_assignments" on public.teacher_students;
create policy "teachers_manage_own_assignments"
on public.teacher_students
for all
to authenticated
using (auth.uid() = teacher_id)
with check (auth.uid() = teacher_id);

drop policy if exists "teachers_manage_submissions" on public.submissions;
create policy "teachers_manage_submissions"
on public.submissions
for all
to authenticated
using (
  exists (
    select 1
    from public.profiles p
    join public.teacher_students ts on ts.teacher_id = p.id
    where p.id = auth.uid()
      and p.role = 'teacher'
      and ts.student_id = submissions.student_id
  )
)
with check (
  exists (
    select 1
    from public.profiles p
    join public.teacher_students ts on ts.teacher_id = p.id
    where p.id = auth.uid()
      and p.role = 'teacher'
      and ts.student_id = submissions.student_id
  )
);
