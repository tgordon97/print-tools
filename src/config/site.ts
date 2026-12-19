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
  author: 'Tomás',
  github: {
    owner: 'tgordon97',
    repo: 'print-tools',
  },
  /** Ads stay off until AdSense approves the site. When off, ad slots render nothing. */
  ads: {
    enabled: false,
    adsenseClient: '', // e.g. "ca-pub-0000000000000000"
    /** Ad unit IDs from AdSense, one per placement. Empty = that placement is not rendered. */
    slots: { afterContent: '', afterFaq: '' },
  },
  /** Affiliate IDs. Empty string = affiliate links are not rendered. */
  affiliates: {
    amazonTag: '',
    bambuLab: '',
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
