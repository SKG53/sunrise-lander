// First-touch UTM persistence, mirroring the fbc/fbp cookie pattern in __root.tsx.
// captureUtms(): call once, as early as possible on load.
// readUtms(): call at capture/submit time.
const KEYS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term'] as const
const COOKIE = 'sr_utms'

export function captureUtms(): void {
  if (typeof document === 'undefined') return
  if (readCookie(COOKIE)) return // first-touch: never overwrite a prior source
  const q = new URLSearchParams(location.search)
  const found: Record<string, string> = {}
  for (const k of KEYS) { const v = q.get(k); if (v) found[k] = v }
  if (Object.keys(found).length === 0) return
  document.cookie =
    `${COOKIE}=${encodeURIComponent(JSON.stringify(found))}` +
    '; path=/; domain=.srbev.com; max-age=7776000; SameSite=Lax; Secure'
}

export function readUtms(): Record<string, string> {
  const raw = typeof document !== 'undefined' ? readCookie(COOKIE) : null
  if (raw) { try { return JSON.parse(decodeURIComponent(raw)) } catch { /* fall through */ } }
  const q = new URLSearchParams(typeof location !== 'undefined' ? location.search : '')
  const found: Record<string, string> = {}
  for (const k of KEYS) { const v = q.get(k); if (v) found[k] = v }
  return found
}

function readCookie(name: string): string | null {
  const m = document.cookie.match(new RegExp('(?:^|; )' + name + '=([^;]*)'))
  return m ? m[1] : null
}


// ── AD-VISITOR DETECTION ──────────────────────────────────────────────────
// A visitor is treated as arriving from a paid ad if ANY signal is present:
//   1. fbclid in the URL — Meta appends this to every ad click automatically
//      (the load-bearing catch-all; works regardless of campaign/ad set/ad).
//   2. paid utm_medium (paid/cpc/paid_social) or ad-source utm_source
//      (meta/facebook/ig/instagram) — checked on the current URL AND the
//      persisted sr_utms cookie.
//   3. ?src=meta — optional belt-and-suspenders if set on the ad destination.
// The flag is persisted to localStorage with a timestamp and treated as valid
// for 30 days from first/most-recent detection (repeat ad clicks slide the
// window). Deliberately INDEPENDENT of captureUtms()'s first-touch cookie guard
// so an organic-first visitor who later clicks an ad is still flagged.
const AD_KEY = 'sunrise:ad-visitor'
const AD_WINDOW_MS = 30 * 24 * 60 * 60 * 1000 // 30 days

function hasAdSignal(): boolean {
  if (typeof location === 'undefined') return false
  const q = new URLSearchParams(location.search)
  if (q.get('fbclid')) return true
  if (q.get('src') === 'meta') return true
  const PAID_MEDIUM = ['paid', 'cpc', 'paid_social']
  const AD_SOURCE = ['meta', 'facebook', 'ig', 'instagram']
  // current URL params
  const med = (q.get('utm_medium') || '').toLowerCase()
  const src = (q.get('utm_source') || '').toLowerCase()
  if (PAID_MEDIUM.includes(med) || AD_SOURCE.includes(src)) return true
  // persisted (first-touch) UTMs
  const u = readUtms()
  const pmed = (u.utm_medium || '').toLowerCase()
  const psrc = (u.utm_source || '').toLowerCase()
  if (PAID_MEDIUM.includes(pmed) || AD_SOURCE.includes(psrc)) return true
  return false
}

// Call once, as early as possible on load (alongside captureUtms). Runs every
// load until — and after — the flag is set; a fresh ad signal refreshes the
// 30-day window. No-op when no ad signal is present.
export function captureAdVisitor(): void {
  if (typeof window === 'undefined') return
  if (!hasAdSignal()) return
  try { localStorage.setItem(AD_KEY, JSON.stringify({ ts: Date.now() })) } catch { /* private mode */ }
}

// Read at decision time (e.g. the spin pick). True only if the flag exists AND
// is within the 30-day window; an expired or absent flag reads as organic.
export function isAdVisitor(): boolean {
  if (typeof window === 'undefined') return false
  try {
    const raw = localStorage.getItem(AD_KEY)
    if (!raw) return false
    const { ts } = JSON.parse(raw)
    return typeof ts === 'number' && Date.now() - ts <= AD_WINDOW_MS
  } catch {
    return false
  }
}


// ── CURRENT-VISIT UTM CAPTURE (ad-deal routing) ───────────────────────────
// The first-touch sr_utms cookie above is deliberately sticky, so it cannot tell
// the ad-deal router which ad THIS visit came from. captureSessionUtms() stores
// the current landing's UTM params in sessionStorage (per tab/session),
// OVERWRITING on each landing that carries UTMs so the router always sees the
// latest. The first-touch cookie is left untouched and still feeds the stored
// utm_* fields in HubSpot and Klaviyo. SSR- and private-mode-guarded:
// sessionStorage is undefined on the server and can throw in private browsing;
// on any failure these are silent no-ops.
const SESSION_UTMS = 'sr_session_utms'

export function captureSessionUtms(): void {
  if (typeof window === 'undefined') return
  try {
    const q = new URLSearchParams(location.search)
    const found: Record<string, string> = {}
    for (const k of KEYS) { const v = q.get(k); if (v) found[k] = v }
    if (Object.keys(found).length === 0) return // no UTMs on this landing — keep any existing session value
    sessionStorage.setItem(SESSION_UTMS, JSON.stringify(found))
  } catch { /* SSR or private mode — no-op */ }
}

export function readSessionUtms(): Record<string, string> {
  if (typeof window === 'undefined') return {}
  try {
    const raw = sessionStorage.getItem(SESSION_UTMS)
    if (raw) return JSON.parse(raw)
  } catch { /* SSR or private mode — fall through to live URL */ }
  try {
    const q = new URLSearchParams(location.search)
    const found: Record<string, string> = {}
    for (const k of KEYS) { const v = q.get(k); if (v) found[k] = v }
    return found
  } catch {
    return {}
  }
}


// ── EMAIL-VISITOR DETECTION (Spin & Save suppression) ─────────────────────
// A visitor arriving from a Klaviyo email is already on the list, so the Spin &
// Save wheel stays hidden for THAT visit only. Signals (case-insensitive):
//   1. _kx in the URL — Klaviyo appends it to every tracked link, even if UTM
//      tracking is ever turned off (the load-bearing catch-all).
//   2. utm_medium=email or utm_source=klaviyo.
// Stored in sessionStorage (this visit only, by design): every spin deal can be
// claimed once per customer, so the wheel returns on later non-email visits.
// isEmailVisitor() ALSO checks the live URL, because React runs SpinWheel's
// (child) effects before __root's (parent) capture effect — the wheel's
// eligibility check can run before captureEmailVisitor() has written the flag.
const EMAIL_KEY = 'sunrise:email-visitor'

function hasEmailSignal(): boolean {
  if (typeof location === 'undefined') return false
  try {
    const q = new URLSearchParams(location.search)
    if (q.has('_kx')) return true
    if ((q.get('utm_medium') || '').toLowerCase() === 'email') return true
    if ((q.get('utm_source') || '').toLowerCase() === 'klaviyo') return true
  } catch { /* malformed URL — treat as no signal */ }
  return false
}

// Call once on load (alongside captureUtms/captureAdVisitor). No-op when no
// email signal is present; never clears an existing flag within the session.
export function captureEmailVisitor(): void {
  if (typeof window === 'undefined') return
  if (!hasEmailSignal()) return
  try { sessionStorage.setItem(EMAIL_KEY, '1') } catch { /* private mode */ }
}

// Read at decision time (the wheel's eligibility check).
export function isEmailVisitor(): boolean {
  if (typeof window === 'undefined') return false
  try { if (sessionStorage.getItem(EMAIL_KEY) === '1') return true } catch { /* private mode — fall through to live URL */ }
  return hasEmailSignal()
}
