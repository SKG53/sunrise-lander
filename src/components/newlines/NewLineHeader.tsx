// Header for the New Lines test pages (/neverpull/newlines/*). Same look as
// SiteHeader (site-header / site-nav / mobile-menu classes), built as the main
// site would show these products today (founder, Dec 8 2026):
//   • product pages: the page's own mark replaces the SUNRISE wordmark and
//     links to the "More to Sip" picker; the picker shows the wordmark.
//   • nav: Products (the picker) + the main site's pages on savorsunrise.com.
//   • no COAs, no Shop button to the seltzers and no cart (Add to Cart is inert).
// SiteHeader itself is untouched.
import { useEffect, useRef, useState } from "react";
import { renderWordmark, getBasePx } from "@/legacy/lib/sunrise-components";
import { pickerHref, type Mark } from "../../lib/newLines";

const MAIN = "https://www.savorsunrise.com";

const NAV_LINKS: { key: string; href: string; label: string }[] = [
  { key: "home", href: `${MAIN}/`, label: "Home" },
  { key: "products", href: pickerHref(), label: "Products" },
  { key: "about", href: `${MAIN}/about`, label: "About" },
  { key: "find", href: `${MAIN}/find`, label: "Find" },
  { key: "contact", href: `${MAIN}/contact`, label: "Contact" },
];

export function NewLineHeader({ mark }: { mark?: Mark }) {
  const wmRef = useRef<HTMLDivElement>(null);
  const drawerWmRef = useRef<HTMLDivElement>(null);
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  useEffect(() => {
    if (mark) return;
    const paint = () => {
      const base = getBasePx();
      if (wmRef.current) wmRef.current.innerHTML = renderWordmark(base * 0.69, "gradient");
      if (drawerWmRef.current) drawerWmRef.current.innerHTML = renderWordmark(base * 0.85, "gradient");
    };
    paint();
    if (document.fonts) document.fonts.ready.then(paint);
    window.addEventListener("resize", paint);
    return () => window.removeEventListener("resize", paint);
  }, [mark]);

  useEffect(() => {
    if (!isMenuOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsMenuOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [isMenuOpen]);

  const closeMenu = () => setIsMenuOpen(false);

  const brand = (drawer: boolean) =>
    mark ? (
      <a href={pickerHref()} className="nl-header-mark-link" aria-label={`${mark.name}: more flavors`} onClick={drawer ? closeMenu : undefined}>
        <img className="nl-header-mark" src={mark.logo480} alt={mark.name} width={480} height={Math.round(480 / mark.aspect)} />
      </a>
    ) : (
      <a href={`${MAIN}/`} aria-label="SUNRISE home" onClick={drawer ? closeMenu : undefined}>
        <div className="wordmark-slot" ref={drawer ? drawerWmRef : wmRef} />
      </a>
    );

  return (
    <>
      <header className="site-header">
        {brand(false)}
        <nav className="site-nav" aria-label="Primary">
          {NAV_LINKS.map((l) => (
            <a key={l.key} href={l.href} className={l.key === "products" ? "active" : undefined}>{l.label}</a>
          ))}
        </nav>
        <div className="nav-right">
          <button
            type="button"
            className="nav-hamburger"
            aria-label={isMenuOpen ? "Close menu" : "Open menu"}
            aria-expanded={isMenuOpen}
            aria-controls="mobile-menu-drawer"
            onClick={() => setIsMenuOpen((v) => !v)}
          >
            <span className="nav-hamburger-bars" aria-hidden="true">
              <span /><span /><span />
            </span>
          </button>
        </div>
      </header>

      <div
        id="mobile-menu-drawer"
        className={`mobile-menu${isMenuOpen ? " is-open" : ""}`}
        role="dialog"
        aria-modal="true"
        aria-label="Site menu"
        aria-hidden={!isMenuOpen}
      >
        <div className="mobile-menu-backdrop" onClick={closeMenu} aria-hidden="true" />
        <div className="mobile-menu-panel">
          <div className="mobile-menu-head">
            {brand(true)}
            <button type="button" className="mobile-menu-close" aria-label="Close menu" onClick={closeMenu}>
              <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
                <line x1="5" y1="5" x2="19" y2="19" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                <line x1="19" y1="5" x2="5" y2="19" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
              </svg>
            </button>
          </div>
          <nav className="mobile-menu-nav" aria-label="Main">
            {NAV_LINKS.map((l) => (
              <a key={l.key} href={l.href} className={l.key === "products" ? "active" : undefined} onClick={closeMenu}>
                {l.label}
              </a>
            ))}
          </nav>
        </div>
      </div>
    </>
  );
}
