# Lyrastria — Space Observatory (v4.0)

## Put it on GitHub Pages
1. Create a repository and upload everything in this folder (keep `index.html` at the top level; `.nojekyll` is included).
2. Settings → Pages → Source: **Deploy from a branch** → `main` / `(root)` → Save.
3. Open `https://YOUR-NAME.github.io/REPO/`, click **Log in**, enter `isaw` / `pilot45`.

GitHub Pages is static hosting, so the admin password is checked in the browser and admin records stay in each browser. Anyone can read the site's source, so treat this as a demo-level login. For real protection run `node server.js` on a host that supports Node (see `render.yaml`); no start script is needed, the server already defaults to `isaw` / `pilot45` or reads `STUFFS_ADMIN_EMAIL` / `STUFFS_ADMIN_PASSWORD`.

## What's inside
- **Constellations** (`atlas-data.js`, `constellation-atlas.js`): pick any of the 88 IAU constellations from one dropdown, drawn from J2000 positions (north up / east left, stereographic projection so wide figures like Hydra stay undistorted). Stick figures follow common Western conventions; very long figures (Hydra, Eridanus, Draco, Serpens) show their principal stars. See `data/README.md`.
- **Simulator** (`orbits.js`, `simulator.js`): NASA/JPL approximate orbital elements (1800–2050), date picker, drag to pan, pinch or buttons to zoom, compressed or linear scale, live telemetry. Educational, not for observation planning; moons are not modelled.
- **Mission identity** (`astronaut-studio.js`): vector astronaut with custom suit/accent colors, visor, pose, flag, backpack, lamp, HUD, backdrop, patch text; save and PNG export.
- **Gallery** (`gallery.js`): real space photographs; each card shows the caption that belongs to its own picture. Images only, no video, no outbound links.
- **Help & contact**: FAQ page and contact form. Contact/support email is configured in `CONFIG.contactEmail` (`library.js`) and currently set to `not0isaw@gmail.com`.

## Security
scrypt password hashes, HttpOnly SameSite cookies, CSRF tokens, CSP and other security headers, rate limits, honeypot, malformed-URL protection. HSTS and Secure cookies when `NODE_ENV=production`.

## Database
`database/schema.sql` + `npm run db:init` (Node 22+, built-in SQLite) creates users, sessions, ideas, messages, gallery, stars, constellations, planets and a scorecard. The running server still uses its JSON file (`STUFFS_DATA_DIR`); migrate to the SQL schema before multi-user production.

## Tests
`npm test` runs the atlas validator (88 constellations present, lines valid, no mistyped coordinates), link check, accessibility check and server API tests.

`node tools/verify_against_hyg.js hyg.csv` (optional, needs the free HYG catalogue) compares every charted star with the real catalogue and lists any that need review.

## Admin side (owner only)
- Sign in from the main **Log in** box or `/admin.html`. The console (`console.html`) has tabs Activity, People, Purchases (read-only) plus Ideas, Gallery, Badges, Users, Messages (create / edit / delete).
- With the server running, `console.html` and `console.js` are delivered only to a signed-in admin, and all admin API calls need the session cookie and a CSRF token.
- Visitors are told on the login box that sign-ins and demo purchases are recorded.
