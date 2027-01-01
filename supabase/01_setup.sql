-- Catta ordering, showcase version. Run this first, once, in its own Supabase project.
-- Browsers can't touch these tables. They can only call the functions at the end.

create table if not exists public.cafe_settings (
  id int primary key default 1 check (id = 1),
  passcode_hash bytea,
  wait int not null default 10,
  paused boolean not null default false,
  seen_at timestamptz,
  tax_rate numeric not null default 0.08875
);
insert into public.cafe_settings (id) values (1) on conflict do nothing;

create table if not exists public.cafe_menu (
  id text primary key,
  name text not null,
  cents int not null,
  taxed boolean not null,
  groups jsonb not null default '[]'
);

create table if not exists public.cafe_sold_out (
  item_id text primary key,
  day date not null
);

create table if not exists public.cafe_orders (
  id uuid primary key default gen_random_uuid(),
  day date not null,
  no int not null,
  name text not null,
  email text,
  items jsonb not null,
  sub int not null,
  tax int not null,
  total int not null,
  status text not null default 'new' check (status in ('new', 'making', 'ready', 'done', 'no')),
  want_at timestamptz,
  due_at timestamptz,
  reason text,
  emailed text,
  created_at timestamptz not null default now(),
  unique (day, no)
);

create table if not exists public.cafe_sessions (
  token uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now()
);
create table if not exists public.cafe_login_fails (at timestamptz not null default now());

alter table public.cafe_settings enable row level security;
alter table public.cafe_menu enable row level security;
alter table public.cafe_sold_out enable row level security;
alter table public.cafe_orders enable row level security;
alter table public.cafe_sessions enable row level security;
alter table public.cafe_login_fails enable row level security;
revoke all on public.cafe_settings, public.cafe_menu, public.cafe_sold_out, public.cafe_orders,
  public.cafe_sessions, public.cafe_login_fails from anon, authenticated;

-- Helpers (not callable from a browser) ------------------------------------

create or replace function public.cafe_today() returns date
language sql stable set search_path = '' as
$$ select (now() at time zone 'America/New_York')::date $$;

-- An order nobody answers cancels itself after 5 minutes.
create or replace function public.cafe_expire() returns void
language sql security definer set search_path = '' as
$$
  update public.cafe_orders
  set status = 'no', reason = 'nobody could get to the counter in time'
  where status = 'new' and created_at < now() - interval '5 minutes'
$$;

create or replace function public.cafe_check(p_token uuid) returns void
language plpgsql security definer set search_path = '' as
$$
begin
  if not exists (select 1 from public.cafe_sessions where token = p_token and created_at > now() - interval '30 days') then
    raise exception 'SIGN_IN';
  end if;
end
$$;

create or replace function public.cafe_sold() returns jsonb
language sql stable security definer set search_path = '' as
$$ select coalesce(jsonb_agg(item_id), '[]') from public.cafe_sold_out where day = public.cafe_today() $$;

create or replace function public.cafe_order_json(o public.cafe_orders) returns jsonb
language sql stable set search_path = '' as
$$
  select jsonb_build_object('id', o.id, 'no', 'C-' || lpad(o.no::text, 2, '0'), 'name', o.name, 'items', o.items,
    'sub', o.sub, 'tax', o.tax, 'total', o.total, 'status', o.status, 'wantAt', o.want_at, 'dueAt', o.due_at,
    'reason', o.reason, 'waited', extract(epoch from now() - o.created_at)::int)
$$;

create or replace function public.cafe_set_passcode(p_code text) returns text
language plpgsql security definer set search_path = '' as
$$
begin
  if length(p_code) < 8 then raise exception 'Use at least 8 characters'; end if;
  update public.cafe_settings set passcode_hash = sha256(convert_to(p_code, 'UTF8')) where id = 1;
  delete from public.cafe_sessions where true;
  return 'Passcode saved';
end
$$;

-- For customers ------------------------------------------------------------

create or replace function public.cafe_front() returns jsonb
language sql stable security definer set search_path = '' as
$$
  select jsonb_build_object('wait', s.wait, 'paused', s.paused,
    'online', coalesce(s.seen_at > now() - interval '90 seconds', false), 'sold', public.cafe_sold())
  from public.cafe_settings s where s.id = 1
$$;

create or replace function public.cafe_place(p_name text, p_email text, p_when int, p_lines jsonb) returns jsonb
language plpgsql security definer set search_path = '' as
$$
declare
  s public.cafe_settings;
  l jsonb;
  m public.cafe_menu;
  g jsonb;
  pick int;
  qty int;
  each int;
  k int;
  mods text[];
  items jsonb := '[]';
  v_sub int := 0;
  v_taxed int := 0;
  v_tax int;
  o public.cafe_orders;
begin
  select * into s from public.cafe_settings where id = 1;
  if s.paused or s.seen_at is null or s.seen_at < now() - interval '90 seconds' then
    raise exception 'Online orders are paused right now. Please call the café.';
  end if;
  if (select count(*) from public.cafe_orders where created_at > now() - interval '10 minutes') >= 30 then
    raise exception 'The counter is very busy. Please try again in a few minutes.';
  end if;
  if jsonb_typeof(p_lines) is distinct from 'array' or jsonb_array_length(p_lines) not between 1 and 20 then
    raise exception 'Please check your order and try again.';
  end if;
  if p_email <> '' and (length(p_email) > 200 or p_email !~ '^[^@\s]+@[^@\s]+\.[^@\s]+$') then
    raise exception 'That email address doesn’t look right.';
  end if;

  for l in select value from jsonb_array_elements(p_lines) loop
    select * into m from public.cafe_menu where id = l->>'id';
    if not found then raise exception 'Something in your order is no longer on the menu.'; end if;
    if exists (select 1 from public.cafe_sold_out where item_id = m.id and day = public.cafe_today()) then
      raise exception '% just sold out. Please take it off your order.', m.name;
    end if;
    qty := (l->>'q')::int;
    if qty is null or qty not between 1 and 20 then raise exception 'Please check your order and try again.'; end if;
    each := m.cents;
    mods := '{}';
    k := 0;
    for g in select value from jsonb_array_elements(m.groups) loop
      pick := coalesce((l->'picks'->>k)::int, 0);
      if pick < 0 or pick >= jsonb_array_length(g->'choices') then raise exception 'Please check your order and try again.'; end if;
      each := each + (g->'choices'->pick->>1)::int;
      if pick > 0 or coalesce((g->>'always')::boolean, false) then mods := mods || (g->'choices'->pick->>0); end if;
      k := k + 1;
    end loop;
    v_sub := v_sub + each * qty;
    if m.taxed then v_taxed := v_taxed + each * qty; end if;
    items := items || jsonb_build_array(jsonb_build_object('name', m.name, 'mods', array_to_string(mods, ', '), 'q', qty, 'cents', each));
  end loop;
  v_tax := round(v_taxed * s.tax_rate);

  perform pg_advisory_xact_lock(694011385);
  insert into public.cafe_orders (day, no, name, email, items, sub, tax, total, want_at)
  values (
    public.cafe_today(),
    (select coalesce(max(no), 0) + 1 from public.cafe_orders where day = public.cafe_today()),
    coalesce(nullif(left(trim(p_name), 40), ''), 'Guest'), nullif(trim(p_email), ''), items, v_sub, v_tax, v_sub + v_tax,
    case when p_when in (30, 60) then now() + make_interval(mins => p_when) end)
  returning * into o;
  return public.cafe_order_json(o);
end
$$;

create or replace function public.cafe_order(p_id uuid) returns jsonb
language plpgsql security definer set search_path = '' as
$$
declare o public.cafe_orders;
begin
  perform public.cafe_expire();
  select * into o from public.cafe_orders where id = p_id;
  if not found then return null; end if;
  return public.cafe_order_json(o);
end
$$;

-- For the counter ----------------------------------------------------------

create or replace function public.cafe_login(p_code text) returns uuid
language plpgsql security definer set search_path = '' as
$$
declare t uuid;
begin
  if (select count(*) from public.cafe_login_fails where at > now() - interval '15 minutes') >= 20 then
    raise exception 'Too many wrong passcodes. Try again in 15 minutes.';
  end if;
  if exists (select 1 from public.cafe_settings where id = 1 and passcode_hash = sha256(convert_to(coalesce(p_code, ''), 'UTF8'))) then
    insert into public.cafe_sessions default values returning token into t;
    return t;
  end if;
  insert into public.cafe_login_fails default values;
  perform pg_sleep(1);
  return null;
end
$$;

create or replace function public.cafe_counter(p_token uuid) returns jsonb
language plpgsql security definer set search_path = '' as
$$
begin
  perform public.cafe_check(p_token);
  perform public.cafe_expire();
  update public.cafe_settings set seen_at = now() where id = 1;
  return public.cafe_front() || jsonb_build_object(
    'orders', (select coalesce(jsonb_agg(public.cafe_order_json(o) order by o.created_at), '[]')
      from public.cafe_orders o where o.status in ('new', 'making', 'ready') and o.created_at > now() - interval '16 hours'),
    'mail', (select coalesce(jsonb_agg(jsonb_build_object('id', o.id, 'status', o.status)), '[]')
      from public.cafe_orders o where o.email is not null and o.status in ('making', 'ready', 'no')
        and o.emailed is distinct from o.status and o.created_at > now() - interval '3 hours'));
end
$$;

create or replace function public.cafe_answer(p_token uuid, p_id uuid, p_status text, p_mins int default null, p_reason text default null)
returns void language plpgsql security definer set search_path = '' as
$$
declare o public.cafe_orders;
begin
  perform public.cafe_check(p_token);
  select * into o from public.cafe_orders where id = p_id for update;
  if not found then return; end if;
  if (o.status, p_status) not in (('new', 'making'), ('new', 'no'), ('making', 'ready'), ('ready', 'done')) then return; end if;
  update public.cafe_orders set
    status = p_status,
    due_at = case when p_status = 'making'
      then greatest(coalesce(o.want_at, now()), now() + make_interval(mins => least(greatest(coalesce(p_mins, 10), 1), 120))) else due_at end,
    reason = case when p_status = 'no' then left(coalesce(p_reason, 'the kitchen can’t make it right now'), 120) end
  where id = p_id;
end
$$;

create or replace function public.cafe_set(p_token uuid, p_wait int, p_paused boolean) returns void
language plpgsql security definer set search_path = '' as
$$
begin
  perform public.cafe_check(p_token);
  update public.cafe_settings set wait = least(greatest(p_wait, 5), 60), paused = p_paused where id = 1;
end
$$;

create or replace function public.cafe_stock(p_token uuid, p_item text, p_out boolean) returns void
language plpgsql security definer set search_path = '' as
$$
begin
  perform public.cafe_check(p_token);
  delete from public.cafe_sold_out where item_id = p_item;
  if p_out then
    insert into public.cafe_sold_out (item_id, day) select id, public.cafe_today() from public.cafe_menu where id = p_item;
  end if;
end
$$;

-- Hands the email function what it needs, once per status, only to a signed-in counter.
create or replace function public.cafe_email(p_token uuid, p_id uuid) returns jsonb
language plpgsql security definer set search_path = '' as
$$
declare o public.cafe_orders;
begin
  perform public.cafe_check(p_token);
  update public.cafe_orders set emailed = status
  where id = p_id and email is not null and status in ('making', 'ready', 'no') and emailed is distinct from status
  returning * into o;
  if not found then return null; end if;
  return public.cafe_order_json(o) || jsonb_build_object('email', o.email);
end
$$;

-- Who may call what --------------------------------------------------------

revoke execute on function public.cafe_today(), public.cafe_expire(), public.cafe_check(uuid), public.cafe_sold(),
  public.cafe_order_json(public.cafe_orders), public.cafe_set_passcode(text) from public, anon, authenticated;
revoke execute on function public.cafe_front(), public.cafe_place(text, text, int, jsonb), public.cafe_order(uuid),
  public.cafe_login(text), public.cafe_counter(uuid), public.cafe_answer(uuid, uuid, text, int, text),
  public.cafe_set(uuid, int, boolean), public.cafe_stock(uuid, text, boolean), public.cafe_email(uuid, uuid) from public;
grant execute on function public.cafe_front(), public.cafe_place(text, text, int, jsonb), public.cafe_order(uuid),
  public.cafe_login(text), public.cafe_counter(uuid), public.cafe_answer(uuid, uuid, text, int, text),
  public.cafe_set(uuid, int, boolean), public.cafe_stock(uuid, text, boolean), public.cafe_email(uuid, uuid) to anon, authenticated;

notify pgrst, 'reload schema';
