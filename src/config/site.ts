/**
 * Single source of truth for everything brand- or account-specific.
 * Change the name or domain here and nothing else needs to be touched.
 */
export const SITE = {
  /** Provisional name until the domain is chosen. */
  name: 'PrintTools',
  /** Provisional URL. Replace with the final domain (no trailing slash). */
  url: 'https://print-tools.pages.dev',
  author: 'Tomás',
  github: {
    owner: 'tgordon97',
    repo: 'print-tools',
  },
  /** Ads stay off until AdSense approves the site. When off, ad slots render nothing. */
  ads: {
    enabled: false,
    adsenseClient: '', // e.g. "ca-pub-0000000000000000"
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
} as const;

export const REPO_URL = `https://github.com/${SITE.github.owner}/${SITE.github.repo}`;
