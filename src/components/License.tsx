import type { JSX } from 'preact';
import { useEffect, useState } from 'preact/hooks';
import { activate, check, deactivate, needsCheck, withinGrace, type License, type LicenseProblem } from '../lib/license';
import type { ProLabels } from '../i18n/pro';

const LICENSE_KEY = 'pro:license:v1';

function read(): License | null {
  try {
    const x = JSON.parse(localStorage.getItem(LICENSE_KEY) ?? 'null') as License | null;
    return x && typeof x.key === 'string' && typeof x.activationId === 'string' && typeof x.checkedAt === 'number' ? x : null;
  } catch {
    return null;
  }
}
function write(value: License | null): void {
  try {
    if (value === null) localStorage.removeItem(LICENSE_KEY);
    else localStorage.setItem(LICENSE_KEY, JSON.stringify(value));
  } catch {
    /* blocked storage: Pro works until the page is closed */
  }
}

export type LicenseStatus = 'none' | 'active' | 'ended' | 'offline';
export interface Access {
  status: LicenseStatus;
  busy: boolean;
  problem: LicenseProblem | 'release' | null;
  /** True when the key was accepted. */
  submit: (key: string) => Promise<boolean>;
  release: () => Promise<void>;
  retry: () => void;
}

/** The Pro key of this device: kept in the browser and checked with Polar once a day. */
export function useLicense(organizationId: string): Access {
  const [license, setLicense] = useState<License | null>(null);
  const [status, setStatus] = useState<LicenseStatus>('none');
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<LicenseProblem | 'release' | null>(null);

  const verify = async (current: License) => {
    const answer = await check(current, organizationId);
    if (answer === 'valid') {
      const next = { ...current, checkedAt: Date.now() };
      write(next);
      setLicense(next);
      setStatus('active');
    } else if (answer === 'invalid') setStatus('ended');
    else setStatus(withinGrace(current) ? 'active' : 'offline');
  };

  useEffect(() => {
    if (organizationId === '') return;
    const saved = read();
    if (!saved) return;
    setLicense(saved);
    if (withinGrace(saved)) setStatus('active');
    if (needsCheck(saved)) void verify(saved);
  }, []);

  return {
    status,
    busy,
    problem,
    retry: () => {
      if (license) void verify(license);
    },
    submit: async (key) => {
      if (busy || key.trim() === '') return false;
      setBusy(true);
      setProblem(null);
      const result = await activate(key.trim(), organizationId);
      setBusy(false);
      if (!result.ok) {
        setProblem(result.problem);
        return false;
      }
      write(result.license);
      setLicense(result.license);
      setStatus('active');
      return true;
    },
    release: async () => {
      if (!license || busy) return;
      setBusy(true);
      const done = await deactivate(license, organizationId);
      setBusy(false);
      setProblem(done ? null : 'release');
      if (!done) return;
      write(null);
      setLicense(null);
      setStatus('none');
    },
  };
}

interface Props {
  labels: ProLabels;
  access: Access;
}
/** Says that the key ended or could not be checked. */
export function LicenseNotice({ labels: L, access }: Props): JSX.Element | null {
  if (access.status !== 'ended' && access.status !== 'offline') return null;
  return (
    <p class="verdict is-bad" role="alert">
      {L.problems[access.status]}{' '}
      {access.status === 'offline' && <button type="button" class="link-btn" onClick={access.retry}>{L.retry}</button>}
    </p>
  );
}

/** "I already have a key". */
export function LicenseKey({ labels: L, access, portalUrl, onActivated }: Props & { portalUrl: string; onActivated?: () => void }): JSX.Element {
  const [key, setKey] = useState('');
  const { busy, problem, status } = access;
  const submit = async (e: Event) => {
    e.preventDefault();
    if (!(await access.submit(key))) return;
    setKey('');
    onActivated?.();
  };
  return (
    <details class="pro-key" open={status === 'ended'}>
      <summary>{L.haveKey}</summary>
      <form class="pro-row" onSubmit={submit}>
        <label class="sr-only" for="pro-key">{L.key}</label>
        <input
          id="pro-key"
          class="field-input"
          type="text"
          autocomplete="off"
          spellcheck={false}
          maxLength={120}
          placeholder={L.key}
          value={key}
          onInput={(e) => setKey((e.currentTarget as HTMLInputElement).value)}
        />
        <button type="submit" class="btn" disabled={busy}>{busy ? L.activating : L.activate}</button>
      </form>
      {problem && problem !== 'release' && (
        <p class="verdict is-bad" role="alert">
          {L.problems[problem]}{' '}
          {problem === 'refused' && <a href={portalUrl} rel="noopener">{L.account}</a>}
        </p>
      )}
    </details>
  );
}
