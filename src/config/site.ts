/**
 * Single source of truth for everything brand- or account-specific.
 * Change the name or domain here and nothing else needs to be touched.
 */
/**
 * The public address of the site, without a trailing slash.
 * A deploy can override it with the SITE_URL build variable (used for the staging address).
 */
const url = (typeof process !== 'undefined' && process.env?.SITE_URL) || 'https://extrudekit.com';

export const SITE = {
  name: 'ExtrudeKit',
  url,
  /**
   * Search engines are kept out while the site lives on a provisional *.workers.dev or
   * *.pages.dev address, so the final domain is the only one that ever gets indexed.
   */
  indexable: !/\.(workers|pages)\.dev$/.test(new URL(url).hostname),
  /** Mailbox on the site's own domain. Cloudflare Email Routing must be on before this is published. */
  contactEmail: 'contact@extrudekit.com',
  github: {
    owner: 'tgordon97',
    repo: 'print-tools',
  },
  /**
   * Ads stay off until AdSense approves the site. When off, ad slots render nothing.
   * The publisher ID ("pub-" and 16 digits) is public. On its own it publishes only ads.txt and the
   * verification tag. Ads themselves need `enabled: true` as well.
   */
  ads: {
    enabled: false,
    publisherId: 'pub-4432054898309768',
    /** Ad unit IDs from AdSense, one per placement. Empty = that placement is not rendered. */
    slots: { afterContent: '', afterFaq: '' },
  },
  /** Affiliate IDs. Empty string = affiliate links are not rendered. */
  affiliates: {
    amazonTag: '',
    bambuLab: '',
  },
  /**
   * The optional paid plan. Off = no trace of it on the site. It needs a checkout link as well.
   * Nothing here is secret: the organization ID is meant to be used from the browser.
   */
  pro: {
    enabled: true,
    organizationId: 'b8f7896b-eb24-4c0a-bb08-c953fe063073',
    /** Checkout link from Polar (https://buy.polar.sh/...). */
    checkoutUrl: 'https://buy.polar.sh/polar_cl_wnDseb9ja6oODJc5nBFJV3BcSjPsKeNRpudxa2FeSFq',
    portalUrl: 'https://polar.sh/extrudekit/portal',
    /** Shown on the page. It has to match the price set in Polar. */
    pricePerMonth: 5,
  },
  /**
   * Printable models. Off = no trace of them on the site: no pages, menu entry, files or sitemap lines.
   * The paid files are never in this repository: Polar delivers them.
   */
  models: {
    enabled: true,
    /** Checkout link of the monthly models plan in Polar. Empty = its button is not shown. */
    checkoutUrl: 'https://buy.polar.sh/polar_cl_2exTFjm9AJvTGfkqxPv5NYC9USIYAya9FK42u3OLs6W',
    /** Shown on the page. It has to match the price set in Polar. */
    pricePerMonth: 3,
  },
  analytics: {
    /** Cloudflare Web Analytics beacon token. Empty = no script. */
    cloudflareToken: '',
  },
  giscus: {
    enabled: false,
    repoId: '',
    category: 'Comments',
    categoryId: '',
  },
};

export const REPO_URL = `https://github.com/${SITE.github.owner}/${SITE.github.repo}`;

/** The publisher ID when it is a real one, or null while the placeholder is still there. */
export const PUBLISHER_ID: string | null = /^pub-\d{16}$/.test(SITE.ads.publisherId) ? SITE.ads.publisherId : null;
/** Ads are shown only with a real publisher ID and the switch on. */
export const ADS_ON: boolean = SITE.ads.enabled && PUBLISHER_ID !== null;

/** A build with PRO_PREVIEW=1 shows Pro before it is on sale, with a buy button that goes nowhere. */
const PRO_PREVIEW = typeof process !== 'undefined' && process.env?.PRO_PREVIEW === '1';
export const PRO_ON: boolean = PRO_PREVIEW || (SITE.pro.enabled && SITE.pro.checkoutUrl !== '');

/** A build with MODELS_PREVIEW=1 (npm run build:models) shows the models before they are published. */
const MODELS_PREVIEW = typeof process !== 'undefined' && process.env?.MODELS_PREVIEW === '1';
export const MODELS_ON: boolean = MODELS_PREVIEW || SITE.models.enabled;

/** New GitHub issue about one page, using the "Suggest an improvement" template. */
export const issueUrl = (name: string, url: string): string =>
  `${REPO_URL}/issues/new?${new URLSearchParams({ template: 'improvement.yml', title: `[${name}] `, page: url })}`;
