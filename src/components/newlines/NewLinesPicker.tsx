// "More to Sip" picker for the New Lines (Energy / Tea / Kava): srbev.com
// TEST copy (founder, Dec 8 2026), the whole of /neverpull/newlines. On the
// main site it sits at the bottom of the products page. Mark toggle (Savor
// Sunrise default) swaps the cards' mark and links; line tabs and cards use
// the main site's products-page classes (nl-pick-base.css, scoped under
// .nl-pick). Opens the matching tab for #energy / #tea / #kava. Only these
// 12 products, nothing else.
import { useEffect, useState } from "react";
import {
  FLAVORS,
  LINE_ORDER,
  LINES,
  MARKS,
  MARK_ORDER,
  displayFlavor,
  pageFor,
  productHref,
  productType,
  HAS_CAN_IMAGES,
  canAlt,
  canCardImage,
  type LineKey,
  type MarkKey,
} from "@/lib/newLines";
import { NewLinePlaceholder, VarietyPill } from "./NewLineProductPage";
import "./nl-pick-base.css";
import "./NewLineProductPage.css";
import "./NewLinesPicker.css";
import "./nl-lander.css";

export function NewLinesPicker() {
  const [mark, setMark] = useState<MarkKey>("savor-sunrise");
  const [line, setLine] = useState<LineKey>("energy");

  // #energy / #tea / #kava open that tab (and scroll the picker into view).
  useEffect(() => {
    const read = () => {
      const h = window.location.hash.replace("#", "") as LineKey;
      if (LINE_ORDER.includes(h)) {
        setLine(h);
        document.getElementById("more-to-sip")?.scrollIntoView({ block: "start" });
      }
    };
    read();
    window.addEventListener("hashchange", read);
    return () => window.removeEventListener("hashchange", read);
  }, []);

  const flavors = FLAVORS.filter((f) => f.line === line);

  return (
    <section id="more-to-sip" className="nl-picker" aria-labelledby="nl-picker-title">
      {/* Anchor targets so #energy etc. land on the picker. */}
      <span id="energy" className="nl-anchor" aria-hidden="true" />
      <span id="tea" className="nl-anchor" aria-hidden="true" />
      <span id="kava" className="nl-anchor" aria-hidden="true" />
      <div className="container">
        <div className="nl-picker-head">
          <div className="nl-picker-eyebrow">ENERGY · TEA · KAVA</div>
          <h2 id="nl-picker-title" className="nl-picker-title">More to Sip</h2>
        </div>

        <div className="nl-mark-toggle" role="radiogroup" aria-label="Brand">
          {MARK_ORDER.map((k) => (
            <button
              key={k}
              type="button"
              role="radio"
              aria-checked={mark === k}
              className={"nl-mark-pill" + (mark === k ? " is-active" : "")}
              onClick={() => setMark(k)}
            >
              {MARKS[k].name}
            </button>
          ))}
        </div>

        <div className="nl-line-bar" role="tablist" aria-label="Product line">
          {LINE_ORDER.map((k) => (
            <button
              key={k}
              type="button"
              role="tab"
              aria-selected={line === k}
              className={"nl-line-tab" + (line === k ? " is-active" : "")}
              onClick={() => setLine(k)}
            >
              {LINES[k].name}
            </button>
          ))}
        </div>

        <div className="nl-card-grid" role="tabpanel" aria-label={LINES[line].name}>
          {flavors.map((f) => {
            const p = pageFor(mark, f.key)!;
            return (
              <a
                key={p.slug}
                href={productHref(p.slug)}
                className="p-flavor-card nl-card"
                aria-label={`${MARKS[mark].name} ${LINES[f.line].name}: ${displayFlavor(f)}`}
                style={{ ["--flavor-color" as string]: f.color } as React.CSSProperties}
              >
                <div className="p-flavor-can has-image nl-card-can">
                  {HAS_CAN_IMAGES ? (
                    <img src={canCardImage(p.slug)} alt={canAlt(p)} width="438" height="1200" loading="lazy" decoding="async" />
                  ) : (
                    <NewLinePlaceholder mark={MARKS[mark]} size="card" />
                  )}
                </div>
                <div className="p-flavor-meta">
                  <div className="nl-card-kicker">
                    <span className="nl-line-label nl-line-label--card">{LINES[f.line].name}</span>
                    <VarietyPill flavor={f} size="card" />
                  </div>
                  <div className="p-flavor-name">{f.flavor}</div>
                  <div className="p-flavor-descriptor nl-card-descriptor">{productType(f)}</div>
                </div>
                <div className="p-flavor-cta">
                  <span className="p-flavor-cta-label p-flavor-cta-label--full">Buy Now</span>
                  <span className="p-flavor-cta-label p-flavor-cta-label--short">Shop</span>
                  <span className="p-flavor-cta-arrow">→</span>
                </div>
              </a>
            );
          })}
        </div>
      </div>
    </section>
  );
}
