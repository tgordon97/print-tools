/**
 * Licence keys for Pro, checked against Polar's public endpoints. They are made for public clients:
 * no secret is involved, and the organization ID is not one.
 */
const API = 'https://api.polar.sh/v1/customer-portal/license-keys';
const DAY = 86_400_000;
/** How often a working key is checked again, and how long Pro keeps working without a connection. */
export const RECHECK_MS = DAY;
export const OFFLINE_GRACE_MS = 14 * DAY;

export interface License {
  key: string;
  activationId: string;
  /** Last time Polar said the key is good, in ms. */
  checkedAt: number;
}
export type LicenseProblem = 'notFound' | 'refused' | 'network';
export type Activation = { ok: true; license: License } | { ok: false; problem: LicenseProblem };
export type Check = 'valid' | 'invalid' | 'unknown';

type Fetch = typeof fetch;

const post = (fetcher: Fetch, action: string, body: object): Promise<Response> =>
  fetcher(`${API}/${action}`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(body),
    referrerPolicy: 'no-referrer',
  });

export async function activate(
  key: string,
  organizationId: string,
  now = Date.now(),
  fetcher: Fetch = fetch,
): Promise<Activation> {
  try {
    const response = await post(fetcher, 'activate', { key, organization_id: organizationId, label: 'Web browser' });
    if (response.ok) {
      const { id } = (await response.json()) as { id: string };
      return { ok: true, license: { key, activationId: id, checkedAt: now } };
    }
    if (response.status === 403) return { ok: false, problem: 'refused' };
    if (response.status === 404 || response.status === 422) return { ok: false, problem: 'notFound' };
    return { ok: false, problem: 'network' };
  } catch {
    return { ok: false, problem: 'network' };
  }
}

/** Only a clear "no" from Polar counts as invalid. An outage or a missing connection does not. */
export async function check(license: License, organizationId: string, fetcher: Fetch = fetch): Promise<Check> {
  try {
    const response = await post(fetcher, 'validate', {
      key: license.key,
      organization_id: organizationId,
      activation_id: license.activationId,
    });
    if (response.ok) return 'valid';
    return response.status === 404 ? 'invalid' : 'unknown';
  } catch {
    return 'unknown';
  }
}

/** Frees this device. True when Polar released it or no longer knew it. */
export async function deactivate(license: License, organizationId: string, fetcher: Fetch = fetch): Promise<boolean> {
  try {
    const response = await post(fetcher, 'deactivate', {
      key: license.key,
      organization_id: organizationId,
      activation_id: license.activationId,
    });
    return response.ok || response.status === 404;
  } catch {
    return false;
  }
}

export const needsCheck = (license: License, now = Date.now()): boolean =>
  now - license.checkedAt > RECHECK_MS || license.checkedAt > now + DAY;
export const withinGrace = (license: License, now = Date.now()): boolean =>
  now - license.checkedAt <= OFFLINE_GRACE_MS && license.checkedAt <= now + DAY;
