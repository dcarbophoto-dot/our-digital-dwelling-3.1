import { SITE_URL } from './heycatch.js';
import type { ActiveBlogTopic } from './blogTopics.js';
import {
  buildBreadcrumbJsonLd,
  escapeHtml,
  renderBreadcrumbs,
  renderShell,
} from './blogRenderer.js';

export interface FaqItem {
  question: string;
  answer: string;
}

export function buildFaqJsonLd(items: FaqItem[]): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: items.map((item) => ({
      '@type': 'Question',
      name: item.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: item.answer,
      },
    })),
  };
}

export function buildProductJsonLd(): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: 'Our Digital Dwelling Virtual Staging & Real Estate Photo Editing',
    description:
      'Self-serve virtual staging software and real estate photo editing platform for Realtors: interior staging, decluttering, item removal, sky and lawn retouching, season changes, day-to-dusk twilight conversions, free 4K downloads, and built-in NAR/MLS disclosure watermarks.',
    image: `${SITE_URL}/og-image.jpg`,
    url: `${SITE_URL}/virtual-staging-software`,
    category: 'Virtual Staging Software',
    brand: {
      '@type': 'Brand',
      name: 'Our Digital Dwelling',
    },
    offers: [
      {
        '@type': 'Offer',
        name: 'Free Trial (7 Credits)',
        price: '0.00',
        priceCurrency: 'USD',
        availability: 'https://schema.org/InStock',
        url: `${SITE_URL}/`,
        description: '7 free credits with no credit card required; 1 credit per edit during trial.',
      },
      {
        '@type': 'Offer',
        name: 'Basic Monthly Subscription (20 Credits/Month)',
        price: '29.99',
        priceCurrency: 'USD',
        availability: 'https://schema.org/InStock',
        url: `${SITE_URL}/virtual-staging-software`,
        description: '20 monthly credits ($1.50 per credit), all interior and exterior tools, and free 4K downloads.',
      },
      {
        '@type': 'Offer',
        name: 'Standard Monthly Subscription (45 Credits/Month)',
        price: '49.99',
        priceCurrency: 'USD',
        availability: 'https://schema.org/InStock',
        url: `${SITE_URL}/virtual-staging-software`,
        description: '45 monthly credits ($1.11 per credit), all interior and exterior tools, and free 4K downloads.',
      },
      {
        '@type': 'Offer',
        name: 'Premium Monthly Subscription (100 Credits/Month)',
        price: '99.99',
        priceCurrency: 'USD',
        availability: 'https://schema.org/InStock',
        url: `${SITE_URL}/virtual-staging-software`,
        description: '100 monthly credits ($1.00 per credit), all interior and exterior tools, and free 4K downloads.',
      },
      {
        '@type': 'Offer',
        name: 'Pay-As-You-Go 25 Credit Pack',
        price: '39.99',
        priceCurrency: 'USD',
        availability: 'https://schema.org/InStock',
        url: `${SITE_URL}/virtual-staging-software`,
        description: 'One-time purchase of 25 credits ($1.60 per credit) with no recurring subscription.',
      },
      {
        '@type': 'Offer',
        name: 'Pay-As-You-Go 50 Credit Pack',
        price: '69.99',
        priceCurrency: 'USD',
        availability: 'https://schema.org/InStock',
        url: `${SITE_URL}/virtual-staging-software`,
        description: 'One-time purchase of 50 credits ($1.40 per credit) with no recurring subscription.',
      },
      {
        '@type': 'Offer',
        name: 'Pay-As-You-Go 100 Credit Pack',
        price: '119.99',
        priceCurrency: 'USD',
        availability: 'https://schema.org/InStock',
        url: `${SITE_URL}/virtual-staging-software`,
        description: 'One-time purchase of 100 credits ($1.20 per credit) with no recurring subscription.',
      },
    ],
  };
}

function renderFaqSection(items: FaqItem[], heading = 'Frequently asked questions'): string {
  return `
    <section class="faq-section" aria-label="${escapeHtml(heading)}">
      <h2>${escapeHtml(heading)}</h2>
      <div class="faq-list">
        ${items
          .map(
            (item) => `<div class="faq-item">
          <h3>${escapeHtml(item.question)}</h3>
          <p>${escapeHtml(item.answer)}</p>
        </div>`
          )
          .join('\n        ')}
      </div>
    </section>
  `;
}

function renderPricingTableHtml(): string {
  return `
    <div class="compare-table-wrap">
      <table class="compare-table stack-table">
        <thead>
          <tr>
            <th scope="col">Plan or Credit Pack</th>
            <th scope="col">Price</th>
            <th scope="col">Credits Included</th>
            <th scope="col">Cost per Credit</th>
            <th scope="col">Billing Type</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td data-label="Plan or Credit Pack"><strong>Free Trial</strong></td>
            <td data-label="Price">$0</td>
            <td data-label="Credits Included">7 credits (1 credit per edit during trial)</td>
            <td data-label="Cost per Credit">Free</td>
            <td data-label="Billing Type">No credit card required</td>
          </tr>
          <tr>
            <td data-label="Plan or Credit Pack"><strong>Basic Plan</strong></td>
            <td data-label="Price">$29.99 / mo</td>
            <td data-label="Credits Included">20 monthly credits</td>
            <td data-label="Cost per Credit">$1.50</td>
            <td data-label="Billing Type">Monthly via Stripe (cancel anytime)</td>
          </tr>
          <tr>
            <td data-label="Plan or Credit Pack"><strong>Standard Plan</strong></td>
            <td data-label="Price">$49.99 / mo</td>
            <td data-label="Credits Included">45 monthly credits</td>
            <td data-label="Cost per Credit">$1.11</td>
            <td data-label="Billing Type">Monthly via Stripe (cancel anytime)</td>
          </tr>
          <tr>
            <td data-label="Plan or Credit Pack"><strong>Premium Plan</strong></td>
            <td data-label="Price">$99.99 / mo</td>
            <td data-label="Credits Included">100 monthly credits</td>
            <td data-label="Cost per Credit">$1.00</td>
            <td data-label="Billing Type">Monthly via Stripe (cancel anytime)</td>
          </tr>
          <tr>
            <td data-label="Plan or Credit Pack"><strong>25 Credit Pack</strong></td>
            <td data-label="Price">$39.99</td>
            <td data-label="Credits Included">25 credits</td>
            <td data-label="Cost per Credit">$1.60</td>
            <td data-label="Billing Type">One-time pay-as-you-go</td>
          </tr>
          <tr>
            <td data-label="Plan or Credit Pack"><strong>50 Credit Pack</strong></td>
            <td data-label="Price">$69.99</td>
            <td data-label="Credits Included">50 credits</td>
            <td data-label="Cost per Credit">$1.40</td>
            <td data-label="Billing Type">One-time pay-as-you-go</td>
          </tr>
          <tr>
            <td data-label="Plan or Credit Pack"><strong>100 Credit Pack</strong></td>
            <td data-label="Price">$119.99</td>
            <td data-label="Credits Included">100 credits</td>
            <td data-label="Cost per Credit">$1.20</td>
            <td data-label="Billing Type">One-time pay-as-you-go</td>
          </tr>
        </tbody>
      </table>
    </div>
  `;
}

function renderCreditCostTableHtml(): string {
  return `
    <div class="compare-table-wrap">
      <table class="compare-table stack-table">
        <thead>
          <tr>
            <th scope="col">Listing Photo Fix</th>
            <th scope="col">Credits (Paid Plans)</th>
            <th scope="col">Typical Cost ($1.00&ndash;$1.60/cr)</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td data-label="Listing Photo Fix">Add/Remove Objects, Interior or Exterior Declutter, Sky Replacement, Custom Refinement</td>
            <td data-label="Credits (Paid Plans)">1 credit</td>
            <td data-label="Typical Cost">$1.00 &ndash; $1.60</td>
          </tr>
          <tr>
            <td data-label="Listing Photo Fix">Lawn Replacement (lush green grass)</td>
            <td data-label="Credits (Paid Plans)">2 credits</td>
            <td data-label="Typical Cost">$2.00 &ndash; $3.20</td>
          </tr>
          <tr>
            <td data-label="Listing Photo Fix">Sunny Day Overhaul (sky + sunlight + yard refresh)</td>
            <td data-label="Credits (Paid Plans)">3 credits</td>
            <td data-label="Typical Cost">$3.00 &ndash; $4.80</td>
          </tr>
          <tr>
            <td data-label="Listing Photo Fix">Full Interior Virtual Staging (9 styles) or Empty the Room</td>
            <td data-label="Credits (Paid Plans)">4 credits</td>
            <td data-label="Typical Cost">$4.00 &ndash; $6.40</td>
          </tr>
          <tr>
            <td data-label="Listing Photo Fix">Day-to-Dusk Twilight Conversion or Season Change (Spring/Summer/Autumn/Winter)</td>
            <td data-label="Credits (Paid Plans)">5 credits</td>
            <td data-label="Typical Cost">$5.00 &ndash; $8.00</td>
          </tr>
          <tr>
            <td data-label="Listing Photo Fix">High-Quality 4K Download &amp; NAR/MLS Disclosure Watermarks</td>
            <td data-label="Credits (Paid Plans)">0 credits</td>
            <td data-label="Typical Cost">Included free</td>
          </tr>
        </tbody>
      </table>
    </div>
  `;
}

function renderTrialCtaBanner(heading: string, body: string): string {
  return `
    <div class="cta-banner">
      <h2>${escapeHtml(heading)}</h2>
      <p>${escapeHtml(body)}</p>
      <div class="pill-links">
        <a href="/" class="cta-btn">Start 7-Credit Free Trial</a>
        <a href="/user-guide" class="nav-link">Read the User Guide &rarr;</a>
      </div>
    </div>
  `;
}

export function renderVirtualStagingSoftwarePage(activeTopics: ActiveBlogTopic[]): string {
  const canonicalUrl = `${SITE_URL}/virtual-staging-software`;
  const breadcrumbsHtml = renderBreadcrumbs([
    { name: 'Home', href: '/' },
    { name: 'Virtual Staging Software' },
  ]);
  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: 'Home', url: `${SITE_URL}/` },
    { name: 'Virtual Staging Software', url: canonicalUrl },
  ]);

  const faqs: FaqItem[] = [
    {
      question: 'How much does Our Digital Dwelling virtual staging software cost?',
      answer:
        'New accounts get 7 free credits with no credit card required (1 credit per edit during the free trial). Monthly subscriptions are $29.99 for 20 credits, $49.99 for 45 credits, or $99.99 for 100 credits. Pay-as-you-go credit packs are $39.99 for 25 credits, $69.99 for 50 credits, or $119.99 for 100 credits. Full room staging uses 4 credits ($4.00 to $6.40 per photo depending on your plan or pack), and 4K downloads are free.',
    },
    {
      question: 'How fast does virtual staging generate compared to manual editing services?',
      answer:
        'Our Digital Dwelling renders staged photos in seconds on your phone, tablet, or computer, whereas human-edited services like BoxBrownie typically take 24 to 48 hours per batch.',
    },
    {
      question: 'Can I stage a room that already has old furniture in it?',
      answer:
        'Yes. Run Empty the Room (4 credits) first to clear existing furniture and save that clean version, then apply any of the 9 interior staging styles on top of the empty room.',
    },
    {
      question: 'Does the software include NAR and MLS disclosure watermarks?',
      answer:
        'Yes. You can apply legible "Virtually Staged" or "Digitally Enhanced" watermarks right before downloading, and untouched original photos stay saved next to staged copies in each property project to support NAR Article 12 and California AB 723.',
    },
    {
      question: 'What other real estate photo edits are included besides interior staging?',
      answer:
        'Every account also includes interior and exterior decluttering, Add/Remove Objects, Sky Replacement, Lawn Replacement, Sunny Day Overhaul, four Season Changes, and Day-to-Dusk Twilight conversions in the same workspace.',
    },
  ];

  const bodyHtml = `
    ${breadcrumbsHtml}
    <header class="blog-index-header">
      <h1>Virtual Staging Software &amp; Pricing for Real Estate Agents</h1>
      <p class="topic-intro">Our Digital Dwelling is self-serve virtual staging software built for the photo fixes Realtors&reg; request every week: furnishing vacant rooms, emptying cluttered spaces, swapping gray skies and brown grass, and converting daytime exteriors to twilight in seconds &mdash; with published pricing, free 4K downloads, and built-in MLS disclosure watermarks.</p>
      <div class="hero-actions">
        <a href="/" class="cta-btn">Start 7-Credit Free Trial</a>
        <a href="#pricing" class="secondary-link">Jump to pricing table &darr;</a>
      </div>
      <p class="hero-note">7 free credits &mdash; no credit card required. Built for individual agents staging their own listings &mdash; if you need volume, API, or white-label options, this isn&rsquo;t your tool.</p>
    </header>

    <div class="prose">
      <h2>What makes it practical for everyday listings</h2>
      <p>Agents shopping for the best virtual staging software usually run into two headaches: waiting 24 to 48 hours for a human editor to return a room, or juggling separate subscriptions for interior staging, decluttering, and exterior sky or lawn fixes. Our Digital Dwelling puts interior staging and exterior retouching in one browser-based workspace that works on your smartphone, tablet, or computer.</p>

      <div class="trust-grid">
        <div class="trust-box">
          <h3>9 interior staging styles &amp; 11 room types</h3>
          <p>Stage Living Rooms, Bedrooms, Dining Rooms, Kitchens, Bathrooms, Home Offices, Dens, Great Rooms, Game Rooms, Studies, and Generic rooms in Modern, Luxury, Scandinavian, Traditional, Minimalist, Rustic/Country, Industrial, Coastal/Beach, or Antique/Vintage.</p>
        </div>
        <div class="trust-box">
          <h3>Custom Refinements for 1 credit</h3>
          <p>Need a lighter rug, different artwork, or a fire in the fireplace? Type plain English instructions into the Custom Refinement box instead of starting over or emailing an editor back and forth.</p>
        </div>
        <div class="trust-box">
          <h3>Project folders &amp; free 4K exports</h3>
          <p>Organize photos by property address (such as &ldquo;123 Main St&rdquo;), keep untouched originals alongside staged versions, add optional &ldquo;Virtually Staged&rdquo; watermarks, and download in 4K at no extra charge.</p>
        </div>
        <div class="trust-box">
          <h3>Monthly plans or pay-as-you-go packs</h3>
          <p>Use a monthly Stripe subscription if you list regularly, or buy a one-time credit pack if you only need staging a few times a year. Start with 7 free credits &mdash; no credit card required.</p>
        </div>
      </div>

      <h2 id="pricing">Published plans and credit pricing</h2>
      <p>Every plan and pack gives access to every interior and exterior tool, plus free 4K downloads. Subscriptions bill through Stripe and can be changed or canceled anytime in the customer portal.</p>
      ${renderPricingTableHtml()}

      <h2>Credits per photo fix</h2>
      <p>During your 7-credit free trial, every tool costs 1 credit so you can test interior staging, twilight, decluttering, and sky edits on your own listing photos. On paid subscriptions and credit packs, tools use 1 to 5 credits depending on complexity:</p>
      ${renderCreditCostTableHtml()}

      <h2 id="renovation">Included photo tools &amp; virtual updates</h2>
      <ul>
        <li><a href="/declutter-and-item-removal"><strong>Virtual Decluttering &amp; Item Removal</strong></a> &mdash; clear countertops, shelves, cords, and personal clutter (1 credit), empty an entire furnished room (4 credits), or add/remove specific items and test wall, rug, or furniture color updates with Add/Remove Objects (1 credit).</li>
        <li><a href="/sky-and-lawn-retouching"><strong>Sky Replacement, Lawn Retouching &amp; Season Change</strong></a> &mdash; swap overcast skies for blue sky (1 credit), fix patchy grass (2 credits), turn cloudy shots sunny (3 credits), or switch between Spring, Summer, Autumn, and Winter foliage (5 credits).</li>
        <li><a href="/day-to-dusk-twilight"><strong>Day-to-Dusk Twilight Conversion</strong></a> &mdash; turn daytime exterior photos into blue-hour dusk hero shots with warm window glow (5 credits).</li>
        <li><a href="/mls-compliance"><strong>Built-in NAR/MLS Compliance</strong></a> &mdash; apply legible &ldquo;Virtually Staged&rdquo; or &ldquo;Digitally Enhanced&rdquo; watermarks and keep untouched originals saved in the same property project.</li>
      </ul>

      <h2>Compare Our Digital Dwelling against alternatives</h2>
      <ul>
        <li><a href="/vs/boxbrownie"><strong>Our Digital Dwelling vs. BoxBrownie</strong></a> &mdash; instant self-serve AI edits vs. 24&ndash;48 hour human editing at $24/staged photo.</li>
        <li><a href="/vs/virtual-staging-ai"><strong>Our Digital Dwelling vs. Virtual Staging AI</strong></a> &mdash; interior + exterior listing photo fixes and pay-as-you-go credit packs vs. interior-focused subscriptions.</li>
        <li><a href="/vs"><strong>View all virtual staging comparisons</strong></a></li>
      </ul>

      ${renderFaqSection(faqs)}
      ${renderTrialCtaBanner(
        'Test it on your next listing with 7 free credits',
        'Upload an empty room, a cluttered kitchen, or an overcast exterior photo and test every tool at 1 credit each — no credit card required.'
      )}
    </div>
  `;

  return renderShell({
    title: 'Virtual Staging Software for Realtors | Our Digital Dwelling',
    description:
      'Self-serve virtual staging software with published pricing ($29.99/mo or pay-as-you-go packs), 9 room styles, decluttering, sky/lawn edits, twilight, free 4K downloads, and MLS watermarks.',
    canonicalUrl,
    ogType: 'website',
    extraJsonLd: [buildProductJsonLd(), buildFaqJsonLd(faqs), breadcrumbJsonLd],
    bodyHtml,
    showBlogNavLink: true,
    activeTopics,
    activeNavSlug: 'virtual-staging-software',
  });
}

export function renderSkyAndLawnPage(activeTopics: ActiveBlogTopic[]): string {
  const canonicalUrl = `${SITE_URL}/sky-and-lawn-retouching`;
  const breadcrumbsHtml = renderBreadcrumbs([
    { name: 'Home', href: '/' },
    { name: 'Virtual Staging Software', href: '/virtual-staging-software' },
    { name: 'Sky & Lawn Retouching' },
  ]);
  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: 'Home', url: `${SITE_URL}/` },
    { name: 'Virtual Staging Software', url: `${SITE_URL}/virtual-staging-software` },
    { name: 'Sky & Lawn Retouching', url: canonicalUrl },
  ]);

  const faqs: FaqItem[] = [
    {
      question: 'How many credits do sky replacement and lawn edits cost?',
      answer:
        'Sky Replacement costs 1 credit, Lawn Replacement costs 2 credits, Sunny Day Overhaul (combining sky, lighting, and curb appeal) costs 3 credits, and full Season Change (Spring, Summer, Autumn, or Winter) costs 5 credits. During your 7-credit free trial, each edit costs 1 credit.',
    },
    {
      question: 'Does sky replacement handle trees and complex rooflines cleanly?',
      answer:
        'Yes. Sky Replacement swaps gray or blown-out skies behind rooflines and fine tree branches while balancing natural window reflections. If any edge needs a tweak, you can run a 1-credit Custom Refinement.',
    },
    {
      question: 'Should exterior sky and lawn edits be disclosed on the MLS?',
      answer:
        'Many local MLS boards allow minor sky swaps without a watermark, while significant lawn or season changes should be disclosed. Our editor lets you toggle a "Digitally Enhanced" watermark at download and automatically keeps the untouched original photo saved in your property folder.',
    },
  ];

  const bodyHtml = `
    ${breadcrumbsHtml}
    <header class="blog-index-header">
      <h1>Real Estate Sky Replacement, Lawn Retouching &amp; Season Change</h1>
      <p class="topic-intro">Fix overcast skies, patchy brown lawns, and off-season exterior listing photos in seconds without manual masking in Photoshop or paying for a reshoot.</p>
    </header>

    <div class="prose">
      <h2>Exterior listing photo fixes built for curb appeal</h2>
      <p>Weather rarely lines up with your photography appointment. Instead of postponing an MLS launch or rescheduling a photographer, Our Digital Dwelling lets you clean up Front Yard, Back Yard, and Patio/Deck photos right from your phone or computer.</p>

      <div class="trust-grid">
        <div class="trust-box">
          <h3>Sky Replacement (1 credit)</h3>
          <p>Replace flat gray or washed-out skies with a clear natural blue sky and soft clouds while keeping tree branches and rooflines crisp.</p>
        </div>
        <div class="trust-box">
          <h3>Lawn Replacement (2 credits)</h3>
          <p>Turn dormant, patchy, or dry brown grass into healthy, freshly cut green residential grass while preserving real tree and roof shadows.</p>
        </div>
        <div class="trust-box">
          <h3>Sunny Day Overhaul (3 credits)</h3>
          <p>Combine blue sky replacement, balanced warm afternoon sunlight, and yard cleanup in one step for listings shot on dreary days.</p>
        </div>
        <div class="trust-box">
          <h3>Season Change (5 credits)</h3>
          <p>Switch exterior foliage and ground cover between Spring blooms, lush Summer greens, Autumn foliage, or crisp Winter snow.</p>
        </div>
      </div>

      <h2>When to combine exterior tools</h2>
      <ul>
        <li><strong>Overcast yard with toys or hoses visible:</strong> Run <a href="/declutter-and-item-removal">Declutter Exterior</a> (1 credit) first to remove loose clutter from the driveway and grass, save the version, then run Sunny Day Overhaul (3 credits).</li>
        <li><strong>Turning a daytime front exterior into the MLS hero shot:</strong> Pair clean curb appeal with <a href="/day-to-dusk-twilight">Day-to-Dusk Twilight Conversion</a> (5 credits) for warm interior window glow and a dusk sky.</li>
        <li><strong>Checking MLS disclosure rules:</strong> Review our <a href="/mls-compliance">NAR/MLS Compliance Guide</a> and read hands-on tutorials in <a href="/blog/topic/exterior-photo-editing">Exterior &amp; Photo Editing Articles</a>.</li>
      </ul>

      <h2>Transparent pricing</h2>
      <p>Start with 7 free credits (no credit card required). After your trial, monthly subscriptions run $29.99&ndash;$99.99/mo ($1.00&ndash;$1.50/credit) and pay-as-you-go credit packs run $39.99&ndash;$119.99 ($1.20&ndash;$1.60/credit), with free 4K downloads included. See full details on our <a href="/virtual-staging-software">Virtual Staging Software</a> page or compare against <a href="/vs/boxbrownie">BoxBrownie</a>.</p>

      ${renderFaqSection(faqs)}
      ${renderTrialCtaBanner(
        'Fix your next overcast exterior photo in seconds',
        'Try Sky Replacement, Lawn Replacement, and Sunny Day Overhaul with 7 free credits — no credit card required.'
      )}
    </div>
  `;

  return renderShell({
    title: 'Sky Replacement & Lawn Retouching | Our Digital Dwelling',
    description:
      'Replace gray skies (1 credit), green up brown lawns (2 credits), make cloudy days look sunny (3 credits), or change exterior seasons in seconds with free 4K downloads.',
    canonicalUrl,
    ogType: 'website',
    extraJsonLd: [buildFaqJsonLd(faqs), breadcrumbJsonLd],
    bodyHtml,
    showBlogNavLink: true,
    activeTopics,
    activeNavSlug: 'sky-and-lawn-retouching',
  });
}

export function renderDeclutterAndItemRemovalPage(activeTopics: ActiveBlogTopic[]): string {
  const canonicalUrl = `${SITE_URL}/declutter-and-item-removal`;
  const breadcrumbsHtml = renderBreadcrumbs([
    { name: 'Home', href: '/' },
    { name: 'Virtual Staging Software', href: '/virtual-staging-software' },
    { name: 'Declutter & Item Removal' },
  ]);
  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: 'Home', url: `${SITE_URL}/` },
    { name: 'Virtual Staging Software', url: `${SITE_URL}/virtual-staging-software` },
    { name: 'Declutter & Item Removal', url: canonicalUrl },
  ]);

  const faqs: FaqItem[] = [
    {
      question: 'What is the difference between Declutter, Add/Remove Objects, and Empty the Room?',
      answer:
        'Declutter (1 credit) removes loose clutter like cords, papers, boxes, and countertop items while keeping main furniture intact. Add/Remove Objects (1 credit) applies targeted prompt edits such as removing a trash can, hiding a car, or adding a fire to a fireplace. Empty the Room (4 credits) removes all loose furniture and decor to show a clean unfurnished space.',
    },
    {
      question: 'Can I clear out dated furniture and then virtually stage the room?',
      answer:
        'Yes. Run Empty the Room (4 credits), click Save Version, and then apply any of our 9 interior virtual staging styles directly on top of the cleared room.',
    },
    {
      question: 'Does item removal alter permanent fixtures or hide property defects?',
      answer:
        'No. Our decluttering and removal tools are designed for personal belongings, clutter, and loose furniture — never to conceal structural damage, cracks, stains, or permanent fixtures that must be disclosed under NAR Article 12 and local MLS rules.',
    },
  ];

  const bodyHtml = `
    ${breadcrumbsHtml}
    <header class="blog-index-header">
      <h1>Virtual Decluttering &amp; Digital Item Removal for Real Estate Photos</h1>
      <p class="topic-intro">Clean up lived-in rooms, kitchen counters, yards, and occupied listings in seconds &mdash; or empty a room completely before virtual staging.</p>
    </header>

    <div class="prose">
      <h2>Three ways to clean up a listing photo</h2>
      <p>Sellers rarely have every counter, closet, and driveway spotless on photo day. Our Digital Dwelling gives you three focused cleanup tools so you only pay for the level of edit each photo actually needs:</p>

      <div class="trust-grid">
        <div class="trust-box">
          <h3>Declutter Interior or Exterior (1 credit)</h3>
          <p>Remove loose personal items, cords, laundry, boxes, kitchen counter clutter, bathroom vanity items, or yard hoses and toys while keeping main furniture and landscaping intact.</p>
        </div>
        <div class="trust-box">
          <h3>Add / Remove Objects (1 credit)</h3>
          <p>Keep the rest of the photo unchanged and make one specific tweak &mdash; remove a trash bin or pet crate, add a fire in the fireplace, place a bowl of fruit on an island, or test a wall or rug color update.</p>
        </div>
        <div class="trust-box">
          <h3>Empty the Room (4 credits)</h3>
          <p>Strip out all loose furniture, rugs, curtains, wall art, and decor, reconstructing the clean flooring and walls underneath so buyers can see the real layout or so you can stage the room fresh.</p>
        </div>
      </div>

      <h2>Recommended workflow for occupied listings</h2>
      <ol>
        <li>Upload the room photo into your property project folder so the untouched original stays archived.</li>
        <li>Choose <strong>Declutter</strong> (1 credit) for lived-in cleanup, or <strong>Empty the Room</strong> (4 credits) if bulky furniture is hiding the space.</li>
        <li>If any small item remains, run a 1-credit <strong>Custom Refinement</strong> or <strong>Add/Remove Objects</strong> pass.</li>
        <li>Optional: Save the empty version and stage it with one of our 9 styles on the <a href="/virtual-staging-software">Virtual Staging Software</a> workflow.</li>
        <li>Toggle a legible &ldquo;Digitally Enhanced&rdquo; or &ldquo;Virtually Staged&rdquo; watermark if required by your MLS (<a href="/mls-compliance">NAR/MLS Compliance Guide</a>) and download in free 4K.</li>
      </ol>

      <h2>Compare item removal speed &amp; cost</h2>
      <p>Human-edited services like <a href="/vs/boxbrownie">BoxBrownie</a> typically charge $4 for minor item removal and $8 for larger multi-item removal with a 24-hour wait. With Our Digital Dwelling, Declutter and Add/Remove Objects cost 1 credit ($1.00&ndash;$1.60 on paid plans or packs) and return in seconds.</p>

      ${renderFaqSection(faqs)}
      ${renderTrialCtaBanner(
        'Declutter a lived-in listing photo right now',
        'Get 7 free credits with no credit card required — test Declutter, Add/Remove Objects, and Empty the Room at 1 credit each.'
      )}
    </div>
  `;

  return renderShell({
    title: 'Virtual Decluttering & Item Removal | Our Digital Dwelling',
    description:
      'Remove clutter, personal items, or old furniture from real estate listing photos in seconds. Declutter and Add/Remove Objects cost 1 credit; Empty the Room costs 4 credits.',
    canonicalUrl,
    ogType: 'website',
    extraJsonLd: [buildFaqJsonLd(faqs), breadcrumbJsonLd],
    bodyHtml,
    showBlogNavLink: true,
    activeTopics,
    activeNavSlug: 'declutter-and-item-removal',
  });
}

export function renderDayToDuskTwilightPage(activeTopics: ActiveBlogTopic[]): string {
  const canonicalUrl = `${SITE_URL}/day-to-dusk-twilight`;
  const breadcrumbsHtml = renderBreadcrumbs([
    { name: 'Home', href: '/' },
    { name: 'Virtual Staging Software', href: '/virtual-staging-software' },
    { name: 'Day-to-Dusk Twilight' },
  ]);
  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: 'Home', url: `${SITE_URL}/` },
    { name: 'Virtual Staging Software', url: `${SITE_URL}/virtual-staging-software` },
    { name: 'Day-to-Dusk Twilight', url: canonicalUrl },
  ]);

  const faqs: FaqItem[] = [
    {
      question: 'How many credits does Day-to-Dusk Twilight conversion cost?',
      answer:
        'Day-to-Dusk Twilight costs 5 credits on paid plans ($5.00 to $8.00 depending on your subscription or credit pack) and just 1 credit during your 7-credit free trial. High-resolution 4K downloads are free.',
    },
    {
      question: 'What does the twilight conversion change in a daytime exterior photo?',
      answer:
        'It replaces the daytime sky with a natural blue-hour dusk sky, adds warm golden interior light glowing through the windows, and illuminates existing porch, soffit, and landscape fixtures with soft light falloff while keeping the home structure untouched.',
    },
    {
      question: 'Can I tweak the lighting after generating a twilight shot?',
      answer:
        'Yes. Use Custom Refinement (1 credit) to make targeted adjustments such as "add a warm golden glow to the porch sconces" or "keep the dusk sky slightly deeper blue."',
    },
  ];

  const bodyHtml = `
    ${breadcrumbsHtml}
    <header class="blog-index-header">
      <h1>Day-to-Dusk Real Estate Twilight Photo Conversion</h1>
      <p class="topic-intro">Turn standard daytime exterior shots into blue-hour MLS hero images with glowing windows and lit exterior fixtures in seconds &mdash; no evening reshoot required.</p>
    </header>

    <div class="prose">
      <h2>Why Realtors use virtual twilight for the lead MLS photo</h2>
      <p>Scheduling a photographer to return at sunset adds trip fees, tight 15-minute lighting windows, and weather delays. With Our Digital Dwelling, you can upload your daytime front or backyard exterior photo, pick <strong>Twilight / Dusk</strong>, and download a 4K dusk hero image in seconds.</p>

      <div class="trust-grid">
        <div class="trust-box">
          <h3>Natural blue-hour sky</h3>
          <p>Converts harsh midday light or flat overcast clouds into an authentic deep-blue-to-warm-horizon dusk sky.</p>
        </div>
        <div class="trust-box">
          <h3>Warm interior window glow</h3>
          <p>Adds realistic golden light inside windows so the home looks welcoming instead of dark and vacant.</p>
        </div>
        <div class="trust-box">
          <h3>Existing fixture lighting</h3>
          <p>Illuminates existing porch lights, soffit cans, and walkway fixtures with soft, believable light falloff.</p>
        </div>
        <div class="trust-box">
          <h3>Ready for MLS disclosure</h3>
          <p>Keep the original daytime photo saved alongside your twilight copy and apply an optional &ldquo;Digitally Enhanced&rdquo; watermark before export (<a href="/mls-compliance">MLS Compliance Guide</a>).</p>
        </div>
      </div>

      <h2>Tips for the cleanest twilight results</h2>
      <ul>
        <li>Start with a sharp, horizontal daytime shot where the front facade and windows are clearly visible.</li>
        <li>If cars, trash bins, or hoses are in the driveway, run <a href="/declutter-and-item-removal">Declutter Exterior</a> (1 credit) first, save the version, and then convert to Twilight / Dusk (5 credits).</li>
        <li>Want a daytime sunny version too? Try <a href="/sky-and-lawn-retouching">Sky Replacement or Sunny Day Overhaul</a> on the same uploaded original.</li>
        <li>Weighing instant AI twilight against 24-hour human editing? Read <a href="/vs/boxbrownie">Our Digital Dwelling vs. BoxBrownie</a>.</li>
      </ul>

      ${renderFaqSection(faqs)}
      ${renderTrialCtaBanner(
        'Convert a daytime listing photo to twilight for 1 trial credit',
        'Sign up with no credit card required, claim 7 free credits, and download your 4K twilight photo in seconds.'
      )}
    </div>
  `;

  return renderShell({
    title: 'Day-to-Dusk Twilight Photo Conversion | Our Digital Dwelling',
    description:
      'Convert daytime exterior real estate photos into blue-hour twilight hero shots with glowing windows and lit fixtures in seconds. 5 credits on paid plans, free 4K downloads.',
    canonicalUrl,
    ogType: 'website',
    extraJsonLd: [buildFaqJsonLd(faqs), breadcrumbJsonLd],
    bodyHtml,
    showBlogNavLink: true,
    activeTopics,
    activeNavSlug: 'day-to-dusk-twilight',
  });
}

export function renderVsIndexPage(activeTopics: ActiveBlogTopic[]): string {
  const canonicalUrl = `${SITE_URL}/vs`;
  const breadcrumbsHtml = renderBreadcrumbs([
    { name: 'Home', href: '/' },
    { name: 'Compare' },
  ]);
  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: 'Home', url: `${SITE_URL}/` },
    { name: 'Compare', url: canonicalUrl },
  ]);

  const bodyHtml = `
    ${breadcrumbsHtml}
    <header class="blog-index-header">
      <h1>Virtual Staging Software Comparisons &amp; Alternatives</h1>
      <p class="topic-intro">Side-by-side breakdowns comparing Our Digital Dwelling against human-edited services and AI staging tools &mdash; covering turnaround speed, published pricing, exterior retouching, and MLS disclosure workflows.</p>
    </header>

    <div class="prose">
      <div class="trust-grid">
        <div class="trust-box">
          <h3><a href="/vs/boxbrownie">Our Digital Dwelling vs. BoxBrownie</a></h3>
          <p>Looking for a faster BoxBrownie alternative? Compare self-serve AI staging in seconds ($4.00&ndash;$6.40/staged photo on plans) against BoxBrownie&rsquo;s 24&ndash;48 hour human editing ($24/staged photo), plus decluttering, twilight, and sky/lawn fixes.</p>
          <p style="margin-top:0.75rem;"><a href="/vs/boxbrownie"><strong>Read the BoxBrownie comparison &rarr;</strong></a></p>
        </div>
        <div class="trust-box">
          <h3><a href="/vs/virtual-staging-ai">Our Digital Dwelling vs. Virtual Staging AI</a></h3>
          <p>Compare an all-in-one Realtor photo editor (interior staging + decluttering + sky, lawn, season change, twilight + pay-as-you-go packs + MLS watermarks) against an interior-focused staging subscription.</p>
          <p style="margin-top:0.75rem;"><a href="/vs/virtual-staging-ai"><strong>Read the Virtual Staging AI comparison &rarr;</strong></a></p>
        </div>
      </div>

      <h2>Explore tools &amp; published pricing</h2>
      <ul>
        <li><a href="/virtual-staging-software">Virtual Staging Software &amp; Published Pricing</a> &mdash; full credit table, 9 staging styles, and monthly vs. pay-as-you-go plans.</li>
        <li><a href="/declutter-and-item-removal">Virtual Decluttering &amp; Item Removal</a> &mdash; 1-credit declutter and item removal, 4-credit empty room.</li>
        <li><a href="/sky-and-lawn-retouching">Sky Replacement, Lawn Retouching &amp; Season Change</a> &mdash; exterior curb appeal edits in seconds.</li>
        <li><a href="/day-to-dusk-twilight">Day-to-Dusk Twilight Conversion</a> &mdash; blue-hour hero shots without an evening reshoot.</li>
      </ul>
    </div>
  `;

  return renderShell({
    title: 'Virtual Staging Comparisons | Our Digital Dwelling',
    description:
      'Compare Our Digital Dwelling against BoxBrownie and Virtual Staging AI on turnaround time, published pricing, interior staging, exterior photo fixes, and MLS watermarks.',
    canonicalUrl,
    ogType: 'website',
    extraJsonLd: [breadcrumbJsonLd],
    bodyHtml,
    showBlogNavLink: true,
    activeTopics,
    activeNavSlug: 'vs',
  });
}

export function renderVsBoxBrowniePage(activeTopics: ActiveBlogTopic[]): string {
  const canonicalUrl = `${SITE_URL}/vs/boxbrownie`;
  const breadcrumbsHtml = renderBreadcrumbs([
    { name: 'Home', href: '/' },
    { name: 'Compare', href: '/vs' },
    { name: 'vs. BoxBrownie' },
  ]);
  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: 'Home', url: `${SITE_URL}/` },
    { name: 'Compare', url: `${SITE_URL}/vs` },
    { name: 'Our Digital Dwelling vs. BoxBrownie', url: canonicalUrl },
  ]);

  const faqs: FaqItem[] = [
    {
      question: 'How does Our Digital Dwelling pricing compare to BoxBrownie for virtual staging?',
      answer:
        'BoxBrownie lists virtual staging at $24 per image (pay-as-you-go). Our Digital Dwelling uses 4 credits for full interior virtual staging, which works out to $4.00 to $6.00 per photo on monthly subscriptions ($29.99 to $99.99/mo) or $4.80 to $6.40 per photo on pay-as-you-go credit packs ($39.99 to $119.99), plus 7 free credits to test without a card.',
    },
    {
      question: 'Why is Our Digital Dwelling faster than BoxBrownie?',
      answer:
        'BoxBrownie uses human editors with a typical 24-hour turnaround for retouching and up to 48 hours for virtual staging. Our Digital Dwelling uses self-serve AI in your browser so edits return in seconds, letting you tweak rooms before an MLS deadline.',
    },
    {
      question: 'Does Our Digital Dwelling require a monthly subscription like other BoxBrownie alternatives?',
      answer:
        'No. While monthly plans offer the lowest per-credit price ($1.00 to $1.50/credit), Our Digital Dwelling also sells one-time pay-as-you-go credit packs (25, 50, or 100 credits) with no recurring commitment.',
    },
    {
      question: 'When is BoxBrownie still the better choice?',
      answer:
        'BoxBrownie is a better fit if you need services Our Digital Dwelling does not offer — such as 2D/3D floor plans, architectural renders, or copywriting — or if you prefer handing off complex custom instructions to a human editor and can wait 24 to 48 hours.',
    },
  ];

  const bodyHtml = `
    ${breadcrumbsHtml}
    <header class="blog-index-header">
      <h1>Our Digital Dwelling vs. BoxBrownie: A Faster BoxBrownie Alternative</h1>
      <p class="topic-intro">Real estate agents searching for BoxBrownie alternatives usually want two things: faster turnaround than 24&ndash;48 hours and lower per-photo cost for virtual staging and decluttering, without giving up pay-as-you-go flexibility.</p>
    </header>

    <div class="prose">
      <h2>Side-by-side comparison</h2>
      <p><em>Competitor figures below reflect publicly listed BoxBrownie pricing and standard turnaround times and may change; check boxbrownie.com for current rates.</em></p>

      <div class="compare-table-wrap">
        <table class="compare-table">
          <thead>
            <tr>
              <th scope="col">Category</th>
              <th scope="col">Our Digital Dwelling</th>
              <th scope="col">BoxBrownie</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td><strong>How edits are produced</strong></td>
              <td>Self-serve AI editor on phone, tablet, or computer</td>
              <td>Human photo editors (submit job, wait for delivery)</td>
            </tr>
            <tr>
              <td><strong>Turnaround time</strong></td>
              <td>Seconds per render</td>
              <td>Typically 24 hrs (retouching) to 48 hrs (virtual staging)</td>
            </tr>
            <tr>
              <td><strong>Free trial</strong></td>
              <td>7 free credits across all tools, no credit card required</td>
              <td>Free sample edits offered on select services</td>
            </tr>
            <tr>
              <td><strong>Interior virtual staging cost</strong></td>
              <td>4 credits ($4.00&ndash;$6.00/photo on plans; $4.80&ndash;$6.40 on packs)</td>
              <td>~$24.00 per image</td>
            </tr>
            <tr>
              <td><strong>Declutter / item removal cost</strong></td>
              <td>1 credit ($1.00&ndash;$1.60) for Declutter or Add/Remove; 4 credits ($4.00&ndash;$6.40) for Empty Room</td>
              <td>~$4.00 (minor 1&ndash;2 items) to ~$8.00 (larger items / 3+ objects)</td>
            </tr>
            <tr>
              <td><strong>Sky &amp; lawn retouching</strong></td>
              <td>Sky 1 cr ($1.00&ndash;$1.60), Lawn 2 cr ($2.00&ndash;$3.20), Sunny Overhaul 3 cr ($3.00&ndash;$4.80), Seasons 5 cr</td>
              <td>Image Enhancement ~$1.60/image (17-step manual enhancement)</td>
            </tr>
            <tr>
              <td><strong>Day-to-Dusk twilight</strong></td>
              <td>5 credits ($5.00&ndash;$8.00), ready in seconds</td>
              <td>~$4.00 per image (24-hour turnaround)</td>
            </tr>
            <tr>
              <td><strong>Pricing structure</strong></td>
              <td>Both monthly subscriptions ($29.99&ndash;$99.99/mo) and pay-as-you-go packs ($39.99&ndash;$119.99)</td>
              <td>Pay-as-you-go per image (no subscription)</td>
            </tr>
            <tr>
              <td><strong>Revisions &amp; refinements</strong></td>
              <td>Instant Custom Refinement prompt (1 credit)</td>
              <td>Submit revision ticket and wait for editor turnaround</td>
            </tr>
            <tr>
              <td><strong>4K downloads &amp; MLS disclosure</strong></td>
              <td>Free 4K downloads + built-in &ldquo;Virtually Staged&rdquo; / &ldquo;Digitally Enhanced&rdquo; watermarks + saved originals</td>
              <td>High-res downloads; disclosure watermarks handled separately by agent</td>
            </tr>
            <tr>
              <td><strong>Floor plans &amp; 3D renders</strong></td>
              <td>Not offered (focused on listing photo staging &amp; retouching)</td>
              <td>Offered (2D/3D floor plans, renders, copywriting)</td>
            </tr>
          </tbody>
        </table>
      </div>

      <h2>When Our Digital Dwelling is the better fit</h2>
      <ul>
        <li><strong>Same-day MLS deadlines:</strong> You need furnished rooms, cleared countertops, blue skies, or a twilight hero shot in seconds rather than waiting 24 to 48 hours.</li>
        <li><strong>Staging multiple rooms per listing:</strong> Staging 5 empty rooms at 4 credits each uses 20 credits ($20&ndash;$32 depending on plan or pack) instead of ~$120 at $24/room.</li>
        <li><strong>Testing styles on the spot:</strong> Try Modern vs. Traditional or run a 1-credit Custom Refinement right from your phone or laptop while prepping the listing.</li>
        <li><strong>Built-in NAR/MLS disclosure:</strong> Download watermarked copies while keeping untouched originals saved in the same property folder (<a href="/mls-compliance">MLS Compliance Guide</a>).</li>
      </ul>

      <h2>When BoxBrownie is the better fit</h2>
      <ul>
        <li>You need 2D or 3D floor plans, architectural renders, or listing copywriting alongside photo edits.</li>
        <li>You want a human retoucher to handle complex multi-exposure HDR blending or highly specific manual edits and have 24 to 48 hours before going live.</li>
        <li>You only need basic 17-step exposure/straightening enhancement at $1.60/photo and don&rsquo;t need instant turnaround.</li>
      </ul>

      <h2>Also compare</h2>
      <ul>
        <li><a href="/vs/virtual-staging-ai">Our Digital Dwelling vs. Virtual Staging AI</a></li>
        <li><a href="/virtual-staging-software">Our Digital Dwelling Virtual Staging Software &amp; Full Credit Table</a></li>
        <li><a href="/declutter-and-item-removal">Virtual Decluttering &amp; Item Removal</a></li>
        <li><a href="/day-to-dusk-twilight">Day-to-Dusk Twilight Conversion</a></li>
      </ul>

      ${renderFaqSection(faqs)}
      ${renderTrialCtaBanner(
        'Compare the output on one of your own listing photos',
        'Start with 7 free credits — no credit card required — and see how fast your room stages compared to waiting 48 hours.'
      )}
    </div>
  `;

  return renderShell({
    title: 'Our Digital Dwelling vs. BoxBrownie (2026 Comparison)',
    description:
      'Comparing Our Digital Dwelling vs. BoxBrownie for Realtors: instant AI virtual staging ($4.00–$6.40/photo) vs. 24–48 hour human edits ($24/photo), decluttering, twilight, and pay-as-you-go pricing.',
    canonicalUrl,
    ogType: 'website',
    extraJsonLd: [buildFaqJsonLd(faqs), breadcrumbJsonLd],
    bodyHtml,
    showBlogNavLink: true,
    activeTopics,
    activeNavSlug: 'vs',
  });
}

export function renderVsVirtualStagingAiPage(activeTopics: ActiveBlogTopic[]): string {
  const canonicalUrl = `${SITE_URL}/vs/virtual-staging-ai`;
  const breadcrumbsHtml = renderBreadcrumbs([
    { name: 'Home', href: '/' },
    { name: 'Compare', href: '/vs' },
    { name: 'vs. Virtual Staging AI' },
  ]);
  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: 'Home', url: `${SITE_URL}/` },
    { name: 'Compare', url: `${SITE_URL}/vs` },
    { name: 'Our Digital Dwelling vs. Virtual Staging AI', url: canonicalUrl },
  ]);

  const faqs: FaqItem[] = [
    {
      question: 'What is the main difference between Our Digital Dwelling and Virtual Staging AI?',
      answer:
        'Virtual Staging AI focuses primarily on interior virtual staging and furniture removal via recurring subscriptions. Our Digital Dwelling combines interior virtual staging with everyday Realtor exterior and cleanup fixes — sky replacement, green grass, sunny day overhaul, four season changes, day-to-dusk twilight, decluttering, and custom add/remove object prompts — plus both monthly plans and pay-as-you-go credit packs.',
    },
    {
      question: 'Do I have to lock into an annual subscription with Our Digital Dwelling?',
      answer:
        'No. Our Digital Dwelling offers month-to-month Stripe subscriptions ($29.99, $49.99, or $99.99/mo, cancel anytime) and one-time pay-as-you-go credit packs ($39.99 for 25 credits, $69.99 for 50 credits, or $119.99 for 100 credits).',
    },
    {
      question: 'Can I test all tools before paying?',
      answer:
        'Yes. Every new Our Digital Dwelling account includes 7 free credits with no credit card required, and every interior and exterior tool costs 1 credit during the free trial.',
    },
    {
      question: 'When is Virtual Staging AI the better choice?',
      answer:
        'Virtual Staging AI is a strong fit if you stage a high volume of empty interiors every month, are comfortable paying annually for lower per-interior-photo rates, and do not need exterior sky, lawn, season, or twilight editing in the same tool.',
    },
  ];

  const bodyHtml = `
    ${breadcrumbsHtml}
    <header class="blog-index-header">
      <h1>Our Digital Dwelling vs. Virtual Staging AI</h1>
      <p class="topic-intro">Both tools use AI to stage empty rooms in seconds. The practical difference comes down to whether you only need interior furniture staging on a subscription, or one workspace for every Realtor photo fix &mdash; including decluttering, skies, lawns, seasons, twilight, pay-as-you-go packs, and built-in MLS disclosure watermarks.</p>
    </header>

    <div class="prose">
      <h2>Side-by-side comparison</h2>
      <p><em>Competitor figures below reflect publicly listed Virtual Staging AI plans and features and may change; check virtualstagingai.app for current rates.</em></p>

      <div class="compare-table-wrap">
        <table class="compare-table">
          <thead>
            <tr>
              <th scope="col">Category</th>
              <th scope="col">Our Digital Dwelling</th>
              <th scope="col">Virtual Staging AI</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td><strong>Turnaround speed</strong></td>
              <td>Seconds per render</td>
              <td>~10 seconds per render</td>
            </tr>
            <tr>
              <td><strong>Interior virtual staging</strong></td>
              <td>9 styles across 11 room types (4 credits / render)</td>
              <td>Multiple interior styles &amp; room types</td>
            </tr>
            <tr>
              <td><strong>Decluttering &amp; object edits</strong></td>
              <td>Dedicated Declutter (1 cr), Add/Remove Objects (1 cr), and Empty the Room (4 cr)</td>
              <td>Furniture removal focused on clearing rooms before staging</td>
            </tr>
            <tr>
              <td><strong>Exterior edits (sky, lawn, seasons, twilight)</strong></td>
              <td>Included: Sky Replacement (1 cr), Lawn Replacement (2 cr), Sunny Overhaul (3 cr), 4 Seasons (5 cr), Day-to-Dusk Twilight (5 cr)</td>
              <td>Focused primarily on interior virtual staging</td>
            </tr>
            <tr>
              <td><strong>Custom prompt refinements</strong></td>
              <td>Plain-English Custom Refinement tool (1 credit) for props, fire in fireplace, or color tweaks</td>
              <td>Regenerate room options within interior staging presets</td>
            </tr>
            <tr>
              <td><strong>Pricing options</strong></td>
              <td>Month-to-month Stripe plans ($29.99&ndash;$99.99/mo) OR one-time pay-as-you-go packs ($39.99&ndash;$119.99)</td>
              <td>Subscription tiers (lowest per-photo rates require annual billing, ~$16&ndash;$79/mo billed annually)</td>
            </tr>
            <tr>
              <td><strong>Free trial</strong></td>
              <td>7 free credits across all interior &amp; exterior tools, no credit card required</td>
              <td>Limited sample staging trial on site</td>
            </tr>
            <tr>
              <td><strong>4K downloads</strong></td>
              <td>Included free on every plan and pack</td>
              <td>Included in subscription tiers</td>
            </tr>
            <tr>
              <td><strong>NAR / MLS disclosure tools</strong></td>
              <td>Built-in &ldquo;Virtually Staged&rdquo; / &ldquo;Digitally Enhanced&rdquo; watermarks + untouched originals saved per property project</td>
              <td>Watermark-free downloads; disclosure overlays added separately</td>
            </tr>
          </tbody>
        </table>
      </div>

      <h2>When Our Digital Dwelling is the better fit</h2>
      <ul>
        <li><strong>Full listing cleanup in one place:</strong> Most listings need more than empty-room staging &mdash; they need a blue sky, green grass, decluttered kitchen counters, a fire in the fireplace, or a twilight front exterior.</li>
        <li><strong>Pay-as-you-go flexibility:</strong> If your listing volume varies month to month, buy a 25-, 50-, or 100-credit pack once instead of keeping a recurring subscription running during slow months.</li>
        <li><strong>Property project folders &amp; MLS watermarks:</strong> Keep originals and staged copies grouped by property address with one-click MLS disclosure labels (<a href="/mls-compliance">NAR/MLS Compliance Guide</a>).</li>
      </ul>

      <h2>When Virtual Staging AI is the better fit</h2>
      <ul>
        <li>You stage a steady high volume of vacant interior rooms every month and want the lowest per-photo subscription rate on an annual plan.</li>
        <li>You already have a separate photographer or workflow handling exterior skies, lawns, twilight conversions, and light decluttering.</li>
      </ul>

      <h2>Also compare</h2>
      <ul>
        <li><a href="/vs/boxbrownie">Our Digital Dwelling vs. BoxBrownie</a></li>
        <li><a href="/virtual-staging-software">Virtual Staging Software &amp; Full Credit Table</a></li>
        <li><a href="/sky-and-lawn-retouching">Sky Replacement, Lawn Retouching &amp; Season Change</a></li>
      </ul>

      ${renderFaqSection(faqs)}
      ${renderTrialCtaBanner(
        'Try interior staging and exterior fixes in one account',
        'Claim 7 free credits — no credit card required — and test every interior and exterior tool on your own listing photos.'
      )}
    </div>
  `;

  return renderShell({
    title: 'Our Digital Dwelling vs. Virtual Staging AI (2026)',
    description:
      'Compare Our Digital Dwelling vs. Virtual Staging AI: interior staging plus sky, lawn, twilight, decluttering, pay-as-you-go credit packs, free 4K downloads, and built-in MLS disclosure watermarks.',
    canonicalUrl,
    ogType: 'website',
    extraJsonLd: [buildFaqJsonLd(faqs), breadcrumbJsonLd],
    bodyHtml,
    showBlogNavLink: true,
    activeTopics,
    activeNavSlug: 'vs',
  });
}

export function renderUserGuidePage(activeTopics: ActiveBlogTopic[]): string {
  const canonicalUrl = `${SITE_URL}/user-guide`;
  const breadcrumbsHtml = renderBreadcrumbs([
    { name: 'Home', href: '/' },
    { name: 'User Guide' },
  ]);
  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: 'Home', url: `${SITE_URL}/` },
    { name: 'User Guide', url: canonicalUrl },
  ]);

  const bodyHtml = `
    ${breadcrumbsHtml}
    <header class="blog-index-header">
      <h1>Our Digital Dwelling User Guide: Virtual Staging &amp; Photo Editing</h1>
      <p class="topic-intro">Step-by-step instructions for uploading listing photos, organizing property projects, understanding credits, emptying occupied rooms, editing exteriors, and downloading MLS-ready 4K images.</p>
    </header>

    <div class="prose">
      <h2>1. Getting started: upload &amp; organize by property</h2>
      <p>Drag and drop high-resolution JPG or PNG photos onto the dashboard. Use <strong>Create Project</strong> to group photos by listing address (for example, &ldquo;123 Main St&rdquo; separate from &ldquo;456 Oak Ave&rdquo;). Horizontal (landscape) listing photos give the cleanest framing and furniture proportion.</p>

      <h2>2. Understanding credits</h2>
      <p>During your 7-credit free trial (no credit card required), every feature costs 1 credit so you can test interior and exterior tools freely. On paid subscriptions and credit packs, tools use 1 to 5 credits:</p>
      ${renderCreditCostTableHtml()}

      <h2>3. Interior virtual staging workflow</h2>
      <ol>
        <li><strong>Define the space:</strong> Select <em>Interior</em>, pick a Staging Style (Modern, Luxury, Scandinavian, Traditional, Minimalist, Rustic/Country, Industrial, Coastal/Beach, or Antique/Vintage), and set the Room Type (Living Room, Bedroom, Kitchen, Dining Room, Home Office, etc.) so the right furniture is placed.</li>
        <li><strong>Generate &amp; compare:</strong> Click Generate. Use the Before/After toggle to inspect lighting, scale, and architectural accuracy.</li>
        <li><strong>The &ldquo;Empty Room&rdquo; workflow for furnished rooms:</strong> If a room already contains dated furniture, run <strong>Empty the Room</strong> (4 credits) first, click <strong>Save Version</strong>, and then apply your chosen staging style on top of the clean empty room.</li>
        <li><strong>Refine with plain English:</strong> Use <strong>Custom Refinement</strong> (1 credit) for targeted tweaks like &ldquo;add a warm neutral area rug&rdquo; or &ldquo;brighten the exposure near the window.&rdquo;</li>
      </ol>

      <h2>4. Exterior retouching workflow</h2>
      <ul>
        <li><strong>Sky Replacement (1 credit) &amp; Lawn Replacement (2 credits):</strong> Fix overcast skies and brown or patchy yards while keeping real shadows intact (<a href="/sky-and-lawn-retouching">Sky &amp; Lawn Retouching</a>).</li>
        <li><strong>Sunny Day Overhaul (3 credits):</strong> Combine blue sky replacement and warm afternoon sunlight in one pass.</li>
        <li><strong>Season Change (5 credits):</strong> Update foliage and outdoor scenes across Spring, Summer, Autumn, and Winter.</li>
        <li><strong>Day-to-Dusk Twilight (5 credits):</strong> Convert daytime exterior shots into dusk hero images with glowing windows (<a href="/day-to-dusk-twilight">Day-to-Dusk Twilight</a>).</li>
      </ul>

      <h2>5. Exporting MLS-ready 4K downloads</h2>
      <p>High-quality 4K downloads are free on every account. Before exporting for the MLS, toggle the built-in &ldquo;Virtually Staged&rdquo; or &ldquo;Digitally Enhanced&rdquo; watermark if required by your board, and download the untouched original from the same property project whenever dual upload is required (<a href="/mls-compliance">NAR/MLS Compliance Guide</a>).</p>

      <p>Need help with a tricky listing photo? Email <a href="mailto:support@ourdigitaldwelling.com">support@ourdigitaldwelling.com</a> (Monday&ndash;Friday, 9am&ndash;6pm EST) or visit our <a href="/contact">Contact page</a>.</p>
    </div>
  `;

  return renderShell({
    title: 'Virtual Staging User Guide | Our Digital Dwelling',
    description:
      'Step-by-step guide to using Our Digital Dwelling: organizing property projects, credit costs, emptying rooms before staging, exterior sky/lawn/twilight edits, and 4K MLS exports.',
    canonicalUrl,
    ogType: 'website',
    extraJsonLd: [breadcrumbJsonLd],
    bodyHtml,
    showBlogNavLink: true,
    activeTopics,
    activeNavSlug: 'user-guide',
  });
}

export function renderTermsPage(activeTopics: ActiveBlogTopic[]): string {
  const canonicalUrl = `${SITE_URL}/terms`;
  const breadcrumbsHtml = renderBreadcrumbs([
    { name: 'Home', href: '/' },
    { name: 'Terms of Service' },
  ]);
  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: 'Home', url: `${SITE_URL}/` },
    { name: 'Terms of Service', url: canonicalUrl },
  ]);

  const bodyHtml = `
    ${breadcrumbsHtml}
    <header class="blog-index-header">
      <h1>Terms of Service</h1>
      <p class="topic-intro">Terms governing your use of Our Digital Dwelling virtual staging and real estate photo editing services.</p>
    </header>

    <div class="prose">
      <h2>1. Acceptance of Terms</h2>
      <p>By accessing and using Our Digital Dwelling (the &ldquo;Service&rdquo;), you agree to be bound by these Terms of Service. If you do not agree to all of these terms, do not use the Service. These terms apply to all users, including real estate agents, homeowners, photographers, and developers.</p>

      <h2>2. Use of AI Content</h2>
      <p>Our Digital Dwelling uses artificial intelligence to generate virtual staging and photo retouching visualizations. Results are digital visualizations intended for marketing illustration and may not be 100% exact to physical scale or architectural precision. Do not use generated images for structural assessments, appraisals, or legal documentation.</p>

      <h2>3. User Content &amp; Permissions</h2>
      <p>You represent and warrant that you own or have obtained all necessary licenses, rights, consents, and permissions to upload and process the photos you submit. You retain ownership of your original photos; you grant Our Digital Dwelling Inc. permission solely to process and store those images to deliver your requested edits. See our <a href="/privacy">Privacy &amp; Listing Photo Data Policy</a> for storage and deletion details.</p>

      <h2>4. Real Estate Disclosures</h2>
      <p>When using virtually staged or digitally enhanced photos for property listings, you are responsible for complying with applicable real estate laws, FTC guidelines, NAR Code of Ethics Article 12, and local MLS disclosure rules. See our <a href="/mls-compliance">NAR/MLS Compliance Guide</a> for built-in watermark and original-file retention tools.</p>

      <h2>5. Billing, Refunds &amp; Cancellation</h2>
      <p>Paid subscriptions and credit packs are processed securely by Stripe. Subscriptions can be changed or canceled anytime in the Stripe customer portal. Refund eligibility and dispute timelines are covered in our <a href="/refund-policy">Refund &amp; Dispute Policy</a>.</p>

      <h2>6. Limitation of Liability</h2>
      <p>Our Digital Dwelling Inc. shall not be liable for any indirect, incidental, special, consequential, or punitive damages, including loss of profits, data, or property value, resulting from your use of or inability to use the Service or any generated outputs.</p>

      <h2>7. Termination</h2>
      <p>We reserve the right to suspend or terminate access to the Service if you violate these Terms. Questions regarding these Terms can be sent to <a href="mailto:legal@ourdigitaldwelling.com">legal@ourdigitaldwelling.com</a>.</p>

      <p><em>Last Updated: May 2025</em></p>
    </div>
  `;

  return renderShell({
    title: 'Terms of Service | Our Digital Dwelling',
    description:
      'Terms of Service for Our Digital Dwelling Inc., covering AI visualization use, listing photo ownership, real estate disclosure responsibilities, billing, and liability.',
    canonicalUrl,
    ogType: 'website',
    extraJsonLd: [breadcrumbJsonLd],
    bodyHtml,
    showBlogNavLink: true,
    activeTopics,
    activeNavSlug: 'terms',
  });
}

export function renderContactPage(activeTopics: ActiveBlogTopic[]): string {
  const canonicalUrl = `${SITE_URL}/contact`;
  const breadcrumbsHtml = renderBreadcrumbs([
    { name: 'Home', href: '/' },
    { name: 'Contact Us' },
  ]);
  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: 'Home', url: `${SITE_URL}/` },
    { name: 'Contact Us', url: canonicalUrl },
  ]);

  const bodyHtml = `
    ${breadcrumbsHtml}
    <header class="blog-index-header">
      <h1>Contact Our Digital Dwelling</h1>
      <p class="topic-intro">Built for individual real estate agents &mdash; direct email support for listing photo questions, billing and disputes, and legal or privacy requests.</p>
    </header>

    <div class="prose">
      <div class="trust-grid">
        <div class="trust-box">
          <h3>Customer Support</h3>
          <p>Questions about staging styles, tricky listing photos, watermarks, or your account. Available Monday&ndash;Friday, 9am&ndash;6pm EST.</p>
          <p style="margin-top:0.75rem;"><a href="mailto:support@ourdigitaldwelling.com"><strong>support@ourdigitaldwelling.com</strong></a></p>
        </div>
        <div class="trust-box">
          <h3>Billing &amp; Refund Disputes</h3>
          <p>Questions about a Stripe charge, duplicate billing, or render quality refunds. We answer billing disputes within 48 business hours.</p>
          <p style="margin-top:0.75rem;"><a href="mailto:disputes@ourdigitaldwelling.com"><strong>disputes@ourdigitaldwelling.com</strong></a></p>
        </div>
        <div class="trust-box">
          <h3>Legal &amp; Privacy Inquiries</h3>
          <p>For DMCA notices, privacy questions, or manual data deletion requests.</p>
          <p style="margin-top:0.75rem;"><a href="mailto:legal@ourdigitaldwelling.com"><strong>legal@ourdigitaldwelling.com</strong></a></p>
        </div>
      </div>

      <h2>Community &amp; tutorials</h2>
      <ul>
        <li><a href="https://www.facebook.com/share/g/1WuHB7Kb3S/?mibextid=wwXIfr" target="_blank" rel="noopener noreferrer">Facebook Community Group</a></li>
        <li><a href="https://instagram.com/ourdigitaldwelling" target="_blank" rel="noopener noreferrer">Instagram (@ourdigitaldwelling)</a></li>
        <li><a href="https://www.youtube.com/@OurDigitalDwelling" target="_blank" rel="noopener noreferrer">YouTube Tutorials (@OurDigitalDwelling)</a></li>
      </ul>

      <h2>Self-serve resources</h2>
      <ul>
        <li><a href="/user-guide">User Guide</a> &mdash; workflows for interior staging, decluttering, exterior fixes, and 4K downloads</li>
        <li><a href="/mls-compliance">NAR/MLS Compliance Guide</a> &mdash; disclosure watermarks and original photo retention</li>
        <li><a href="/refund-policy">Refund &amp; Dispute Policy</a> &amp; <a href="/privacy">Privacy Policy</a></li>
        <li><a href="/about">About Our Digital Dwelling</a> &mdash; meet founder Dennis M. Carbo</li>
      </ul>
    </div>
  `;

  return renderShell({
    title: 'Contact Us | Our Digital Dwelling',
    description:
      'Contact Our Digital Dwelling Inc. for customer support (Mon–Fri 9am–6pm EST), billing disputes, or legal and privacy inquiries.',
    canonicalUrl,
    ogType: 'website',
    extraJsonLd: [breadcrumbJsonLd],
    bodyHtml,
    showBlogNavLink: true,
    activeTopics,
    activeNavSlug: 'contact',
  });
}
