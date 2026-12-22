# Content & Data Verification Checklist — Vidya Educational Society

Use this handover checklist to collect every verified detail before swapping `src/config/branches.ts` and `src/config/site.ts` to production. **No unverified placeholders have been invented in the codebase.**

---

## 1. Production Domains (6 Total)
- [ ] **Central Society** (`Vidya Educational Society`) domain (e.g., `vidyaeducationalsociety.org`)
- [ ] **Krishna Nagar** branch domain
- [ ] **Venkatagiri** branch domain
- [ ] **NBT Nagar** branch domain
- [ ] **VV Nagar / Gayatri Nagar** branch domain
- [ ] **Kondapur** branch domain

## 2. Establishment Years (`estYear`)
- [x] **Vidya Educational Society**: `1990` (confirmed)
- [x] **Krishna Nagar Campus**: `1990` (confirmed)
- [ ] **Venkatagiri Campus**: confirm exact year *(currently `null` — badge hidden)*
- [ ] **NBT Nagar Campus**: confirm exact year *(currently `null` — badge hidden)*
- [ ] **VV Nagar / Gayatri Nagar Campus**: confirm exact year *(currently `null` — badge hidden)*
- [ ] **Kondapur Campus**: confirm exact year *(currently `null` — badge hidden)*

## 3. Society & Leadership Profiles
- [ ] **Founder's full name, official title, short biography, and verified portrait** (JPG/PNG/WebP, ≥ 800px wide)
- [ ] **Principal name, title, welcome message, and portrait** for each of the 5 campuses:
  - [ ] Krishna Nagar
  - [ ] Venkatagiri
  - [ ] NBT Nagar
  - [ ] VV Nagar / Gayatri Nagar
  - [ ] Kondapur
- [ ] Society head-office address, central phone, central email, and official social profile URLs (Facebook, Instagram, YouTube, LinkedIn)

## 4. Per-Branch Verified NAP, Hours & Maps
For **each** of the 5 campuses (`krishnanagar`, `venkatagiri`, `nbtnagar`, `gayatrinagar`, `kondapur`):
- [ ] Official full street address (with landmark & PIN code)
- [ ] Verified admissions phone number (with `+91`)
- [ ] Verified WhatsApp Business number (if enabled)
- [ ] Official campus email address
- [ ] Exact school timings & office visiting hours
- [ ] Verified Google Maps **Share URL** (`directionsUrl`) and **Embed `iframe` URL** (`mapEmbedUrl`)

## 5. Academic & Admissions Policy Confirmation
- [ ] Confirm official **Nursery / LKG / UKG / Class 1** age cut-off date *(currently marked provisional `June 1` in `src/config/site.ts`)*
- [x] TS SSC Class 10 Board eligibility norm: `14 completed years as of August 31` (confirmed)
- [ ] Confirm any additional required admission documents or uniform/transport FAQs per campus
- [ ] Approved list of **parent/student testimonials** (with permission to publish name/class)
- [ ] Verified **TS SSC toppers, sports medals, and academic honors** per campus (`AY 2026-27` and prior years)
- [ ] Active **job openings** for the Careers section

## 6. Campus Photography (10–15 High-Res Photos per Campus)
Upload directly via `/admin/gallery` (auto-compressed in-browser to **1600px full WebP** + **500px mobile thumbnail WebP**):
- [ ] **Krishna Nagar** — 10–15 photos (exterior, classrooms, labs, library, ground, recent events)
- [ ] **Venkatagiri** — 10–15 photos
- [ ] **NBT Nagar** — 10–15 photos
- [ ] **VV Nagar / Gayatri Nagar** — 10–15 photos
- [ ] **Kondapur** — 10–15 photos

## 7. Staff Accounts for Supabase RBAC
- [ ] List of **`super_admin`** emails (full access to all 5 branches + `show_on_central` + central notices)
- [ ] List of **`branch_admin`** emails mapped to each campus `branch_slug`
