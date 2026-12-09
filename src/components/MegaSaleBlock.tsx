// BLACK FRIDAY MEGA SALE block (Nov 27, lib/megaSale.ts): home and /products,
// directly under the order countdown and above the 30% OFF sale block.
// Wording matches the GM6 email v3 (founder, Nov 27): BLACK FRIDAY / MEGA
// SALE / 30% OFF + FREE 4-PACKS / WITH EVERY $100 / red pill, then HOW IT
// WORKS in three steps. Deep-purple panel on the cream field. Shown only
// while MEGA_SALE_ENABLED is true; nothing hides by date.
//
// CYBER WEEK EXTENDED SALE (Nov 30, founder): CYBER WEEK / EXTENDED SALE (GM8
// email wording) on a night panel (navy #21285A → near-black #1A1A1A, gold
// edge glow). One burst of the bar's fireworks the first time the block
// scrolls into view; never again on that page view, none with reduced motion.

import { useEffect, useRef, useState } from "react";
import { MEGA_COPY } from "../lib/megaSale";
import { MEGA_SALE_ENABLED } from "../lib/sale";
import { Fireworks } from "./AnnouncementBar";
import "./MegaSaleBlock.css";

// Burst spots around the headline (percent of the panel) and night-panel colors
// (gold, cream, orange, red: green and plum disappear on the navy).
const BLOCK_FW_SPOTS = [
  { left: "9%", top: "9%" },
  { left: "91%", top: "8%" },
  { left: "22%", top: "24%" },
  { left: "78%", top: "22%" },
  { left: "50%", top: "4%" },
  { left: "12%", top: "36%" },
  { left: "88%", top: "35%" },
];
const BLOCK_FW_COLORS = ["#C4922A", "#FEFBE0", "#DC7F27", "#CC1F39"];

/** Keep "4-pack(s)" on one line (phones broke "FREE 4-" / "packs"). */
function nb(text: string) {
  return text.split(/(\d+-PACKS?|\d+-packs?)/).map((part, i) =>
    i % 2 ? (
      <span key={i} style={{ whiteSpace: "nowrap" }}>
        {part}
      </span>
    ) : (
      part
    ),
  );
}

// Simple line-art step icons (bag, gift, can), as in the email.
const ICONS = [
  <g key="bag">
    <path d="M14 18h20l-1.6 20H15.6Z" />
    <path d="M19 18v-3a5 5 0 0 1 10 0v3" />
  </g>,
  <g key="gift">
    <rect x="11" y="19" width="26" height="7" rx="1.2" />
    <path d="M13 26v12h22V26M24 19v19" />
    <path d="M24 19c-2-5-9-6.5-9-2.2 0 2.2 4.5 2.2 9 2.2ZM24 19c2-5 9-6.5 9-2.2 0 2.2-4.5 2.2-9 2.2Z" />
  </g>,
  <g key="can">
    <path d="M17 13h14l1 3v19l-1 3H17l-1-3V16Z" />
    <path d="M16 16h16M16 35h16" />
  </g>,
];

export function MegaSaleBlock({ className = "" }: { className?: string }) {
  const panelRef = useRef<HTMLDivElement>(null);
  const [burst, setBurst] = useState(false);

  // One-shot: fire once when the panel first comes into view. A first-time
  // visitor sees the age gate on top of the page, so watching starts only once
  // the gate is passed (same "sunrise:age-verified" signal the popup uses);
  // otherwise the burst would play, unseen, under the gate.
  useEffect(() => {
    const el = panelRef.current;
    if (!el || !MEGA_SALE_ENABLED) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (typeof IntersectionObserver === "undefined") return;
    let io: IntersectionObserver | null = null;
    const watch = () => {
      if (io) return;
      io = new IntersectionObserver(
        (entries) => {
          if (entries.some((e) => e.isIntersecting)) {
            setBurst(true);
            io?.disconnect();
          }
        },
        { threshold: 0.35 },
      );
      io.observe(el);
    };
    let verified = false;
    try {
      verified = sessionStorage.getItem("sunrise:age-verified") === "true";
    } catch {
      verified = true; // no storage: no gate state to wait on
    }
    if (verified) watch();
    else window.addEventListener("sunrise:age-verified", watch);
    return () => {
      window.removeEventListener("sunrise:age-verified", watch);
      io?.disconnect();
    };
  }, []);

  if (!MEGA_SALE_ENABLED) return null;
  return (
    <section className={`mega-block-section ${className}`.trim()} aria-labelledby="mega-block-title">
      <div className="container">
        <div className="mega-block" ref={panelRef}>
          {burst && <Fireworks className="fw-layer mega-block-fw" spots={BLOCK_FW_SPOTS} colors={BLOCK_FW_COLORS} />}
          <h2 id="mega-block-title" className="mega-block-head">
            <span className="mega-block-title">{MEGA_COPY.title}</span>
            <span className="mega-block-kicker">{MEGA_COPY.kicker}</span>
            <span className="mega-block-big">
              {MEGA_COPY.big.map((line) => (
                <span key={line} className="mega-block-big-line">
                  {line}
                </span>
              ))}
            </span>
            <span className="mega-block-every">{MEGA_COPY.every}</span>
          </h2>
          <p className="mega-block-pill">{MEGA_COPY.pill}</p>
          <div className="mega-block-how">
            <h3 className="mega-block-how-title">{MEGA_COPY.howTitle}</h3>
            <ol className="mega-block-steps">
              {MEGA_COPY.steps.map((s, i) => (
                <li key={i} className="mega-block-step">
                  <span className="mega-block-ring" aria-hidden="true">
                    <svg viewBox="0 0 48 48" focusable="false">
                      <g fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                        {ICONS[i]}
                      </g>
                    </svg>
                    <span className="mega-block-num">{i + 1}</span>
                  </span>
                  <span className="mega-block-step-text">
                    <span className="mega-block-step-title">{nb(s.title)}</span>
                    <span className="mega-block-step-sub">{s.sub}</span>
                  </span>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>
    </section>
  );
}
