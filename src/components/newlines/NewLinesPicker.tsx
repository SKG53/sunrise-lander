// "Products" picker for the New Lines (Energy / Tea / Kava) + Merchandise:
// srbev.com TEST copy (founder, Dec 8 2026), the whole of /neverpull/newlines.
// Renamed from "More to Sip" (founder, Dec 8: "Rename more to sip to just
// PRODUCTS even in the heading"). Mark toggle (Savor Sunrise default) swaps
// the drink cards' mark and links; line tabs and cards use the main site's
// products-page classes (nl-pick-base.css, scoped under .nl-pick). Opens the
// matching tab for #energy / #tea / #kava.
//
// Merchandise (founder, Dec 8: "add a Merchandise section below the drinks
// with options for shirts and hoodies"): its own Savor Sunrise / SUNRISE
// Seltzers toggle (founder, Dec 8: "Need the same savor Sunrise or sunrise
// seltzers picker on the bottom section"), then Shirts / Hoodies tabs showing
// that item in the chosen mark. #merch / #shirts / #hoodies open it. Only
// these products, nothing else.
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
  MERCH_KINDS,
  MERCH_PAGES,
  merchAlt,
  merchCardImage,
  type LineKey,
  type MarkKey,
  type MerchKind,
} from "@/lib/newLines";
import { NewLinePlaceholder, VarietyPill } from "./NewLineProductPage";
import "./nl-pick-base.css";
import "./NewLineProductPage.css";
import "./NewLinesPicker.css";
import "./nl-lander.css";

export function NewLinesPicker() {
  const [mark, setMark] = useState<MarkKey>("savor-sunrise");
  const [line, setLine] = useState<LineKey>("energy");
  const [kind, setKind] = useState<MerchKind>("shirts");
  const [merchMark, setMerchMark] = useState<MarkKey>("savor-sunrise");

  // #energy / #tea / #kava open that tab (and scroll the picker into view);
  // #merch / #shirts / #hoodies do the same for Merchandise.
  useEffect(() => {
    const read = () => {
      const h = window.location.hash.replace("#", "");
      if (LINE_ORDER.includes(h as LineKey)) {
        setLine(h as LineKey);
        document.getElementById("more-to-sip")?.scrollIntoView({ block: "start" });
      } else if (h === "merch" || h === "shirts" || h === "hoodies") {
        if (h !== "merch") setKind(h);
        document.getElementById("nl-merch")?.scrollIntoView({ block: "start" });
      }
    };
    read();
    window.addEventListener("hashchange", read);
    return () => window.removeEventListener("hashchange", read);
  }, []);

  const flavors = FLAVORS.filter((f) => f.line === line);
  const merch = MERCH_PAGES.filter((p) => p.item.kind === kind && p.mark.key === merchMark);

  return (
    <section id="more-to-sip" className="nl-picker" aria-labelledby="nl-picker-title">
      {/* Anchor targets so #energy etc. land on the picker. */}
      <span id="energy" className="nl-anchor" aria-hidden="true" />
      <span id="tea" className="nl-anchor" aria-hidden="true" />
      <span id="kava" className="nl-anchor" aria-hidden="true" />
      <div className="container">
        <div className="nl-picker-head">
          <div className="nl-picker-eyebrow">ENERGY · TEA · KAVA</div>
          <h1 id="nl-picker-title" className="nl-picker-title">Products</h1>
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

        {/* ── Merchandise ─────────────────────────────────────────────── */}
        <div id="nl-merch" className="nl-merch">
          <h2 className="nl-merch-title">Merchandise</h2>
          <div className="nl-mark-toggle" role="radiogroup" aria-label="Merchandise brand">
            {MARK_ORDER.map((k) => (
              <button
                key={k}
                type="button"
                role="radio"
                aria-checked={merchMark === k}
                className={"nl-mark-pill" + (merchMark === k ? " is-active" : "")}
                onClick={() => setMerchMark(k)}
              >
                {MARKS[k].name}
              </button>
            ))}
          </div>
          <div className="nl-line-bar nl-line-bar--2" role="tablist" aria-label="Merchandise">
            {MERCH_KINDS.map((k) => (
              <button
                key={k.key}
                type="button"
                role="tab"
                aria-selected={kind === k.key}
                className={"nl-line-tab" + (kind === k.key ? " is-active" : "")}
                onClick={() => setKind(k.key)}
              >
                {k.name}
              </button>
            ))}
          </div>
          <div className="nl-card-grid" role="tabpanel" aria-label={MERCH_KINDS.find((k) => k.key === kind)!.name}>
            {merch.map((p) => (
              <a
                key={p.slug}
                href={productHref(p.slug)}
                className="p-flavor-card nl-card nl-merch-card"
                aria-label={`${p.mark.name}: ${p.item.name}`}
                style={{ ["--flavor-color" as string]: p.item.color } as React.CSSProperties}
              >
                <div className="p-flavor-can has-image nl-card-can nl-merch-can">
                  <img src={merchCardImage(p.slug)} alt={merchAlt(p)} width={p.item.card.w} height={p.item.card.h} loading="lazy" decoding="async" />
                </div>
                <div className="p-flavor-meta">
                  <div className="nl-card-kicker">
                    <span className="nl-line-label nl-line-label--card">{p.mark.name}</span>
                  </div>
                  <div className="p-flavor-name">{p.item.name}</div>
                  <div className="p-flavor-descriptor nl-card-descriptor">{p.item.type}</div>
                </div>
                <div className="p-flavor-cta">
                  <span className="p-flavor-cta-label p-flavor-cta-label--full">Buy Now</span>
                  <span className="p-flavor-cta-label p-flavor-cta-label--short">Shop</span>
                  <span className="p-flavor-cta-arrow">→</span>
                </div>
              </a>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
