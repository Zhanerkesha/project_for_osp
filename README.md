# Ewha Market
A campus-only marketplace where verified Ewha students buy, sell, rent and trade
items and services — no app install needed.
Team **code_till_death** · Open Software Platform (Fall 2026)

**Live site:** https://zhanerkesha.github.io/project_for_osp/

![Ewha Market home page](images/screenshot-home.jpg)

## Features
- **Ewha-only accounts** — sign up with `@ewha.ac.kr` / `@ewhain.net` and verify by email
- **Buy & Sell, Rent & Borrow, Student Services, Study Notes** in one place
- **Search and categories** to find items quickly
- **Favorites and 1:1 chat** with sellers
- **Korean / English** language toggle

## How to use
**As a buyer**
1. Open the live site and register with your Ewha email.
2. Click the verification link sent to your inbox, then log in.
3. Browse by category or search, and open an item to see details and the meetup spot.
4. Save it to Favorites, or message the seller to arrange the meetup.

**As a seller**
1. Log in and open **Add Item**.
2. Choose the type (Buy, Rent or Service), then add a title, price, description, up to 5 photos and meetup spot.
3. Manage your posts in **My Listings**: edit, mark as sold or rented, or delete.

## Run locally
1. Clone the repo: `git clone https://github.com/Zhanerkesha/project_for_osp.git`
2. Open the folder in VS Code and start it with the **Live Server** extension.
   Opening the HTML files directly (`file://`) does not work, because the pages use JavaScript modules.
3. App Check: copy `app-check-debug.example.js` to `app-check-debug.local.js` and paste the team's debug token
   (ask a teammate with Firebase access). This file is in `.gitignore`, so the token never goes to GitHub.
   Without it, Firebase prints a debug token in the browser console that must be registered in
   Firebase Console → App Check → Manage debug tokens before listings load on localhost.

## Built with open source
| Library | Version | License | How we use it | Instead of | Why we chose it |
| --- | --- | --- | --- | --- | --- |
| [Firebase JS SDK](https://github.com/firebase/firebase-js-sdk) – Auth | 10.14.1 | Apache-2.0 | Sign-up, login, email verification, password reset | Supabase Auth | Built-in email verification enforces Ewha-only access; runs fully in the browser on static hosting |
| [Firebase JS SDK](https://github.com/firebase/firebase-js-sdk) – Firestore | 10.14.1 | Apache-2.0 | Listings, users, favorites, real-time chat | Supabase, PocketBase | Flexible documents fit 3 listing types; real-time sync makes chat work without our own server |
| [Fuse.js](https://www.fusejs.io) | 7.0.0 | Apache-2.0 | Typo-tolerant fuzzy search on `search.html` | Lunr.js | Lightweight client-side fuzzy matching with zero backend setup |
| [Lucide](https://lucide.dev) | 0.468.0 | ISC | Category icons | Font Awesome | Free, no attribution required, consistent style | 
| [Swiper](https://swiperjs.com) | 11.2.10 | MIT | Swipe gallery for listings with several photos on `item-detail.html` | CSS scroll-snap | Touch swiping, pagination dots, keyboard and screen-reader support out of the box |
| [Git](https://git-scm.com) | — | GPL-2.0 | Branches, pull requests, peer review | — | Lets 6 members build in parallel |
| [Leaflet](https://leafletjs.com) + [OpenStreetMap](https://www.openstreetmap.org) | 1.9.4 | BSD-2-Clause (map data: ODbL) | Pick a meetup spot on a map in chat (`messages.html`) | Google Maps JS API | Free, no API key or billing; OSM attribution shown on the map |

Libraries load from their official CDNs (not redistributed). Versions are pinned so every page uses the same release.

## Open APIs & services
| Service | How we use it | Why |
| --- | --- | --- |
| [Cloudinary Upload API](https://cloudinary.com/documentation/image_upload_api_reference) | Stores item photos; Firestore keeps only the image URL | Keeps large files out of the database |
| [GitHub Pages](https://pages.github.com) | Hosts the live site | Free deployment straight from this repo |

## Project structure
| File(s) | Purpose |
| --- | --- |
| `firebase-config.js` | Shared Firebase setup imported by every page |
| `cloudinary.js`, `listings-data.js` | Photo upload and listing data |
| `*.html` + matching `.js` / `.css` | One set per page (e.g. `add-item`, `messages`) |
| `*-i18n.js`, `language.js` | Korean / English translations |
| `style.css` | Shared design system |

## How we worked
- Every feature on its own branch (`feature/…`, `fix/…`), merged through a pull request
- At least one teammate review before merging, using our PR template in `.github/`
- Roles and deadlines tracked in our team Notion

## How to contribute
1. Create a branch from `main`: `feature/<name>` for new work, `fix/<name>` for bug fixes.
2. Make small commits with clear messages (what changed and why).
3. Open a pull request into `main` and fill in the PR template (`.github/pull_request_template.md`).
4. At least **1 teammate review and approval** is required; `main` is protected.
5. Merge, then delete the branch. GitHub Pages updates the live site from `main` about a minute later.

Found a bug? Open an issue with the page, the steps to reproduce it and a screenshot.

## Team
| Member | GitHub | Role | Pages |
| --- | --- | --- | --- |
| Safiyya | [@asafiyya](https://github.com/asafiyya) | PM & Auth | login, register |
| Tomyris | [@tomyschmidt](https://github.com/tomyschmidt) | Design system & UI | index, 404, style.css |
| Zhansaya | [@Zhansaya8](https://github.com/Zhansaya8) | Firebase & Chat | messages, firebase-config.js |
| Zhanerke | [@Zhanerkesha](https://github.com/Zhanerkesha) | Git master & Listings | add-item, my-listings |
| Adriana | [@adrianakamarudin99-netizen](https://github.com/adrianakamarudin99-netizen) | Discovery & Data, README | search, categories |
| Sara | [@sarafsultann](https://github.com/sarafsultann) | Item flow & Mobile | item-detail, profile |

## Credits
- Hero and background photos: [Unsplash](https://unsplash.com) (Unsplash License)
- Icons: [Lucide](https://lucide.dev) (ISC)
- Photo gallery: [Swiper](https://swiperjs.com) (MIT)
- Map: [Leaflet](https://leafletjs.com) (BSD-2-Clause), map data © [OpenStreetMap](https://www.openstreetmap.org/copyright) contributors (ODbL)

## Changelog
See [CHANGELOG.md](CHANGELOG.md). Current version: **v1.0.0**.

## License
Ewha Market is released under the [MIT License](LICENSE).
Third-party libraries keep their own licenses (see *Built with open source*), and photos from Unsplash follow the Unsplash License.
