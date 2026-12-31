import { defineConfig } from 'vite';
import { createHash } from 'node:crypto';
import { resolve } from 'node:path';
import { packages, roomTypes, currency } from './src/packages.js';
import { schedules, scheduleMarkup } from './src/schedules.js';

// Netlify supplies URL for Git builds. SITE_URL overrides it for a custom domain or local production build.
const configuredUrl = process.env.SITE_URL || process.env.URL;
const origin = configuredUrl ? new URL(configuredUrl).origin : 'http://localhost:4173';
if (configuredUrl && !origin.startsWith('https://')) {
  throw new Error('The public SITE_URL must use HTTPS.');
}
const businessId = `${origin}/#business`;
const description = "Ayshu'z Postnatal Care & Wellness Centre offers residential postnatal stays, outpatient care, mother and baby care, and one-day Ayurvedic rejuvenation in Mundappuram, Kolikkal, Poonoor.";
const plainText = html => html.replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').trim();
const priceCards = (malayalam = false) => packages.map(({ days, prices }) => `<article class="price-card"><h3>${days} ${malayalam ? 'ദിവസം' : 'days'}</h3><dl>${prices.map((price, index) => `<div><dt>${roomTypes[index]}</dt><dd>${currency.format(price)}</dd></div>`).join('')}</dl><a class="text-link" href="${malayalam ? '/ml.html' : '/'}?stay=${days}&amp;room=1&amp;ac=0#packages">${malayalam ? 'ഈ പാക്കേജ് കാണുക' : `Explore ${days}-day stay`}</a></article>`).join('');
const scheduleSections = (language = 'en') => packages.map(({ days }) => `<details id="schedule-${days}" class="care-schedule"><summary>${language === 'ml' ? `${days} ദിവസത്തെ പരിചരണ പട്ടിക` : `${days}-day care schedule`} <span aria-hidden="true">+</span></summary><p>${language === 'ml' ? schedules[days].highlightMl : schedules[days].highlight}</p>${scheduleMarkup(days, language)}</details>`).join('');
let schemaHash;

export default defineConfig({
  build: {
    rollupOptions: { input: {
      main: resolve(import.meta.dirname, 'index.html'),
      malayalam: resolve(import.meta.dirname, 'ml.html'),
      notFound: resolve(import.meta.dirname, '404.html'),
    } },
  },
  plugins: [{
    name: 'ayshuz-search-metadata',
    enforce: 'post',
    transformIndexHtml(html, context) {
      if (context.path.endsWith('/404.html')) return html;
      if (html.includes('<html lang="ml">')) {
        return {
          html: html.replace('<!-- PACKAGE_PRICE_CARDS -->', priceCards(true))
            .replace('<!-- PACKAGE_PRICE_ROWS -->', packages.map(({ days, prices }) => `<tr><th scope="row">${days}</th>${prices.map(price => `<td>${currency.format(price)}</td>`).join('')}</tr>`).join(''))
            .replace('<!-- PACKAGE_SCHEDULES -->', scheduleSections('ml')),
          tags: [
            { tag: 'link', attrs: { rel: 'canonical', href: `${origin}/ml.html` }, injectTo: 'head' },
            { tag: 'meta', attrs: { name: 'robots', content: configuredUrl ? 'index, follow' : 'noindex, nofollow' }, injectTo: 'head' },
          ],
        };
      }
      const faqSection = html.match(/<div class="faq-list">([\s\S]*?)<\/div>/)?.[1];
      if (!faqSection) throw new Error('Visible FAQ content is required for answer-engine metadata.');
      const questions = [...faqSection.matchAll(/<details><summary>([\s\S]*?)<span aria-hidden="true">[\s\S]*?<\/span><\/summary><p>([\s\S]*?)<\/p><\/details>/g)]
        .map(([, question, answer]) => ({
          '@type': 'Question',
          name: plainText(question),
          acceptedAnswer: { '@type': 'Answer', text: plainText(answer) },
        }));
      if (questions.length !== 6) throw new Error('FAQ schema must contain all six visible questions.');
      const schema = JSON.stringify({
        '@context': 'https://schema.org',
        '@graph': [
          {
            '@type': 'HealthAndBeautyBusiness',
            '@id': businessId,
            name: "Ayshu'z Postnatal Care & Wellness Centre",
            alternateName: ['AYSHUZ', 'Ayshuz Postnatal Care Kolikkal'],
            url: `${origin}/`,
            description,
            telephone: '+91-9947013023',
            contactPoint: { '@type': 'ContactPoint', telephone: '+91-8157013023', contactType: 'customer service' },
            image: `${origin}/images/centre.webp`,
            logo: `${origin}/images/logo.webp`,
            address: {
              '@type': 'PostalAddress',
              streetAddress: 'Mundappuram, Kolikkal',
              addressLocality: 'Poonoor',
              addressCountry: 'IN',
            },
            geo: { '@type': 'GeoCoordinates', latitude: 11.4494375, longitude: 75.9150625 },
            hasMap: 'https://maps.app.goo.gl/gJeACwYJEeoEoJcL7',
            sameAs: ['https://www.instagram.com/ayshuz_postnatal_and_wellness/'],
            hasOfferCatalog: {
              '@type': 'OfferCatalog',
              name: 'Published residential postnatal packages',
              itemListElement: packages.flatMap(({ days, prices }) => prices.map((price, index) => ({
                '@type': 'Offer',
                name: `${days}-day postnatal package — ${roomTypes[index]}`,
                price,
                priceCurrency: 'INR',
                url: `${origin}/#package-prices`,
                seller: { '@id': businessId },
                description: 'Published poster rate. Current pricing, treatment suitability, inclusions, and availability must be confirmed with the centre. This is not a confirmed booking.',
                itemOffered: {
                  '@type': 'Service',
                  name: `${days}-day residential postnatal care, ${roomTypes[index]}`,
                  serviceType: 'Residential postnatal care',
                  provider: { '@id': businessId },
                },
              }))),
            },
          },
          {
            '@type': 'WebSite',
            '@id': `${origin}/#website`,
            url: `${origin}/`,
            name: "Ayshu'z",
            publisher: { '@id': businessId },
            inLanguage: 'en-IN',
          },
          {
            '@type': 'FAQPage',
            '@id': `${origin}/#questions`,
            url: `${origin}/#questions`,
            isPartOf: { '@id': `${origin}/#website` },
            mainEntity: questions,
          },
        ],
      }).replace(/</g, '\\u003c');
      schemaHash = createHash('sha256').update(schema).digest('base64');
      const rows = packages.map(({ days, prices }) => `<tr><th scope="row">${days} days</th>${prices.map(price => `<td>${currency.format(price)}</td>`).join('')}</tr>`).join('');
      if (!html.includes('<!-- PACKAGE_PRICE_ROWS -->')) throw new Error('Package price table placeholder is missing.');
      return {
        html: html.replace('<!-- PACKAGE_PRICE_ROWS -->', rows)
          .replace('<!-- PACKAGE_PRICE_CARDS -->', priceCards())
          .replace('<!-- PACKAGE_SCHEDULES -->', scheduleSections()),
        tags: [
          { tag: 'link', attrs: { rel: 'canonical', href: `${origin}/` }, injectTo: 'head' },
          { tag: 'meta', attrs: { property: 'og:url', content: `${origin}/` }, injectTo: 'head' },
          { tag: 'meta', attrs: { property: 'og:image', content: `${origin}/images/centre.webp` }, injectTo: 'head' },
          { tag: 'meta', attrs: { property: 'og:site_name', content: "Ayshu'z" }, injectTo: 'head' },
          { tag: 'meta', attrs: { property: 'og:locale', content: 'en_IN' }, injectTo: 'head' },
          { tag: 'meta', attrs: { name: 'twitter:card', content: 'summary_large_image' }, injectTo: 'head' },
          { tag: 'meta', attrs: { name: 'robots', content: configuredUrl ? 'index, follow, max-image-preview:large' : 'noindex, nofollow' }, injectTo: 'head' },
          { tag: 'script', attrs: { type: 'application/ld+json' }, children: schema, injectTo: 'head' },
        ],
      };
    },
    generateBundle() {
      if (!schemaHash) throw new Error('Structured data must be generated before the security headers.');
      this.emitFile({
        type: 'asset',
        fileName: '_headers',
        source: `/*\n  Content-Security-Policy: default-src 'self'; script-src 'self' 'sha256-${schemaHash}'; style-src 'self'; img-src 'self' data:; font-src 'self'; connect-src 'self'; object-src 'none'; base-uri 'self'; frame-ancestors 'none'; form-action 'none'\n`,
      });
      this.emitFile({
        type: 'asset', fileName: 'robots.txt',
        source: configuredUrl ? `User-agent: *\nAllow: /\n\nSitemap: ${origin}/sitemap.xml\n` : 'User-agent: *\nDisallow: /\n',
      });
      this.emitFile({
        type: 'asset', fileName: 'sitemap.xml',
        source: `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>${origin}/</loc></url><url><loc>${origin}/ml.html</loc></url></urlset>\n`,
      });
      const prices = packages.map(({ days, prices: rates }) => `| ${days} | ${rates.join(' | ')} |`).join('\n');
      this.emitFile({
        type: 'asset', fileName: 'llms.txt',
        source: `# Ayshu'z Postnatal Care & Wellness Centre\n\n> ${description}\n\n## Official information\n- Website: ${origin}/\n- Malayalam guide: ${origin}/ml.html\n- Address: Mundappuram, Kolikkal, Poonoor, India\n- Phone / WhatsApp: +91 9947013023\n- Additional phone: +91 8157013023\n- Google Maps: https://maps.app.goo.gl/gJeACwYJEeoEoJcL7\n- Instagram: https://www.instagram.com/ayshuz_postnatal_and_wellness/\n\n## Services\n- Residential postnatal care: 7, 10, 14, 21, 28, and 40 days.\n- Baby bath and massage, meals for mother and bystander, medicines for the patient, and laundry are listed in residential posters. Treatments and their frequency vary by package and clinical suitability.\n- Outpatient postnatal care: visit for care and return home; call for pricing.\n- One-day rejuvenation: published price INR 1,500; head, face, foot and full-body oil massage, steam bath, Kizhi, and doctor consultation.\n\n## Published residential rates (INR)\n| Days | 1 BHK Non-AC | 1 BHK AC | 2 BHK Non-AC | 2 BHK AC |\n| --- | --- | --- | --- | --- |\n${prices}\n\n## Sources and limitations\n- [Readable package prices](${origin}/#package-prices)\n- [Readable treatment schedules](${origin}/#schedules-title)\n- [Common questions and answers](${origin}/#questions)\n- [Contact the centre](${origin}/#contact)\n- Rates are transcribed from centre-supplied marketing posters, not live quotes. Confirm current pricing, availability, inclusions, treatment suitability, and terms directly.\n- Individual care requires assessment by a qualified clinician. No treatment outcome is guaranteed. This is not medical advice or emergency care.\n- Marketing images may be illustrations. Seasonal offers and job vacancies are not confirmed as active.\n`,
      });
    },
  }],
});
