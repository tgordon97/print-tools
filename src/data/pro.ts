import type { ProProps } from '../components/ProPanel';
import { PRO_ON, SITE } from '../config/site';
import { PAGES, type Locale } from '../i18n';
import { PRO_LABELS } from '../i18n/pro';

/** What the cost calculator needs to show Pro, or undefined while it is off. */
export const proProps = (locale: Locale): ProProps | undefined =>
  PRO_ON
    ? {
        labels: PRO_LABELS[locale],
        organizationId: SITE.pro.organizationId,
        portalUrl: SITE.pro.portalUrl,
        pageUrl: PAGES.pro[locale],
      }
    : undefined;
