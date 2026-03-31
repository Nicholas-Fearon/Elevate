create extension if not exists "pgcrypto";

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null unique,
  full_name text,
  role text not null default 'staff' check (role in ('admin', 'staff')),
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create table if not exists public.camps (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  short_description text not null,
  description text not null,
  camp_date date not null,
  start_time time not null,
  end_time time not null,
  location text not null,
  age_group text not null,
  price_gbp numeric(10, 2) not null check (price_gbp > 0),
  capacity integer not null check (capacity > 0),
  image_url text,
  is_published boolean not null default false,
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  constraint camps_time_range check (end_time > start_time)
);

create table if not exists public.bookings (
  id uuid primary key default gen_random_uuid(),
  camp_id uuid not null references public.camps(id) on delete restrict,
  participant_name text not null,
  participant_age integer not null check (participant_age between 5 and 18),
  guardian_name text not null,
  guardian_email text not null,
  guardian_phone text not null,
  emergency_contact_name text not null,
  emergency_contact_phone text not null,
  medical_notes text,
  consent_accepted boolean not null default false,
  booking_status text not null default 'pending' check (
    booking_status in ('pending', 'confirmed', 'cancelled', 'expired', 'payment_failed', 'payment_received_review')
  ),
  payment_status text not null default 'unpaid' check (
    payment_status in ('unpaid', 'paid', 'failed', 'refunded')
  ),
  amount_paid numeric(10, 2) not null default 0,
  stripe_checkout_session_id text unique,
  stripe_payment_intent_id text,
  hold_expires_at timestamptz,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index if not exists camps_camp_date_idx on public.camps (camp_date);
create index if not exists camps_slug_idx on public.camps (slug);
create index if not exists bookings_camp_id_idx on public.bookings (camp_id);
create index if not exists bookings_guardian_email_idx on public.bookings (guardian_email);
create index if not exists bookings_status_idx on public.bookings (booking_status, payment_status);

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = timezone('utc', now());
  return new;
end;
$$;

drop trigger if exists set_profiles_updated_at on public.profiles;
create trigger set_profiles_updated_at
before update on public.profiles
for each row
execute function public.set_updated_at();

drop trigger if exists set_camps_updated_at on public.camps;
create trigger set_camps_updated_at
before update on public.camps
for each row
execute function public.set_updated_at();

drop trigger if exists set_bookings_updated_at on public.bookings;
create trigger set_bookings_updated_at
before update on public.bookings
for each row
execute function public.set_updated_at();

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, full_name)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data ->> 'full_name', '')
  )
  on conflict (id) do update
    set email = excluded.email;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row
execute function public.handle_new_user();

create or replace function public.is_admin(uid uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.profiles
    where id = uid
      and role = 'admin'
  );
$$;

create or replace view public.camp_availability as
select
  c.id,
  c.slug,
  c.title,
  c.short_description,
  c.description,
  c.camp_date,
  c.start_time,
  c.end_time,
  c.location,
  c.age_group,
  c.price_gbp,
  c.capacity,
  c.image_url,
  c.is_published,
  c.created_by,
  c.created_at,
  c.updated_at,
  coalesce(sum(case when b.booking_status = 'confirmed' then 1 else 0 end), 0)::int as confirmed_bookings,
  coalesce(sum(case when b.booking_status = 'pending' and b.hold_expires_at > timezone('utc', now()) then 1 else 0 end), 0)::int as reserved_bookings,
  greatest(
    c.capacity
    - coalesce(sum(case when b.booking_status = 'confirmed' then 1 else 0 end), 0)::int
    - coalesce(sum(case when b.booking_status = 'pending' and b.hold_expires_at > timezone('utc', now()) then 1 else 0 end), 0)::int,
    0
  )::int as remaining_spaces
from public.camps c
left join public.bookings b on b.camp_id = c.id
group by c.id;

create or replace function public.reserve_booking_slot(
  p_camp_id uuid,
  p_participant_name text,
  p_participant_age integer,
  p_guardian_name text,
  p_guardian_email text,
  p_guardian_phone text,
  p_emergency_contact_name text,
  p_emergency_contact_phone text,
  p_medical_notes text,
  p_consent_accepted boolean
)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_booking_id uuid;
  v_capacity integer;
  v_camp_date date;
  v_is_published boolean;
  v_reserved integer;
begin
  update public.bookings
  set booking_status = 'expired'
  where camp_id = p_camp_id
    and booking_status = 'pending'
    and hold_expires_at < timezone('utc', now());

  select capacity, camp_date, is_published
    into v_capacity, v_camp_date, v_is_published
  from public.camps
  where id = p_camp_id
  for update;

  if not found then
    raise exception 'Camp not found.';
  end if;

  if v_camp_date < current_date or v_is_published = false then
    raise exception 'Camp is not bookable.';
  end if;

  if exists (
    select 1
    from public.bookings
    where camp_id = p_camp_id
      and lower(guardian_email) = lower(p_guardian_email)
      and lower(participant_name) = lower(p_participant_name)
      and booking_status in ('pending', 'confirmed', 'payment_received_review')
      and (
        booking_status <> 'pending'
        or hold_expires_at > timezone('utc', now())
      )
  ) then
    raise exception 'A booking for this participant already exists or is still in progress.';
  end if;

  select count(*)
    into v_reserved
  from public.bookings
  where camp_id = p_camp_id
    and (
      booking_status = 'confirmed'
      or (booking_status = 'pending' and hold_expires_at > timezone('utc', now()))
    );

  if v_reserved >= v_capacity then
    raise exception 'Camp is full.';
  end if;

  insert into public.bookings (
    camp_id,
    participant_name,
    participant_age,
    guardian_name,
    guardian_email,
    guardian_phone,
    emergency_contact_name,
    emergency_contact_phone,
    medical_notes,
    consent_accepted,
    booking_status,
    payment_status,
    hold_expires_at
  )
  values (
    p_camp_id,
    p_participant_name,
    p_participant_age,
    p_guardian_name,
    p_guardian_email,
    p_guardian_phone,
    p_emergency_contact_name,
    p_emergency_contact_phone,
    p_medical_notes,
    p_consent_accepted,
    'pending',
    'unpaid',
    timezone('utc', now()) + interval '20 minutes'
  )
  returning id into v_booking_id;

  return v_booking_id;
end;
$$;

create or replace function public.confirm_booking_payment(
  p_booking_id uuid,
  p_checkout_session_id text,
  p_payment_intent_id text,
  p_amount_paid numeric
)
returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  v_booking public.bookings%rowtype;
  v_camp public.camps%rowtype;
  v_reserved integer;
begin
  select *
    into v_booking
  from public.bookings
  where id = p_booking_id
  for update;

  if not found then
    raise exception 'Booking not found.';
  end if;

  select *
    into v_camp
  from public.camps
  where id = v_booking.camp_id
  for update;

  if v_booking.booking_status = 'confirmed' then
    return 'confirmed';
  end if;

  update public.bookings
  set booking_status = 'expired'
  where camp_id = v_booking.camp_id
    and id <> p_booking_id
    and booking_status = 'pending'
    and hold_expires_at < timezone('utc', now());

  select count(*)
    into v_reserved
  from public.bookings
  where camp_id = v_booking.camp_id
    and id <> p_booking_id
    and (
      booking_status = 'confirmed'
      or (booking_status = 'pending' and hold_expires_at > timezone('utc', now()))
    );

  if v_booking.hold_expires_at > timezone('utc', now()) or v_reserved < v_camp.capacity then
    update public.bookings
    set
      booking_status = 'confirmed',
      payment_status = 'paid',
      amount_paid = p_amount_paid,
      stripe_checkout_session_id = p_checkout_session_id,
      stripe_payment_intent_id = p_payment_intent_id,
      hold_expires_at = null
    where id = p_booking_id;

    return 'confirmed';
  end if;

  update public.bookings
  set
    booking_status = 'payment_received_review',
    payment_status = 'paid',
    amount_paid = p_amount_paid,
    stripe_checkout_session_id = p_checkout_session_id,
    stripe_payment_intent_id = p_payment_intent_id,
    hold_expires_at = null
  where id = p_booking_id;

  return 'payment_received_review';
end;
$$;

alter table public.profiles enable row level security;
alter table public.camps enable row level security;
alter table public.bookings enable row level security;

drop policy if exists "Profiles own read" on public.profiles;
create policy "Profiles own read"
  on public.profiles
  for select
  using (auth.uid() = id or public.is_admin(auth.uid()));

drop policy if exists "Profiles own update" on public.profiles;
create policy "Profiles own update"
  on public.profiles
  for update
  using (auth.uid() = id or public.is_admin(auth.uid()))
  with check (auth.uid() = id or public.is_admin(auth.uid()));

drop policy if exists "Public can view published future camps" on public.camps;
create policy "Public can view published future camps"
  on public.camps
  for select
  using (is_published = true and camp_date >= current_date);

drop policy if exists "Admins manage camps" on public.camps;
create policy "Admins manage camps"
  on public.camps
  for all
  using (public.is_admin(auth.uid()))
  with check (public.is_admin(auth.uid()));

drop policy if exists "Admins manage bookings" on public.bookings;
create policy "Admins manage bookings"
  on public.bookings
  for all
  using (public.is_admin(auth.uid()))
  with check (public.is_admin(auth.uid()));

do $$
begin
  if to_regclass('storage.buckets') is not null and to_regclass('storage.objects') is not null then
    insert into storage.buckets (id, name, public)
    values ('camp-images', 'camp-images', true)
    on conflict (id) do nothing;

    execute 'drop policy if exists "Public can read camp images" on storage.objects';
    execute '
      create policy "Public can read camp images"
        on storage.objects
        for select
        using (bucket_id = ''camp-images'')
    ';

    execute 'drop policy if exists "Admins can upload camp images" on storage.objects';
    execute '
      create policy "Admins can upload camp images"
        on storage.objects
        for insert
        with check (bucket_id = ''camp-images'' and public.is_admin(auth.uid()))
    ';

    execute 'drop policy if exists "Admins can update camp images" on storage.objects';
    execute '
      create policy "Admins can update camp images"
        on storage.objects
        for update
        using (bucket_id = ''camp-images'' and public.is_admin(auth.uid()))
        with check (bucket_id = ''camp-images'' and public.is_admin(auth.uid()))
    ';

    execute 'drop policy if exists "Admins can delete camp images" on storage.objects';
    execute '
      create policy "Admins can delete camp images"
        on storage.objects
        for delete
        using (bucket_id = ''camp-images'' and public.is_admin(auth.uid()))
    ';
  end if;
end
$$;
