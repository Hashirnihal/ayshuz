# Ayshu'z — Postnatal Care & Wellness

Responsive business website for Ayshu'z in Mundappuram, Kolikkal, Poonoor. Built with semantic HTML, CSS and vanilla JavaScript, bundled by Vite. No database, patient data collection, analytics, or external font requests.

## Develop and test

Requires Node.js 24 and npm.

```sh
npm ci
npm run dev
npm run build
npx playwright install chromium
npm test
```

The tests cover all 24 published room/duration prices, WhatsApp message encoding, package posters, navigation, FAQ, privacy dialogs, reduced motion, asset loading, and overflow at five viewport widths.

## Content

- Package rates and room options: `src/packages.js` (shared by the selector, static comparison table, structured data, and AI-readable summary).
- Public copy, phone numbers, FAQs and privacy information: `index.html`.
- Directions link to the centre's owner-provided Google Maps pin. Instagram links use `ayshuz_postnatal_and_wellness`, without tracking parameters.
- Colours, responsive layouts, and motion: `src/style.css`.
- Optimized source artwork and extracted logo/favicon: `public/images/`.
- The 10-day 2 BHK AC price is **₹39,990** and the 40-day 2 BHK AC price is **₹1,35,500**, as shown on their supplied posters.
- Original seasonal offers and recruitment posters are not presented as active offers or current vacancies.
- Supplied images are marketing material and may be illustrations. Do not describe them as independent evidence of clinical outcomes.
- Treatment suitability, current prices, availability, and booking/cancellation terms must be confirmed directly with the centre.

The image preparation script is optional: `node scripts/prepare-assets.mjs "<original-attachment-directory>"`. It reads the supplied attachments without modifying them. Generated public assets are already included.

## Netlify deployment

Import the GitHub repository in Netlify, choose the **Free** plan, and deploy. `netlify.toml` configures the build (`npm run build`), publish directory (`dist`), Node version, and response security headers. No environment variables are needed. Use Netlify's GitHub integration for automatic deployments from `main`.

Netlify's Free plan is usage-limited, not unlimited. Monitor credits in the dashboard; do not enable paid upgrades or automatic purchases without approval. The hosted `netlify.app` subdomain does not require purchasing a domain.

## GEO, AEO, and local search

The build creates:
- A canonical URL, Open Graph metadata, and an absolute social-preview image.
- `HealthAndBeautyBusiness`, `WebSite`, `FAQPage`, and 24 service offers in JSON-LD.
- A price table in the delivered HTML, readable without client-side JavaScript.
- `robots.txt`, `sitemap.xml`, and an optional `llms.txt` summary with source links and pricing caveats.
- A Content Security Policy that permits only the exact generated JSON-LD through its SHA-256 hash.

The FAQ schema is generated from the visible answers; prices have one shared source. Location coordinates come from the owner-supplied Google Maps place URL, not from the map viewport centre. No reviews, ratings, opening hours, clinical credentials, or treatment outcomes are invented.

For a Git-connected Netlify build, `URL` supplies the public origin automatically. For a manual build, set `SITE_URL` to the final HTTPS website origin before building. For a custom domain, set `SITE_URL` in Netlify and rebuild. A local build without either variable is deliberately `noindex` and disallows crawling.

After publication, verify ownership in Google Search Console and Bing Webmaster Tools, submit `/sitemap.xml`, and add the website URL to the verified Google Business Profile and Instagram profile. These account-level steps require the owner's access and have not been performed by this repository. Keep prices and profile details consistent. `llms.txt` is an optional emerging convention, not a guaranteed AI indexing channel; structured data does not guarantee search rich results, AI citations, or rankings. FAQ rich results have restricted eligibility.

For a manual CLI deployment after authenticating:

```sh
npm run build
npx netlify-cli deploy --prod --dir=dist
```

WhatsApp enquiries open an external message for the visitor to review and send; they are not confirmed bookings. Google Maps is opened only after a visitor clicks its link. The hosting provider may retain standard access logs.
