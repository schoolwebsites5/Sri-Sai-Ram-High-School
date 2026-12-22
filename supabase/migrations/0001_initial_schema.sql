-- =============================================================================
-- Sri Sai Ram High School & Vidya Educational Society
-- Migration 0001: branches, gallery_events, gallery_photos, enquiries + RLS
-- =============================================================================

create extension if not exists "pgcrypto";

-- -----------------------------------------------------------------------------
-- 1. branches
-- -----------------------------------------------------------------------------
create table if not exists public.branches (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  display_name text not null,
  school_name text not null default 'Sri Sai Ram High School',
  locality text not null,
  est_year integer null, -- 1990 for Krishna Nagar; null until confirmed for others
  domain text null,
  phone text null,
  whatsapp text null,
  email text null,
  address text null,
  office_hours text null,
  map_embed_url text null,
  directions_url text null,
  principal_name text null,
  is_active boolean not null default true,
  sort_order smallint not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Seed canonical 5 branches (leave unverified phone/address/est_year as null)
insert into public.branches (slug, display_name, locality, est_year, domain, sort_order)
values
  ('krishnanagar', 'Krishna Nagar',            'Krishna Nagar, Hyderabad',            1990, 'krishnanagar.localhost:3000', 1),
  ('venkatagiri',  'Venkatagiri',              'Venkatagiri, Hyderabad',              null, 'venkatagiri.localhost:3000',  2),
  ('nbtnagar',     'NBT Nagar',                'NBT Nagar, Banjara Hills, Hyderabad', null, 'nbtnagar.localhost:3000',     3),
  ('gayatrinagar', 'VV Nagar / Gayatri Nagar', 'VV Nagar / Gayatri Nagar, Hyderabad', null, 'gayatrinagar.localhost:3000', 4),
  ('kondapur',     'Kondapur',                 'Kondapur, Hyderabad',                 null, 'kondapur.localhost:3000',     5)
on conflict (slug) do nothing;

-- -----------------------------------------------------------------------------
-- 2. gallery_events (Year -> Event Name archive)
-- -----------------------------------------------------------------------------
create table if not exists public.gallery_events (
  id uuid primary key default gen_random_uuid(),
  branch_id uuid not null references public.branches(id) on delete cascade,
  academic_year text not null,          -- e.g. '2026-27'
  event_name text not null,             -- Clean title casing
  slug text not null,
  category text not null default 'Celebrations'
    check (category in ('Academics', 'Cultural', 'Sports', 'Pre-Primary', 'Celebrations')),
  event_date date not null,
  description text null,
  cover_photo_url text null,
  is_featured_central boolean not null default false,
  is_published boolean not null default true,
  created_by uuid null references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (branch_id, academic_year, slug)
);

create index if not exists idx_gallery_events_branch_year
  on public.gallery_events (branch_id, academic_year, event_date desc);

create index if not exists idx_gallery_events_featured
  on public.gallery_events (is_featured_central, event_date desc)
  where is_published = true;

-- -----------------------------------------------------------------------------
-- 3. gallery_photos (ordered photos inside each event album)
-- -----------------------------------------------------------------------------
create table if not exists public.gallery_photos (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.gallery_events(id) on delete cascade,
  storage_path text not null,           -- school-media/{branch}/{year}/{slug}/{file}.webp
  public_url text not null,
  caption text null,
  alt_text text not null default '',
  width integer null,
  height integer null,
  size_bytes integer null,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

create index if not exists idx_gallery_photos_event_order
  on public.gallery_photos (event_id, sort_order asc);

-- -----------------------------------------------------------------------------
-- 4. enquiries (scoped strictly to branch; rate-limited + honeypot via API)
-- -----------------------------------------------------------------------------
create table if not exists public.enquiries (
  id uuid primary key default gen_random_uuid(),
  branch_id uuid null references public.branches(id) on delete set null,
  branch_slug text not null,
  branch_name text not null,
  admission_year text not null,         -- e.g. '2027-28'
  student_name text not null,
  parent_name text not null,
  phone text not null,
  email text null,
  grade text not null,
  locality text null,
  message text null,
  source text not null default 'website_modal'
    check (source in ('website_modal', 'inline_form', 'central_form')),
  status text not null default 'new'
    check (status in ('new', 'contacted', 'scheduled_visit', 'enrolled', 'closed')),
  ip_hash text null,
  created_at timestamptz not null default now()
);

create index if not exists idx_enquiries_branch_created
  on public.enquiries (branch_slug, created_at desc);

-- -----------------------------------------------------------------------------
-- 5. Updated-at triggers
-- -----------------------------------------------------------------------------
create or replace function public.handle_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_branches_updated_at on public.branches;
create trigger trg_branches_updated_at
  before update on public.branches
  for each row execute function public.handle_updated_at();

drop trigger if exists trg_gallery_events_updated_at on public.gallery_events;
create trigger trg_gallery_events_updated_at
  before update on public.gallery_events
  for each row execute function public.handle_updated_at();

-- -----------------------------------------------------------------------------
-- 6. Helper: check admin role claim or membership
--    Assign {"app_metadata": {"role": "admin"}} in Supabase Auth Users
--    (or restrict to trusted staff emails during Sprint 2 multi-user setup).
-- -----------------------------------------------------------------------------
create or replace function public.is_school_admin()
returns boolean
language sql
stable
as $$
  select coalesce((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin', false)
    or coalesce((auth.jwt() -> 'app_metadata' ->> 'role') = 'editor', false);
$$;

-- -----------------------------------------------------------------------------
-- 7. Row Level Security (RLS)
-- -----------------------------------------------------------------------------
alter table public.branches enable row level security;
alter table public.gallery_events enable row level security;
alter table public.gallery_photos enable row level security;
alter table public.enquiries enable row level security;

-- branches: public read active branches; admins manage
create policy "Public read active branches"
  on public.branches for select
  using (is_active = true);

create policy "Admins manage branches"
  on public.branches for all
  using (public.is_school_admin())
  with check (public.is_school_admin());

-- gallery_events: public read published; admins full CRUD
create policy "Public read published gallery events"
  on public.gallery_events for select
  using (is_published = true);

create policy "Admins manage gallery events"
  on public.gallery_events for all
  using (public.is_school_admin())
  with check (public.is_school_admin());

-- gallery_photos: public read photos belonging to published events; admins full CRUD
create policy "Public read photos of published events"
  on public.gallery_photos for select
  using (
    exists (
      select 1 from public.gallery_events e
      where e.id = gallery_photos.event_id
        and e.is_published = true
    )
  );

create policy "Admins manage gallery photos"
  on public.gallery_photos for all
  using (public.is_school_admin())
  with check (public.is_school_admin());

-- enquiries: public INSERT allowed (or via service_role API route); SELECT/UPDATE/DELETE admin only
create policy "Allow enquiry submission"
  on public.enquiries for insert
  with check (true);

create policy "Admins read enquiries"
  on public.enquiries for select
  using (public.is_school_admin());

create policy "Admins update enquiries"
  on public.enquiries for update
  using (public.is_school_admin())
  with check (public.is_school_admin());

create policy "Admins delete enquiries"
  on public.enquiries for delete
  using (public.is_school_admin());

-- -----------------------------------------------------------------------------
-- 8. Storage bucket: school-media (public read, admin-only write/delete)
--    Path convention: {branch_slug}/{academic_year}/{event_slug}/{file}.webp
-- -----------------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'school-media',
  'school-media',
  true,
  5242880, -- 5 MB hard cap (browser compresses to WebP well under 400 KB)
  array['image/webp', 'image/jpeg', 'image/png']
)
on conflict (id) do nothing;

create policy "Public read school media"
  on storage.objects for select
  using (bucket_id = 'school-media');

create policy "Admins upload school media"
  on storage.objects for insert
  with check (bucket_id = 'school-media' and public.is_school_admin());

create policy "Admins update school media"
  on storage.objects for update
  using (bucket_id = 'school-media' and public.is_school_admin())
  with check (bucket_id = 'school-media' and public.is_school_admin());

create policy "Admins delete school media"
  on storage.objects for delete
  using (bucket_id = 'school-media' and public.is_school_admin());
