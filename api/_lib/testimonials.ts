export interface AgentTestimonial {
  /** Stable identifier (e.g. 'sarah-kw'). */
  id: string;
  /** Real user's first name (or full name with permission). */
  name: string;
  /** Brokerage or role (e.g. 'Keller Williams Realty' or 'Listing Agent, Austin TX'). */
  roleOrBrokerage: string;
  /** Specific listing outcome (e.g. 'Staged 6 rooms for a Thursday listing in minutes'). */
  outcome: string;
  /** Verbatim quote from a real trial or paying user. */
  quote: string;
  /** Optional headshot path under /public (e.g. '/testimonials/sarah.jpg') if permitted. */
  photoUrl?: string;
  /** Optional alt text for the headshot; defaults to `${name}, ${roleOrBrokerage}`. */
  photoAlt?: string;
  /** Optional avatar aspect ratio; use 'landscape' (3:2) for team photos so no one is cropped. */
  photoAspect?: 'square' | 'landscape';
}

export const TESTIMONIALS_SECTION_HEADING = 'Agents using it on live listings';
export const TESTIMONIALS_SECTION_SUBTITLE =
  'Real agents using Our Digital Dwelling on empty rooms, cluttered counters, and gray-sky listing shots.';

/**
 * Add 3-5 collected quotes from real trial or paying users below.
 *
 * This single list powers:
 * - Homepage testimonial wall between Professional Services and the trust section (App.tsx)
 * - Static crawler HTML in index.html at build time (vite.config.ts)
 * - Mirrored testimonial wall on /about (api/page.ts)
 *
 * While empty, the section stays hidden so no placeholder or fabricated quotes are published.
 * Put optional user-permitted headshots in public/testimonials/ and reference them as '/testimonials/<file>'.
 *
 * Example entry shape (replace with real user quotes):
 * {
 *   id: 'first-agent',
 *   name: 'First name (or full name with permission)',
 *   roleOrBrokerage: 'Brokerage or role',
 *   outcome: 'Staged 6 rooms for a Thursday listing in minutes',
 *   quote: 'Verbatim quote from the agent describing how they used it on a live listing.',
 *   photoUrl: '/testimonials/agent-name.jpg', // optional
 * },
 */
export const AGENT_TESTIMONIALS: AgentTestimonial[] = [
  {
    id: 'cathy-lynch-coldwell-banker',
    name: 'Cathy Lynch',
    roleOrBrokerage: 'Cathy Lynch & Team @ Coldwell Banker Realty',
    outcome: 'Declutter, change seasons, and brighten with one click',
    quote:
      'Our Digital Dwelling is my new favorite real estate tool!! So easy to use, I can declutter, change seasons, brighten with one click. I’m not a techie but this is the easiest app for real estate photography by far! Thank you, thank you Our Digital Dwelling. ⭐️⭐️⭐️⭐️⭐️',
    photoUrl: '/testimonials/cathy-lynch.jpg',
  },
  {
    id: 'kate-jasko-coldwell-banker',
    name: 'Kate Jasko',
    roleOrBrokerage: 'Coldwell Banker',
    outcome: 'Declutter a room in seconds or transform a yard',
    quote:
      'A real time saver! Our Digital Dwelling makes photo editing so easy. Declutter a room in seconds or transform a yard with beautiful landscaping like magic. It’s incredibly easy to use, and I highly recommend giving it a try.',
    photoUrl: '/testimonials/kate-jasko.jpg',
  },
  {
    id: 'dana-weinstein-coldwell-banker',
    name: 'Dana Weinstein',
    roleOrBrokerage: 'Realtor at Coldwell Banker Realty',
    outcome: 'Clean up inside and outside listing photos',
    quote:
      'There’s no longer an excuse for posting subpar listing photos. Whether you’re techy or not, Our Digital Dwelling makes it very easy to clean up your listing photos so that you can always put your listing in the best possible light. Great for inside and outside photo fixes. It does not disappoint.',
    photoUrl: '/testimonials/dana-weinstein.jpg',
  },
  {
    id: 'karen-cowley-bhhs',
    name: 'Karen Cowley',
    roleOrBrokerage: 'Berkshire Hathaway Home Services New England',
    outcome: 'Virtually stage rooms, fix rainy skies, and add props',
    quote:
      'Our Digital Dwelling has made it so easy for me to professionally virtually stage listing photos on my own. From entire rooms, turning a rainy day into bright sunshine, or something as small as adding a vase of flowers, it is my go to app that really makes my photos standout.',
    photoUrl: '/testimonials/karen-cowley.jpg',
  },
  {
    id: 'melanie-abbott-deprey-sothebys',
    name: 'Melanie Abbott-Deprey',
    roleOrBrokerage: "William Pitt Sotheby's International Realty",
    outcome: 'From quick fireplace fixes to complete listing overhauls',
    quote:
      'I highly recommend Our Digital Dwelling! It is incredibly easy to use and works super well—whether you need a quick fix (adding fire to a fireplace) or a complete overhaul (sky change, yard clean-up, car removal, and interior staging, etc.) the app has a solution! I absolutely love all the different features and how intuitive (and quick!) it is. Bravo!',
    photoUrl: '/testimonials/melanie-abbott-deprey.jpg',
  },
  {
    id: 'maria-schiavello-sothebys',
    name: 'Maria Schiavello',
    roleOrBrokerage: "The Margaret Muir Team - William Pitt Sotheby's International Realty",
    outcome: 'From single-item removal to emptying and restaging entire rooms',
    quote:
      'The Our Digital Dwelling app is an absolute lifesaver for real estate photography. You don’t need any complex photo-editing skills to achieve professional, listing-ready results in a fraction of the usual time. The app is super intuitive and handles everything from removing single unwanted items to completely emptying and restaging rooms. It’s like having a magician on call for photo editing. Highly recommend!',
    photoUrl: '/testimonials/maria-schiavello.jpg',
    photoAlt: "Maria Schiavello and The Margaret Muir Team, William Pitt Sotheby's International Realty",
    photoAspect: 'landscape',
  },
];

export function getPublishedTestimonials(
  items: readonly AgentTestimonial[] = AGENT_TESTIMONIALS
): AgentTestimonial[] {
  return items
    .map((item) => ({
      ...item,
      id: item.id.trim(),
      name: item.name.trim(),
      roleOrBrokerage: item.roleOrBrokerage.trim(),
      outcome: item.outcome.trim(),
      quote: item.quote.trim(),
      photoUrl: item.photoUrl?.trim() || undefined,
      photoAlt: item.photoAlt?.trim() || undefined,
    }))
    .filter(
      (item) =>
        Boolean(item.id) &&
        Boolean(item.name) &&
        Boolean(item.roleOrBrokerage) &&
        Boolean(item.outcome) &&
        Boolean(item.quote)
    );
}

export function getAgentInitials(name: string): string {
  const parts = name
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return 'A';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function escapeHtml(str: string): string {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/**
 * Renders the SSR testimonial wall HTML used on /about (styled by blogRenderer.ts).
 * Returns an empty string when no real testimonials have been added yet.
 */
export function renderAboutTestimonialsHtml(
  items: readonly AgentTestimonial[] = AGENT_TESTIMONIALS
): string {
  const testimonials = getPublishedTestimonials(items);
  if (testimonials.length === 0) return '';

  const cardsHtml = testimonials
    .map((t) => {
      const altText = t.photoAlt || `${t.name}, ${t.roleOrBrokerage}`;
      const isLandscape = t.photoAspect === 'landscape';
      const avatarClass = isLandscape ? 'testimonial-avatar testimonial-avatar--landscape' : 'testimonial-avatar';
      const avatarWidth = isLandscape ? 66 : 44;
      const avatarHtml = t.photoUrl
        ? `<img src="${escapeHtml(t.photoUrl)}" alt="${escapeHtml(altText)}" class="${avatarClass}" width="${avatarWidth}" height="44" loading="lazy" decoding="async">`
        : `<div class="testimonial-monogram" aria-hidden="true">${escapeHtml(getAgentInitials(t.name))}</div>`;

      return `        <figure class="testimonial-card">
          <div class="testimonial-body">
            <p class="testimonial-outcome">${escapeHtml(t.outcome)}</p>
            <blockquote class="testimonial-quote">&ldquo;${escapeHtml(t.quote)}&rdquo;</blockquote>
          </div>
          <figcaption class="testimonial-author">
            ${avatarHtml}
            <div class="testimonial-meta">
              <span class="testimonial-name">${escapeHtml(t.name)}</span>
              <span class="testimonial-role">${escapeHtml(t.roleOrBrokerage)}</span>
            </div>
          </figcaption>
        </figure>`;
    })
    .join('\n');

  return `
    <section class="testimonials-section" aria-labelledby="agents-live-listings-heading">
      <p class="testimonials-eyebrow">Real Estate Agents</p>
      <h2 id="agents-live-listings-heading">${escapeHtml(TESTIMONIALS_SECTION_HEADING)}</h2>
      <p class="testimonials-intro">${escapeHtml(TESTIMONIALS_SECTION_SUBTITLE)}</p>
      <div class="testimonials-grid">
${cardsHtml}
      </div>
    </section>`;
}

/**
 * Renders the lightweight static/crawler fallback HTML injected into index.html at build time.
 * Returns an empty string when no real testimonials have been added yet.
 */
export function renderStaticHomepageTestimonialsHtml(
  items: readonly AgentTestimonial[] = AGENT_TESTIMONIALS
): string {
  const testimonials = getPublishedTestimonials(items);
  if (testimonials.length === 0) return '';

  const cardsHtml = testimonials
    .map((t) => {
      const altText = t.photoAlt || `${t.name}, ${t.roleOrBrokerage}`;
      const isLandscape = t.photoAspect === 'landscape';
      const avatarWidth = isLandscape ? 66 : 44;
      const avatarCssWidth = isLandscape ? '4.125rem' : '2.75rem';
      const avatarHtml = t.photoUrl
        ? `<img src="${escapeHtml(t.photoUrl)}" alt="${escapeHtml(altText)}" width="${avatarWidth}" height="44" style="width:${avatarCssWidth};height:2.75rem;border-radius:0.75rem;object-fit:cover;border:1px solid #cbd5e1;flex-shrink:0;" />`
        : '';

      return `          <li style="margin-bottom:1rem;">
            <p style="margin:0 0 0.25rem;font-weight:700;color:#4f46e5;">${escapeHtml(t.outcome)}</p>
            <blockquote style="margin:0 0 0.35rem;color:#0f172a;">&ldquo;${escapeHtml(t.quote)}&rdquo;</blockquote>
            <div style="display:flex;align-items:center;gap:0.65rem;">
              ${avatarHtml}<p style="margin:0;font-size:0.875rem;color:#475569;"><strong>${escapeHtml(t.name)}</strong> &mdash; ${escapeHtml(t.roleOrBrokerage)}</p>
            </div>
          </li>`;
    })
    .join('\n');

  return `
      <section aria-label="${escapeHtml(TESTIMONIALS_SECTION_HEADING)}" style="border-top:1px solid #e2e8f0;padding-top:2.5rem;margin-bottom:2.5rem;max-width:56rem;">
        <h2 style="font-size:1.75rem;font-weight:900;margin:0 0 0.75rem;">${escapeHtml(TESTIMONIALS_SECTION_HEADING)}</h2>
        <p style="color:#475569;line-height:1.65;margin:0 0 1.25rem;">${escapeHtml(TESTIMONIALS_SECTION_SUBTITLE)}</p>
        <ul style="list-style:none;padding:0;margin:0;">
${cardsHtml}
        </ul>
      </section>`;
}
