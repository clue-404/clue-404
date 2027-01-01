-- 조사 진행 (#17)
--
-- 누가 무엇을 할 수 있나
-- - 모든 표는 클라이언트가 직접 읽거나 쓰지 못한다. 아래 함수로만 읽고 바꾼다.
-- - get_investigation: 참가자가 자기에게 보이는 것만 받는다.
--   같은 장소에 있는 사람, 그 장소의 공용 단서, 내 카드, 이번 조사에서 나에게 보여준 카드.
--   아직 뽑지 않은 토큰 단서는 값만 오고 제목과 내용은 오지 않는다.
-- - start_investigation: 클라이언트가 부르지 못한다. 게임 단계를 넘기는 DB 함수가 부른다.
-- - 나머지 함수는 그 방 참가자가 조사 시간 안에서만 쓴다.

-- 표 ------------------------------------------------------------------------

create table public.investigations (
  room_id uuid primary key references public.rooms (id) on delete cascade,
  round int not null check (round in (1, 2)),
  ends_at timestamptz not null
);

create table public.investigation_players (
  room_id uuid not null,
  user_id uuid not null,
  place_id text not null,
  tokens int not null check (tokens >= 0),
  -- 기다리던 거래가 어떻게 끝났는지. 다음 거래를 제안하거나 조사가 새로 시작되면 비운다.
  trade_result text check (trade_result in ('accepted', 'rejected', 'cancelled')),
  trade_partner_id uuid,
  primary key (room_id, user_id),
  foreign key (room_id, user_id)
    references public.room_players (room_id, user_id) on delete cascade
);

-- 누군가 뽑은 토큰 단서. 거래하면 owner_id만 바뀐다.
create table public.room_clues (
  room_id uuid not null references public.rooms (id) on delete cascade,
  clue_id text not null,
  owner_id uuid not null,
  drawn_by uuid not null,
  drawn_round int not null,
  primary key (room_id, clue_id),
  foreign key (room_id, owner_id)
    references public.room_players (room_id, user_id) on delete cascade
);

create index room_clues_owner_idx on public.room_clues (room_id, owner_id);

-- 공용 단서를 가져간 기록. 단서는 방에 그대로 남아 누구나 한 장씩 가질 수 있다.
-- 누구나 가질 수 있으므로 거래하지 않는다.
create table public.shared_clue_copies (
  room_id uuid not null,
  clue_id text not null,
  user_id uuid not null,
  taken_round int not null,
  primary key (room_id, user_id, clue_id),
  foreign key (room_id, user_id)
    references public.room_players (room_id, user_id) on delete cascade
);

-- 카드를 넘기지 않고 보여준 기록
create table public.clue_showings (
  room_id uuid not null references public.rooms (id) on delete cascade,
  clue_id text not null,
  viewer_id uuid not null,
  shown_by uuid not null,
  round int not null,
  primary key (room_id, clue_id, viewer_id)
);

-- 문이 풀려도 행은 남는다. locked_until이 지났으면 문이 풀린 시각이다.
create table public.place_locks (
  room_id uuid not null references public.rooms (id) on delete cascade,
  place_id text not null,
  locked_until timestamptz not null,
  primary key (room_id, place_id)
);

-- 아직 답을 기다리는 거래. 끝난 거래는 지운다.
create table public.trades (
  id uuid primary key default gen_random_uuid(),
  room_id uuid not null references public.rooms (id) on delete cascade,
  from_user_id uuid not null,
  to_user_id uuid not null,
  give_clue_ids text[] not null default '{}',
  give_tokens int not null default 0 check (give_tokens >= 0),
  take_clue_ids text[] not null default '{}',
  take_tokens int not null default 0 check (take_tokens >= 0),
  check (from_user_id <> to_user_id)
);

create index trades_room_idx on public.trades (room_id);

alter table public.investigations enable row level security;
alter table public.investigation_players enable row level security;
alter table public.room_clues enable row level security;
alter table public.shared_clue_copies enable row level security;
alter table public.clue_showings enable row level security;
alter table public.place_locks enable row level security;
alter table public.trades enable row level security;

revoke all on public.investigations, public.investigation_players, public.room_clues,
  public.shared_clue_copies, public.clue_showings, public.place_locks, public.trades
  from anon, authenticated;

-- 안에서만 쓰는 함수 ----------------------------------------------------------

-- 바뀌었다는 사실만 알린다. 무엇이 바뀌었는지는 각자 get_investigation으로 다시 읽는다.
create function public.notify_investigation_changed(p_room_id uuid)
returns void
language sql
security definer
set search_path = ''
as $$
  select realtime.send('{}'::jsonb, 'investigation_changed', 'room:' || p_room_id::text, true);
$$;

-- 이야기의 규칙. 행이 없으면 기본값을 준다.
create function public.scenario_rules_of(p_scenario_id text)
returns public.scenario_rules
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_rules public.scenario_rules;
begin
  select * into v_rules from public.scenario_rules where scenario_id = p_scenario_id;
  if not found then
    v_rules := row(p_scenario_id, '{600,600}'::int[], 3, 1, 60, null)::public.scenario_rules;
  end if;
  return v_rules;
end;
$$;

-- 문이 풀린 뒤 다시 잠글 수 있을 때까지의 시간. 한 사람이 방을 계속 막지 못하게 한다.
create function public.lock_cooldown()
returns interval
language sql
immutable
set search_path = ''
as $$
  select interval '30 seconds';
$$;

-- 한 사람이 가진 카드 전부. 가져간 공용 단서와 토큰을 내고 얻은 카드를 합친다.
create function public.player_clues(p_room_id uuid, p_user_id uuid)
returns table (clue_id text, taken_round int)
language sql
stable
security definer
set search_path = ''
as $$
  select c.clue_id, c.drawn_round from public.room_clues c
    where c.room_id = p_room_id and c.owner_id = p_user_id
  union all
  select s.clue_id, s.taken_round from public.shared_clue_copies s
    where s.room_id = p_room_id and s.user_id = p_user_id;
$$;

-- 지금 조사 중인 참가자인지 검사하고 방을 잠근다.
-- 같은 방의 요청이 하나씩 처리돼서, 같은 카드를 동시에 뽑아도 한 명만 성공한다.
create function public.lock_investigation(
  p_code text,
  out room_id uuid,
  out scenario_id text,
  out round int,
  out place_id text,
  out tokens int
)
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_ends_at timestamptz;
begin
  if auth.uid() is null then
    raise exception 'not_signed_in';
  end if;

  select r.id, r.scenario_id into room_id, scenario_id
    from public.rooms r where r.code = upper(btrim(p_code)) for update;
  if not found or not public.is_room_member(room_id) then
    raise exception 'room_not_found';
  end if;

  select i.round, i.ends_at, p.place_id, p.tokens
    into round, v_ends_at, place_id, tokens
    from public.investigations i
    join public.investigation_players p on p.room_id = i.room_id and p.user_id = auth.uid()
    where i.room_id = lock_investigation.room_id;
  -- now()는 요청이 시작된 시각이라, 방을 잠그려고 기다린 시간까지 세려면 clock_timestamp()를 쓴다.
  if not found or v_ends_at <= clock_timestamp() then
    raise exception 'investigation_closed';
  end if;
end;
$$;

-- 거래가 끝난 것을 상대에게 알려 줄 수 있게 남긴다.
create function public.record_trade_result(
  p_room_id uuid, p_user_id uuid, p_partner_id uuid, p_result text
)
returns void
language sql
security definer
set search_path = ''
as $$
  update public.investigation_players
    set trade_result = p_result, trade_partner_id = p_partner_id
    where room_id = p_room_id and user_id = p_user_id;
$$;

-- 이 카드를 거래로 달라고 할 수 있는지. 상대가 이번 조사에서 나에게 보여준, 아직 상대의 것인 카드만 된다.
-- 그래서 상대가 무엇을 가졌는지 제안을 넣어 보며 알아낼 수 없다.
create function public.can_request_clue(
  p_room_id uuid, p_viewer_id uuid, p_owner_id uuid, p_clue_id text
)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.room_clues c
    join public.clue_showings s on s.room_id = c.room_id and s.clue_id = c.clue_id
    join public.investigations i on i.room_id = c.room_id and i.round = s.round
    where c.room_id = p_room_id and c.clue_id = p_clue_id and c.owner_id = p_owner_id
      and s.viewer_id = p_viewer_id and s.shown_by = p_owner_id
  );
$$;

-- 조사 시작 ------------------------------------------------------------------

-- 모두 중앙홀에 세우고 토큰을 새로 준다. 뽑은 카드는 다음 조사까지 그대로 가진다.
create function public.start_investigation(p_room_id uuid, p_round int)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_scenario_id text;
  v_rules public.scenario_rules;
  v_hall_id text;
begin
  select scenario_id into v_scenario_id from public.rooms where id = p_room_id for update;
  if not found then
    raise exception 'room_not_found';
  end if;

  select id into v_hall_id from public.scenario_places
    where scenario_id = v_scenario_id and is_hall;
  if v_hall_id is null then
    raise exception 'scenario_has_no_hall';
  end if;
  v_rules := public.scenario_rules_of(v_scenario_id);

  insert into public.investigations (room_id, round, ends_at)
  values (
    p_room_id, p_round,
    clock_timestamp() + make_interval(secs => v_rules.investigation_seconds[p_round])
  )
  on conflict (room_id) do update set round = excluded.round, ends_at = excluded.ends_at;

  delete from public.trades where room_id = p_room_id;
  delete from public.place_locks where room_id = p_room_id;

  insert into public.investigation_players (room_id, user_id, place_id, tokens)
  select p_room_id, user_id, v_hall_id, v_rules.tokens_per_round
    from public.room_players where room_id = p_room_id
  on conflict (room_id, user_id)
    do update set place_id = excluded.place_id, tokens = excluded.tokens,
      trade_result = null, trade_partner_id = null;

  perform public.notify_investigation_changed(p_room_id);
end;
$$;

-- 이동과 문 ------------------------------------------------------------------

create function public.move_to_place(p_code text, p_place_id text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v record;
  v_user_id uuid := auth.uid();
  v_partner_id uuid;
begin
  v := public.lock_investigation(p_code);

  if not exists (
    select 1 from public.scenario_places where scenario_id = v.scenario_id and id = p_place_id
  ) then
    raise exception 'place_not_found';
  end if;
  if p_place_id = v.place_id then
    return;
  end if;
  if exists (
    select 1 from public.place_locks
    where room_id = v.room_id and place_id = p_place_id and locked_until > clock_timestamp()
  ) then
    raise exception 'place_locked';
  end if;

  update public.investigation_players set place_id = p_place_id
    where room_id = v.room_id and user_id = v_user_id;

  -- 자리를 떠나면 답을 기다리던 거래는 없던 일이 된다.
  with gone as (
    delete from public.trades
      where room_id = v.room_id and v_user_id in (from_user_id, to_user_id)
      returning case when from_user_id = v_user_id then to_user_id else from_user_id end as partner_id
  )
  select partner_id into v_partner_id from gone;
  if found then
    perform public.record_trade_result(v.room_id, v_partner_id, v_user_id, 'cancelled');
  end if;

  -- 문을 열고 나가므로 안에 남은 사람이 있어도 잠금이 풀린다.
  update public.place_locks set locked_until = clock_timestamp()
    where room_id = v.room_id and place_id = v.place_id and locked_until > clock_timestamp();

  perform public.notify_investigation_changed(v.room_id);
end;
$$;

-- 혼자 있어도 잠글 수 있다. 안에 있는 사람은 잠긴 동안에도 나갈 수 있고, 나가면 잠금이 풀린다.
create function public.lock_place(p_code text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v record;
begin
  v := public.lock_investigation(p_code);

  if exists (
    select 1 from public.scenario_places
    where scenario_id = v.scenario_id and id = v.place_id and is_hall
  ) then
    raise exception 'hall_cannot_be_locked';
  end if;
  if exists (
    select 1 from public.place_locks
    where room_id = v.room_id and place_id = v.place_id and locked_until > clock_timestamp()
  ) then
    raise exception 'already_locked';
  end if;
  if exists (
    select 1 from public.place_locks
    where room_id = v.room_id and place_id = v.place_id
      and locked_until + public.lock_cooldown() > clock_timestamp()
  ) then
    raise exception 'recently_unlocked';
  end if;

  insert into public.place_locks (room_id, place_id, locked_until)
  values (
    v.room_id, v.place_id,
    clock_timestamp()
      + make_interval(secs => (public.scenario_rules_of(v.scenario_id)).lock_seconds)
  )
  on conflict (room_id, place_id) do update set locked_until = excluded.locked_until;

  perform public.notify_investigation_changed(v.room_id);
end;
$$;

-- 안에 있는 사람이면 누구나 문을 연다.
create function public.unlock_place(p_code text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v record;
begin
  v := public.lock_investigation(p_code);
  update public.place_locks set locked_until = clock_timestamp()
    where room_id = v.room_id and place_id = v.place_id and locked_until > clock_timestamp();
  perform public.notify_investigation_changed(v.room_id);
end;
$$;

-- 단서 ----------------------------------------------------------------------

-- 지금 있는 장소의 공용 단서를 한 장 가져간다. 토큰이 들지 않고 단서는 방에 그대로 남는다.
create function public.take_shared_clue(p_code text, p_clue_id text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v record;
begin
  v := public.lock_investigation(p_code);

  if not exists (
    select 1 from public.scenario_clues
    where scenario_id = v.scenario_id and id = p_clue_id and place_id = v.place_id
      and kind = 'shared' and (round is null or round = v.round)
  ) then
    raise exception 'clue_not_found';
  end if;

  -- 두 번 눌러도 한 장만 가진다. 남의 화면은 바뀌지 않으므로 알리지 않는다.
  insert into public.shared_clue_copies (room_id, clue_id, user_id, taken_round)
  values (v.room_id, p_clue_id, auth.uid(), v.round)
  on conflict do nothing;
end;
$$;

create function public.draw_clue(p_code text, p_clue_id text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v record;
  v_user_id uuid := auth.uid();
  v_cost int;
  v_partner_id uuid;
begin
  v := public.lock_investigation(p_code);

  select token_cost into v_cost from public.scenario_clues
    where scenario_id = v.scenario_id and id = p_clue_id and place_id = v.place_id
      and kind = 'token' and (round is null or round = v.round);
  if not found then
    raise exception 'clue_not_found';
  end if;
  if exists (
    select 1 from public.room_clues where room_id = v.room_id and clue_id = p_clue_id
  ) then
    raise exception 'clue_taken';
  end if;

  -- 넘겨준 카드도 세야 하므로 지금 주인이 아니라 뽑은 사람으로 센다.
  if (
    select count(*)
    from public.room_clues rc
    join public.scenario_clues sc on sc.scenario_id = v.scenario_id and sc.id = rc.clue_id
    where rc.room_id = v.room_id and rc.drawn_by = v_user_id
      and rc.drawn_round = v.round and sc.place_id = v.place_id
  ) >= (public.scenario_rules_of(v.scenario_id)).token_clues_per_place then
    raise exception 'place_limit_reached';
  end if;
  if v.tokens < v_cost then
    raise exception 'not_enough_tokens';
  end if;

  update public.investigation_players set tokens = tokens - v_cost
    where room_id = v.room_id and user_id = v_user_id;
  insert into public.room_clues (room_id, clue_id, owner_id, drawn_by, drawn_round)
  values (v.room_id, p_clue_id, v_user_id, v_user_id, v.round);

  -- 주겠다고 한 토큰이 모자라게 되면 그 제안은 거둔다.
  delete from public.trades
    where room_id = v.room_id and from_user_id = v_user_id and give_tokens > v.tokens - v_cost
    returning to_user_id into v_partner_id;
  if found then
    perform public.record_trade_result(v.room_id, v_partner_id, v_user_id, 'cancelled');
  end if;

  perform public.notify_investigation_changed(v.room_id);
end;
$$;

-- 카드를 넘기지 않고 같은 장소에 있는 한 사람에게 보여준다.
create function public.show_clue(p_code text, p_clue_id text, p_to_user_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v record;
  v_user_id uuid := auth.uid();
begin
  v := public.lock_investigation(p_code);

  if not exists (
    select 1 from public.player_clues(v.room_id, v_user_id) where clue_id = p_clue_id
  ) then
    raise exception 'clue_not_owned';
  end if;
  if p_to_user_id = v_user_id or not exists (
    select 1 from public.investigation_players
    where room_id = v.room_id and user_id = p_to_user_id and place_id = v.place_id
  ) then
    raise exception 'player_not_here';
  end if;

  insert into public.clue_showings (room_id, clue_id, viewer_id, shown_by, round)
  values (v.room_id, p_clue_id, p_to_user_id, v_user_id, v.round)
  on conflict (room_id, clue_id, viewer_id)
    do update set shown_by = excluded.shown_by, round = excluded.round;

  perform public.notify_investigation_changed(v.room_id);
end;
$$;

-- 거래 ----------------------------------------------------------------------

-- 카드와 토큰을 주고 카드와 토큰을 받자고 제안한다. 받을 것을 비우면 그냥 주는 것이다.
-- 상대 카드는 can_request_clue가 허락하는 것만 달라고 할 수 있다.
create function public.propose_trade(
  p_code text,
  p_to_user_id uuid,
  p_give_clue_ids text[] default '{}',
  p_give_tokens int default 0,
  p_take_clue_ids text[] default '{}',
  p_take_tokens int default 0
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v record;
  v_user_id uuid := auth.uid();
  v_give text[] := array(select distinct unnest(coalesce(p_give_clue_ids, '{}')));
  v_take text[] := array(select distinct unnest(coalesce(p_take_clue_ids, '{}')));
  v_trade_id uuid;
begin
  v := public.lock_investigation(p_code);

  if p_to_user_id = v_user_id or not exists (
    select 1 from public.investigation_players
    where room_id = v.room_id and user_id = p_to_user_id and place_id = v.place_id
  ) then
    raise exception 'player_not_here';
  end if;
  if coalesce(p_give_tokens, -1) < 0 or coalesce(p_take_tokens, -1) < 0
    or (cardinality(v_give) = 0 and cardinality(v_take) = 0
        and p_give_tokens = 0 and p_take_tokens = 0) then
    raise exception 'invalid_trade';
  end if;
  if exists (
    select 1 from public.trades
    where room_id = v.room_id
      and (v_user_id in (from_user_id, to_user_id) or p_to_user_id in (from_user_id, to_user_id))
  ) then
    raise exception 'already_trading';
  end if;
  if v.tokens < p_give_tokens then
    raise exception 'not_enough_tokens';
  end if;
  if (
    select count(*) from public.room_clues
    where room_id = v.room_id and owner_id = v_user_id and clue_id = any (v_give)
  ) <> cardinality(v_give) then
    raise exception 'clue_not_owned';
  end if;
  if exists (
    select 1 from unnest(v_take) as t (clue_id)
    where not public.can_request_clue(v.room_id, v_user_id, p_to_user_id, t.clue_id)
  ) then
    raise exception 'clue_not_shown';
  end if;

  insert into public.trades (
    room_id, from_user_id, to_user_id, give_clue_ids, give_tokens, take_clue_ids, take_tokens
  )
  values (
    v.room_id, v_user_id, p_to_user_id, v_give, p_give_tokens, v_take, p_take_tokens
  )
  returning id into v_trade_id;
  update public.investigation_players set trade_result = null, trade_partner_id = null
    where room_id = v.room_id and user_id in (v_user_id, p_to_user_id);

  perform public.notify_investigation_changed(v.room_id);
  return v_trade_id;
end;
$$;

-- 제안을 받은 사람은 받아들이거나 거절하고, 제안한 사람은 거둬들인다(p_accept = false).
create function public.answer_trade(p_code text, p_trade_id uuid, p_accept boolean)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v record;
  v_user_id uuid := auth.uid();
  v_trade public.trades;
  v_from_tokens int;
begin
  v := public.lock_investigation(p_code);

  delete from public.trades
    where id = p_trade_id and room_id = v.room_id
      and (to_user_id = v_user_id or (from_user_id = v_user_id and p_accept is not true))
    returning * into v_trade;
  if not found then
    raise exception 'trade_not_found';
  end if;

  if p_accept is true then
    -- 제안한 쪽은 토큰을 쓰면 제안이 사라지므로 늘 충분하다. 거래 중에는 카드 주인이 바뀌지 않는다.
    select tokens into v_from_tokens from public.investigation_players
      where room_id = v.room_id and user_id = v_trade.from_user_id;
    if v_from_tokens < v_trade.give_tokens or v.tokens < v_trade.take_tokens then
      raise exception 'not_enough_tokens';
    end if;

    update public.investigation_players
      set tokens = tokens - v_trade.give_tokens + v_trade.take_tokens
      where room_id = v.room_id and user_id = v_trade.from_user_id;
    update public.investigation_players
      set tokens = tokens + v_trade.give_tokens - v_trade.take_tokens
      where room_id = v.room_id and user_id = v_user_id;

    update public.room_clues
      set owner_id = case
        when clue_id = any (v_trade.give_clue_ids) then v_user_id
        else v_trade.from_user_id
      end
      where room_id = v.room_id
        and clue_id = any (v_trade.give_clue_ids || v_trade.take_clue_ids);
  end if;

  -- 답한 사람은 이미 아니까 상대에게만 알린다.
  if v_trade.to_user_id = v_user_id then
    perform public.record_trade_result(
      v.room_id, v_trade.from_user_id, v_user_id,
      case when p_accept is true then 'accepted' else 'rejected' end
    );
  else
    perform public.record_trade_result(v.room_id, v_trade.to_user_id, v_user_id, 'cancelled');
  end if;

  perform public.notify_investigation_changed(v.room_id);
end;
$$;

-- 읽기 ----------------------------------------------------------------------

-- 지금 요청한 사람에게 보이는 조사 화면 전체. 조사가 시작된 적이 없으면 null.
create function public.get_investigation(p_code text)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_user_id uuid := auth.uid();
  v_room public.rooms;
  v_inv public.investigations;
  v_me public.investigation_players;
begin
  if v_user_id is null then
    raise exception 'not_signed_in';
  end if;
  select * into v_room from public.rooms where code = upper(btrim(p_code));
  if not found or not public.is_room_member(v_room.id) then
    raise exception 'room_not_found';
  end if;

  select * into v_inv from public.investigations where room_id = v_room.id;
  if not found then
    return null;
  end if;
  select * into v_me from public.investigation_players
    where room_id = v_room.id and user_id = v_user_id;

  return jsonb_build_object(
    'round', v_inv.round,
    'endsAt', v_inv.ends_at,
    -- 사용자 기기의 시계가 틀려도 남은 시간을 맞게 보여주는 데 쓴다.
    'now', clock_timestamp(),
    'tokens', v_me.tokens,
    'placeId', v_me.place_id,
    'planImagePath', (public.scenario_rules_of(v_room.scenario_id)).plan_image_path,
    -- 문이 잠긴 것은 밖에서도 보인다. 안에 누가 있는지는 보이지 않는다.
    'places', (
      select coalesce(jsonb_agg(jsonb_build_object(
        'id', p.id,
        'name', p.name,
        'isHall', p.is_hall,
        'imagePath', p.image_path,
        'plan', jsonb_build_object(
          'x', p.plan_x, 'y', p.plan_y, 'width', p.plan_width, 'height', p.plan_height
        ),
        'lockedUntil', case when l.locked_until > clock_timestamp() then l.locked_until end,
        'lockableAt', case when l.locked_until <= clock_timestamp()
          then l.locked_until + public.lock_cooldown() end
      ) order by p.sort_order), '[]'::jsonb)
      from public.scenario_places p
      left join public.place_locks l
        on l.room_id = v_room.id and l.place_id = p.id
          and l.locked_until + public.lock_cooldown() > clock_timestamp()
      where p.scenario_id = v_room.scenario_id
    ),
    -- 같은 장소에 있는 사람. tradingWith는 말풍선에 쓴다.
    'people', (
      select coalesce(jsonb_agg(jsonb_build_object(
        'userId', ip.user_id,
        'nickname', rp.nickname,
        'tradingWith', (
          select case when t.from_user_id = ip.user_id then t.to_user_id else t.from_user_id end
          from public.trades t
          where t.room_id = v_room.id and v_inv.ends_at > clock_timestamp()
            and ip.user_id in (t.from_user_id, t.to_user_id)
        )
      ) order by rp.joined_at, ip.user_id), '[]'::jsonb)
      from public.investigation_players ip
      join public.room_players rp on rp.room_id = ip.room_id and rp.user_id = ip.user_id
      where ip.room_id = v_room.id and ip.place_id = v_me.place_id
    ),
    'sharedClues', (
      select coalesce(jsonb_agg(jsonb_build_object(
        'id', c.id, 'title', c.title, 'body', c.body, 'imagePath', c.image_path
      ) order by c.sort_order, c.id), '[]'::jsonb)
      from public.scenario_clues c
      where c.scenario_id = v_room.scenario_id and c.place_id = v_me.place_id
        and c.kind = 'shared' and (c.round is null or c.round = v_inv.round)
    ),
    'tokenClues', (
      select coalesce(jsonb_agg(jsonb_build_object(
        'id', c.id, 'cost', c.token_cost, 'taken', rc.clue_id is not null
      ) order by c.sort_order, c.id), '[]'::jsonb)
      from public.scenario_clues c
      left join public.room_clues rc on rc.room_id = v_room.id and rc.clue_id = c.id
      where c.scenario_id = v_room.scenario_id and c.place_id = v_me.place_id
        and c.kind = 'token' and (c.round is null or c.round = v_inv.round)
    ),
    -- 이번 조사에서 이 장소의 카드를 몇 장 더 뽑을 수 있는지
    'drawsLeft', (
      select greatest(0, (public.scenario_rules_of(v_room.scenario_id)).token_clues_per_place - count(*))
      from public.room_clues rc
      join public.scenario_clues sc on sc.scenario_id = v_room.scenario_id and sc.id = rc.clue_id
      where rc.room_id = v_room.id and rc.drawn_by = v_user_id
        and rc.drawn_round = v_inv.round and sc.place_id = v_me.place_id
    ),
    'myClues', (
      select coalesce(jsonb_agg(jsonb_build_object(
        'id', c.id, 'title', c.title, 'body', c.body, 'imagePath', c.image_path,
        'isShared', c.kind = 'shared'
      ) order by pc.taken_round, c.sort_order, c.id), '[]'::jsonb)
      from public.player_clues(v_room.id, v_user_id) pc
      join public.scenario_clues c on c.scenario_id = v_room.scenario_id and c.id = pc.clue_id
    ),
    'shownToMe', (
      select coalesce(jsonb_agg(jsonb_build_object(
        'id', c.id, 'title', c.title, 'body', c.body, 'imagePath', c.image_path,
        'shownBy', s.shown_by,
        -- 보여준 뒤에 다른 사람에게 넘겼으면 그 사람에게 달라고 할 수 없다.
        'tradable', public.can_request_clue(v_room.id, v_user_id, s.shown_by, s.clue_id)
      ) order by c.sort_order, c.id), '[]'::jsonb)
      from public.clue_showings s
      join public.scenario_clues c on c.scenario_id = v_room.scenario_id and c.id = s.clue_id
      where s.room_id = v_room.id and s.viewer_id = v_user_id and s.round = v_inv.round
    ),
    -- 내가 낀 거래. 카드는 제목까지만 보인다. 내용은 받아들인 뒤에 보인다.
    'trade', (
      select jsonb_build_object(
        'id', t.id,
        'fromUserId', t.from_user_id,
        'toUserId', t.to_user_id,
        'giveTokens', t.give_tokens,
        'takeTokens', t.take_tokens,
        'giveClues', (
          select coalesce(jsonb_agg(jsonb_build_object('id', c.id, 'title', c.title)), '[]'::jsonb)
          from public.scenario_clues c
          where c.scenario_id = v_room.scenario_id and c.id = any (t.give_clue_ids)
        ),
        'takeClues', (
          select coalesce(jsonb_agg(jsonb_build_object('id', c.id, 'title', c.title)), '[]'::jsonb)
          from public.scenario_clues c
          where c.scenario_id = v_room.scenario_id and c.id = any (t.take_clue_ids)
        )
      )
      from public.trades t
      -- 시간이 끝나면 아무도 답할 수 없으므로 보여주지 않는다.
      where t.room_id = v_room.id and v_inv.ends_at > clock_timestamp()
        and v_user_id in (t.from_user_id, t.to_user_id)
    ),
    -- 방금 끝난 거래. 답을 못 받은 채 시간이 끝났으면 expired다.
    'tradeResult', coalesce(
      (
        select jsonb_build_object(
          'result', 'expired',
          'partnerId', case when t.from_user_id = v_user_id then t.to_user_id else t.from_user_id end
        )
        from public.trades t
        where t.room_id = v_room.id and v_inv.ends_at <= clock_timestamp()
          and v_user_id in (t.from_user_id, t.to_user_id)
      ),
      case when v_me.trade_result is not null then
        jsonb_build_object('result', v_me.trade_result, 'partnerId', v_me.trade_partner_id)
      end
    )
  );
end;
$$;

-- 실행 권한 ------------------------------------------------------------------

revoke execute on function
  public.notify_investigation_changed(uuid),
  public.scenario_rules_of(text),
  public.lock_cooldown(),
  public.player_clues(uuid, uuid),
  public.record_trade_result(uuid, uuid, uuid, text),
  public.can_request_clue(uuid, uuid, uuid, text),
  public.lock_investigation(text),
  public.start_investigation(uuid, int)
  from public, anon, authenticated;

revoke execute on function
  public.move_to_place(text, text),
  public.lock_place(text),
  public.unlock_place(text),
  public.take_shared_clue(text, text),
  public.draw_clue(text, text),
  public.show_clue(text, text, uuid),
  public.propose_trade(text, uuid, text[], int, text[], int),
  public.answer_trade(text, uuid, boolean),
  public.get_investigation(text)
  from public, anon;

grant execute on function
  public.move_to_place(text, text),
  public.lock_place(text),
  public.unlock_place(text),
  public.take_shared_clue(text, text),
  public.draw_clue(text, text),
  public.show_clue(text, text, uuid),
  public.propose_trade(text, uuid, text[], int, text[], int),
  public.answer_trade(text, uuid, boolean),
  public.get_investigation(text)
  to authenticated;
