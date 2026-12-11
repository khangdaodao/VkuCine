-- VkuCine PostgreSQL 17 Schema, RLS Policies, Realtime & Atomic Booking RPCs
-- Ready to apply to your manually created Supabase project when wiring Phase 2 backend.

-- 1. Extensions & Private Schema
create extension if not exists btree_gist;

create schema if not exists private;
revoke all on schema private from public, anon, authenticated;

-- 2. Tables
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null unique,
  full_name text not null,
  phone text not null default '',
  role text not null default 'customer' check (role in ('customer', 'admin')),
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table public.movies (
  id bigint generated always as identity primary key,
  slug text not null unique,
  title text not null,
  original_title text not null default '',
  synopsis text not null default '',
  genres text[] not null default '{}',
  director text not null default '',
  cast_members text not null default '',
  duration_minutes integer not null check (duration_minutes > 0),
  release_date date not null,
  age_rating text not null default 'P' check (age_rating in ('P', 'K', 'T13', 'T16', 'T18')),
  language text not null default 'Tiếng Việt',
  poster_url text not null default '',
  backdrop_url text not null default '',
  trailer_url text not null default '',
  rating numeric(3,1) not null default 8.0 check (rating >= 0 and rating <= 10),
  status text not null default 'now_showing' check (status in ('now_showing', 'coming_soon', 'ended')),
  created_at timestamptz not null default now()
);

create table public.cinemas (
  id bigint generated always as identity primary key,
  name text not null,
  slug text not null unique,
  city text not null,
  address text not null,
  phone text not null default '',
  is_active boolean not null default true
);

create table public.auditoriums (
  id bigint generated always as identity primary key,
  cinema_id bigint not null references public.cinemas(id) on delete cascade,
  name text not null,
  screen_type text not null default '2D' check (screen_type in ('2D', '3D', 'IMAX', '4DX')),
  total_rows integer not null check (total_rows between 2 and 14),
  seats_per_row integer not null check (seats_per_row between 4 and 16),
  is_active boolean not null default true,
  unique (cinema_id, name)
);

create table public.seats (
  id bigint generated always as identity primary key,
  auditorium_id bigint not null references public.auditoriums(id) on delete cascade,
  row_label text not null,
  seat_number integer not null,
  seat_code text not null,
  seat_type text not null default 'standard' check (seat_type in ('standard', 'vip', 'couple')),
  price_modifier integer not null default 0 check (price_modifier >= 0),
  is_active boolean not null default true,
  unique (auditorium_id, seat_code)
);

create table public.showtimes (
  id bigint generated always as identity primary key,
  movie_id bigint not null references public.movies(id) on delete restrict,
  auditorium_id bigint not null references public.auditoriums(id) on delete restrict,
  start_time timestamptz not null,
  end_time timestamptz not null,
  format text not null default '2D Phụ đề',
  base_price integer not null check (base_price >= 0),
  status text not null default 'scheduled' check (status in ('scheduled', 'cancelled', 'completed')),
  check (end_time > start_time),
  -- Prevent overlapping active showtimes in the same auditorium
  constraint showtimes_no_overlap exclude using gist (
    auditorium_id with =,
    tstzrange(start_time, end_time) with &&
  ) where (status = 'scheduled')
);

create table public.combos (
  id bigint generated always as identity primary key,
  name text not null,
  description text not null default '',
  price integer not null check (price >= 0),
  image_url text not null default '',
  is_active boolean not null default true
);

create table public.vouchers (
  id bigint generated always as identity primary key,
  code text not null unique,
  description text not null default '',
  discount_type text not null check (discount_type in ('percent', 'fixed')),
  discount_value integer not null check (discount_value > 0),
  min_order_amount integer not null default 0 check (min_order_amount >= 0),
  max_discount_amount integer check (max_discount_amount is null or max_discount_amount > 0),
  usage_limit integer not null default 100 check (usage_limit > 0),
  used_count integer not null default 0 check (used_count >= 0),
  valid_from timestamptz not null,
  valid_until timestamptz not null,
  is_active boolean not null default true,
  check (valid_until > valid_from)
);

create table public.seat_holds (
  id bigint generated always as identity primary key,
  showtime_id bigint not null references public.showtimes(id) on delete cascade,
  seat_id bigint not null references public.seats(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  expires_at timestamptz not null,
  unique (showtime_id, seat_id)
);

create table public.bookings (
  id bigint generated always as identity primary key,
  booking_code text not null unique,
  user_id uuid not null references public.profiles(id) on delete restrict,
  showtime_id bigint not null references public.showtimes(id) on delete restrict,
  voucher_id bigint references public.vouchers(id) on delete set null,
  seats_subtotal integer not null check (seats_subtotal >= 0),
  combos_subtotal integer not null default 0 check (combos_subtotal >= 0),
  discount_amount integer not null default 0 check (discount_amount >= 0),
  total_amount integer not null check (total_amount >= 0),
  status text not null default 'pending' check (status in ('pending', 'confirmed', 'cancelled', 'expired')),
  payment_method text check (payment_method in ('vnpay', 'momo', 'qr_banking')),
  payment_status text not null default 'unpaid' check (payment_status in ('unpaid', 'paid', 'failed', 'refunded')),
  expires_at timestamptz,
  paid_at timestamptz,
  created_at timestamptz not null default now()
);

create table public.booking_seats (
  id bigint generated always as identity primary key,
  booking_id bigint not null references public.bookings(id) on delete cascade,
  showtime_id bigint not null references public.showtimes(id) on delete restrict,
  seat_id bigint not null references public.seats(id) on delete restrict,
  seat_code text not null,
  seat_type text not null,
  unit_price integer not null check (unit_price >= 0),
  is_active boolean not null default true
);

-- Critical: Prevent double-booking of the same seat in the same showtime
create unique index booking_seats_active_unique_idx
  on public.booking_seats (showtime_id, seat_id)
  where is_active = true;

create table public.booking_combos (
  id bigint generated always as identity primary key,
  booking_id bigint not null references public.bookings(id) on delete cascade,
  combo_id bigint not null references public.combos(id) on delete restrict,
  combo_name text not null,
  quantity integer not null check (quantity > 0),
  unit_price integer not null check (unit_price >= 0),
  total_price integer not null check (total_price >= 0)
);

create table public.payments (
  id bigint generated always as identity primary key,
  booking_id bigint not null references public.bookings(id) on delete cascade,
  method text not null check (method in ('vnpay', 'momo', 'qr_banking')),
  amount integer not null check (amount >= 0),
  transaction_ref text not null unique,
  status text not null check (status in ('initiated', 'succeeded', 'failed', 'refunded')),
  created_at timestamptz not null default now()
);

-- 3. Indexes on Foreign Keys & RLS Filter Columns
create index auditoriums_cinema_id_idx on public.auditoriums (cinema_id);
create index seats_auditorium_id_idx on public.seats (auditorium_id);
create index showtimes_movie_id_idx on public.showtimes (movie_id);
create index showtimes_auditorium_id_idx on public.showtimes (auditorium_id);
create index showtimes_start_time_idx on public.showtimes (start_time);
create index seat_holds_user_id_idx on public.seat_holds (user_id);
create index seat_holds_expires_at_idx on public.seat_holds (expires_at);
create index bookings_user_id_idx on public.bookings (user_id);
create index bookings_showtime_id_idx on public.bookings (showtime_id);
create index bookings_voucher_id_idx on public.bookings (voucher_id);
create index booking_seats_booking_id_idx on public.booking_seats (booking_id);
create index booking_seats_seat_id_idx on public.booking_seats (seat_id);
create index booking_combos_booking_id_idx on public.booking_combos (booking_id);
create index booking_combos_combo_id_idx on public.booking_combos (combo_id);
create index payments_booking_id_idx on public.payments (booking_id);

-- 4. Helper & Auth Triggers
create or replace function private.is_admin()
returns boolean
language sql
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.profiles
    where id = (select auth.uid())
      and role = 'admin'
      and is_active = true
  );
$$;

revoke execute on function private.is_admin() from public, anon, authenticated;

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, email, full_name, phone, role)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data->>'full_name', split_part(new.email, '@', 1)),
    coalesce(new.raw_user_meta_data->>'phone', ''),
    'customer'
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

create or replace function public.prevent_role_self_escalation()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if (old.role is distinct from new.role or old.is_active is distinct from new.is_active)
     and not (select private.is_admin()) then
    raise exception 'Không có quyền thay đổi vai trò hoặc trạng thái tài khoản.';
  end if;
  return new;
end;
$$;

create trigger trg_prevent_role_self_escalation
  before update on public.profiles
  for each row execute function public.prevent_role_self_escalation();

-- 5. Enable RLS & Policies on ALL 13 Public Tables
alter table public.profiles enable row level security;
alter table public.movies enable row level security;
alter table public.cinemas enable row level security;
alter table public.auditoriums enable row level security;
alter table public.seats enable row level security;
alter table public.showtimes enable row level security;
alter table public.combos enable row level security;
alter table public.vouchers enable row level security;
alter table public.seat_holds enable row level security;
alter table public.bookings enable row level security;
alter table public.booking_seats enable row level security;
alter table public.booking_combos enable row level security;
alter table public.payments enable row level security;

-- Public catalog read policies (anon + authenticated)
create policy "movies_public_select" on public.movies for select to anon, authenticated using (true);
create policy "movies_admin_all" on public.movies for all to authenticated using ((select private.is_admin())) with check ((select private.is_admin()));

create policy "cinemas_public_select" on public.cinemas for select to anon, authenticated using (true);
create policy "cinemas_admin_all" on public.cinemas for all to authenticated using ((select private.is_admin())) with check ((select private.is_admin()));

create policy "auditoriums_public_select" on public.auditoriums for select to anon, authenticated using (true);
create policy "auditoriums_admin_all" on public.auditoriums for all to authenticated using ((select private.is_admin())) with check ((select private.is_admin()));

create policy "seats_public_select" on public.seats for select to anon, authenticated using (true);
create policy "seats_admin_all" on public.seats for all to authenticated using ((select private.is_admin())) with check ((select private.is_admin()));

create policy "showtimes_public_select" on public.showtimes for select to anon, authenticated using (true);
create policy "showtimes_admin_all" on public.showtimes for all to authenticated using ((select private.is_admin())) with check ((select private.is_admin()));

create policy "combos_public_select" on public.combos for select to anon, authenticated using (true);
create policy "combos_admin_all" on public.combos for all to authenticated using ((select private.is_admin())) with check ((select private.is_admin()));

create policy "vouchers_public_select" on public.vouchers for select to anon, authenticated using (is_active = true or (select private.is_admin()));
create policy "vouchers_admin_all" on public.vouchers for all to authenticated using ((select private.is_admin())) with check ((select private.is_admin()));

-- Profiles
create policy "profiles_select" on public.profiles for select to authenticated
  using ((select auth.uid()) = id or (select private.is_admin()));
create policy "profiles_update_own" on public.profiles for update to authenticated
  using ((select auth.uid()) = id or (select private.is_admin()))
  with check ((select auth.uid()) = id or (select private.is_admin()));

-- Seat holds & Booking seats (visible to everyone for seat map availability; mutated via RPC)
create policy "seat_holds_public_select" on public.seat_holds for select to anon, authenticated using (true);
create policy "booking_seats_public_select" on public.booking_seats for select to anon, authenticated using (true);

-- Bookings, Booking combos & Payments (owner or admin)
create policy "bookings_select" on public.bookings for select to authenticated
  using ((select auth.uid()) = user_id or (select private.is_admin()));
create policy "bookings_admin_update" on public.bookings for update to authenticated
  using ((select private.is_admin())) with check ((select private.is_admin()));

create policy "booking_combos_select" on public.booking_combos for select to authenticated
  using (
    exists (
      select 1 from public.bookings b
      where b.id = booking_id and (b.user_id = (select auth.uid()) or (select private.is_admin()))
    )
  );

create policy "payments_select" on public.payments for select to authenticated
  using (
    exists (
      select 1 from public.bookings b
      where b.id = booking_id and (b.user_id = (select auth.uid()) or (select private.is_admin()))
    )
  );

-- 6. Realtime Publication
alter publication supabase_realtime add table public.seat_holds;
alter publication supabase_realtime add table public.booking_seats;

-- 7. Atomic Concurrency-Safe RPC Functions
create or replace function public.cancel_expired_bookings()
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  delete from public.seat_holds where expires_at <= now();

  with expired as (
    update public.bookings
    set status = 'expired',
        payment_status = 'failed'
    where status = 'pending'
      and expires_at is not null
      and expires_at <= now()
    returning id
  )
  update public.booking_seats bs
  set is_active = false
  from expired e
  where bs.booking_id = e.id
    and bs.is_active = true;
end;
$$;

create or replace function public.hold_seats(
  p_showtime_id bigint,
  p_seat_ids bigint[],
  p_hold_minutes integer default 7
)
returns timestamptz
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user_id uuid := auth.uid();
  v_expires_at timestamptz := now() + make_interval(mins => p_hold_minutes);
  v_conflict_count integer;
begin
  if v_user_id is null then
    raise exception 'Vui lòng đăng nhập để giữ ghế.';
  end if;

  if coalesce(array_length(p_seat_ids, 1), 0) > 8 then
    raise exception 'Mỗi lần chỉ được giữ tối đa 8 ghế.';
  end if;

  perform public.cancel_expired_bookings();

  -- Consistent lock ordering by seat ID prevents deadlocks
  perform id from public.seats
  where id = any(p_seat_ids)
  order by id
  for update;

  delete from public.seat_holds
  where showtime_id = p_showtime_id and user_id = v_user_id;

  if coalesce(array_length(p_seat_ids, 1), 0) = 0 then
    return null;
  end if;

  select count(*) into v_conflict_count
  from public.booking_seats
  where showtime_id = p_showtime_id
    and seat_id = any(p_seat_ids)
    and is_active = true;

  if v_conflict_count > 0 then
    raise exception 'Một hoặc nhiều ghế đã có người đặt.';
  end if;

  select count(*) into v_conflict_count
  from public.seat_holds
  where showtime_id = p_showtime_id
    and seat_id = any(p_seat_ids)
    and user_id <> v_user_id
    and expires_at > now();

  if v_conflict_count > 0 then
    raise exception 'Ghế bạn chọn đang được khách hàng khác giữ.';
  end if;

  insert into public.seat_holds (showtime_id, seat_id, user_id, expires_at)
  select p_showtime_id, unnest(p_seat_ids), v_user_id, v_expires_at;

  return v_expires_at;
end;
$$;

create or replace function public.release_seat_holds(p_showtime_id bigint)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user_id uuid := auth.uid();
begin
  if v_user_id is null then
    raise exception 'Unauthorized';
  end if;

  delete from public.seat_holds
  where showtime_id = p_showtime_id and user_id = v_user_id;
end;
$$;

revoke execute on function public.hold_seats(bigint, bigint[], integer) from public, anon;
grant execute on function public.hold_seats(bigint, bigint[], integer) to authenticated;

revoke execute on function public.release_seat_holds(bigint) from public, anon;
grant execute on function public.release_seat_holds(bigint) to authenticated;
