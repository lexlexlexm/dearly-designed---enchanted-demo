# The Enchanted — Vow & Velvet portfolio demo

A standalone fictional wedding for Amelia & Julian, derived from the supplied wedding website design. The original visual experience (envelope animation, fairy lights, butterflies, antique gallery, wedding party, countdown, newspaper RSVP and editorial dashboard) is preserved. All couple details, party biographies, gallery/party images, registry, wedding location and guest records are fictional examples. No original private data or production database code is included.

## Demo credentials

- Email: demo@example.com
- Password: WeddingDemo2027!
- Guest lookup: Emma Rose (returning household), Penelope Miles (pending individual). The guest dashboard starts with 70 invited, 50 attending, 6 declined, 14 awaiting responses.
- The demo authentication is deliberately simulated, not a security boundary. Do not enter real personal data.
- RSVP and admin edits share browser-local state. Reset demo data in the dashboard to return to the original seed. Changes do not sync across browsers or devices.

## Run and deploy

1. Run `npm test` to test the local backend.
2. Run `npm run build` to copy public files into `dist`.
3. Serve `dist` with an HTTP server (e.g. `npx serve dist` or `python -m http.server --directory dist 8080`).
4. GitHub Pages: push the contents of this ZIP to a new repository, set Pages Source to GitHub Actions, and allow the included workflow to deploy from main. Assets are compatible with repository subpaths. Cloudflare Pages: configure build command `npm run build`, output directory `dist`, no bindings or environment variables.

The original commercial song was removed, so the soundtrack control is hidden until a permitted soundtrack is configured. File uploads are disabled, but the website editor accepts image URLs. The registry is a fictional preview, directions show the sample region, and the invitation link and downloadable QR code use the current deployment URL. No email services, payment services, database or analytics are connected.

Photographs are original AI-generated illustrative images rather than real couple or wedding-party photos. Decorative artwork supplied with the original project is retained. Do not use this simulated authentication for production weddings.

## Reusable demo backend

`public/demo-data.js` contains the seed, local data store, lookup/RSVP logic and simulated admin routes. The site-specific localStorage key prevents collisions. Copy this module to other portfolio demos and update the key for each collection. The `public/content.json` file has the editable initial wedding details.
