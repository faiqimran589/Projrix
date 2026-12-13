# Changelog — Projrix

## [Unreleased / Latest]
### Added
- **Admin Portal:** Student **Block / Unblock** functionality (`users.is_blocked`) alongside Remove, and **Featured** project toggle (`projects.is_featured`).
- **Database Migration:** `0003_block_featured_profile_views` adding `users.is_blocked`, `users.profile_view_count`, and `projects.is_featured`.
- **Dynamic Homepage:** Auto-sliding Featured Projects carousel, database-driven Spotlight (`most_viewed`), Latest Projects, and Most Viewed Student Profiles.
- **Registration:** `NUTECH`-specific department suggestions (`SEECS`, `NUSIT`).
- **SEO:** Added Next.js `robots.ts` (`/robots.txt`) and `sitemap.ts` (`/sitemap.xml`).
- **Documentation:** Added comprehensive `docs/` suite and updated `README.md`.

### Changed
- **Admin Portal & Footer:** Improved mobile responsiveness for tables and footer layout; updated footer copyright to `© 2026 Projrix. All rights reserved.`.
- **Homepage:** Enhanced pink glow/shadow behind the Featured Project card.
- **Navigation:** Separated Admin Portal navigation from student-only links (`My Projects`, `Submit Project`).
