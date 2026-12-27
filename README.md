# Ayshu'z — Postnatal Care & Wellness

Responsive business website for Ayshu'z in Mundappuram, Kolikkal, Poonoor. Built with semantic HTML, CSS and vanilla JavaScript, bundled by Vite. No database, patient data collection, analytics, or external font requests.

Live website: https://ayshuz.netlify.app

Source: https://github.com/Hashirnihal/ayshuz

## Develop and test

Requires Node.js 24 and npm.

```sh
npm ci
npm run dev
npm run build
npx playwright install chromium
npm test
```

The fifteen tests cover all 24 published room/duration prices, WhatsApp message encoding, package posters, navigation, FAQ, privacy dialogs, reduced motion, asset loading, overflow at five viewport widths, server-rendered pricing, and matching structured data. UX checks also verify 16px essential copy, 44px minimum package controls, mobile CTA visibility, persistent navigation, poster zoom/close controls, enquiry preference preservation, share-link restoration/validation, and clipboard-denial recovery. Set `PLAYWRIGHT_BASE_URL=https://ayshuz.netlify.app` to run the same tests against the public deployment.

## Usability

- Primary information uses 16px or larger text; supporting notes use 14px, with a darker muted colour for readability.
- Navigation stays available while scrolling. The mobile Call / WhatsApp bar replaces the floating button, with bottom spacing and safe-area support.
- Package changes announce the complete selection beside the controls. A visitor's explicitly selected enquiry service is not overwritten, and residential messages retain room and AC preferences.
- Each duration tile shows its published total for the selected room and cooling, so visitors can compare budgets without opening every option.
- The enquiry form previews the exact service or stay, accommodation, and published rate before opening WhatsApp. Choosing a different duration in the form recalculates its rate without changing the package picker.
- Family-share links contain only `stay`, `room`, and `ac` preferences and open at the package section. Invalid or incomplete links explicitly explain the default choice. Clipboard failures leave the link selected with manual-copy instructions; no personal details are put into share links.
- A three-step explanation distinguishes asking about care from confirming availability and booking terms. Compact mobile care cards retain their full text.
- Interactive pricing cards stay still; 3D tilt is limited to the decorative hero artwork. Decorative animations stop after a few cycles and respect reduced-motion preferences.
- Named dialogs provide a readable service summary, full-size poster link, image-loading feedback, and a close button that stays visible during scrolling.

These are implementation and heuristic UX checks, not a formal accessibility certification or a substitute for testing with actual mothers and family members. Real room photos, verified staff credentials, and consented testimonials would strengthen trust; do not invent them.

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

The `ayshuz` project is connected to `Hashirnihal/ayshuz` on the verified Netlify **Free** account. A read-only deploy key and native Netlify GitHub push webhook deploy changes to `main` automatically. `netlify.toml` configures the build (`npm run build`), publish directory (`dist`), Node version, and response security headers. No application secrets are needed.

Netlify's Free plan is usage-limited, not unlimited. Monitor the account's bandwidth and build quotas in the dashboard; do not enable paid upgrades or automatic purchases without approval. The hosted `netlify.app` subdomain does not require purchasing a domain. The optional injected Netlify badge is disabled using the account's included removal capability so it does not add third-party scripts or conflict with the site's Content Security Policy.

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
SITE_URL=https://ayshuz.netlify.app npm run build
npx netlify-cli deploy --prod --dir=dist
```

In PowerShell, set the build origin with `$env:SITE_URL='https://ayshuz.netlify.app'` before `npm run build`.

WhatsApp enquiries open an external message for the visitor to review and send; they are not confirmed bookings. Google Maps is opened only after a visitor clicks its link. The hosting provider may retain standard access logs.
