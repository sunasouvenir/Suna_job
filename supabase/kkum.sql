-- 꿈뜰 — Supabase 데이터베이스 설정 (온라인 모드)
-- Supabase 대시보드 > SQL Editor 에 이 파일 전체를 붙여 넣고 Run 하세요.
-- 학생 화면은 함수 kkum(p) 하나로만 읽고 씁니다. 표를 직접 읽거나 쓸 수는 없어요.
-- key 는 기기마다 만들어지는 비밀 번호표예요. 다른 사람에게는 절대 돌려주지 않아요.

create table if not exists public.kkum_rooms (
  id text primary key,
  name text not null check (char_length(name) between 1 and 16),
  cap int not null check (cap between 10 and 40),
  created_at timestamptz not null default now()
);

create table if not exists public.kkum_gardens (
  id uuid primary key default gen_random_uuid(),
  room text not null references public.kkum_rooms(id) on delete cascade,
  key text not null check (char_length(key) between 8 and 64),
  name text not null check (char_length(name) between 1 and 8),
  a jsonb not null,
  created_at timestamptz not null default now(),
  unique (room, key)
);
create index if not exists kkum_gardens_room_idx on public.kkum_gardens(room, created_at);

create table if not exists public.kkum_reacts (
  garden uuid not null references public.kkum_gardens(id) on delete cascade,
  key text not null,
  heart boolean not null default false,
  face int not null default 0 check (face between 0 and 5),
  primary key (garden, key)
);

alter table public.kkum_rooms enable row level security;
alter table public.kkum_gardens enable row level security;
alter table public.kkum_reacts enable row level security;
revoke all on public.kkum_rooms, public.kkum_gardens, public.kkum_reacts from anon, authenticated;

-- 마을 모습 (부르는 기기 기준으로 mine / heart / face 를 채움)
create or replace function public._kkum_town(p_room text, p_key text)
returns jsonb language sql stable security definer set search_path = public as $$
  select jsonb_build_object(
    'name', r.name, 'cap', r.cap,
    'list', coalesce((
      select jsonb_agg(jsonb_build_object(
        'id', g.id, 'name', g.name, 'a', g.a, 'mine', g.key = p_key,
        'h', (select count(*) from kkum_reacts x where x.garden = g.id and x.heart),
        'heart', coalesce((select x.heart::int from kkum_reacts x where x.garden = g.id and x.key = p_key), 0),
        'face', coalesce((select x.face from kkum_reacts x where x.garden = g.id and x.key = p_key), 0),
        'f', jsonb_build_array(0,
          (select count(*) from kkum_reacts x where x.garden = g.id and x.face = 1),
          (select count(*) from kkum_reacts x where x.garden = g.id and x.face = 2),
          (select count(*) from kkum_reacts x where x.garden = g.id and x.face = 3),
          (select count(*) from kkum_reacts x where x.garden = g.id and x.face = 4),
          (select count(*) from kkum_reacts x where x.garden = g.id and x.face = 5))
      ) order by g.created_at)
      from kkum_gardens g where g.room = r.id), '[]'::jsonb))
  from kkum_rooms r where r.id = p_room;
$$;
revoke all on function public._kkum_town(text, text) from public, anon, authenticated;

-- 화면이 부르는 단 하나의 함수: p = { op, key, room, ... }
create or replace function public.kkum(p jsonb)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  v_op text := p->>'op';
  v_key text := left(coalesce(p->>'key', ''), 64);
  v_room text := p->>'room';
  v_name text; v_cap int; v_id text; v_town jsonb; v_target uuid; v_tkey text; v_face int;
  v_chars text := 'abcdefghjkmnpqrstuvwxyz23456789'; i int;
begin
  if v_op = 'create' then
    v_name := left(trim(regexp_replace(coalesce(p->>'name', ''), '[<>[:cntrl:]]', '', 'g')), 16);
    v_cap := (p->>'cap')::int;
    if v_name = '' then return jsonb_build_object('error', '반 이름을 적어 줘.'); end if;
    if v_cap is null or v_cap < 10 or v_cap > 40 then return jsonb_build_object('error', '최대 인원은 10명에서 40명 사이로 정해 줘.'); end if;
    loop
      v_id := '';
      for i in 1..8 loop v_id := v_id || substr(v_chars, 1 + floor(random() * length(v_chars))::int, 1); end loop;
      exit when not exists (select 1 from kkum_rooms where id = v_id);
    end loop;
    insert into kkum_rooms(id, name, cap) values (v_id, v_name, v_cap);
    return jsonb_build_object('id', v_id);
  end if;

  if char_length(v_key) < 8 then return jsonb_build_object('error', '기기 정보를 읽지 못했어. 새로고침해 줘.'); end if;
  if not exists (select 1 from kkum_rooms where id = v_room) then
    return jsonb_build_object('error', '마을을 찾지 못했어. 선생님께 받은 링크를 확인해 줘.');
  end if;

  if v_op = 'list' then return _kkum_town(v_room, v_key); end if;

  if v_op = 'finish' then
    v_name := left(trim(regexp_replace(coalesce(p->>'name', ''), '[<>[:cntrl:]]', '', 'g')), 8);
    if v_name = '' then return jsonb_build_object('error', '별명을 적어 줘.'); end if;
    if jsonb_typeof(p->'a') <> 'array' or pg_column_size(p->'a') > 20000 then
      return jsonb_build_object('error', '정원이 너무 커요. 소품을 조금 줄여 줘.');
    end if;
    if exists (select 1 from kkum_gardens where room = v_room and key = v_key) then
      return jsonb_build_object('error', '이미 완성한 정원이에요.');
    end if;
    if (select count(*) from kkum_gardens where room = v_room) >= (select cap from kkum_rooms where id = v_room) then
      return jsonb_build_object('error', '마을이 가득 찼어요. 선생님께 알려 줘.');
    end if;
    insert into kkum_gardens(room, key, name, a) values (v_room, v_key, v_name, p->'a');
    return _kkum_town(v_room, v_key);
  end if;

  if v_op = 'react' then
    begin v_target := (p->>'target')::uuid; exception when others then v_target := null; end;
    select key into v_tkey from kkum_gardens where id = v_target and room = v_room;
    if v_tkey is null then return jsonb_build_object('error', '정원을 찾지 못했어.'); end if;
    if v_tkey = v_key then return jsonb_build_object('error', '내 정원에는 마음을 남길 수 없어.'); end if;
    if not exists (select 1 from kkum_gardens where room = v_room and key = v_key) then
      return jsonb_build_object('error', '내 정원을 완성하면 마음을 남길 수 있어.');
    end if;
    v_face := greatest(0, least(5, coalesce((p->>'face')::int, 0)));
    delete from kkum_reacts where garden = v_target and key = v_key;
    if coalesce((p->>'heart')::int, 0) = 1 or v_face > 0 then
      insert into kkum_reacts(garden, key, heart, face) values (v_target, v_key, coalesce((p->>'heart')::int, 0) = 1, v_face);
    end if;
    return _kkum_town(v_room, v_key);
  end if;

  return jsonb_build_object('error', '알 수 없는 요청이에요.');
end $$;

grant execute on function public.kkum(jsonb) to anon, authenticated;
