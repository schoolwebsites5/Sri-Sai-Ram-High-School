-- =============================================================================
-- Migration 0003: Rename flagship branch slug/label from yousufguda -> krishnanagar
-- Run this once on existing databases where 0001 & 0002 were already applied.
-- =============================================================================

update public.branches
set
  slug = 'krishnanagar',
  display_name = 'Krishna Nagar',
  locality = 'Krishna Nagar, Hyderabad',
  domain = 'krishnanagar.localhost:3000'
where slug = 'yousufguda';

update public.enquiries
set
  branch_slug = 'krishnanagar',
  branch_name = 'Sri Sai Ram High School — Krishna Nagar'
where branch_slug = 'yousufguda';

-- Update testing accounts' app_metadata roles (idempotent)
update auth.users
set raw_app_meta_data = coalesce(raw_app_meta_data, '{}'::jsonb)
  || '{"role": "super_admin"}'::jsonb
where email = 'superadmin@sairamhighschool.com';

update auth.users
set raw_app_meta_data = coalesce(raw_app_meta_data, '{}'::jsonb)
  || '{"role": "branch_admin", "branch_slug": "krishnanagar"}'::jsonb
where email = 'krishnanagar.admin@sairamhighschool.com';
