export interface FounderProfile {
  name: string;
  jobTitle: string;
  company: string;
  initials: string;
  authorPath: string;
  supportEmail: string;
  supportHours: string;
  /**
   * Drop a real headshot into public/ (e.g. public/founder-dennis-carbo.jpg)
   * and set photoUrl to '/founder-dennis-carbo.jpg'.
   * Falls back to the DC monogram until a real photo is added.
   */
  photoUrl?: string;
  photoAlt: string;
  /**
   * Add Dennis M. Carbo's real LinkedIn profile URL
   * (e.g. 'https://www.linkedin.com/in/your-handle').
   */
  linkedinUrl?: string;
  /**
   * Optional: add Dennis M. Carbo's real X profile URL
   * (e.g. 'https://x.com/your-handle').
   */
  xUrl?: string;
}

export const FOUNDER_PROFILE: FounderProfile = {
  name: 'Dennis M. Carbo',
  jobTitle: 'Founder',
  company: 'Our Digital Dwelling Inc.',
  initials: 'DC',
  authorPath: '/author/dennis-m-carbo',
  supportEmail: 'support@ourdigitaldwelling.com',
  supportHours: 'Mon–Fri, 9am–6pm EST',
  photoUrl: '/founder-dennis-carbo.jpg',
  photoAlt: 'Dennis M. Carbo, Founder of Our Digital Dwelling Inc.',
  linkedinUrl: undefined,
  xUrl: 'https://x.com/ourdigitaldwell',
};

export interface FounderSocialLink {
  label: 'LinkedIn' | 'X';
  href: string;
}

export function getFounderPhotoUrl(profile: FounderProfile = FOUNDER_PROFILE): string | undefined {
  const url = profile.photoUrl?.trim();
  return url || undefined;
}

export function getFounderSocialLinks(
  profile: FounderProfile = FOUNDER_PROFILE
): FounderSocialLink[] {
  const links: FounderSocialLink[] = [];
  const linkedin = profile.linkedinUrl?.trim();
  const x = profile.xUrl?.trim();
  if (linkedin) links.push({ label: 'LinkedIn', href: linkedin });
  if (x) links.push({ label: 'X', href: x });
  return links;
}

export function getFounderSameAsUrls(profile: FounderProfile = FOUNDER_PROFILE): string[] {
  return getFounderSocialLinks(profile).map((link) => link.href);
}

export function getAbsoluteFounderPhotoUrl(
  siteUrl: string,
  profile: FounderProfile = FOUNDER_PROFILE
): string | undefined {
  const photoUrl = getFounderPhotoUrl(profile);
  if (!photoUrl) return undefined;
  if (/^https?:\/\//i.test(photoUrl)) return photoUrl;
  const base = siteUrl.replace(/\/+$/, '');
  const rel = photoUrl.startsWith('/') ? photoUrl : `/${photoUrl}`;
  return `${base}${rel}`;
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
 * Renders the static/crawler founder block injected into index.html at build time.
 */
export function renderStaticHomepageFounderHtml(
  profile: FounderProfile = FOUNDER_PROFILE
): string {
  const photoUrl = getFounderPhotoUrl(profile);
  const socialLinks = getFounderSocialLinks(profile);
  const photoHtml = photoUrl
    ? `<img src="${escapeHtml(photoUrl)}" alt="${escapeHtml(profile.photoAlt)}" width="64" height="64" style="width:4rem;height:4rem;border-radius:9999px;object-fit:cover;flex-shrink:0;border:1px solid #cbd5e1;" />`
    : '';
  const socialLinksHtml = socialLinks
    .map(
      (link) =>
        ` &middot; <a href="${escapeHtml(link.href)}" target="_blank" rel="noopener noreferrer" style="color:#4f46e5;font-weight:700;">${escapeHtml(link.label)}</a>`
    )
    .join('');

  return `<div style="display:flex;align-items:flex-start;gap:1rem;">
          ${photoHtml}<p style="color:#475569;line-height:1.7;margin:0;">
            <strong>Built and run by ${escapeHtml(profile.name)}</strong>, ${escapeHtml(profile.jobTitle)} of ${escapeHtml(profile.company)} Direct support (${escapeHtml(profile.supportHours)}): <a href="mailto:${escapeHtml(profile.supportEmail)}" style="color:#4f46e5;font-weight:700;">${escapeHtml(profile.supportEmail)}</a>${socialLinksHtml} &middot; <a href="/about" style="color:#4f46e5;font-weight:700;">About Our Digital Dwelling</a> &middot; <a href="${escapeHtml(profile.authorPath)}" style="color:#4f46e5;font-weight:700;">Guides by ${escapeHtml(profile.name)}</a>
          </p>
        </div>`;
}
