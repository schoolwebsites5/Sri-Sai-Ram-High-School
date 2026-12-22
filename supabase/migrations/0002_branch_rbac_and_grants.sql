-- =============================================================================
-- Sri Sai Ram High School & Vidya Educational Society
-- Migration 0002: Branch-Scoped RBAC, Explicit Minimal Grants, Dual-Size WebP,
--                 Notices & Achievements Tables, and Storage Folder Ownership
-- =============================================================================
-- Roles stored STRICTLY in server-managed Auth `app_metadata` (NEVER user_metadata):
--   1. Super Admin:   {"role": "super_admin"}
--        -> Full CRUD across all 5 branches, toggle `show_on_central`, read enquiries
--   2. Branch Admin:  {"role": "branch_admin", "branch_slug": "krishnanagar"}
--        -> Scoped STRICTLY to their own branch across tables + Storage uploads/deletes
--        -> CANNOT toggle `show_on_central` or reassign `branch_id`
-- =============================================================================

-- -----------------------------------------------------------------------------
-- 1. Schema Upgrades (Sprint 2 + Dual-Size WebP + show_on_central)
-- -----------------------------------------------------------------------------
alter table public.gallery_events
  add column if not exists show_on_central boolean not null default false;

-- Backfill from legacy `is_featured_central` column once if present
do $$
begin
  if exists (
    select 1 from information_schema.columns
    where table_schema = 'public'
      and table_name = 'gallery_events'
      and column_name = 'is_featured_central'
  ) then
    execute 'update public.gallery_events set show_on_central = is_featured_central where show_on_central = false and is_featured_central = true';
  end if;
end $$;

alter table public.gallery_photos
  add column if not exists thumbnail_path text null,
  add column if not exists thumbnail_url text null,
  add column if not exists thumb_size_bytes integer null;

create index if not exists idx_gallery_events_show_on_central
  on public.gallery_events (show_on_central, event_date desc)
  where is_published = true;

-- Notices table (branch_id NULL = Vidya Educational Society central circular)
create table if not exists public.notices (
  id uuid primary key default gen_random_uuid(),
  branch_id uuid null references public.branches(id) on delete cascade,
  title text not null,
  category text not null default 'Circular'
    check (category in ('Admissions', 'Academic', 'Circular', 'Holiday')),
  summary text not null,
  attachment_url text null,
  published_date date not null default current_date,
  expires_at date null,
  is_published boolean not null default true,
  created_by uuid null references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_notices_branch_date
  on public.notices (branch_id, published_date desc)
  where is_published = true;

-- Achievements table (year-filtered SSC toppers, sports, olympiad, cultural)
create table if not exists public.achievements (
  id uuid primary key default gen_random_uuid(),
  branch_id uuid not null references public.branches(id) on delete cascade,
  academic_year text not null,          -- e.g. '2026-27'
  category text not null
    check (category in ('TS SSC', 'Sports', 'Olympiad', 'Cultural')),
  title text not null,
  subtitle text not null,
  student_or_team text null,
  date_label text not null,
  is_published boolean not null default true,
  created_by uuid null references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_achievements_branch_year
  on public.achievements (branch_id, academic_year desc, category)
  where is_published = true;

drop trigger if exists trg_notices_updated_at on public.notices;
create trigger trg_notices_updated_at
  before update on public.notices
  for each row execute function public.handle_updated_at();

drop trigger if exists trg_achievements_updated_at on public.achievements;
create trigger trg_achievements_updated_at
  before update on public.achievements
  for each row execute function public.handle_updated_at();

-- -----------------------------------------------------------------------------
-- 2. Strict Server-Controlled Role Helpers (app_metadata ONLY)
-- -----------------------------------------------------------------------------
create or replace function public.app_role()
returns text
language sql
stable
as $$
  select nullif(auth.jwt() -> 'app_metadata' ->> 'role', '');
$$;

create or replace function public.auth_branch_slug()
returns text
language sql
stable
as $$
  select nullif(auth.jwt() -> 'app_metadata' ->> 'branch_slug', '');
$$;

create or replace function public.is_super_admin()
returns boolean
language sql
stable
as $$
  select public.app_role() = 'super_admin';
$$;

create or replace function public.is_branch_admin()
returns boolean
language sql
stable
as $$
  select public.app_role() = 'branch_admin'
     and public.auth_branch_slug() is not null;
$$;

create or replace function public.is_school_admin()
returns boolean
language sql
stable
as $$
  select public.is_super_admin() or public.is_branch_admin();
$$;

create or replace function public.can_manage_branch_id(target_branch_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select case
    when public.is_super_admin() then true
    when public.is_branch_admin() and target_branch_id is not null then
      exists (
        select 1 from public.branches b
        where b.id = target_branch_id
          and b.slug = public.auth_branch_slug()
      )
    else false
  end;
$$;

create or replace function public.can_manage_branch_slug(target_slug text)
returns boolean
language sql
stable
as $$
  select case
    when public.is_super_admin() then true
    when public.is_branch_admin() and target_slug is not null then
      target_slug = public.auth_branch_slug()
    else false
  end;
$$;

-- Guard trigger: prevent branch_admin from escalating `show_on_central` or moving events
create or replace function public.guard_gallery_event_privileges()
returns trigger
language plpgsql
as $$
begin
  -- Allow privileged SQL editor / secret key operations where JWT role is absent
  if auth.jwt() is null or coalesce(auth.role(), '') = 'service_role' then
    return new;
  end if;

  if not public.is_super_admin() then
    if tg_op = 'INSERT' then
      new.show_on_central := false;
      new.is_featured_central := false;
    elsif tg_op = 'UPDATE' then
      if new.show_on_central is distinct from old.show_on_central then
        raise exception 'Only super_admin may toggle show_on_central.';
      end if;
      if new.branch_id is distinct from old.branch_id then
        raise exception 'Only super_admin may reassign an event to another branch.';
      end if;
      new.is_featured_central := old.is_featured_central;
    end if;
  else
    -- Keep legacy boolean mirrored cleanly when super_admin updates show_on_central
    new.is_featured_central := new.show_on_central;
  end if;

  return new;
end;
$$;

drop trigger if exists trg_guard_gallery_event_privileges on public.gallery_events;
create trigger trg_guard_gallery_event_privileges
  before insert or update on public.gallery_events
  for each row execute function public.guard_gallery_event_privileges();

-- -----------------------------------------------------------------------------
-- 3. Drop Legacy Global-Only Policies
-- -----------------------------------------------------------------------------
drop policy if exists "Admins manage branches" on public.branches;
drop policy if exists "Public read active branches" on public.branches;

drop policy if exists "Admins manage gallery events" on public.gallery_events;
drop policy if exists "Public read published gallery events" on public.gallery_events;

drop policy if exists "Admins manage gallery photos" on public.gallery_photos;
drop policy if exists "Public read photos of published events" on public.gallery_photos;

drop policy if exists "Allow enquiry submission" on public.enquiries;
drop policy if exists "Admins read enquiries" on public.enquiries;
drop policy if exists "Admins update enquiries" on public.enquiries;
drop policy if exists "Admins delete enquiries" on public.enquiries;

drop policy if exists "Admins upload school media" on storage.objects;
drop policy if exists "Admins update school media" on storage.objects;
drop policy if exists "Admins delete school media" on storage.objects;
drop policy if exists "Public read school media" on storage.objects;

-- -----------------------------------------------------------------------------
-- 4. Enable RLS & Apply Branch-Scoped Policies
-- -----------------------------------------------------------------------------
alter table public.branches enable row level security;
alter table public.gallery_events enable row level security;
alter table public.gallery_photos enable row level security;
alter table public.notices enable row level security;
alter table public.achievements enable row level security;
alter table public.enquiries enable row level security;

-- branches
create policy "Public read active branches"
  on public.branches for select
  to anon, authenticated
  using (is_active = true);

create policy "Super admin manage branches"
  on public.branches for all
  to authenticated
  using (public.is_super_admin())
  with check (public.is_super_admin());

create policy "Branch admin update own branch"
  on public.branches for update
  to authenticated
  using (public.can_manage_branch_slug(slug))
  with check (public.can_manage_branch_slug(slug));

-- gallery_events
create policy "Public read published gallery events"
  on public.gallery_events for select
  to anon, authenticated
  using (is_published = true);

create policy "Admins read own or all gallery events"
  on public.gallery_events for select
  to authenticated
  using (public.can_manage_branch_id(branch_id));

create policy "Admins insert own or all gallery events"
  on public.gallery_events for insert
  to authenticated
  with check (
    public.can_manage_branch_id(branch_id)
    and (public.is_super_admin() or show_on_central = false)
  );

create policy "Admins update own or all gallery events"
  on public.gallery_events for update
  to authenticated
  using (public.can_manage_branch_id(branch_id))
  with check (public.can_manage_branch_id(branch_id));

create policy "Admins delete own or all gallery events"
  on public.gallery_events for delete
  to authenticated
  using (public.can_manage_branch_id(branch_id));

-- gallery_photos
create policy "Public read photos of published events"
  on public.gallery_photos for select
  to anon, authenticated
  using (
    exists (
      select 1 from public.gallery_events e
      where e.id = gallery_photos.event_id
        and e.is_published = true
    )
  );

create policy "Admins manage photos of scoped events"
  on public.gallery_photos for all
  to authenticated
  using (
    exists (
      select 1 from public.gallery_events e
      where e.id = gallery_photos.event_id
        and public.can_manage_branch_id(e.branch_id)
    )
  )
  with check (
    exists (
      select 1 from public.gallery_events e
      where e.id = gallery_photos.event_id
        and public.can_manage_branch_id(e.branch_id)
    )
  );

-- notices (branch_id NULL = central notice, super_admin only)
create policy "Public read published notices"
  on public.notices for select
  to anon, authenticated
  using (is_published = true);

create policy "Admins manage scoped notices"
  on public.notices for all
  to authenticated
  using (
    (branch_id is null and public.is_super_admin())
    or (branch_id is not null and public.can_manage_branch_id(branch_id))
  )
  with check (
    (branch_id is null and public.is_super_admin())
    or (branch_id is not null and public.can_manage_branch_id(branch_id))
  );

-- achievements
create policy "Public read published achievements"
  on public.achievements for select
  to anon, authenticated
  using (is_published = true);

create policy "Admins manage scoped achievements"
  on public.achievements for all
  to authenticated
  using (public.can_manage_branch_id(branch_id))
  with check (public.can_manage_branch_id(branch_id));

-- enquiries: ZERO SELECT access for anon!
-- Inserts happen via Next.js `/api/enquiries` (validated + honeypot + rate-limited)
-- or direct anon INSERT with zero readback permission.
create policy "Allow public enquiry insert"
  on public.enquiries for insert
  to anon, authenticated
  with check (true);

create policy "Admins read scoped enquiries"
  on public.enquiries for select
  to authenticated
  using (
    public.is_super_admin()
    or (public.is_branch_admin() and branch_slug = public.auth_branch_slug())
  );

create policy "Admins update scoped enquiries"
  on public.enquiries for update
  to authenticated
  using (
    public.is_super_admin()
    or (public.is_branch_admin() and branch_slug = public.auth_branch_slug())
  )
  with check (
    public.is_super_admin()
    or (public.is_branch_admin() and branch_slug = public.auth_branch_slug())
  );

create policy "Super admin delete enquiries"
  on public.enquiries for delete
  to authenticated
  using (public.is_super_admin());

-- -----------------------------------------------------------------------------
-- 5. Explicit REVOKE ALL + Minimal GRANT Statements on Every Exposed Table
-- -----------------------------------------------------------------------------
revoke all on public.branches from anon, authenticated;
revoke all on public.gallery_events from anon, authenticated;
revoke all on public.gallery_photos from anon, authenticated;
revoke all on public.notices from anon, authenticated;
revoke all on public.achievements from anon, authenticated;
revoke all on public.enquiries from anon, authenticated;

-- anon: SELECT ONLY on public content tables; INSERT ONLY on enquiries (ZERO SELECT!)
grant select on public.branches to anon;
grant select on public.gallery_events to anon;
grant select on public.gallery_photos to anon;
grant select on public.notices to anon;
grant select on public.achievements to anon;
grant insert on public.enquiries to anon;

-- authenticated: minimal DML, always gated by branch-scoped RLS above
grant select, update on public.branches to authenticated;
grant select, insert, update, delete on public.gallery_events to authenticated;
grant select, insert, update, delete on public.gallery_photos to authenticated;
grant select, insert, update, delete on public.notices to authenticated;
grant select, insert, update, delete on public.achievements to authenticated;
grant select, insert, update, delete on public.enquiries to authenticated;

-- -----------------------------------------------------------------------------
-- 6. Storage Bucket RLS: Folder-Ownership Scoping for `school-media`
--    Path convention: {branch-slug}/{academic-year}/{event-slug}/{file}.webp
-- -----------------------------------------------------------------------------
create policy "Public read school media"
  on storage.objects for select
  to anon, authenticated
  using (bucket_id = 'school-media');

create policy "Admins upload scoped school media"
  on storage.objects for insert
  to authenticated
  with check (
    bucket_id = 'school-media'
    and (
      public.is_super_admin()
      or (
        public.is_branch_admin()
        and (storage.foldername(name))[1] = public.auth_branch_slug()
      )
    )
  );

create policy "Admins update scoped school media"
  on storage.objects for update
  to authenticated
  using (
    bucket_id = 'school-media'
    and (
      public.is_super_admin()
      or (
        public.is_branch_admin()
        and (storage.foldername(name))[1] = public.auth_branch_slug()
      )
    )
  )
  with check (
    bucket_id = 'school-media'
    and (
      public.is_super_admin()
      or (
        public.is_branch_admin()
        and (storage.foldername(name))[1] = public.auth_branch_slug()
      )
    )
  );

create policy "Admins delete scoped school media"
  on storage.objects for delete
  to authenticated
  using (
    bucket_id = 'school-media'
    and (
      public.is_super_admin()
      or (
        public.is_branch_admin()
        and (storage.foldername(name))[1] = public.auth_branch_slug()
      )
    )
  );
