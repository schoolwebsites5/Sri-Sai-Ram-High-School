-- =============================================================================
-- Migration 0004: Fixed Website Photo Slots (`site_photos`)
-- Lets staff replace every "Photo Slot" on Central & Branch pages directly
-- from `/admin/photos` without touching code.
-- =============================================================================

create table if not exists public.site_photos (
  id uuid primary key default gen_random_uuid(),
  scope text not null,                  -- 'central' or branch slug (krishnanagar, venkatagiri, ...)
  slot_key text not null,               -- e.g. 'hero_exterior', 'facility_classrooms', 'principal_portrait'
  storage_path text not null,
  public_url text not null,
  thumbnail_path text null,
  thumbnail_url text null,
  alt_text text not null default '',
  updated_by uuid null references auth.users(id) on delete set null,
  updated_at timestamptz not null default now(),
  unique (scope, slot_key)
);

create index if not exists idx_site_photos_scope
  on public.site_photos (scope);

drop trigger if exists trg_site_photos_updated_at on public.site_photos;
create trigger trg_site_photos_updated_at
  before update on public.site_photos
  for each row execute function public.handle_updated_at();

alter table public.site_photos enable row level security;

drop policy if exists "Public read site photos" on public.site_photos;
create policy "Public read site photos"
  on public.site_photos for select
  to anon, authenticated
  using (true);

drop policy if exists "Super admin manage all site photos" on public.site_photos;
create policy "Super admin manage all site photos"
  on public.site_photos for all
  to authenticated
  using (public.is_super_admin())
  with check (public.is_super_admin());

drop policy if exists "Branch admin manage own branch site photos" on public.site_photos;
create policy "Branch admin manage own branch site photos"
  on public.site_photos for all
  to authenticated
  using (public.is_branch_admin() and scope = public.auth_branch_slug())
  with check (public.is_branch_admin() and scope = public.auth_branch_slug());

revoke all on public.site_photos from anon, authenticated;
grant select on public.site_photos to anon;
grant select, insert, update, delete on public.site_photos to authenticated;
