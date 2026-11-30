import { account } from '../appwrite';

const DEFAULT_BASE = 'https://x-stream-backend-yqsc.onrender.com';
const BASE = (import.meta.env.VITE_BASE_URL || DEFAULT_BASE).replace(/\/+$/, '');

/** Resolve relative URLs against BASE; pass absolute ones through unchanged. */
const ensureAbsoluteUrl = (raw) => {
  if (typeof raw !== 'string' || !raw.trim()) {
    throw new Error('Server did not return an addon link');
  }
  const trimmed = raw.trim();
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  try {
    return new URL(trimmed, BASE + '/').toString();
  } catch {
    throw new Error('Invalid addon link format received from server');
  }
};

export const getAddonLink = async () => {
  let jwt;
  try {
    const j = await account.createJWT();
    jwt = j.jwt;
  } catch {
    throw new Error('Authentication failed – please sign in again');
  }

  let response;
  try {
    response = await fetch(`${BASE}/stremio/addon-link`, {
      headers: { Authorization: `Bearer ${jwt}` },
    });
  } catch {
    throw new Error('Could not reach the backend – check your connection');
  }

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    const detail = data.detail || data.message || '';
    const message =
      response.status === 401 ? 'Session expired – please sign in again' :
      response.status === 403 ? 'Active premium subscription required' :
      response.status === 503 ? 'Addon service is being configured' :
      detail || `Server error (${response.status})`;
    throw new Error(message);
  }

  // Accept whichever field the backend uses
  const raw = data.addonUrl ?? data.addon_url ?? data.manifest_url ?? data.url ?? data.link;
  return ensureAbsoluteUrl(raw);
};

export const copyAddonLink = async (addonUrl) => {
  const url = ensureAbsoluteUrl(addonUrl);

  // Modern clipboard API (requires user gesture – clicking a button qualifies)
  if (navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(url);
      return;
    } catch {
      // Permission denied or not in focus – fall through to textarea fallback
    }
  }

  // Universal textarea fallback
  const ta = document.createElement('textarea');
  ta.value = url;
  ta.style.cssText = 'position:fixed;top:0;left:0;width:1px;height:1px;opacity:0;pointer-events:none';
  document.body.appendChild(ta);
  ta.focus();
  ta.select();
  const ok = document.execCommand('copy');
  document.body.removeChild(ta);
  if (!ok) throw new Error('Clipboard blocked by browser');
};
