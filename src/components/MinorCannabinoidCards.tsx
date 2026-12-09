// MINOR CANNABINOID CARDS (founder, Dec 7 2026): with THC off
// (lib/productsOff.ts) home shows only the CBG and CBN cards — "You put the
// minor cannabinoid cards (no thcv and thc) but that's it." Same look, icons
// and copy as the /products "Find your SUNRISE" cards (routes/products.tsx
// EFFECTS), minus the THC core card, the THCV card and the small "THC" beside
// each mark. The mark is the word alone (no "+", which reads as "plus THC").
import { useEffect, useRef } from "react";
import { renderWordmark, getBasePx } from "../lib/sunrise-components";
import "./MinorCannabinoidCards.css";

const CARDS = [
  {
    key: "CBG",
    bg: "#DC7F27",
    icon: "/images/effects/cbg.svg",
    bestFor: "Daytime",
    body: "Gently elevates the mood and experience for a subtle, clear-headed lift.",
    foot: "Focus + Uplift",
  },
  {
    key: "CBN",
    bg: "#2E1E3D",
    icon: "/images/effects/cbn.svg",
    bestFor: "Nighttime",
    body: "Gently relaxes and mellows the mind for a calming overall experience.",
    foot: "Relax + Unwind",
  },
] as const;

export function MinorCannabinoidCards() {
  const wmRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const paint = () => {
      const base = getBasePx();
      const size = window.innerWidth <= 520 ? base * 1.05 : base * 1.5;
      if (wmRef.current) wmRef.current.innerHTML = renderWordmark(size * 0.86);
    };
    paint();
    window.addEventListener("resize", paint);
    return () => window.removeEventListener("resize", paint);
  }, []);

  return (
    <section className="mc-section" aria-labelledby="mc-title">
      <div className="container">
        <h2 id="mc-title" className="mc-headline">
          <span>Find your</span>
          <span className="mc-wordmark" ref={wmRef} aria-label="SUNRISE" />
        </h2>
        <p className="mc-subhead">
          Two paths, each built around a minor cannabinoid for a more specific experience.
        </p>
        <div className="mc-grid">
          {CARDS.map((c) => (
            <div key={c.key} className="mc-card" style={{ background: c.bg }}>
              <img className="mc-icon" src={c.icon} alt="" aria-hidden="true" />
              <div className="mc-mark">{c.key}</div>
              <div className="mc-bestfor">Best for<br />{c.bestFor}</div>
              <div className="mc-body">{c.body}</div>
              <div className="mc-spacer" />
              <div className="mc-foot">{c.foot}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
