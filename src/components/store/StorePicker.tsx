// SUNRISE SELTZERS "Products" page body on srbev.com (/products; lib/store.ts).
// The approved test picker (components/newlines/NewLinesPicker.tsx) with one
// mark only (Adam Lasi, Dec 8: one mark per site), so no brand toggles:
// ENERGY | TEA | KAVA tabs and drink cards, then Merchandise with
// SHIRTS | HOODIES tabs. #energy / #tea / #kava / #merch / #shirts /
// #hoodies open the matching tab.
import { useEffect, useState } from "react";
import {
  LINE_ORDER,
  LINES,
  MERCH_KINDS,
  canAlt,
  canCardImage,
  displayFlavor,
  merchAlt,
  merchCardImage,
  productType,
  type LineKey,
  type MerchKind,
} from "@/lib/newLines";
import { STORE_DRINKS, STORE_MARK, STORE_MERCH, storeHref } from "@/lib/store";
import { VarietyPill } from "../newlines/NewLineProductPage";
import "../newlines/nl-pick-base.css";
import "../newlines/NewLineProductPage.css";
import "../newlines/NewLinesPicker.css";
import "./store.css";

export function StorePicker() {
  const [line, setLine] = useState<LineKey>("energy");
  const [kind, setKind] = useState<MerchKind>("shirts");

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

  const drinks = STORE_DRINKS.filter((p) => p.flavor.line === line);
  const merch = STORE_MERCH.filter((p) => p.item.kind === kind);

  return (
    <section id="more-to-sip" className="nl-picker" aria-labelledby="nl-picker-title">
      <span id="energy" className="nl-anchor" aria-hidden="true" />
      <span id="tea" className="nl-anchor" aria-hidden="true" />
      <span id="kava" className="nl-anchor" aria-hidden="true" />
      <div className="container">
        <div className="nl-picker-head">
          <div className="nl-picker-eyebrow">ENERGY · TEA · KAVA</div>
          <h1 id="nl-picker-title" className="nl-picker-title">Products</h1>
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
          {drinks.map((p) => (
            <a
              key={p.slug}
              href={storeHref(p.slug)}
              className="p-flavor-card nl-card"
              aria-label={`${STORE_MARK.name} ${LINES[p.flavor.line].name}: ${displayFlavor(p.flavor)}`}
              style={{ ["--flavor-color" as string]: p.flavor.color } as React.CSSProperties}
            >
              <div className="p-flavor-can has-image nl-card-can">
                <img src={canCardImage(p.slug)} alt={canAlt(p)} width="438" height="1200" loading="lazy" decoding="async" />
              </div>
              <div className="p-flavor-meta">
                <div className="nl-card-kicker">
                  <span className="nl-line-label nl-line-label--card">{LINES[p.flavor.line].name}</span>
                  <VarietyPill flavor={p.flavor} size="card" />
                </div>
                <div className="p-flavor-name">{p.flavor.flavor}</div>
                <div className="p-flavor-descriptor nl-card-descriptor">{productType(p.flavor)}</div>
              </div>
              <div className="p-flavor-cta">
                <span className="p-flavor-cta-label p-flavor-cta-label--full">Buy Now</span>
                <span className="p-flavor-cta-label p-flavor-cta-label--short">Shop</span>
                <span className="p-flavor-cta-arrow">→</span>
              </div>
            </a>
          ))}
        </div>

        <div id="nl-merch" className="nl-merch">
          <span id="merch" className="nl-anchor" aria-hidden="true" />
          <h2 className="nl-merch-title">Merchandise</h2>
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
                href={storeHref(p.slug)}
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
