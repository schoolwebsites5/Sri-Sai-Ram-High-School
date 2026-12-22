# Sri Sai Ram High School & Vidya Educational Society — Design & UX Reference

> **Purpose:** Structural, UX, navigation, mobile-usability, and parent-trust benchmark compiled from live desktop (`1440×900`) and mobile (`390×844`) inspections of Pallavi Group websites. **No text, logos, colors, photos, or branding are copied.** This document defines the layout blueprint, gallery architecture, and distinct Sri Sai Ram design system prior to writing any application code.

---

## Live Audit Summary

| Site / Page | Status | Redirects / Notes | Nav & Controls Observed |
| :--- | :--- | :--- | :--- |
| `https://pallavimodelschools.org/` (Central) | Live (`200 OK`) | No redirect. Active group hub. | 5 top-level items (3 dropdowns, 9 sub-items). **0** sticky/floating CTAs on desktop or mobile. |
| `https://pmsbowenpally.com/` (Secondary Branch) | Live (`200 OK`) | No redirect. Shares the exact same agency template as Alwal. | Utility bar + 5-item nav + right-edge floating `Enquiry`/`Apply Now` stack + auto-open modal (~2s delay). |
| `https://pmsalwal.com/` (Branch Home) | Live (`200 OK`) | No redirect. Primary branch reference. | Utility bar (`ERP Login \| Careers \| Contact Us` + ticker + social) + 5-item nav + right-edge vertical tabs. |
| `https://pmsalwal.com/about-us` | Live (`200 OK`) | Nav/footer link `aboutus.php` → `/about-us`. Body mixes `about-us.php`. | Same shared chrome; leadership switches from desktop tabs to horizontal card slider on mobile. |
| `https://pmsalwal.com/admissions` | Live (`200 OK`) | Nav/footer link `admissions.php` → `/admissions`. | Same shared chrome; 4 modal-trigger summary cards + curriculum + facilities + inline visit form + FAQs. |
| `https://pmsalwal.com/gallery` | Live (`200 OK`) | Footer `gallery-backup.php` ("Old Links") loops back to `/gallery`. | 3 filter dropdowns + 106-row plain HTML table linking out to Google Photos. No thumbnails or lightbox. |
| `https://pmsalwal.com/achievements` | Live (`200 OK`) | Linked via `Life @ Pallavi` → `Student Achievements`; **omitted from `/sitemap.xml`**. | 2 filter dropdowns + 25-row plain HTML table linking out to Drive/Google Photos. Sports-only rows. |

### Strong Layout & Parent-Trust Patterns Worth Adopting (Conceptually)
- **Lean 5-item top navigation** keeps header scannable on desktop and prevents wrapping.
- **Hero bottom stepper bar** (observed on `pallavimodelschools.org`): named slide indicators + circular prev/next buttons make multi-slide announcements easy to browse without guessing dot meanings.
- **Interactive split campus selector** (central site): filter tabs + numbered directory list on the left paired with a bold campus preview card and `Visit Website ↗` CTA on the right.
- **Structured admissions trust stack** (branch sites): quick-glance cards for Admission Overview, Age Criteria, Document Checklist, and How to Apply, followed by curriculum stages, facilities, parent/student voices, visit form, and local FAQs.
- **Tabbed leadership & Principal profile**: keeps long bios compact while surfacing authority quickly on desktop and mobile.
- **Public disclosures & notices**: easy-to-find official PDFs, notices, and campus contact/map details reassure parents evaluating compliance.

---

## UX & Bugs We Must NOT Copy

Every item below was observed directly during live inspection:

1. **Plain HTML Tables Instead of a Visual Gallery/Archive** (`pmsalwal.com/gallery`, `/achievements`)
   - Both pages render text-only 4-column tables (`106` gallery rows, `25` achievement rows) with `View` buttons that bounce parents off-site to `photos.app.goo.gl` / `drive.google.com`. No cover photos, photo counts, album grids, or lightbox.
   - `/gallery` subtitle promises *"images and videos"*, yet the `Type` dropdown only offers `image`.
   - `Month` dropdown starts **disabled** until an Academic Year is chosen, creating a dead initial filter control.
   - `"Old Links"` (`gallery-backup.php`) redirects straight back to `/gallery` (loop).
   - `/achievements` offers only `2025–26` and all 25 rows are `Sports`; choosing `Academic` or `Extra Activities` produces an empty *"No achievements found"* state.
2. **Broken Mobile Tables & Floating Tab Collisions** (`pmsalwal.com` at `390×844` & `1440×900`)
   - Floating right-edge `Enquiry` + `Apply Now` vertical tabs collide with hero text/arrows, cover the right edge of table `View` buttons on desktop, and stamp over the footer tagline on mobile.
   - On `390×844`, 4-column tables clip the `View` column completely off-screen.
   - `pmsalwal.com` hides footer `Quick Links` completely on mobile (`display: none`).
   - `pallavimodelschools.org` mobile `#navBackdrop.active` covers the toggle button, and footer links clip (`"Franchise Tea..."`).
3. **Aggressive Auto-Opening Modal Without Branch Identity** (`pmsalwal.com`, `pmsbowenpally.com`)
   - Enquiry modal auto-fires ~2 seconds after load, blocking hero content before parents read anything.
   - Modal contains **zero branch name or branch selector**, creating high risk of misrouted leads across a multi-branch network.
   - Blank dark Turnstile container leaves `Submit` disabled when widget loading fails.
4. **Double Dropdown Arrows on `<select>` Elements** (`pmsalwal.com`, `pmsbowenpally.com`)
   - Custom CSS chevron `⌄` is layered alongside the native browser `▼` arrow on every `<select>` (phone country code, grade selector, gallery/achievement filters). Must use `appearance: none` with a single custom chevron.
5. **Contradictory Age Eligibility & Stale Year Copy** (`pmsalwal.com`)
   - The `Age Criteria` modal contradicts itself inside the same bullet for Nursery, LKG, and UKG (stating both *"March 31"* and *"30th September"* cutoffs in the same paragraph).
   - Year references drift across sections: hero/ticker/modal cite `2027-28`, `/gallery` lists `2025-26` & `2026-27`, `/achievements` stops at `2025–26`, Mandatory Disclosure PDFs remain `2024-25`/`2025-2026`, and footers disagree (`© Copyrights 2025` central vs `2026` branch).
6. **AI / Template Meta-Copy Leak & Typos**
   - `pmsalwal.com/admissions` displays third-person template copy on a live card: *"The admissions page currently highlights transport, sports, academics and labs."*
   - Event titles & bios contain visible typos (`"NATIONA SPORTS DAY"`, `"GANDPARENTS DAY"`, `"DANDDIYA NIGHT"`, `"About US"`, `"DIrector"`, `"Jamila Milia University"`).
7. **404 Assets, Cropped Hero Banners, Console Errors & Dead Links**
   - `pmsalwal.com/admissions` returns **5 HTTP 404** assets, leaving **3 completely blank placeholder cards** in the Facilities carousel; `/about-us` and `/achievements` log a double-path 404 (`assets/css/assets/images/...`).
   - `pmsalwal.com` desktop hero banner artwork clips copy on both left and right viewport edges.
   - `pmsalwal.com` & `pmsbowenpally.com` throw **4–7 uncaught JS TypeErrors** per page; `pallavimodelschools.org` renders `0+` / `0%` counters before JS animation runs and leaves footer social links pointing to `#`.
   - Mixed `.php` and clean URLs across nav/body/footer; Boduppal link uses `http://`.

### Captured Reference Screenshots (External Sandbox Archive)
Kept outside the project folder so no third-party visuals enter the repository:
`C:\Users\Shiva\.gemini\antigravity\brain\ed1cd266-6c7f-4a2a-938b-21d6a0c0a049\browser_sandbox\screenshots\`

- **Central (`pallavimodelschools.org`)**: `step_2_shot_1.png` (desktop hero), `step_2_shot_2.png` (mid-page), `step_2_shot_3.png` (campus selector + footer), `step_6_shot_2.png` (mobile hero), `step_6_shot_3.png` (mobile drawer), `step_10_shot_1.png` (mobile mid-page), `step_10_shot_2.png` (mobile clipped footer).
- **Secondary Branch (`pmsbowenpally.com`)**: `step_57_shot_1_bowenpally_desktop_hero.png` (auto-open modal + double arrows + missing branch name).
- **Branch Home (`pmsalwal.com/`)**: `step_26_shot_1.png` (desktop clipped hero), `step_28_shot_1.png` (mid-page), `step_28_shot_2.png` (lower/FAQs/visit), `step_28_shot_3.png` (desktop footer), `step_24_shot_1.png` (mobile hero), `step_24_shot_2.png` (mobile mid), `step_24_shot_3.png` (mobile footer overlap).
- **About Us**: `step_41_shot_1_about_desktop_hero.png`, `step_41_shot_2_about_desktop_mid.png`, `step_41_shot_3_about_desktop_footer.png`, `step_43_shot_1_about_mobile_hero.png`, `step_43_shot_2_about_mobile_footer.png`.
- **Admissions**: `step_45_shot_1_admissions_desktop_hero.png`, `step_45.png` (3 blank 404 facility cards), `step_47_shot_1_admissions_desktop_footer.png`, `step_47_shot_2_admissions_mobile_hero.png`, `step_47_shot_3_admissions_mobile_footer.png`.
- **Gallery**: `step_51_shot_1_gallery_desktop_hero.png`, `step_51_shot_2_gallery_desktop_mid.png` (double arrows + table + overlap), `step_51_shot_3_gallery_desktop_footer.png`, `step_51_shot_4_gallery_mobile_hero.png`, `step_51_shot_5_gallery_mobile_mid.png` (clipped `View` column).
- **Achievements**: `step_55_shot_1_achievements_desktop_hero.png`, `step_55_shot_2_achievements_desktop_mid.png`, `step_55_shot_3_achievements_desktop_footer.png`, `step_55_shot_4_achievements_mobile_hero.png`, `step_55_shot_5_achievements_mobile_mid.png`.

---

## 1. Central Website Blueprint — Vidya Educational Society

**Goal:** Establish 35+ years of institutional trust across all 5 Hyderabad campuses and route parents seamlessly to the right dedicated branch domain.

- **Navigation (5 top-level items + 1 CTA):** `About Society` · `Our Branches` · `Highlights` · `Notices & Careers` · `Contact` + `Admissions Open {activeAdmissionYear}` pill button. Mobile drawer keeps close `×` cleanly above backdrop (`z-index`).
- **Sticky Behavior:** Subtle top header only on desktop (zero side-edge floating tabs). On mobile, a compact single-row bottom bar with `Call` / `Branches` / `Enquire` (padding reserved above footer).

### Top-to-Bottom Section Rhythm
1. **Editorial Hero:** Full-bleed responsive image framed with CSS safe zones (never text-baked images that crop on resize). Headline + `Est. 1990 · Vidya Educational Society` badge + dual CTAs (`Explore Our 5 Campuses` primary teal, `Admission Enquiry` outline). Clean bottom tab-stepper for 3–4 curated highlights (Admissions Open, Annual Day / Sports, SSC Board Distinctions).
2. **Founding Legacy Strip (Since 1990):** Concise editorial timeline/narrative + static-rendered KPI counters (`35+ Years`, `5 Campuses`, `SSC Curriculum`, `Students & Alumni` — real numbers in HTML, never `0+`).
3. **Shared Founder Bio:** Split asymmetric layout — portrait with warm heritage-gold framing accent on the left; founder's philosophy, educational vision, and concise credentials on the right.
4. **Interactive 5-Branch Switcher & Cards:**
   - Desktop: Left numbered selector (`01`–`05`: Krishna Nagar, Venkatagiri, NBT Nagar, VV Nagar / Gayatri Nagar, Kondapur) with `Est.` year + locality pill; Right live preview card showing campus photo, address snippet, phone, classes offered, and **`Visit Campus Website ↗`** (links directly to that branch's dedicated domain).
   - Mobile: Clean stacked/swipeable 5-card grid with `Visit Site`, `Call`, and `Directions` actions on every card.
5. **Combined Highlights Gallery:** Curated 6–8 cross-branch event album cards linking to each branch's album or central `/highlights` gallery (see Gallery Spec below).
6. **Central Notices & Careers:** Two-column panel — left: dated official notices/circulars (admissions dates, holiday/academic circulars, fee/disclosure PDFs pulled from active year config); right: active teaching & admin openings across campuses with branch tags + simple application trigger.
7. **Footer (Responsive, Never Hidden on Mobile):** Society crest/wordmark, full 5-branch quick links with dedicated domain URLs, collapsible Quick Links accordion on mobile (never `display: none`), society office contact, working social links, and dynamic `© {currentYear} Vidya Educational Society`.

---

## 2. Branch Website Blueprint (Shared Template for 5 Domains)

**Shared across:** Krishna Nagar · Venkatagiri · NBT Nagar · VV Nagar / Gayatri Nagar · Kondapur. Every campus renders from the same codebase driven by a per-branch config + Supabase data scoped by `branch_id`.

- **Utility Bar (Slim, Non-Scrolling Chaos):** Left: `Vidya Educational Society (Est. 1990) ← All Campuses` breadcrumb link; Right: branch phone + email + `Careers`.
- **Main Navbar (5 items + 1 CTA):** `About` · `Academics` · `Admissions` · `Gallery` · `Achievements` + `Enquire Now` CTA (opens **on click only**, never auto-fires on load).
- **Persistent Branch Context:** Every enquiry modal, inline form, and page title dynamically displays **`Sri Sai Ram High School — {branch.displayName}`**.

### Top-to-Bottom Section Rhythm
1. **Dynamic Branch Hero + Est. Year Badge:** Crisp campus photography, eyebrow badge (`Est. {branch.estYear} · {branch.locality}`), clear H1, admission-cycle pill (`Admissions Open {activeAdmissionYear}`), primary CTA (`Enquire for {branch.shortName}`), secondary CTA (`Book Campus Visit`). Zero baked-in text banners.
2. **Notice Board Ticker:** Single-line calm horizontal ticker directly beneath hero with pause-on-hover and click-to-open notice drawer (real dated notices from Supabase — exam schedules, holidays, admissions deadlines).
3. **Why Choose Us:** 4–6 clean editorial icon cards grounded in verified strengths (experienced SSC faculty, student-teacher attention, values-led discipline, safe transport/campus, holistic activities). No generic filler or template meta-copy.
4. **Facilities:** Responsive 3-column desktop / horizontal snap-scroll mobile photo cards (Smart Classrooms, Science & Computer Labs, Library, Playground/Sports, Safe Transport). Every card backed by verified local/Supabase asset with clean aspect-ratio fallback.
5. **Telangana State Board (SSC) Academics:** Clear stage breakdown (`Pre-Primary`, `Primary`, `Middle`, `High School / SSC Class X`) with medium/subjects, assessment approach, and co-curricular integration. No CBSE copy leaks.
6. **Principal's Message:** Portrait + branch-specific welcome message, qualifications, and commitment to parent communication. Distinct visual rhythm from the central founder bio.
7. **Achievements by Academic Year:** Visual podium/highlight cards (student/team photo or crisp medal badge, category pill: `SSC Board` / `Sports` / `Olympiad` / `Cultural`, title, year). Grouped with **Academic Year filter pills** + **Category pills** — hide empty category pills dynamically so parents never hit a dead "No results" screen.
8. **Student & Parent Voices:** Clean 3-column editorial quote cards with real role tags (`Parent of Class VIII`, `SSC Topper 2025`, etc.) and restrained gold quotation accents.
9. **Admissions (Dedicated Section / Page):**
   - Step-by-step flow (`Enquire` → `Campus Tour` → `Document Verification` → `Enrollment`).
   - **Single-source Age Eligibility Table:** One canonical cutoff date (verified per Telangana State Board policy) displayed consistently in both table and FAQs — zero conflicting rules.
   - **Documents Checklist:** Printable/interactive checkbox list (Birth Certificate, TC, Aadhaar, Photos, Previous Report Card, Address Proof).
   - **Inline Enquiry / Visit Form:** Pre-scoped to `{branch.displayName}` with single-chevron accessible `<select>` controls and graceful spam protection fallback (never leaves Submit permanently dead).
10. **Local FAQs:** 6–8 accessible accordions tailored to `{branch.displayName}` (admissions year pulls `{activeAdmissionYear}` dynamically, transport routes, timings, SSC curriculum, age cutoff, fee enquiry process).
11. **Google Map & Campus Contact:** Embedded responsive map pinned to exact branch coordinates, landmark directions, office hours, phone, email, and `Open in Google Maps ↗` link.
12. **Footer + Mobile Sticky Action Bar:**
    - Footer: Brand mark, `Est. {branch.estYear}`, full address, Quick Links (collapsible on mobile), sibling branch cross-links, dynamic copyright.
    - **Mobile Sticky Bottom Bar (`< 768px`, fixed bottom with `pb-safe`):** Equal 4-button action strip — **`Call` · `WhatsApp` · `Directions` · `Enquire`**. Never floats on the middle-right edge; main/footer content reserves matching bottom padding so zero text is ever occluded.

---

## 3. Year → Event Name Gallery Spec (Supabase-Backed)

Replaces the external Google Photos/Drive table pattern with a fast, visual, on-site archive shared across the Central Society site and all 5 Branch sites.

### UX & Filter Rules
- **Default Landing State:** Always loads on **`All / Latest Events`** sorted newest event date first. **Never** show a disabled or empty `Month` dropdown.
- **Hierarchy:** `Academic Year` filter tabs/pills (`All Years`, `2026–27`, `2025–26`, `2024–25`, …) → optional **Event Category** chip (`All`, `Cultural`, `Sports`, `Academics`, `Pre-Primary`, `Celebrations`) → optional **Branch** pill (Central site only; locked to active branch on branch sites).
- **Empty-State Rule:** Filter tabs only render Academic Years and Categories that actually have ≥ 1 published album.
- **Event Album Cards (Responsive Grid: 3-col desktop / 2-col tablet / 1-col mobile):**
  - 16:10 cover image (`loading="lazy"`, crisp WebP/AVIF thumbnail via Supabase Image Transforms or pre-sized variant)
  - Event Name (clean title casing — no ALL-CAPS typos)
  - Formatted Event Date (e.g., `14 Nov 2026`)
  - Photo Count badge (e.g., `24 photos` + video indicator icon if videos exist)
  - Branch badge (shown on Central Society site only)
- **Swipeable Lightbox Viewer:**
  - Clicking an album card opens a full-screen dark navy modal/drawer with keyboard navigation (`←` / `→` / `Esc`), touch swipe left/right on mobile, pinch/zoom-friendly sizing, thumbnail strip, image counter (`3 / 24`), event caption + date, and close button with generous tap target.
  - Deep-linkable via URL query/slug (e.g., `/gallery?album=annual-day-2026`) so parents can share albums directly on WhatsApp.

### Supabase Data Model & Storage Layout
*(Schema blueprint only — no application code yet.)*

| Table | Key Columns | Notes |
| :--- | :--- | :--- |
| `branches` | `id`, `slug`, `display_name`, `est_year`, `domain`, `phone`, `whatsapp`, `email`, `address`, `map_embed_url`, `directions_url`, `is_active` | Powers branch metadata & Central switcher |
| `gallery_albums` | `id`, `branch_id` (FK), `academic_year` (e.g. `2026-27`), `event_name`, `slug`, `category`, `event_date`, `cover_photo_url`, `is_featured_central`, `is_published` | Drives Year → Event cards; `is_featured_central` feeds Society highlights |
| `gallery_media` | `id`, `album_id` (FK), `storage_path`, `media_type` (`image`/`video`), `caption`, `sort_order`, `width`, `height` | Ordered items inside the swipeable lightbox; photo count derived via view/query |

- **Storage Bucket:** `school-media` (public read, RLS-restricted admin uploads) structured as `{branch_slug}/{academic_year}/{album_slug}/{filename}.webp`.
- **Same Pattern for Achievements & Notices:** `achievements` (`branch_id`, `academic_year`, `category`, `title`, `description`, `student_or_team`, `photo_url`, `is_published`) and `notices` (`branch_id` nullable for society-wide, `title`, `body`, `attachment_url`, `published_at`, `expires_at`).

---

## 4. Sri Sai Ram Brand System (Distinct from Pallavi)

Completely distinct visual identity: warm academic navy, heritage gold accents, and crisp modern teal actions — replacing generic emerald/orange school themes.

### Color Palette Tokens
| Role | Token Name | Hex | Usage |
| :--- | :--- | :--- | :--- |
| Primary Brand | `navy-900` | `#0F2342` | Headers, hero overlays, footer surface, high-trust headings |
| Primary Surface Dark | `navy-800` | `#17325B` | Cards on dark bands, active tab states, lightbox chrome |
| Heritage Accent | `gold-500` | `#C89B3C` | Est. badges, founder rule lines, awards, subtle section markers |
| Heritage Soft | `gold-100` | `#F8F1DF` | Highlight pills, notice tags, soft accent surfaces |
| Primary Action (CTA) | `teal-600` | `#0D7A7E` | `Enquire Now`, `Visit Website`, form submit, active filter pills |
| CTA Hover | `teal-700` | `#095F63` | Button hover/pressed states (`≥ 4.5:1` contrast with white text) |
| Page Background | `canvas` | `#FAF9F6` | Crisp warm off-white main canvas (easy on eyes, editorial feel) |
| Card Surface | `surface` | `#FFFFFF` | Cards, forms, album tiles, tables with `1px solid #E6E8EC` borders |
| Primary Text | `ink-900` | `#182230` | Body copy and headings on light surfaces |
| Secondary Text | `ink-600` | `#526071` | Captions, metadata, dates, helper copy |
| Borders / Dividers | `border-subtle` | `#E6E8EC` | Card hairlines, accordion separators, inputs |
| Semantic WhatsApp | `wa-600` | `#1A8F4A` | Used **only** for the mobile sticky WhatsApp icon/button |

### Typography
- **Display / Headings:** **`Plus Jakarta Sans`** (`600`, `700`, `800`) — tight tracking (`-0.02em` on H1/H2), warm geometric authority without looking stiff.
- **Body / UI:** **`Inter`** (`400`, `500`, `600`) — crisp legibility for age tables, notices, FAQs, and form labels; `tabular-nums` for dates, phone numbers, and counters.
- **Scale:** H1 `clamp(2rem, 4vw, 3.25rem)` · H2 `clamp(1.5rem, 2.8vw, 2.25rem)` · Body `1rem` (`line-height: 1.65`) · UI Meta `0.875rem` · Badges `0.75rem` uppercase tracked `0.06em`.

### Editorial Spacing & UI Craft Rules
- **Container & Rhythm:** Max width `1200px` (`px-5` mobile, `px-8` desktop); generous vertical section padding (`64px` mobile, `96px` desktop); alternating `canvas` (`#FAF9F6`), `surface` (`#FFFFFF`), and occasional `navy-900` spotlight bands.
- **Cards & Controls:** `12px`–`16px` border radius, hairline borders + subtle soft shadow only on hover. Single custom chevron on all `<select>` elements (`appearance: none`).
- **Accessibility & Speed:** Visible focus rings (`2px solid #0D7A7E`), WCAG AA contrast on all text/CTA pairs, zero auto-playing intrusive popups, real static text fallbacks for KPI counters, and aspect-ratio boxes to prevent CLS.

### Single-Source-of-Truth Config Contract (Preventing Copy-Paste Leaks)
To eliminate mismatched admission years, stale copyrights, missing branch names, and dead links across all 6 sites (1 central + 5 branches), **no year, cutoff date, branch name, or contact number may be hardcoded inside JSX/HTML components**.

| Config Key | Scope | Example / Source | Prevents |
| :--- | :--- | :--- | :--- |
| `activeAdmissionYear` | Global | `"2026-27"` *(or `"2027-28"` when cycle rolls)* | Hero vs ticker vs modal vs FAQ year mismatches |
| `admissionCutoffDate` | Global | Single verified Telangana SSC policy string | Contradictory March 31 vs Sept 30 modal bugs |
| `societyInfo` | Global | Name, `Est. 1990`, founder bio, central email/socials | Stale/dead `#` social links & inconsistent copyrights |
| `branches[slug]` | Per-Branch | `id`, `displayName`, `shortName`, `locality`, `estYear`, `domain`, `phone`, `whatsapp`, `email`, `address`, `mapEmbedUrl`, `directionsUrl`, `principal`, `timings` | Missing branch names in modals, wrong phone numbers, copy-pasted addresses |
| `currentYear` | Derived | Computed from runtime/build date | Hardcoded `© 2025` vs `© 2026` drift |

---

## Pre-Code Approval Checklist
- [ ] Confirm `activeAdmissionYear` and official Telangana SSC age-cutoff date for the initial launch.
- [ ] Confirm exact canonical domain URLs and `Est.` years for each of the 5 branches (Krishna Nagar, Venkatagiri, NBT Nagar, VV Nagar/Gayatri Nagar, Kondapur).
- [ ] Approve the Central Blueprint, Branch Blueprint, Supabase Gallery Spec, and Sri Sai Ram color/typography tokens above before scaffolding the app.
