import type { VercelRequest, VercelResponse } from '@vercel/node';
import { fetchAllArticles, SITE_URL } from './_lib/heycatch.js';
import { getActiveTopics } from './_lib/blogTopics.js';
import { DEFAULT_BLOG_AUTHOR } from './_lib/blogAuthor.js';
import {
  FOUNDER_PROFILE,
  getAbsoluteFounderPhotoUrl,
  getFounderPhotoUrl,
  getFounderSameAsUrls,
  getFounderSocialLinks,
} from './_lib/founderProfile.js';
import { renderAboutTestimonialsHtml } from './_lib/testimonials.js';
import {
  buildBreadcrumbJsonLd,
  escapeHtml,
  renderBreadcrumbs,
  renderShell,
} from './_lib/blogRenderer.js';
import {
  renderContactPage,
  renderDayToDuskTwilightPage,
  renderDeclutterAndItemRemovalPage,
  renderSkyAndLawnPage,
  renderTermsPage,
  renderUserGuidePage,
  renderVirtualStagingSoftwarePage,
  renderVsBoxBrowniePage,
  renderVsIndexPage,
  renderVsVirtualStagingAiPage,
} from './_lib/seoPages.js';

type StaticPageKey =
  | 'about'
  | 'privacy'
  | 'refund-policy'
  | 'mls-compliance'
  | 'virtual-staging-software'
  | 'sky-and-lawn-retouching'
  | 'declutter-and-item-removal'
  | 'day-to-dusk-twilight'
  | 'vs'
  | 'vs-boxbrownie'
  | 'vs-virtual-staging-ai'
  | 'user-guide'
  | 'terms'
  | 'contact';

function renderAboutPage(activeTopics: ReturnType<typeof getActiveTopics>): string {
  const canonicalUrl = `${SITE_URL}/about`;
  const author = DEFAULT_BLOG_AUTHOR;
  const breadcrumbsHtml = renderBreadcrumbs([
    { name: 'Home', href: '/' },
    { name: 'About' },
  ]);
  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: 'Home', url: `${SITE_URL}/` },
    { name: 'About', url: canonicalUrl },
  ]);
  const founderPhotoUrl = getFounderPhotoUrl();
  const founderAbsolutePhotoUrl = getAbsoluteFounderPhotoUrl(SITE_URL);
  const founderSocialLinks = getFounderSocialLinks();
  const founderSameAs = getFounderSameAsUrls();
  const founderMediaHtml = founderPhotoUrl
    ? `<img src="${escapeHtml(founderPhotoUrl)}" alt="${escapeHtml(FOUNDER_PROFILE.photoAlt)}" class="founder-photo" width="76" height="76" loading="lazy" decoding="async">`
    : `<div class="founder-monogram" aria-hidden="true">${escapeHtml(FOUNDER_PROFILE.initials)}</div>`;
  const founderSocialLinksHtml = founderSocialLinks
    .map(
      (link) =>
        `<a href="${escapeHtml(link.href)}" target="_blank" rel="noopener noreferrer">${escapeHtml(link.label)}</a>`
    )
    .join('\n          ');

  const aboutPageJsonLd: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'AboutPage',
    name: 'About Our Digital Dwelling',
    url: canonicalUrl,
    description:
      'Meet Dennis M. Carbo, founder of Our Digital Dwelling Inc., and see how we handle listing photo privacy, Stripe billing, and NAR/MLS compliance.',
    mainEntity: {
      '@type': 'Person',
      name: author.name,
      jobTitle: author.jobTitle || 'Founder',
      url: author.url,
      ...(founderAbsolutePhotoUrl ? { image: founderAbsolutePhotoUrl } : {}),
      ...(founderSameAs.length > 0 ? { sameAs: founderSameAs } : {}),
      worksFor: {
        '@type': 'Organization',
        name: 'Our Digital Dwelling Inc.',
        url: SITE_URL,
      },
    },
  };

  const bodyHtml = `
    ${breadcrumbsHtml}
    <header class="blog-index-header">
      <h1>About Our Digital Dwelling</h1>
      <p class="topic-intro">Virtual staging and everyday listing photo fixes built for real estate agents who want clean, MLS-ready photos without learning Photoshop or waiting days for manual edits.</p>
    </header>

    <section class="founder-card" aria-label="Founder">
      ${founderMediaHtml}
      <div class="founder-details">
        <p class="founder-role">${escapeHtml(author.jobTitle || 'Founder')} &middot; Our Digital Dwelling Inc.</p>
        <h2 class="founder-name">${escapeHtml(author.name)}</h2>
        <div class="prose">
          <p>Our Digital Dwelling is built and run by <strong>${escapeHtml(author.name)}</strong> at Our Digital Dwelling Inc. The platform focuses on the listing photo requests agents run into every week: decluttering lived-in counters and rooms, emptying cluttered spaces before staging, fixing gray skies and brown lawns, converting daytime exteriors to twilight, and keeping untouched originals alongside watermarked staged downloads for MLS compliance.</p>
          <p>When you email <a href="mailto:${escapeHtml(FOUNDER_PROFILE.supportEmail)}">${escapeHtml(FOUNDER_PROFILE.supportEmail)}</a> about a tricky listing photo or an account question, you reach our direct support team (Monday&ndash;Friday, 9am&ndash;6pm EST) &mdash; not an automated dead end.</p>
        </div>
        <div class="founder-links">
          <a href="${escapeHtml(author.url)}">Read listing photo guides by ${escapeHtml(author.name)} &rarr;</a>
          <a href="mailto:${escapeHtml(FOUNDER_PROFILE.supportEmail)}">Email ${escapeHtml(FOUNDER_PROFILE.supportEmail)}</a>
          ${founderSocialLinksHtml}
        </div>
      </div>
    </section>
${renderAboutTestimonialsHtml()}
    <div class="prose">
      <h2>How we protect your listings and your billing</h2>
      <div class="trust-grid">
        <div class="trust-box">
          <h3>Try with 7 free credits</h3>
          <p>Every new account starts with 7 free credits and full access to every interior and exterior tool &mdash; no credit card required to test it on your own listing photos.</p>
        </div>
        <div class="trust-box">
          <h3>Stripe checkout &amp; self-serve cancellation</h3>
          <p>Monthly plans and pay-as-you-go credit packs are processed securely by Stripe. You can switch plans or cancel anytime from the Stripe customer portal.</p>
        </div>
        <div class="trust-box">
          <h3>Built-in NAR/MLS disclosure tools</h3>
          <p>Add legible &ldquo;Virtually Staged&rdquo; or &ldquo;Digitally Enhanced&rdquo; watermarks at download and keep untouched original photos saved right beside staged versions.</p>
        </div>
        <div class="trust-box">
          <h3>You own your listing photos</h3>
          <p>Uploaded photos stay in your private account projects and can be deleted photo-by-photo, by property folder, or with full account deletion at any time.</p>
        </div>
      </div>

      <h2>Direct contact &amp; community</h2>
      <ul>
        <li><strong>Customer support (Mon&ndash;Fri, 9am&ndash;6pm EST):</strong> <a href="mailto:support@ourdigitaldwelling.com">support@ourdigitaldwelling.com</a></li>
        <li><strong>Billing &amp; refund disputes (48-business-hour response):</strong> <a href="mailto:disputes@ourdigitaldwelling.com">disputes@ourdigitaldwelling.com</a></li>
        <li><strong>Community &amp; tutorials:</strong> <a href="https://www.facebook.com/share/g/1WuHB7Kb3S/?mibextid=wwXIfr" target="_blank" rel="noopener noreferrer">Facebook Community Group</a>, <a href="https://instagram.com/ourdigitaldwelling" target="_blank" rel="noopener noreferrer">Instagram (@ourdigitaldwelling)</a>, and <a href="https://www.youtube.com/@OurDigitalDwelling" target="_blank" rel="noopener noreferrer">YouTube (@OurDigitalDwelling)</a></li>
      </ul>

      <h2>Policies &amp; compliance resources</h2>
      <ul>
        <li><a href="/mls-compliance">NAR/MLS Virtual Staging Compliance Guide</a> &mdash; watermark rules, disclosure checklist, and California AB 723 best practices</li>
        <li><a href="/privacy">Privacy &amp; Listing Photo Data Policy</a> &mdash; photo ownership, storage, AI processing, and deletion controls</li>
        <li><a href="/refund-policy">Refund &amp; Dispute Policy</a> &mdash; Custom Refinement retries, refund eligibility, and billing dispute terms</li>
      </ul>
    </div>
  `;

  return renderShell({
    title: 'About Us - Our Digital Dwelling',
    description:
      'Meet Dennis M. Carbo, founder of Our Digital Dwelling Inc. Learn how we handle real estate listing photo privacy, Stripe billing, refunds, and NAR/MLS compliance.',
    canonicalUrl,
    ogType: 'website',
    authorName: author.name,
    extraJsonLd: [aboutPageJsonLd, breadcrumbJsonLd],
    bodyHtml,
    showBlogNavLink: true,
    activeTopics,
    activeNavSlug: 'about',
  });
}

function renderPrivacyPage(activeTopics: ReturnType<typeof getActiveTopics>): string {
  const canonicalUrl = `${SITE_URL}/privacy`;
  const breadcrumbsHtml = renderBreadcrumbs([
    { name: 'Home', href: '/' },
    { name: 'Privacy Policy' },
  ]);
  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: 'Home', url: `${SITE_URL}/` },
    { name: 'Privacy Policy', url: canonicalUrl },
  ]);

  const bodyHtml = `
    ${breadcrumbsHtml}
    <header class="blog-index-header">
      <h1>Privacy &amp; Listing Photo Data Policy</h1>
      <p class="topic-intro">How Our Digital Dwelling Inc. stores, processes, and deletes your listing photos, account details, and billing information.</p>
    </header>

    <div class="prose">
      <div class="info-card">
        <h3>Plain-English summary for real estate agents</h3>
        <ul class="checklist">
          <li><strong>You retain ownership</strong> of every original listing photo you upload.</li>
          <li><strong>Private project storage:</strong> Uploaded originals and staged outputs are stored in your private account workspace so you can keep originals alongside staged files for MLS rules.</li>
          <li><strong>Delete anytime:</strong> Delete an individual photo, an entire property folder, or your whole account and stored files directly from the app.</li>
          <li><strong>Stripe handles payments:</strong> Card numbers are entered on Stripe Checkout and never touch Our Digital Dwelling servers.</li>
        </ul>
      </div>

      <h2>1. Listing photos and property projects</h2>
      <p>When you upload interior or exterior listing photos, you retain full ownership of your original images. You grant Our Digital Dwelling Inc. permission solely to store, process, and return your requested edits (such as virtual staging, decluttering, sky/lawn adjustments, twilight conversion, and 4K upscaling).</p>
      <p>Your photos are saved under your individual account in Google Cloud / Firebase Storage and organized by property project so you can revisit projects and download untouched originals alongside staged copies whenever your MLS requires them.</p>

      <h2>2. AI image processing</h2>
      <p>To generate staged photos, refinements, and 4K downloads, your uploaded image and edit instructions are transmitted securely to our image-processing providers (Google Gemini API and Replicate for 4K upscaling) strictly to produce your requested output. We do not publish, resell, or share your listing photos with other agents or public galleries.</p>

      <h2>3. Account, payment, and email data</h2>
      <ul>
        <li><strong>Account credentials:</strong> Email address, display name, and sign-in authentication are managed through Firebase Authentication (email/password or Google Sign-In).</li>
        <li><strong>Billing &amp; subscriptions:</strong> All paid subscriptions and credit packs are processed by <strong>Stripe</strong>. We receive your subscription status and credit allocation, not your credit card number. You can manage or cancel billing directly in the Stripe customer portal.</li>
        <li><strong>Emails:</strong> Transactional verification emails and optional product updates are delivered via Resend. Every marketing email includes a one-click unsubscribe link, or you can email <a href="mailto:support@ourdigitaldwelling.com">support@ourdigitaldwelling.com</a>.</li>
        <li><strong>Product analytics:</strong> We use HeyCatch analytics to measure site performance and feature reliability.</li>
      </ul>

      <h2>4. Deleting your photos and account</h2>
      <p>You control how long your listing photos stay in your account:</p>
      <ul>
        <li><strong>Delete a property project:</strong> Removing a project deletes both the original and staged image files stored in that project from cloud storage and your project list.</li>
        <li><strong>Delete your account:</strong> Using the account deletion control in your profile permanently deletes your account, profile record, and stored projects.</li>
        <li><strong>Manual removal requests:</strong> You can also request deletion or ask privacy questions at <a href="mailto:support@ourdigitaldwelling.com">support@ourdigitaldwelling.com</a> or <a href="mailto:legal@ourdigitaldwelling.com">legal@ourdigitaldwelling.com</a>.</li>
      </ul>

      <h2>5. Contact</h2>
      <p>Our Digital Dwelling Inc. &middot; Customer Support: <a href="mailto:support@ourdigitaldwelling.com">support@ourdigitaldwelling.com</a> (Monday&ndash;Friday, 9am&ndash;6pm EST) &middot; Legal &amp; Privacy: <a href="mailto:legal@ourdigitaldwelling.com">legal@ourdigitaldwelling.com</a>.</p>
    </div>
  `;

  return renderShell({
    title: 'Privacy & Listing Photo Data Policy - Our Digital Dwelling',
    description:
      'How Our Digital Dwelling Inc. handles uploaded listing photos, ownership, private cloud storage, AI processing, Stripe payments, and permanent deletion.',
    canonicalUrl,
    ogType: 'website',
    extraJsonLd: [breadcrumbJsonLd],
    bodyHtml,
    showBlogNavLink: true,
    activeTopics,
    activeNavSlug: 'privacy',
  });
}

function renderRefundPolicyPage(activeTopics: ReturnType<typeof getActiveTopics>): string {
  const canonicalUrl = `${SITE_URL}/refund-policy`;
  const breadcrumbsHtml = renderBreadcrumbs([
    { name: 'Home', href: '/' },
    { name: 'Refund Policy' },
  ]);
  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: 'Home', url: `${SITE_URL}/` },
    { name: 'Refund Policy', url: canonicalUrl },
  ]);

  const bodyHtml = `
    ${breadcrumbsHtml}
    <header class="blog-index-header">
      <h1>Refund &amp; Dispute Policy</h1>
      <p class="topic-intro">Clear terms for our 7-credit free trial, Custom Refinement retries, refund eligibility, Stripe cancellation, and 48-business-hour dispute resolution.</p>
    </header>

    <div class="prose">
      <div class="info-card">
        <h3>Key billing &amp; refund terms at a glance</h3>
        <ul class="checklist">
          <li><strong>Free trial first:</strong> Start with 7 free credits and test every style &mdash; no credit card required.</li>
          <li><strong>Cancel anytime:</strong> Manage or cancel monthly subscriptions directly through the Stripe customer portal.</li>
          <li><strong>Refund eligibility:</strong> Issued for verified technical failures, duplicate billing, or severe unusable architectural distortion after refinement attempts.</li>
          <li><strong>48-business-hour dispute response:</strong> Reach a real person at <a href="mailto:disputes@ourdigitaldwelling.com">disputes@ourdigitaldwelling.com</a>.</li>
        </ul>
      </div>

      <h2>1. Our Commitment</h2>
      <p>At Our Digital Dwelling, we strive to provide reliable virtual staging and listing photo editing. We understand that architectural visualization is subjective, and we are committed to helping you get listing-ready results.</p>

      <h2>2. Satisfaction &amp; Custom Refinement</h2>
      <p>Instead of leaving you stuck with an off-target first pass, our editor includes a Custom Refinement tool so you can adjust prompts, tweak furniture placement, or switch styles until the room looks right. Most visual issues are resolved within 1&ndash;2 refinement cycles.</p>

      <h2>3. Refund Eligibility</h2>
      <p>Refunds are issued on a case-by-case basis under the following conditions:</p>
      <ul>
        <li><strong>Verified technical failure:</strong> The service was unable to return any image result despite successful payment and a valid photo upload.</li>
        <li><strong>Duplicate billing:</strong> You were accidentally charged more than once for the same subscription or credit package.</li>
        <li><strong>Unusable quality:</strong> Severe AI-generated architectural distortion that remains unusable after multiple refinement attempts.</li>
      </ul>

      <h2>4. Dispute Process</h2>
      <p>If you have a disagreement regarding a charge or output quality, please email <a href="mailto:disputes@ourdigitaldwelling.com">disputes@ourdigitaldwelling.com</a> before initiating a chargeback with your bank. We aim to resolve all billing disputes within 48 business hours. General support is also available Monday&ndash;Friday, 9am&ndash;6pm EST at <a href="mailto:support@ourdigitaldwelling.com">support@ourdigitaldwelling.com</a>.</p>

      <h2>5. Chargebacks</h2>
      <p>Unfounded chargebacks (disputing a charge that was validly authorized) may result in permanent suspension of your account and removal of staged photos from our servers to prevent unauthorized commercial use.</p>

      <p><em>Last Updated: May 2025</em></p>
    </div>
  `;

  return renderShell({
    title: 'Refund & Dispute Policy - Our Digital Dwelling',
    description:
      'Refund eligibility, Custom Refinement retries, Stripe subscription cancellation, and 48-business-hour billing dispute terms for Our Digital Dwelling.',
    canonicalUrl,
    ogType: 'website',
    extraJsonLd: [breadcrumbJsonLd],
    bodyHtml,
    showBlogNavLink: true,
    activeTopics,
    activeNavSlug: 'refund-policy',
  });
}

function renderMlsCompliancePage(activeTopics: ReturnType<typeof getActiveTopics>): string {
  const canonicalUrl = `${SITE_URL}/mls-compliance`;
  const breadcrumbsHtml = renderBreadcrumbs([
    { name: 'Home', href: '/' },
    { name: 'NAR/MLS Compliance' },
  ]);
  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: 'Home', url: `${SITE_URL}/` },
    { name: 'NAR/MLS Compliance', url: canonicalUrl },
  ]);

  const bodyHtml = `
    ${breadcrumbsHtml}
    <header class="blog-index-header">
      <h1>Virtual Staging and NAR/MLS Compliance</h1>
      <p class="topic-intro">How Our Digital Dwelling helps agents use virtually staged and retouched listing photos while staying compliant with NAR Article 12, FTC guidelines, and regional MLS rules.</p>
    </header>

    <div class="prose">
      <div class="info-card">
        <h3>Built into Our Digital Dwelling</h3>
        <ul class="checklist">
          <li><strong>Built-In Watermark Tools:</strong> Apply legible &ldquo;Virtually Staged&rdquo; or &ldquo;Digitally Enhanced&rdquo; labels directly onto images before downloading.</li>
          <li><strong>Original Image Retention:</strong> Untouched source photos stay saved alongside your staged copies so you can upload both to the MLS or satisfy California AB 723 requirements.</li>
        </ul>
      </div>

      <h2>Why disclosure watermarks matter in the US</h2>
      <ol>
        <li><strong>FTC Truth in Advertising:</strong> Presenting digitally altered listing photography without a clear disclaimer risks deceptive-marketing liability. A readable watermark immediately discloses the edit.</li>
        <li><strong>NAR Code of Ethics Article 12:</strong> Realtors&reg; must present a true picture in all advertising and explicitly disclose digital alterations.</li>
        <li><strong>Regional MLS Bylaws:</strong> Most MLS boards require a visible overlay label on altered photos, a matching photo caption, disclosure in public/private remarks, and cosmetic-only edits with no structural changes.</li>
      </ol>

      <h2>What virtual staging must not alter</h2>
      <ul>
        <li>Do not add, remove, or change walls, windows, doors, ceilings, or room dimensions.</li>
        <li>Do not hide water damage, cracks, mold, or other material defects.</li>
        <li>Do not remove permanent fixtures or alter the real view outside windows.</li>
        <li>Do not insert people into listing photos (Fair Housing Act risk).</li>
      </ul>

      <h2>Pre-upload MLS verification checklist</h2>
      <ul class="checklist">
        <li>Legible watermark overlay applied directly on each altered image</li>
        <li>Photo caption and public listing remarks clearly disclose virtual staging</li>
        <li>Untouched original photos uploaded alongside staged versions where required (including California AB 723)</li>
        <li>No structural elements removed or material defects concealed</li>
        <li>Local MLS bylaws and brokerage compliance guidelines checked</li>
      </ul>

      <p>Questions about how watermarks or original-file exports work in the editor? Email <a href="mailto:support@ourdigitaldwelling.com">support@ourdigitaldwelling.com</a>.</p>
    </div>
  `;

  return renderShell({
    title: 'NAR/MLS Compliance Guide - Our Digital Dwelling',
    description:
      'Built-in Virtually Staged watermarks, original photo retention, and an NAR Article 12 / MLS compliance checklist for real estate agents.',
    canonicalUrl,
    ogType: 'website',
    extraJsonLd: [breadcrumbJsonLd],
    bodyHtml,
    showBlogNavLink: true,
    activeTopics,
    activeNavSlug: 'mls-compliance',
  });
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.setHeader('Allow', 'GET, HEAD');
    return res.status(405).send('Method Not Allowed');
  }

  const rawPage = Array.isArray(req.query.page) ? req.query.page[0] : req.query.page;
  const pageKey = (typeof rawPage === 'string' ? rawPage.trim().toLowerCase() : '') as StaticPageKey;

  const { articles } = await fetchAllArticles();
  const activeTopics = getActiveTopics(articles);

  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.setHeader('Cache-Control', 'public, s-maxage=300, stale-while-revalidate=120');

  switch (pageKey) {
    case 'about':
      return res.status(200).send(renderAboutPage(activeTopics));
    case 'privacy':
      return res.status(200).send(renderPrivacyPage(activeTopics));
    case 'refund-policy':
      return res.status(200).send(renderRefundPolicyPage(activeTopics));
    case 'mls-compliance':
      return res.status(200).send(renderMlsCompliancePage(activeTopics));
    case 'virtual-staging-software':
      return res.status(200).send(renderVirtualStagingSoftwarePage(activeTopics));
    case 'sky-and-lawn-retouching':
      return res.status(200).send(renderSkyAndLawnPage(activeTopics));
    case 'declutter-and-item-removal':
      return res.status(200).send(renderDeclutterAndItemRemovalPage(activeTopics));
    case 'day-to-dusk-twilight':
      return res.status(200).send(renderDayToDuskTwilightPage(activeTopics));
    case 'vs':
      return res.status(200).send(renderVsIndexPage(activeTopics));
    case 'vs-boxbrownie':
      return res.status(200).send(renderVsBoxBrowniePage(activeTopics));
    case 'vs-virtual-staging-ai':
      return res.status(200).send(renderVsVirtualStagingAiPage(activeTopics));
    case 'user-guide':
      return res.status(200).send(renderUserGuidePage(activeTopics));
    case 'terms':
      return res.status(200).send(renderTermsPage(activeTopics));
    case 'contact':
      return res.status(200).send(renderContactPage(activeTopics));
    default:
      res.setHeader('Cache-Control', 'public, s-maxage=60');
      return res.status(404).send('Not Found');
  }
}
