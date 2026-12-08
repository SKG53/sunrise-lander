// Merchandise product page (White Tee / Heather Grey Hoodie x Savor Sunrise /
// SUNRISE Seltzers): srbev.com TEST page (founder, Dec 8 2026), rendered by
// routes/neverpull.newlines_.$slug.tsx. Same layout and pd- classes as the
// drink pages (NewLineProductPage.tsx): mark in the header, breadcrumb, hero
// with the mockup on a color panel, sizes, inert Add to Cart, then "More
// merch." with the other merch pages. No prices yet, no store data, no
// "Consume Responsibly" block (not a drink).
import { useState } from "react";
import { NewLineHeader } from "./NewLineHeader";
import { NewLineFooter } from "./NewLineFooter";
import {
  MERCH_PAGES,
  MERCH_SIZES,
  NEW_LINE_ADD_TO_CART_ENABLED,
  merchAlt,
  merchCardImage,
  merchImage,
  pickerHref,
  productHref,
  type MerchPage,
} from "@/lib/newLines";
import "./nl-pdp-base.css";
import "./NewLineProductPage.css";
import "./nl-lander.css";

export function NewLineMerchPage({ page }: { page: MerchPage }) {
  const { mark, item } = page;
  const [size, setSize] = useState<string>("M");
  const [qty, setQty] = useState(1);

  // More merch: the same item in the other mark first, then the other item.
  const others = [
    ...MERCH_PAGES.filter((p) => p.item.key === item.key && p.slug !== page.slug),
    ...MERCH_PAGES.filter((p) => p.item.key !== item.key && p.mark.key === mark.key),
    ...MERCH_PAGES.filter((p) => p.item.key !== item.key && p.mark.key !== mark.key),
  ];

  const style = { ["--flavor-color" as string]: item.color } as React.CSSProperties;

  return (
    <div className="nl-pdp nl-merch-pdp">
      <NewLineHeader mark={mark} />

      <main className="nl-page" style={style}>
        <nav className="pd-breadcrumb" aria-label="Breadcrumb">
          <div className="container">
            <ol>
              <li><a href="https://www.savorsunrise.com/">Home</a></li>
              <li aria-hidden="true">·</li>
              <li><a href={pickerHref()}>Products</a></li>
              <li aria-hidden="true">·</li>
              <li><a href={`${pickerHref()}#merch`}>Merchandise</a></li>
              <li aria-hidden="true">·</li>
              <li className="pd-breadcrumb-current">{item.name}</li>
            </ol>
          </div>
        </nav>

        <section className="pd-hero">
          <div className="container">
            <div className="pd-hero-grid">
              <div className="pd-hero-gallery">
                <div className="pd-hero-can nl-hero-can nl-merch-hero" style={{ background: item.color }}>
                  <img src={merchImage(page.slug)} alt={merchAlt(page)} width={item.img.w} height={item.img.h} fetchPriority="high" />
                </div>
              </div>

              <div className="pd-hero-meta">
                <img
                  className="nl-hero-mark"
                  src={mark.logo960}
                  alt={mark.name}
                  width={960}
                  height={Math.round(960 / mark.aspect)}
                />
                <div className="nl-hero-kicker">
                  <span className="nl-line-label">Merchandise</span>
                </div>
                <h1 className="pd-hero-flavor">{item.name}</h1>
                <div className="pd-hero-descriptor nl-hero-descriptor">{item.type}</div>
                <p className="pd-hero-blurb">{item.blurb(mark)}</p>

                <div className="pd-hero-pack" role="radiogroup" aria-label="Size">
                  {MERCH_SIZES.map((s) => {
                    const isSelected = size === s;
                    return (
                      <button
                        key={s}
                        type="button"
                        role="radio"
                        aria-checked={isSelected}
                        className={`pd-pack-btn${isSelected ? " is-selected" : ""}`}
                        style={style}
                        onClick={() => setSize(s)}
                      >
                        <span className="pd-pack-btn-name">{s}</span>
                      </button>
                    );
                  })}
                </div>

                <div className="pd-hero-qty">
                  <span className="pd-qty-label">Qty</span>
                  <button type="button" className="pd-qty-btn" onClick={() => setQty(Math.max(1, qty - 1))} aria-label="Decrease quantity">−</button>
                  <span className="pd-qty-value">{qty}</span>
                  <button type="button" className="pd-qty-btn" onClick={() => setQty(qty + 1)} aria-label="Increase quantity">+</button>
                </div>

                <div className="pd-hero-ctas">
                  {/* INERT, like the drink pages (NEW_LINE_ADD_TO_CART_ENABLED). */}
                  <button
                    type="button"
                    className="btn btn-flavor"
                    style={style}
                    onClick={NEW_LINE_ADD_TO_CART_ENABLED ? undefined : (e) => e.preventDefault()}
                  >
                    Add to Your Cart
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="pd-related">
          <div className="container">
            <div className="pd-section-head">
              <h2 className="pd-section-headline">
                More <span className="accent">merch.</span>
              </h2>
            </div>
            <div className="pd-related-grid">
              {others.map((o) => (
                <a
                  key={o.slug}
                  href={productHref(o.slug)}
                  className="pd-related-card"
                  style={{ ["--pd-related-color" as string]: o.item.color } as React.CSSProperties}
                >
                  <div className="pd-related-can has-image nl-related-can nl-merch-related" style={{ background: o.item.color }}>
                    <img src={merchCardImage(o.slug)} alt={merchAlt(o)} width={o.item.card.w} height={o.item.card.h} loading="lazy" decoding="async" />
                  </div>
                  <div className="pd-related-meta">
                    <div className="nl-card-kicker">
                      <span className="nl-line-label nl-line-label--card">{o.mark.name}</span>
                    </div>
                    <div className="pd-related-name">{o.item.name}</div>
                    <div className="pd-related-descriptor">{o.item.type}</div>
                  </div>
                  <div className="pd-related-cta">
                    <span className="pd-related-cta-label">Buy Now</span>
                    <span className="pd-related-cta-arrow">→</span>
                  </div>
                </a>
              ))}
            </div>
          </div>
        </section>
      </main>

      <NewLineFooter />
    </div>
  );
}
