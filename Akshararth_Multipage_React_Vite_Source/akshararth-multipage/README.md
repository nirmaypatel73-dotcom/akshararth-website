# Akshararth — Multipage website UI

Standalone reconstruction of the current multipage Framer project using React, JavaScript, Vite and CSS. No Framer runtime, backend, database or admin page. The contact form is a non-persistent UI demo: no submissions are sent or stored. Phone, email and WhatsApp links are real links; use dummy data in the form.

## Development

Requires Node.js 20.19+ or 22.12+ (22 recommended).

```sh
npm install
npm run dev
```

Open the URL printed by Vite. Use `npm run build` to produce `dist/` and `npm run preview` to preview it. Do not open index.html with file://; serve via HTTP.

## Pages

Home `/`, Services `/services/`, About `/about/`, Who We Serve `/who-we-serve/`, Contact `/contact/`.

Each route has a real HTML entry point. Shared React navigation and footer are in `src/app.js`; route selection is based on the current URL. Services and FAQ deep links use section anchors. Service enquiry links pass a service name in the URL query string. The active navigation indicator follows the loaded route. `404.html` provides a fallback page on Netlify.

## Deploy

For Netlify, import this repository, use build command `npm run build` and publish directory `dist`. `netlify.toml` already supplies these settings. Alternatively build locally and upload `dist` through Netlify Drop. For the separately supplied static preview, extract and upload the folder containing index.html (no build needed). Root hosting only, not a subdirectory such as GitHub Pages /repository/.

## Design and limitations

Official blue #004AAD, orange #FF751F, white #FFFFFF, logo and favicon. Poppins uses Google Fonts; keywords use Recoleta Alt when available and fall back to Poppins. A licensed Recoleta Alt webfont must be provided and configured for exact typography. Photographs are external Unsplash URLs; if unavailable, a branded fallback appears. CSS/JavaScript reproduce the design and interactions, rather than exporting Framer's generated code or exact Framer Motion effects. The static preview uses the legacy React runtime bundled with the previous demo; development source targets React 19. The modern npm build requires dependency installation and was not tested in the offline environment. Review external image/font loading and physical-device behavior before production use. Keep company source private unless the company approves publication.

## Verification

Run `npm test` (requires Node, but no dependencies) for structural checks of the five routes, active menu state, shared footer, local link paths, mobile active state, service preselection and the form submit handler. The Chromium browser in this environment blocked local/synthetic URLs, so no new browser visual or click-test result is claimed. The npm registry could not be reached, so the modern Vite build has not been run here. The optional prebuilt demo uses the previous React 16.0 runtime; use the modern source build for production.
