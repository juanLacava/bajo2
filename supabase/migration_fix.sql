-- Migración aditiva: lleva el schema en producción al estado que espera el server
-- Ejecutar en Supabase Dashboard → SQL Editor → New query → pegar todo → Run

-- 1. Agregar columna email a profiles (si falta)
alter table public.profiles add column if not exists email text unique;

-- 2. Crear tabla teacher_students (si falta).
--    profiles.id en producción es text, así que las FKs también van como text.
create table if not exists public.teacher_students (
  teacher_id text not null references public.profiles(id) on delete cascade,
  student_id text not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (teacher_id, student_id)
);

create index if not exists teacher_students_teacher_idx on public.teacher_students(teacher_id);
create index if not exists teacher_students_student_idx on public.teacher_students(student_id);

-- 3. Habilitar RLS y policies para teacher_students
alter table public.teacher_students enable row level security;

drop policy if exists "teachers_manage_own_assignments" on public.teacher_students;
create policy "teachers_manage_own_assignments"
on public.teacher_students
for all
to authenticated
using (auth.uid()::text = teacher_id)
with check (auth.uid()::text = teacher_id);

-- 4. Recargar el cache de PostgREST para que vea los cambios inmediatamente
notify pgrst, 'reload schema';
