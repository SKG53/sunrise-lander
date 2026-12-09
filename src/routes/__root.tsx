import { Outlet, Link, createRootRoute, HeadContent, Scripts, useRouter, useRouterState } from "@tanstack/react-router";
import { useEffect } from "react";

import appCss from "../styles.css?url";
import sunriseCss from "../styles/sunrise-shell.css?url";
import cartDrawerCss from "../components/CartDrawer.css?url";
import legacySunriseCss from "../legacy/styles/sunrise-shell.css?url";
import { useCartSync } from "../hooks/useCartSync";
import { AgeGate } from "../components/AgeGate";
import { THC_OFF } from "../lib/productsOff";
import { AnnouncementBar } from "../components/AnnouncementBar";
import { captureUtms, captureAdVisitor, captureSessionUtms, captureEmailVisitor } from "../lib/utms";
import { setIdentityKx } from "../lib/identity";
import { initSiteEvents } from "../lib/siteEvents";
import { captureDealCode } from "../lib/dealWallet";
import { EmailPopup } from "../components/EmailPopup";
import { captureSaleChannel, legacyOffersPaused } from "../lib/sale";
import { AnnouncementBar as LegacyAnnouncementBar } from "../legacy/components/AnnouncementBar";
import { SpinWheel as LegacySpinWheel } from "../legacy/components/SpinWheel";
import { isNewLinePath } from "../lib/newLines";

// srbev.com (founder, Dec 8 2026): the cleaned savorsunrise.com with the
// SUNRISE SELTZERS mark and the SUNRISE SELTZERS products. Public pages run on
// the main site's code (same root behavior as savorsunrise.com's __root.tsx:
// UTM capture, site events, ?code= / _kx handling, announcement bar, email
// popup). The head stays srbev.com's own: site-wide noindex, its own GTM
// container, JSON-LD without a url, no savorsunrise.com cookie script.
// The hidden /neverpull test pages keep the lander's own bar, Spin & Save and
// styles, exactly as before (LegacyChrome; parts under src/legacy/).

// Lander JSON-LD: brand identity only. Intentionally declares NO `url` —
// the lander must not assert a machine-readable relationship to the main site.
const ORG_JSON_LD = JSON.stringify({
  "@context": "https://schema.org",
  "@type": "Organization",
  name: "SUNRISE Beverage",
  email: "hello@savorsunrise.com",
  telephone: "+1-877-674-7459",
}).replace(/</g, "\\u003c");

function NotFoundComponent() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-7xl font-bold text-foreground">404</h1>
        <h2 className="mt-4 text-xl font-semibold text-foreground">Page not found</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          The page you're looking for doesn't exist or has been moved.
        </p>
        <div className="mt-6">
          <Link
            to="/"
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Go home
          </Link>
        </div>
      </div>
    </div>
  );
}

// Hidden /neverpull pages load the lander's shell styles instead of the main
// ones (and not the main cart drawer's), so they look exactly as before.
const isLegacyPath = (p: string) => p === "/neverpull" || p.startsWith("/neverpull/");

export const Route = createRootRoute({
  head: ({ matches }) => {
    const legacy = matches.some((m) => isLegacyPath(m.pathname));
    return {
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      // Site-wide noindex (unchanged): srbev.com is not indexed.
      // (Meta's ad-preview scraper ignores robots, so OG link previews still work.)
      { name: "robots", content: "noindex, nofollow" },
      { title: "SUNRISE — Refresh the way the world drinks" },
      { name: "description", content: "Refresh the way the world drinks." },
      { property: "og:title", content: "SUNRISE" },
      { property: "og:description", content: "Refresh the way the world drinks." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "twitter:title", content: "SUNRISE" },
      { name: "twitter:description", content: "Refresh the way the world drinks." },
      { property: "og:image", content: "https://pub-bb2e103a32db4e198524a2e9ed8f35b4.r2.dev/b7ac01c8-034b-4626-b147-8e372b6140e3/id-preview-297a98b0--64ea6beb-3ca0-49b4-8812-c0e9b2b4fe71.lovable.app-1776778303816.png" },
      { name: "twitter:image", content: "https://pub-bb2e103a32db4e198524a2e9ed8f35b4.r2.dev/b7ac01c8-034b-4626-b147-8e372b6140e3/id-preview-297a98b0--64ea6beb-3ca0-49b4-8812-c0e9b2b4fe71.lovable.app-1776778303816.png" },
    ],
    links: [
      {
        rel: "stylesheet",
        href: appCss,
      },
      {
        rel: "stylesheet",
        href: legacy ? legacySunriseCss : sunriseCss,
      },
      ...(legacy ? [] : [{ rel: "stylesheet", href: cartDrawerCss }]),
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Montserrat:ital,wght@0,300;0,400;0,500;0,600;0,700;0,800;0,900;1,300;1,400;1,500;1,600;1,700;1,800;1,900&display=swap",
      },
    ],
    scripts: [
      {
        children:
          "(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer','GTM-NSC2C4CG');",
      },
    ],
    };
  },
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
});

function RootShell({ children }: { children: React.ReactNode }) {
  // Hidden /neverpull pages: class="lander-legacy" switches the page CSS to the
  // lander's versions (scripts/scope-legacy-css.cjs).
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  return (
    <html lang="en" className={isLegacyPath(pathname) ? "lander-legacy" : undefined}>
      <head>
        <HeadContent />
      </head>
      <body>
        <noscript>
          <iframe
            src="https://www.googletagmanager.com/ns.html?id=GTM-NSC2C4CG"
            height="0"
            width="0"
            style={{ display: "none", visibility: "hidden" }}
          />
        </noscript>
        {children}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: ORG_JSON_LD }}
        />
        <Scripts />
      </body>
    </html>
  );
}

// ?code=CODE / ?deal=CODE (email + ad links) → deal wallet → the cart applies
// it automatically (unknown codes ignored). `_kx` (Klaviyo email click) →
// identity. Runs on EVERY navigation, not just full loads, then strips the
// params through the router (review 2.5) so TanStack's cached search can't
// re-add them on a later search-preserving navigation. Runs after the capture*
// effects above, which still see `_kx` for the email-visitor flag.
function useDealAndKlaviyoParams() {
  const router = useRouter();
  const searchStr = useRouterState({ select: (s) => s.location.searchStr });
  useEffect(() => {
    if (!searchStr) return;
    // Sale (lib/sale.ts): ?code= of any sale pair, or utm_source=brevo /
    // klaviyo / _kx, picks the channel's code pair. Runs before the early
    // return below because a utm-only link still sets the channel.
    captureSaleChannel(searchStr);
    const q = new URLSearchParams(searchStr);
    const code = q.get("code") ?? q.get("deal");
    const kx = q.get("_kx");
    if (!code && !kx && !q.has("deal")) return;
    if (kx) setIdentityKx(kx);
    // During the sale the wallet is ignored, so old codes aren't saved into it.
    if (code && !legacyOffersPaused()) captureDealCode(code);
    router.navigate({
      to: ".",
      replace: true,
      search: ((prev: Record<string, unknown>) => ({ ...prev, code: undefined, deal: undefined, _kx: undefined })) as never,
    });
  }, [searchStr, router]);
}

function RootComponent() {
  useCartSync();
  useEffect(() => {
    captureUtms(); captureSessionUtms(); captureAdVisitor(); captureEmailVisitor();
    initSiteEvents();
  }, []);
  useDealAndKlaviyoParams();

  const pathname = useRouterState({ select: (s) => s.location.pathname });
  if (isLegacyPath(pathname)) {
    return <LegacyChrome newLine={isNewLinePath(pathname)} />;
  }

  return (
    <>
      <AnnouncementBar />
      <Outlet />
      {/* No THC (lib/productsOff.ts): no age gate. */}
      {!THC_OFF && <AgeGate />}
      {/* Dec 7 2026 (founder): the popup is a simple email sign-up. */}
      <EmailPopup />
    </>
  );
}

/** The lander's root, unchanged, for the hidden /neverpull pages. */
function LegacyChrome({ newLine }: { newLine: boolean }) {
  // Option B cross-domain hand-off: once a visitor has actually spun the wheel
  // here (SpinWheel sets localStorage "sunrise:spin-done"), tag every outbound
  // savorsunrise.com link with ?ref=srbev at click time. The main site reads
  // that marker and suppresses its own Spin & Save for these visitors only.
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      try {
        if (localStorage.getItem("sunrise:spin-done") !== "1") return;
      } catch {
        return;
      }
      const target = e.target as HTMLElement | null;
      const anchor = target?.closest?.("a");
      if (!anchor) return;
      const href = anchor.getAttribute("href");
      if (!href || !href.includes("savorsunrise.com")) return;
      if (/[?&]ref=/.test(href)) return; // already tagged
      const sep = href.includes("?") ? "&" : "?";
      anchor.setAttribute("href", `${href}${sep}ref=srbev`);
    };
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, []);

  return (
    <>
      {/* New Lines test pages: no announcement bar or Spin & Save there. */}
      {!newLine && <LegacyAnnouncementBar />}
      <Outlet />
      {!newLine && <LegacySpinWheel />}
    </>
  );
}
