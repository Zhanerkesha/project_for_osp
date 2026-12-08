# Changelog

All notable changes to Ewha Market are listed here.
The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and versions follow [Semantic Versioning](https://semver.org/).

## [1.0.0] - 2026-12-08

First public release of Ewha Market, the campus-only marketplace for verified Ewha students.

### Added
- Ewha-only accounts: sign up with `@ewha.ac.kr` / `@ewhain.net`, email verification, password reset and email links that return to the login page (#44, #55)
- Listings for Buy & Sell, Rent & Borrow, Student Services and Study Notes, with My Listings to edit, mark as sold/rented or delete
- Up to 5 photos per listing and a Swiper photo gallery on the item page (#47)
- Home page shows the latest real listings from Firestore (#46)
- Search & Discovery page with keyword search, filters and sorting (#62)
- New Categories page with Buy / Rent / Services tabs and Most Wanted cards (#61)
- Favorites saved to Firestore, including the hearts on Search results (#66, #73)
- 1:1 chat page: start a chat from a listing, saved contacts, a meetup spot picked on a Leaflet + OpenStreetMap map, and links to the buyer/seller page (#36, #53)
- Item detail and seller profile pages, with a Sold tab for completed deals (#45, #48, #72)
- Profile and settings for students (#40, #55)
- Korean / English language toggle, including the sidebar, top bar and footer (#39, #60)
- Shared responsive footer with navigation and legal links (#50)
- Floating "Add item" button (#51)
- Firebase App Check with reCAPTCHA Enterprise to block bots that call Firebase directly; the team's local debug token is kept in a gitignored file so localhost keeps working (#59)

### Changed
- One design system across pages: buttons, item grids, typography, mobile inputs and the top bar (#49, #57, #58)
- Korean system fallback fonts added to the body font stack (#54)
- Listing cards on Home, Search and Categories use the same design (#67, #70)
- Search cards show only the photo, price and name; the full description is on the item page, and demo data was removed (#66)
- Most Wanted photos on Categories keep the same shape on every screen (5:2, 4:3 on phones) (#68)
- Headings and descriptions edited (#56)

### Fixed
- W3C HTML validator errors across pages (#42, #43, #60, #64, #65, #71)
- Categories icons not loading: `discovery.js` is now loaded as a module (#63)
- Pages zooming in on mobile when an input is tapped (#52)
- Double user icon on the Log In button (#69)

### Docs
- README with features, how to use, open-source libraries, project structure and team (#34, #38)
- README: screenshot, how to run locally, how to contribute and license; added CHANGELOG.md and LICENSE (MIT)

### Known issues
- Chat messages are a demo for now: they show on the page but are not saved yet, so they disappear after a refresh.

[1.0.0]: https://github.com/Zhanerkesha/project_for_osp/releases/tag/v1.0.0
