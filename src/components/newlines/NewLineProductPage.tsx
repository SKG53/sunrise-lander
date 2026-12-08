// New Lines product page (Energy / Tea / Kava x Savor Sunrise / SUNRISE
// Seltzers): srbev.com TEST copy (founder, Dec 8 2026), rendered by
// routes/neverpull.newlines_.$slug.tsx. Same layout and pd- classes as the
// savorsunrise.com build (styles: nl-pdp-base.css, scoped under .nl-pdp).
//
// Built as if live on the main site today: no prices or store data (the real
// products don't exist yet), no other products anywhere ("More flavors" is
// this set only), Add to Cart INERT (founder, Dec 2), packs Single / 4 / 12 /
// 20 / 40, no tracking events.
import { useMemo, useState } from "react";
import { NewLineHeader } from "./NewLineHeader";
import { NewLineFooter } from "./NewLineFooter";
import {
  FLAVORS,
  LINE_ORDER,
  LINES,
  NEW_LINE_ADD_TO_CART_ENABLED,
  NEW_LINE_PACKS,
  displayFlavor,
  pageFor,
  productType,
  HAS_CAN_IMAGES,
  canAlt,
  canCardImage,
  canHeroImage,
  canImage,
  pickerHref,
  productHref,
  type Flavor,
  type Mark,
  type NewLinePage,
} from "@/lib/newLines";
import "./nl-pdp-base.css";
import "./NewLineProductPage.css";
import "./nl-lander.css";

/** The can icons, redrawn as simple line art (currentColor). */
function VarietyIcon({ kind }: { kind: NonNullable<Flavor["varietyIcon"]> }) {
  const common = { width: "1.15em", height: "1.15em", viewBox: "0 0 24 24", "aria-hidden": true, focusable: false } as const;
  if (kind === "sun") {
    return (
      <svg {...common} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
        <circle cx="12" cy="12" r="4.2" />
        {Array.from({ length: 12 }).map((_, i) => {
          const a = (i * Math.PI) / 6;
          return <line key={i} x1={12 + 6.6 * Math.cos(a)} y1={12 + 6.6 * Math.sin(a)} x2={12 + 10 * Math.cos(a)} y2={12 + 10 * Math.sin(a)} />;
        })}
      </svg>
    );
  }
  if (kind === "balance") {
    return (
      <svg {...common} fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
        <circle cx="12" cy="12" r="9.5" />
        <path d="M2.8 13.2c2.6-4.6 6.1-4.6 9.2-1.2s6.6 3.4 9.2-1.2" />
      </svg>
    );
  }
  return (
    <svg {...common} fill="currentColor">
      <path d="M15.4 3.2a9 9 0 1 0 5.4 14.3A7.4 7.4 0 0 1 15.4 3.2Z" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
      <path d="M6.2 4.6l.5 1.1 1.1.5-1.1.5-.5 1.1-.5-1.1-1.1-.5 1.1-.5z" />
      <circle cx="10.2" cy="8.6" r="0.9" />
      <circle cx="4.6" cy="10.4" r="0.8" />
    </svg>
  );
}

/** Kava blend pill (BOOST ☼ / BALANCE / BREATHE), as on the can. */
export function VarietyPill({ flavor, size = "hero" }: { flavor: Flavor; size?: "hero" | "card" }) {
  if (!flavor.variety || !flavor.varietyIcon) return null;
  return (
    <span
      className={`nl-variety-pill nl-variety-pill--${size}`}
      style={{ ["--variety-color" as string]: flavor.varietyColor } as React.CSSProperties}
    >
      {flavor.variety}
      <VarietyIcon kind={flavor.varietyIcon} />
    </span>
  );
}

/** Cream placeholder panel (no label images yet) carrying the mark. */
export function NewLinePlaceholder({ mark, size = "hero" }: { mark: Mark; size?: "hero" | "card" }) {
  return (
    <div className={`nl-placeholder nl-placeholder--${size}`}>
      <img
        className="nl-placeholder-mark"
        src={size === "hero" ? mark.logo960 : mark.logo480}
        alt={mark.name}
        width={size === "hero" ? 960 : 480}
        height={Math.round((size === "hero" ? 960 : 480) / mark.aspect)}
        loading={size === "hero" ? "eager" : "lazy"}
        decoding="async"
      />
    </div>
  );
}

export function NewLineProductPage({ page }: { page: NewLinePage }) {
  const { mark, flavor } = page;
  const line = LINES[flavor.line];

  // Packs: the five allowed sizes, in order. No prices until the real
  // products exist.
  const packs = NEW_LINE_PACKS.map((title) => ({ title }));
  const [selectedPack, setSelectedPack] = useState<string>("4 PACK");
  const [qty, setQty] = useState(1);
  // What's Inside (mobile): single-open accordion, like the seltzer pages.
  const [openIng, setOpenIng] = useState<number | null>(null);
  const current = packs.find((p) => p.title === selectedPack) ?? packs[0];

  // More flavors: same mark, same line first, then the other lines.
  const others = useMemo(() => {
    const sameLine = FLAVORS.filter((f) => f.line === flavor.line && f.key !== flavor.key);
    const rest = LINE_ORDER.filter((l) => l !== flavor.line).flatMap((l) => FLAVORS.filter((f) => f.line === l));
    return [...sameLine, ...rest].map((f) => pageFor(mark.key, f.key)!).filter(Boolean);
  }, [mark.key, flavor.key, flavor.line]);

  const style = { ["--flavor-color" as string]: flavor.color } as React.CSSProperties;

  return (
    <div className="nl-pdp">
      <NewLineHeader mark={mark} />

      <main className="nl-page" style={style}>
        <nav className="pd-breadcrumb" aria-label="Breadcrumb">
          <div className="container">
            <ol>
              <li><a href="https://www.savorsunrise.com/">Home</a></li>
              <li aria-hidden="true">·</li>
              <li><a href={pickerHref()}>Products</a></li>
              <li aria-hidden="true">·</li>
              <li><a href={pickerHref(line.key)}>{line.name}</a></li>
              <li aria-hidden="true">·</li>
              <li className="pd-breadcrumb-current">{displayFlavor(flavor)}</li>
            </ol>
          </div>
        </nav>

        <section className="pd-hero">
          <div className="container">
            <div className="pd-hero-grid">
              <div className="pd-hero-gallery">
                <div className="pd-hero-can nl-hero-can" style={{ background: flavor.color }}>
                  {HAS_CAN_IMAGES ? (
                    <img src={canHeroImage(page.slug)} alt={canAlt(page)} width="668" height="1812" fetchPriority="high" />
                  ) : (
                    <NewLinePlaceholder mark={mark} />
                  )}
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
                {/* Product line (ENERGY / TEA / KAVA) + kava blend pill, above
                    the flavor name (founder, Dec 2). */}
                <div className="nl-hero-kicker">
                  <span className="nl-line-label">{line.name}</span>
                  <VarietyPill flavor={flavor} />
                </div>
                <h1 className="pd-hero-flavor">
                  {flavor.flavor}
                  {flavor.variety && <span className="nl-visually-hidden"> {line.name} · {flavor.variety}</span>}
                </h1>
                <div className="pd-hero-descriptor nl-hero-descriptor">{flavor.descriptor}</div>
                <ul className="nl-pills" aria-label="Highlights">
                  {flavor.pills.map((p) => (
                    <li key={p} className="nl-pill">{p}</li>
                  ))}
                </ul>
                <p className="pd-hero-blurb">{flavor.blurb}</p>

                {packs.length > 1 && (
                  <div className="pd-hero-pack" role="radiogroup" aria-label="Pack size">
                    {packs.map((p) => {
                      const isSelected = current.title === p.title;
                      return (
                        <button
                          key={p.title}
                          type="button"
                          role="radio"
                          aria-checked={isSelected}
                          className={`pd-pack-btn${isSelected ? " is-selected" : ""}`}
                          style={style}
                          onClick={() => setSelectedPack(p.title)}
                        >
                          <span className="pd-pack-btn-name">{p.title}</span>
                        </button>
                      );
                    })}
                  </div>
                )}

                <div className="pd-hero-qty">
                  <span className="pd-qty-label">Qty</span>
                  <button type="button" className="pd-qty-btn" onClick={() => setQty(Math.max(1, qty - 1))} aria-label="Decrease quantity">−</button>
                  <span className="pd-qty-value">{qty}</span>
                  <button type="button" className="pd-qty-btn" onClick={() => setQty(qty + 1)} aria-label="Increase quantity">+</button>
                </div>

                <div className="pd-hero-ctas">
                  {/* INERT (founder, Dec 2): looks and sits like the seltzer
                      button, adds nothing. Wire it to useCartStore().addItem
                      when NEW_LINE_ADD_TO_CART_ENABLED flips. */}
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

        {/* What's Inside: same layout as the seltzer pages (pd-inside-*),
            this flavor's ingredients; the center is the placeholder panel
            until can images exist. */}
        <section className="pd-ingredients">
          <div className="container">
            <h2 className="pd-inside-headline">
              What's Inside<br />
              <span className="accent">Each can?</span>
            </h2>
            <div className="pd-inside-trifecta">
              {[0, 1].map((side) => {
                const half = Math.ceil(flavor.inside.length / 2);
                const items = side === 0 ? flavor.inside.slice(0, half) : flavor.inside.slice(half);
                const col = (
                  <div key={`col-${side}`} className={`pd-inside-col pd-inside-col-${side === 0 ? "left" : "right"}`}>
                    {items.map((ing, j) => {
                      const idx = side === 0 ? j : half + j;
                      const open = openIng === idx;
                      return (
                        <div key={ing.name} className={`pd-inside-ing${open ? " pd-inside-ing--open" : ""}`}>
                          <button
                            type="button"
                            className="pd-inside-ing-name"
                            aria-expanded={open}
                            onClick={() => setOpenIng(open ? null : idx)}
                          >
                            {ing.name}
                          </button>
                          <div className="pd-inside-ing-desc">{ing.desc}</div>
                        </div>
                      );
                    })}
                  </div>
                );
                return side === 0 ? (
                  [col,
                  <div key="center" className="pd-inside-center">
                    {HAS_CAN_IMAGES ? (
                      <img
                        className="pd-inside-can"
                        src={canImage(page.slug)}
                        alt={canAlt(page)}
                        width="960"
                        height="1920"
                        loading="lazy"
                        decoding="async"
                      />
                    ) : (
                      <div className="nl-inside-can" style={{ background: flavor.color }}>
                        <NewLinePlaceholder mark={mark} size="card" />
                      </div>
                    )}
                  </div>]
                ) : col;
              })}
            </div>
          </div>
        </section>

        <section className="pd-related">
          <div className="container">
            <div className="pd-section-head">
              <h2 className="pd-section-headline">
                More <span className="accent">flavors.</span>
              </h2>
            </div>
            <div className="pd-related-grid">
              {others.map((o) => (
                <a
                  key={o.slug}
                  href={productHref(o.slug)}
                  className="pd-related-card"
                  style={{ ["--pd-related-color" as string]: o.flavor.color } as React.CSSProperties}
                >
                  <div className="pd-related-can has-image nl-related-can" style={{ background: o.flavor.color }}>
                    {HAS_CAN_IMAGES ? (
                      <img src={canCardImage(o.slug)} alt={canAlt(o)} width="438" height="1200" loading="lazy" decoding="async" />
                    ) : (
                      <NewLinePlaceholder mark={o.mark} size="card" />
                    )}
                  </div>
                  <div className="pd-related-meta">
                    <div className="nl-card-kicker">
                      <span className="nl-line-label nl-line-label--card">{LINES[o.flavor.line].name}</span>
                      <VarietyPill flavor={o.flavor} size="card" />
                    </div>
                    <div className="pd-related-name">{o.flavor.flavor}</div>
                    <div className="pd-related-descriptor">{productType(o.flavor)}</div>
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

      <NewLineFooter line={flavor.line} />
    </div>
  );
}
