# Kafle Samaaj website

Next.js 16 · React 19 · Tailwind CSS 4 · shadcn/ui · next-intl 4 · Sanity 6 (embedded Studio)

## Quick start

```bash
nvm use            # Node 24 (see .nvmrc; needs >= 22.20)
cp .env.example .env   # then fill it in, see below
npm install
npm run dev        # http://localhost:1090
```

| Script              | What it does                                    |
|---------------------|-------------------------------------------------|
| `npm run dev`       | Dev server on **port 1090**                     |
| `npm run build`     | Production build                                |
| `npm start`         | Serve the production build on port 1090         |
| `npm run lint`      | ESLint                                          |
| `npm run typecheck` | TypeScript                                      |
| `npm run typegen`   | Generate `sanity.types.ts` from schema + queries |

## Project layout

```
app/
  [locale]/            public site, /ne/… and /en/…
  studio/[[...tool]]/  Sanity Studio (gated)
  cms/login, cms/logout  CMS login gate
  sitemap.ts, robots.ts
  globals.css          ← all theme colours live here
components/
  ui/                  shadcn/ui components (add more: npx shadcn@latest add <name>)
  home/                home page sections
i18n/                  locales, routing, request config
messages/ne.json, en.json  UI translations
lib/seo.ts             canonical + hreflang + Open Graph helpers
lib/cms-auth/          CMS login gate
sanity/                schemas, Studio structure, client, GROQ queries
sanity.config.ts       Studio config
proxy.ts               locale routing + Studio gate (Next 16's "middleware")
```

## Theme colours (light & dark)

All colours are CSS variables in [`app/globals.css`](app/globals.css): the `:root` block is light mode, `.dark` is dark mode. Each variable becomes a Tailwind utility through `@theme inline` (`--primary` → `bg-primary`, `text-primary`, …). Change a value there and the whole site follows. To add a new colour, add it to both blocks and map it in `@theme inline`.

The theme switcher (header, sun/moon icon) offers Light, Dark and System. It remembers the choice, never flashes the wrong theme on load, and animates the change with a circular reveal (View Transitions API; instant in browsers without it or when the visitor prefers reduced motion).

## Languages & SEO

- Nepali (`ne`) is the default. `/` redirects to `/ne`. Every page exists at `/ne/…` and `/en/…`.
- Each page sets `<html lang>`, a canonical URL, `hreflang` alternates (`ne`, `en`, `x-default`), and `og:locale`. Use `pageMetadata()` from `lib/seo.ts` in `generateMetadata` for new pages.
- `sitemap.xml` lists every page in both languages with alternates. `robots.txt` blocks `/studio` and `/cms`.
- UI strings live in `messages/*.json`. Keys are type-checked, so a missing key is a TypeScript error.
- Set `NEXT_PUBLIC_SITE_URL` to the real domain in production; all absolute URLs come from it.

## Deploying to Vercel

Framework preset: Next.js (defaults for build/output; Node 22+). Set these in **Project → Settings → Environment Variables** (the gitignored `.env.production` holds the production values, ready for Vercel's "Import .env"):

| Variable | Production | Preview |
|---|---|---|
| `NEXT_PUBLIC_SITE_URL` | `https://<your domain>` | leave unset (falls back to the Vercel domain) |
| `NEXT_PUBLIC_SANITY_PROJECT_ID` | `dzr62s2p` | `dzr62s2p` |
| `NEXT_PUBLIC_SANITY_DATASET` | `production` | `dev` |
| `SANITY_REVALIDATE_SECRET` | `openssl rand -hex 32` | optional |
| `BANSHABALI_API_URL` | `https://kafle.banshabali.com/api/public/v1` | same |
| `BANSHABALI_CAST_ID` | `175` | `175` |
| `BANSHABALI_API_KEY` | the real key for cast 175 (not `dev-key`) | same |
| `CMS_USERS`, `CMS_SESSION_SECRET` | real values (secret ≥ 32 chars) | same |

`SANITY_API_WRITE_TOKEN` is only for `npm run seed` on your machine; don't add it to Vercel.
Preview deploys are automatically `noindex` (robots.txt and meta robots); only `VERCEL_ENV=production` is indexable.

One-time, in sanity.io/manage:
1. **API → CORS origins**: add the production URL (and `https://*.vercel.app` for previews) with **Allow credentials**.
2. **API → Webhooks**: `https://<your domain>/api/revalidate`, dataset `production`, create/update/delete, projection `{_type}`, secret = `SANITY_REVALIDATE_SECRET`.

Copying content from `dev` to `production` (replaces matching documents):

```sh
npx sanity dataset export dev dev.tar.gz && npx sanity dataset import dev.tar.gz production --replace
```

## CMS (Sanity Studio at `/studio`)

### 1. Create the Sanity project (one time)

1. Create a project at <https://www.sanity.io/manage> (or run `npx sanity init --env`).
2. Put its ID in `.env` as `NEXT_PUBLIC_SANITY_PROJECT_ID` (dataset `production`).
3. In the project's **API → CORS origins**, add `http://localhost:1090` and your production URL, with **Allow credentials** ticked.
4. Invite each editor to the Sanity project (Members), using the same email you list in `CMS_USERS`.

### 2. Who can open the Studio

Access is controlled from `.env`:

```env
CMS_USERS=editor1@example.com:a-long-password,editor2@example.com:another-password
CMS_SESSION_SECRET=   # openssl rand -base64 48
CMS_SESSION_HOURS=12
```

Visiting `/studio` without a valid session redirects to `/cms/login`. Removing someone from `CMS_USERS` (and restarting / redeploying) revokes their access on their next request. The **Sign out of CMS** button sits under the Studio's top bar.

After passing this gate, Sanity still asks editors to sign in with their Sanity account. That second login is what authorises writes to the content API, and it can't be skipped without exposing a write token to the browser.

### 3. Translatable content

Every text field (titles, descriptions, rich text, image alt text, roles…) is stored as `{ ne, en }`:

- **Nepali is the main language** and is required.
- **English is filled in automatically** from Nepali while you type. Once you edit the English text yourself it becomes a separate translation and stops following the Nepali.
- On the site, queries pick the visitor's language and fall back to Nepali: `coalesce(title[$locale], title.ne)`. See `sanity/lib/queries.ts`.

Building blocks are in `sanity/schemaTypes/locale.ts` (`localeString`, `localeText`, `localeBlockContent`, `localeImage`). Use them for any new field.

## People & committees (Kafle Banshabali)

People, committees, posts and who holds them are **not** stored in Sanity. The [Kafle Banshabali](https://kafle.banshabali.com) is the source of truth and the site reads its public API (`lib/banshabali.ts`):

| Data | Lives in | Edited at |
|---|---|---|
| Name, photo, gender, death date | Banshabali person | the person's profile |
| Committees and the post catalogue (rank, leadership flag, seat limit) | Banshabali `apps/Position` | `/ne/positions/` |
| Who holds which post, with BS tenure | Banshabali assignment | person page → **पद थप्नुहोस्** |
| Which committee the home page features, which posts feed `/members` and `/founders` | Sanity: Site settings → Committees & members | `/studio` |
| English name, biography, public phone/email | Sanity: Person: website extras (optional, one per person) | `/studio` |

Settings (all required):

- `BANSHABALI_API_URL`: dev `http://localhost:1020/api/public/v1`, prod `https://kafle.banshabali.com/api/public/v1`.
- `BANSHABALI_CAST_ID`: `175` (Kafle). Every API path is `/<cast id>/…`; an instance answers only its own cast.
- `BANSHABALI_API_KEY`: the key issued for that cast. On the Banshabali side it is `PUBLIC_API_KEYS=175:<key>` (comma-separate several pairs to rotate). Local dev instances accept `dev-key`. There is no browser access to the API at all: calls are made from this server only.

Responses are cached for `BANSHABALI_CACHE_SECONDS` (300). The Studio pickers call the API through `/api/cms/banshabali/…`, which only answers signed-in CMS users and keeps the key on the server.

### Family feed (home page)

Beside the notice board: recent deaths (श्रद्धाञ्जली) and births (शुभकामना) from the Banshabali `updates/` endpoint, last 60 days, in two tabs (`components/family`). Each tab is an auto-advancing carousel; the progress segments drive it, so it pauses on hover, focus, off screen and with reduced motion. Tapping a slide paints the Banshabali's printable A4 card in the browser (`paint.ts`, loaded on demand) and opens it to zoom, pan and save. The wording, including the address, comes from the Banshabali templates. In the dev database, `docker exec banshabali_web-web-1 python manage.py seed_feed_samples` adds sample deaths and births (`--undo` removes them).

Pages:

- `/committees` renders the Banshabali `roster/` (one call): committees grouped central → local, members in the order editors set by dragging in Banshabali (the site never re-sorts). A **वर्तमान <year> / पूर्व** switch (`?status=past`) shows current or former holders; former holders read "पूर्व अध्यक्ष" (the API's `title`) with a "पछि: <successor>" line after a handover. The search filters by name, post and committee in the browser (`?q=` pre-fills it).
- `/committees/<slug>`: the same switch and search for one committee.
- `/people/<banshabali id>`: profile card (photo, facts, the primary "open full profile in the Banshabali" button, optional public contact), current posts, former posts as a timeline with successor links, and the optional bio.

Leadership tiles (tinted) come from the post's **नेतृत्व पद** flag.

### Importing the old kaflesamaj.com people

`npm run banshabali:import` creates, in a Banshabali web container (default `banshabali_web-web-1`, the local Kafle instance):

- one **draft** Person per entry in `content/seed/people.json`. They have no photo (photos need a voucher), are kept out of the family tree, and are tagged `kaflesamaj-import:<seed id>` in search keywords;
- the committees from `committees.json`, the post catalogue (अध्यक्ष … सदस्य, plus आजीवन सदस्य and संस्थापक outside any committee);
- one assignment per committee seat, life membership and founder, with no dates (current until ended). The old "निवर्तमान अध्यक्ष" seat becomes अध्यक्ष ending 2079-12-30, handed over to the अध्यक्ष who starts in 2080 (Banshabali has no "immediate past" post).

Assignments that already exist are never modified, so dragged order, handovers and hidden flags made in Banshabali survive a re-run.

It is safe to re-run. `MODE=undo npm run banshabali:import` removes everything it created. For production, run it against the production web container: `CONTAINER=<name> npm run banshabali:import`. Linking each draft to the real person in the tree is manual.
