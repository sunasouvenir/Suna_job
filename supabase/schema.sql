-- 꿈의 정원 마을 — Supabase 데이터베이스 설정
-- Supabase 대시보드 > SQL Editor 에 이 파일 전체를 붙여 넣고 Run 하세요.
-- 학생 앱은 아래 함수(RPC)로만 데이터를 읽고 씁니다. 표를 직접 읽거나 쓸 수는 없어요.

create extension if not exists pgcrypto with schema extensions;

create table if not exists public.classes (
  code text primary key,
  name text not null check (char_length(name) between 1 and 40),
  teacher_pin_hash text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.gardens (
  id uuid primary key default gen_random_uuid(),
  class_code text not null references public.classes(code) on delete cascade,
  student_name text not null check (char_length(student_name) between 1 and 12),
  pin_hash text not null,
  garden_name text not null default '' check (char_length(garden_name) <= 24),
  answers jsonb not null default '{}'::jsonb,
  locked boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (class_code, student_name)
);
create index if not exists gardens_class_idx on public.gardens(class_code);

create table if not exists public.hearts (
  garden_id uuid not null references public.gardens(id) on delete cascade,
  from_id uuid not null references public.gardens(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (garden_id, from_id)
);

create table if not exists public.reactions (
  garden_id uuid not null references public.gardens(id) on delete cascade,
  from_id uuid not null references public.gardens(id) on delete cascade,
  face text not null check (face in ('smile','love','wow','star','lol','touched','cool','cheer')),
  created_at timestamptz not null default now(),
  primary key (garden_id, from_id, face)
);

-- 표는 잠그고, 함수로만 접근
alter table public.classes enable row level security;
alter table public.gardens enable row level security;
alter table public.hearts enable row level security;
alter table public.reactions enable row level security;
revoke all on public.classes, public.gardens, public.hearts, public.reactions from anon, authenticated;

-- 마을 만들기 (선생님)
create or replace function public.create_class(p_name text, p_pin text)
returns text language plpgsql security definer set search_path = public, extensions as $$
declare v_code text; v_chars text := 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; i int;
begin
  if p_name is null or char_length(trim(p_name)) = 0 or p_pin !~ '^\d{4}$' then raise exception 'BAD_INPUT'; end if;
  loop
    v_code := '';
    for i in 1..5 loop v_code := v_code || substr(v_chars, 1 + floor(random() * length(v_chars))::int, 1); end loop;
    exit when not exists (select 1 from classes where code = v_code);
  end loop;
  insert into classes(code, name, teacher_pin_hash) values (v_code, left(trim(p_name), 40), crypt(p_pin, gen_salt('bf')));
  return v_code;
end $$;

create or replace function public.get_class(p_code text)
returns json language sql security definer set search_path = public as $$
  select json_build_object('code', code, 'name', name) from classes where code = upper(p_code);
$$;

-- 마을 전체 (정원 + 하트 + 표정)
create or replace function public.get_village(p_code text)
returns json language plpgsql security definer set search_path = public as $$
declare v_class json; v_gardens json;
begin
  select json_build_object('code', code, 'name', name) into v_class from classes where code = upper(p_code);
  if v_class is null then raise exception 'NO_CLASS'; end if;
  select coalesce(json_agg(json_build_object(
      'id', g.id, 'name', g.student_name, 'gardenName', g.garden_name,
      'answers', case when g.locked then g.answers else '{}'::jsonb end,
      'locked', g.locked, 'createdAt', g.created_at,
      'hearts', coalesce((select json_agg(h.from_id) from hearts h where h.garden_id = g.id), '[]'::json),
      'reactions', coalesce((select json_agg(json_build_object('from', r.from_id, 'face', r.face)) from reactions r where r.garden_id = g.id), '[]'::json)
    ) order by g.created_at), '[]'::json)
  into v_gardens from gardens g where g.class_code = upper(p_code);
  return json_build_object('class', v_class, 'gardens', v_gardens);
end $$;

-- 학생 입장 (처음이면 새 정원, 아니면 비밀 숫자 확인)
create or replace function public.join_garden(p_code text, p_name text, p_pin text)
returns json language plpgsql security definer set search_path = public, extensions as $$
declare g gardens; v_name text := left(trim(p_name), 12);
begin
  if v_name is null or char_length(v_name) = 0 or p_pin !~ '^\d{4}$' then raise exception 'BAD_INPUT'; end if;
  if not exists (select 1 from classes where code = upper(p_code)) then raise exception 'NO_CLASS'; end if;
  select * into g from gardens where class_code = upper(p_code) and student_name = v_name;
  if found then
    if g.pin_hash <> crypt(p_pin, g.pin_hash) then raise exception 'WRONG_PIN'; end if;
  else
    if (select count(*) from gardens where class_code = upper(p_code)) >= 48 then raise exception 'FULL'; end if;
    insert into gardens(class_code, student_name, pin_hash) values (upper(p_code), v_name, crypt(p_pin, gen_salt('bf'))) returning * into g;
  end if;
  return json_build_object('id', g.id, 'name', g.student_name, 'gardenName', g.garden_name, 'answers', g.answers, 'locked', g.locked);
end $$;

create or replace function public._check_pin(p_id uuid, p_pin text)
returns gardens language plpgsql security definer set search_path = public, extensions as $$
declare g gardens;
begin
  select * into g from gardens where id = p_id;
  if not found then raise exception 'BAD_INPUT'; end if;
  if g.pin_hash <> crypt(coalesce(p_pin, ''), g.pin_hash) then raise exception 'WRONG_PIN'; end if;
  return g;
end $$;
revoke all on function public._check_pin(uuid, text) from public, anon, authenticated;

-- 정원 저장 (약속 도장을 찍으면 잠김)
create or replace function public.save_garden(p_id uuid, p_pin text, p_garden_name text, p_answers jsonb, p_lock boolean)
returns json language plpgsql security definer set search_path = public as $$
declare g gardens;
begin
  g := _check_pin(p_id, p_pin);
  if g.locked then raise exception 'LOCKED'; end if;
  if pg_column_size(p_answers) > 6000 or jsonb_typeof(p_answers) <> 'object' then raise exception 'BAD_INPUT'; end if;
  update gardens set garden_name = left(coalesce(trim(p_garden_name), ''), 24), answers = p_answers,
    locked = coalesce(p_lock, false), updated_at = now() where id = p_id;
  return json_build_object('ok', true, 'locked', coalesce(p_lock, false));
end $$;

create or replace function public.toggle_heart(p_from uuid, p_pin text, p_target uuid)
returns boolean language plpgsql security definer set search_path = public as $$
declare f gardens; t gardens;
begin
  f := _check_pin(p_from, p_pin);
  select * into t from gardens where id = p_target;
  if not found or t.class_code <> f.class_code then raise exception 'BAD_INPUT'; end if;
  if p_from = p_target then raise exception 'SELF'; end if;
  if not t.locked then raise exception 'NOT_READY'; end if;
  if exists (select 1 from hearts where garden_id = p_target and from_id = p_from) then
    delete from hearts where garden_id = p_target and from_id = p_from; return false;
  end if;
  insert into hearts(garden_id, from_id) values (p_target, p_from); return true;
end $$;

create or replace function public.toggle_reaction(p_from uuid, p_pin text, p_target uuid, p_face text)
returns boolean language plpgsql security definer set search_path = public as $$
declare f gardens; t gardens;
begin
  f := _check_pin(p_from, p_pin);
  select * into t from gardens where id = p_target;
  if not found or t.class_code <> f.class_code then raise exception 'BAD_INPUT'; end if;
  if not t.locked then raise exception 'NOT_READY'; end if;
  if exists (select 1 from reactions where garden_id = p_target and from_id = p_from and face = p_face) then
    delete from reactions where garden_id = p_target and from_id = p_from and face = p_face; return false;
  end if;
  insert into reactions(garden_id, from_id, face) values (p_target, p_from, p_face); return true;
end $$;

-- 선생님 관리
create or replace function public.teacher_check(p_code text, p_pin text)
returns boolean language plpgsql security definer set search_path = public, extensions as $$
declare h text;
begin
  select teacher_pin_hash into h from classes where code = upper(p_code);
  if h is null then raise exception 'NO_CLASS'; end if;
  return h = crypt(coalesce(p_pin, ''), h);
end $$;

create or replace function public.teacher_unlock(p_code text, p_pin text, p_id uuid)
returns boolean language plpgsql security definer set search_path = public as $$
begin
  if not teacher_check(p_code, p_pin) then raise exception 'WRONG_PIN'; end if;
  update gardens set locked = false, updated_at = now() where id = p_id and class_code = upper(p_code);
  return true;
end $$;

create or replace function public.teacher_delete(p_code text, p_pin text, p_id uuid)
returns boolean language plpgsql security definer set search_path = public as $$
begin
  if not teacher_check(p_code, p_pin) then raise exception 'WRONG_PIN'; end if;
  delete from gardens where id = p_id and class_code = upper(p_code);
  return true;
end $$;

create or replace function public.teacher_reset_pin(p_code text, p_pin text, p_id uuid, p_new text)
returns boolean language plpgsql security definer set search_path = public, extensions as $$
begin
  if not teacher_check(p_code, p_pin) then raise exception 'WRONG_PIN'; end if;
  if p_new !~ '^\d{4}$' then raise exception 'BAD_INPUT'; end if;
  update gardens set pin_hash = crypt(p_new, gen_salt('bf')) where id = p_id and class_code = upper(p_code);
  return true;
end $$;

grant execute on function public.create_class(text, text), public.get_class(text), public.get_village(text),
  public.join_garden(text, text, text), public.save_garden(uuid, text, text, jsonb, boolean),
  public.toggle_heart(uuid, text, uuid), public.toggle_reaction(uuid, text, uuid, text),
  public.teacher_check(text, text), public.teacher_unlock(text, text, uuid),
  public.teacher_delete(text, text, uuid), public.teacher_reset_pin(text, text, uuid, text)
  to anon, authenticated;
