# PROJRIX. — Design Mapping & Token Specification

This document maps the Google Stitch design files in `design-reference/stitch_projects._discovery_platform/` to the Next.js App Router application routes, Tailwind design tokens, and reusable React components.

---

## (a) Design Screens → Application Routes

| Stitch Screen Folder | Route(s) | Notes |
| --- | --- | --- |
| `home_editorial/code.html` | `/` | Editorial Home: sweeping maroon-to-ivory arch wave, `STUDENT PROJECTS.` hero, `01 / 05` featured project switcher, `THE LATEST` 4-column strip, `Project Discovery` curated index, dark `THE SPOTLIGHT` + 3 warm ivory columns (`ACROSS CAMPUSES`, `AT YOUR LEVEL`, `IDEAS IN PROGRESS`), `THE COMMUNITY` CTA band, dark editorial footer with wave & concentric circles. |
| `explore_projects/code.html` | `/discover` | Public Discovery Dashboard: editorial header with `EXPLORE PROJECTS.` + live archive search, `bg-surface-container` multi-filter bar (University, Department, Degree, Semester, Section, Category, Technology, Status, Sort), numbered `01`, `02`... editorial project rows, pagination, empty state. Extended with quick filter chips, stats strip, and "Same semester, other universities" row. |
| `universities_directory_campuses_departments/code.html` | `/universities` | Universities Directory: `UNIVERSITIES.` hero, search + city filter, 4-cell summary strip, dark featured campuses band, 3-step hierarchical explorer (University → Campuses/Overview → Departments), and alphabetical at-a-glance directory. |
| `university_profile/code.html` | `/universities/[id]` | University Profile: location eyebrow, serif university name, intro, total projects & contributors counters, departments & degree programs summary, dedicated filter panel + submitted projects list. |
| `project_details/code.html` | `/projects/[id]` | Public Project Page: status + demo badge, serif title, metadata sidebar (University/Dept, Degree/Semester, Contributors, GitHub/Demo), `01 / Problem Statement`, `02 / Objectives`, `03 / Detailed Explanation` (+ Challenges & Learnings), Tech chips, Documentation/Images gallery, dark `Demo Media Area` (with YouTube embed when provided), Development Updates Timeline, Save & Report actions, Related/Similar Projects. |
| `submit_project/code.html` | `/projects/new`, `/projects/[id]/edit` | Project Submission & Edit: `01 / Project Overview`, `02 / Academic Context`, `03 / Media & Team` (Cloudinary screenshot uploader up to 5 images, tech multi-select + add-new, contributor adder, YouTube demo URL), pill primary submit button. |
| `student_dashboard/code.html` | `/my-projects` | Student Workspace: welcome header, 3-cell summary metrics (`Projects`, `Total Views`, `Saves` + status counts), horizontal tabs, project list with quick status change, Edit, Delete (confirm dialog), Add Update, and New Project CTA. |
| `student_community/code.html` | `/students` (optional directory) & shared student card styling | Student Community grid with search, university, department, and semester filters. |
| `student_profile/code.html` | `/students/[id]` | Student Profile: circular dark initials/avatar, verified-university-email badge, academic metadata, biography, skills chips, GitHub/LinkedIn/Portfolio links, contributed projects list. |
| `sign_in_editorial_minimal/code.html` | `/login`, `/register` | Split editorial auth: sweeping light-rose wave, `STUDENT PORTAL` pill, `WELCOME BACK.` hero, campus stats, offset-frame white card (`border-on-surface border-t-4 border-t-primary`) with Login / Create an Account switcher, email/password form, and `Continue with Google` button. |
| `404_page_not_found/code.html` | `not-found.tsx` | Editorial 404 with `ERROR 404`, `PAGE NOT FOUND.`, geometric maroon arch + circle SVG. |
| `projrix._icon_wordmark_logo/screen.jpeg` | Brand Logo (`Navbar`, `Footer`) | Geometric isometric black-and-maroon cube icon + `PROJRIX.` wordmark with deep maroon period (`.`). |

---

## (b) Extracted Design Tokens

### Colors (Strict 60% / 25% / 15% Palette)
- **Warm Ivory (60% Primary Canvas):** `--color-surface: #F5F1E9` (`warm-ivory`, `surface`)
- **Soft Beige (Secondary Surface):** `--color-surface-container: #E9E0D5` (`soft-beige`, `surface-container`)
- **Charcoal Black (25% Ink & Dark Blocks):** `--color-on-surface: #171717` (`charcoal-black`, `dark-surface`)
- **Muted Charcoal (Secondary Text):** `--color-on-surface-variant: #66615D` (`muted-charcoal`)
- **Divider Hairline:** `--color-outline: #BDB5AA` (`divider-line`, `outline`)
- **Deep Maroon (15% Brand Accent):** `--color-primary: #741F35` (`deep-maroon`, `primary`)
- **Primary Hover:** `--color-primary-hover: #600F27`
- **Primary Tint:** `--color-primary-tint: #FFECEE`
- **Pure White:** `#FFFFFF` (`pure-white`, `on-primary`)
- **Semantic:** `error: #BA1A1A`, `success: #2E5A36`

### Typography (`next/font/google` + Material Symbols Outlined)
- **Display / Editorial Serif:** `DM Serif Display` (400, normal & italic) — `display-serif-lg` (52px/58px), `display-serif-md` (38px/44px), `headline-lg` (32px/38px), `headline-md` (24px/30px), `headline-sm` (20px/26px)
- **Geometric Sans:** `Manrope` (400, 500, 600, 700, 800) — `display-hero` (84px/82px, -2.5px tracking, 800 weight), `display-hero-mobile` (32px/34px), `brand-wordmark` (22px/24px, 800 weight), `title-lg` (22px), `title-md` (18px), `body-lg` (17px), `body-md` (15px), `body-sm` (13px), `label-lg` (14px), `label-md` (12px), `label-sm` (11px uppercase, 1.4px tracking)
- **Icons:** `Material Symbols Outlined` (loaded via Google Fonts stylesheet) + `lucide-react` where needed.

### Shapes, Elevation & Spacing
- **Radii:** `none: 0px`, `sm: 2px`, `DEFAULT: 4px`, `md: 8px`, `full: 9999px` (pill CTAs & circular icon controls only)
- **Elevation:** Flat editorial hierarchy using tonal contrast and `1px` `#BDB5AA` hairline dividers (no drop shadows on cards, except the auth card's offset frame + `shadow-xl`).
- **Spacing:** `gutter-xs: 4px`, `gutter-sm: 8px`, `gutter-md: 16px`, `gutter-lg: 24px`, `gutter-xl: 32px`, `section: 56px`, `page-margin: 48px`, max container `1440px`.
- **Motion:** `state-change: 150ms ease-out`, `surface-enter: 250ms cubic-bezier(0.2, 0, 0, 1)`. Respects `prefers-reduced-motion`.

---

## (c) Reusable Components Identified
- `Navbar` (horizontal top bar, brand mark + cube SVG, nav links: Discover, Universities, Browse, Inspire, My Projects when logged in, Submit/Publish CTA, avatar dropdown menu, mobile drawer)
- `Footer` (dark charcoal editorial footer with sweeping maroon wave SVG, concentric circles, community banner, multi-column links)
- `ProjectCard` (editorial row/column project item with `01` index, status dot badge, serif title, metadata line, tech chips, contributor summary, `View Project →` link)
- `FilterPanel` (`bg-surface-container` grid of select filters + keyword search + reset)
- `StatusBadge` (maroon/neutral dot + uppercase label: `Idea Stage`, `In Progress`, `Completed`)
- `TechChip` (`border border-divider-line px-2.5 py-0.5 font-label text-label-md`)
- `VerifiedBadge` (compact maroon-tinted `verified_user` badge for `.edu.pk` verified students)
- `Timeline` (numbered/dated development updates vertical timeline with optional image)
- `ContributorList` (linked student profiles + role labels)
- `ImageUploader` (Cloudinary upload widget/dropzone for up to 5 project screenshots or avatar)
- `Skeletons` & `EmptyState` (editorial hairline skeletons and centered empty state with CTA)

---

## (d) Required Pages & Features Not in Stitch Design (Styled to Match)
These pages/sections are required by the specification and built using the exact same Warm Ivory / Charcoal Black / Deep Maroon tokens, `DM Serif Display` + `Manrope` typography, `1px` `#BDB5AA` dividers, and pill CTAs:
1. **`/browse` (Hierarchy Browse):** Pakistan → University → Department → Degree Program → Semester → Section → Projects, with breadcrumb bar, step indicator, and counts at each level (inspired by `universities_directory_campuses_departments`).
2. **`/inspire` (Peer Level Inspiration):** Semester selector (1–8) + optional category filter showing what students at that level are building across all universities.
3. **`/saved` (Bookmarked Projects):** List of saved projects in the same editorial row layout as `/discover` and `/my-projects`, with unsave action.
4. **`/complete-profile` (Post-Google Sign-in Onboarding):** Uses the split/offset-frame editorial card style from `sign_in_editorial_minimal` to collect University, Department, Degree Program, Semester, and Section.
5. **`/settings/profile` (Profile Settings):** Uses the `student_dashboard` Profile/Settings layout with avatar uploader, academic details, bio, skills, and GitHub/LinkedIn/Portfolio URLs.
6. **`/admin` (Moderation Panel):** Editorial table of open/resolved/dismissed reports with project link, reason, reporter, and `Resolve` / `Dismiss` / `Remove Project` actions.
7. **Project Page Additions (`/projects/[id]`):** Screenshot gallery, embedded YouTube demo video player, challenges & learnings sections, development updates timeline (+ owner "Add update" form), view counter, Save (bookmark) button, Report modal/button, and Verified University Email badge.
8. **Discover Page Additions (`/discover`):** Live stats strip, quick filter chips (status & category), and "Same semester, other universities" row.
