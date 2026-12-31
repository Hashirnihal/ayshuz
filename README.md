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

The browser tests cover all 24 published room/duration prices, WhatsApp message encoding, package posters and readable schedules, navigation, FAQ, privacy dialogs, reduced motion, asset loading, responsive overflow (including the review's 500px viewport), server-rendered pricing, and matching structured data. UX checks verify readable copy, comfortable package controls, mobile artwork/CTA visibility, persistent dialog actions, contextual quick-contact links, form-visible contact-bar suppression, enquiry preference preservation, share-link restoration/validation, and clipboard-denial recovery. They also cover the Malayalam guide and branded 404. Set `PLAYWRIGHT_BASE_URL=https://ayshuz.netlify.app` to run the same tests against the public deployment.

## Usability

- Primary information uses 16px or larger text; supporting notes use 14px, with a darker muted colour for readability.
- Navigation stays available while scrolling. The mobile Call / WhatsApp bar replaces the floating button, with bottom spacing and safe-area support.
- Package changes announce the complete selection beside the controls; the duplicate visual price strip is mobile-only. Room and duration selections use the same dark-green style. A visitor's explicitly selected enquiry service is not overwritten by the picker, and residential messages retain room and AC preferences.
- Each duration tile shows its published total for the selected room and cooling, so visitors can compare budgets without opening every option.
- The enquiry form previews the exact service or stay, accommodation, and published rate before opening WhatsApp. Choosing a different duration in the form recalculates its rate without changing the package picker.
- Family-share links contain only `stay`, `room`, and `ac` preferences and open at the package section. Invalid or incomplete links explicitly explain the default choice. Clipboard failures leave the link selected with manual-copy instructions; no personal details are put into share links.
- A three-step explanation distinguishes asking about care from confirming availability and booking terms. Compact mobile care cards retain their full text.
- Interactive pricing cards stay still; 3D tilt is limited to the decorative hero artwork. Decorative animations stop after a few cycles and respect reduced-motion preferences.
- Named dialogs provide a readable treatment schedule, optional package poster, image-loading feedback, and persistent close/WhatsApp controls. Quick-contact links reflect the enquiry service, including services opened from the outpatient/wellness cards. Floating contact controls disappear while the enquiry form or a dialog is visible.
- Mobile price comparison uses six duration cards with all four prices; desktop retains the table. Outpatient text and its action stack at mobile widths. The smaller mother/baby artwork appears alongside the mobile headline.
- The Malayalam page preserves the approved Malayalam wording but uses the same hero artwork, navigation, care cards, interactive package selector, room controls, comparison layouts, centre imagery, dialogs, contact form and animations as English. Both pages load the same stylesheet and JavaScript. Language switching carries only stay/room/AC preferences; names are never included. All six readable schedules, treatment labels, frequencies, highlights and dialog summaries are also translated; the supplied poster artwork remains English. Tests check every duration for untranslated schedule/highlight text and mobile dialog overflow.

These are implementation and heuristic UX checks, not a formal accessibility certification or a substitute for testing with actual mothers and family members. Real room photos, verified staff credentials, and consented testimonials would strengthen trust; do not invent them.

## Content

- Package rates and room options: `src/packages.js` (shared by the selector, static comparison table, structured data, and AI-readable summary).
- Treatment frequencies and duration-specific highlights: `src/schedules.js`, transcribed from the six posters and rendered as normal HTML on the page and in the dialog. Names are service labels, not clinician-approved explanations or endorsements. All treatments require assessment.
- Public copy, phone numbers, FAQs and privacy information: `index.html`.
- Directions link to the centre's owner-provided Google Maps pin. Instagram links use `ayshuz_postnatal_and_wellness`, without tracking parameters.
- Colours, responsive layouts, and motion: `src/style.css`.
- Optimized source artwork and extracted logo/favicon: `public/images/`.
- The 10-day 2 BHK AC price is **₹39,990**. The 40-day 2 BHK AC price is **₹1,35,000**, visually verified against its poster and explicitly confirmed by the owner during the PDF review update. The previous ₹1,35,500 transcription was incorrect.
- Four owner-supplied Google review permalinks use the display names verified on the linked Google Maps reviews: Fathima Hanna, misna jebin, Fathima Kunjol and Syama k. Review text, star counts and aggregate-rating schema are not republished.
- The one-day therapist availability and English outpatient description reflect their supplied posters; they do not establish staff identities, credentials, night coverage or the assigned postnatal therapist.
- `404.html` is Netlify's native branded error page; do not add an SPA catch-all redirect that turns unknown URLs into successful home-page responses.
- Original seasonal offers and recruitment posters are not presented as active offers or current vacancies.
- Supplied images are marketing material and may be illustrations. Do not describe them as independent evidence of clinical outcomes.
- Treatment suitability, current prices, availability, and booking/cancellation terms must be confirmed directly with the centre.

The image preparation script is optional: `node scripts/prepare-assets.mjs "<original-attachment-directory>"`. It reads the supplied attachments without modifying them. Generated public assets are already included.

The six package posters have spelling-only corrections for Complimentary, Alternate Days, Kizhi, Njavara Kizhi and times, as applicable. Prices, frequencies, photographs and logos are unchanged. `node scripts/correct-poster-spelling.mjs "<original-webp-directory>" "<separate-output-directory>"` reproduces these edits from the original 768 x 1152 WebP assets (not the already-corrected files). It verifies decoded pixels outside the edited text regions are unchanged and saves lossless WebP files. Rendering uses Times New Roman and Arial Narrow; inspect all outputs before replacing public images, particularly on machines without those fonts. Original assets remain in Git history.

### Owner input still needed from the PDF review

- Staff names, roles, qualifications and consented photos; who treats postnatal mothers; night cover, emergency procedure and referral hospital.
- Six to ten real interior/room/bathroom/treatment/food photos. No stock images are represented as actual facilities.
- The owner confirmed treatment timing and details depend on each patient's condition, so the website does not generalize clinical plans or recommend a stay by recovery need. Package-choice FAQs compare only the published schedules. Any future medical explanations require clinician review.
- Price effective date, response time, deposit and cancellation policy. No dates, guarantees or terms have been invented; pricing caveats remain where needed.
- The owner confirmed the existing Malayalam wording during the layout-consistency fix. Newly translated schedule terminology should also be reviewed by the centre; translation does not establish treatment suitability.
- Changing the WhatsApp Business display name to “Ayshu’z Postnatal Care” requires the owner's WhatsApp account access and is not a website change.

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
