// Footer for the New Lines test pages (/neverpull/newlines/*): the lander's
// minimal footer (wordmark + legal bar) plus, on a product page, the
// "Consume Responsibly" block with that line's caution text (CAUTION in
// lib/newLines.ts). Legal links go to the main site's policies. SiteFooter
// itself is untouched.
import { useEffect, useRef } from "react";
import { renderWordmark, getBasePx } from "@/legacy/lib/sunrise-components";
import { CAUTION, type LineKey } from "../../lib/newLines";

const MAIN = "https://www.savorsunrise.com";

export function NewLineFooter({ line }: { line?: LineKey }) {
  const wmRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const paint = () => {
      const base = getBasePx();
      if (wmRef.current) wmRef.current.innerHTML = renderWordmark(base * 0.9, "cream");
    };
    paint();
    if (document.fonts) document.fonts.ready.then(paint);
    window.addEventListener("resize", paint);
    return () => window.removeEventListener("resize", paint);
  }, []);

  return (
    <footer className="site-footer">
      <div className="footer-inner">
        <div className="footer-row-main">
          <div className="footer-brand-col">
            <div className="wordmark-slot" ref={wmRef} />
          </div>
        </div>

        {line && (
          <div className="footer-disclaimer">
            <div className="footer-disclaimer-inner">
              <div className="footer-disclaimer-heading">Consume Responsibly</div>
              {CAUTION[line]}
            </div>
          </div>
        )}

        <div className="footer-legal">
          <div className="footer-copyright">© 2026 SUNRISE Beverage. All Rights Reserved.</div>
          <ul className="footer-legal-links">
            <li><a href={`${MAIN}/privacy-policy`}>Privacy</a></li>
            <li><a href={`${MAIN}/accessibility-statement`}>Accessibility</a></li>
            <li><a href={`${MAIN}/terms-of-service`}>Terms of Service</a></li>
          </ul>
        </div>
      </div>
    </footer>
  );
}
