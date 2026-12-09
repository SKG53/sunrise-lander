// SUNRISE SELTZERS drink page on srbev.com (/products/<slug>; lib/store.ts).
// The approved test page (components/newlines/NewLineProductPage.tsx,
// /neverpull/newlines/<slug>) inside the site's own header and footer, with
// live Shopify prices and a working Add to Cart. One mark only: SUNRISE
// SELTZERS. "More flavors" shows the other SUNRISE SELTZERS drinks only.
import { useMemo, useState } from "react";
import { SiteHeader } from "../SiteHeader";
import { SiteFooter } from "../SiteFooter";
import { useCartStore } from "@/stores/cartStore";
import {
  CAUTION,
  LINES,
  canAlt,
  canCardImage,
  canHeroImage,
  canImage,
  displayFlavor,
  productType,
  type NewLinePage,
} from "@/lib/newLines";
import { STORE_DRINKS, productsHref, storeHref } from "@/lib/store";
import { VarietyPill } from "../newlines/NewLineProductPage";
import { money, useStoreProduct } from "./useStoreProduct";
import "../newlines/nl-pdp-base.css";
import "../newlines/NewLineProductPage.css";
import "./store.css";

export function StoreProductPage({ page }: { page: NewLinePage }) {
  const { mark, flavor } = page;
  const line = LINES[flavor.line];
  const { product, loading, values, byValue, savings } = useStoreProduct(page.slug, "Pack");
  const addItem = useCartStore((s) => s.addItem);
  const cartLoading = useCartStore((s) => s.isLoading);

  // 4 PACK is the default selection, as on the seltzer pages.
  const [picked, setPicked] = useState<string | null>(null);
  const selected = picked && byValue.has(picked) ? picked : byValue.has("4 PACK") ? "4 PACK" : values[0] ?? null;
  const variant = selected ? byValue.get(selected) ?? null : null;
  const [qty, setQty] = useState(1);
  const [openIng, setOpenIng] = useState<number | null>(null);

  // More flavors: same line first, then the other lines (SUNRISE SELTZERS only).
  const others = useMemo(
    () => [
      ...STORE_DRINKS.filter((p) => p.flavor.line === flavor.line && p.slug !== page.slug),
      ...STORE_DRINKS.filter((p) => p.flavor.line !== flavor.line),
    ],
    [flavor.line, page.slug],
  );

  const handleAdd = async () => {
    if (!product || !variant) return;
    await addItem({
      variantId: variant.id,
      productHandle: product.node.handle,
      productTitle: product.node.title,
      variantTitle: variant.title,
      imageUrl: product.node.images.edges[0]?.node.url ?? null,
      price: variant.price,
      quantity: qty,
      selectedOptions: variant.selectedOptions,
    });
  };

  const style = { ["--flavor-color" as string]: flavor.color } as React.CSSProperties;
  const inStock = !!variant?.availableForSale;

  return (
    <div className="nl-pdp sr-store">
      <SiteHeader activeNav="products" />

      <main className="nl-page" style={style}>
        <nav className="pd-breadcrumb" aria-label="Breadcrumb">
          <div className="container">
            <ol>
              <li><a href="/">Home</a></li>
              <li aria-hidden="true">·</li>
              <li><a href={productsHref()}>Products</a></li>
              <li aria-hidden="true">·</li>
              <li><a href={productsHref(line.key)}>{line.name}</a></li>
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
                  <img src={canHeroImage(page.slug)} alt={canAlt(page)} width="668" height="1812" fetchPriority="high" />
                </div>
              </div>

              <div className="pd-hero-meta">
                <img className="nl-hero-mark" src={mark.logo960} alt={mark.name} width={960} height={Math.round(960 / mark.aspect)} />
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

                <div className="pd-hero-price">
                  <span className="pd-price-amount">{loading ? "…" : variant ? money(variant.price.amount) : ""}</span>
                </div>

                {values.length > 1 && (
                  <div className="pd-hero-pack" role="radiogroup" aria-label="Pack size">
                    {values.map((v) => {
                      const isSelected = selected === v;
                      const pct = savings.get(v);
                      return (
                        <button
                          key={v}
                          type="button"
                          role="radio"
                          aria-checked={isSelected}
                          className={`pd-pack-btn${isSelected ? " is-selected" : ""}`}
                          style={style}
                          onClick={() => setPicked(v)}
                        >
                          <span className="pd-pack-btn-name">{v}</span>
                          {pct ? <span className="pd-pack-btn-savings">Save {pct}%</span> : null}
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
                  <button
                    type="button"
                    className="btn btn-flavor"
                    style={style}
                    onClick={handleAdd}
                    disabled={loading || cartLoading || !variant || !inStock}
                  >
                    {cartLoading ? "Adding…" : variant && !inStock ? "Sold Out" : "Add to Your Cart"}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>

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
                          <button type="button" className="pd-inside-ing-name" aria-expanded={open} onClick={() => setOpenIng(open ? null : idx)}>
                            {ing.name}
                          </button>
                          <div className="pd-inside-ing-desc">{ing.desc}</div>
                        </div>
                      );
                    })}
                  </div>
                );
                return side === 0
                  ? [
                      col,
                      <div key="center" className="pd-inside-center">
                        <img className="pd-inside-can" src={canImage(page.slug)} alt={canAlt(page)} width="960" height="1920" loading="lazy" decoding="async" />
                      </div>,
                    ]
                  : col;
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
                  href={storeHref(o.slug)}
                  className="pd-related-card"
                  style={{ ["--pd-related-color" as string]: o.flavor.color } as React.CSSProperties}
                >
                  <div className="pd-related-can has-image nl-related-can" style={{ background: o.flavor.color }}>
                    <img src={canCardImage(o.slug)} alt={canAlt(o)} width="438" height="1200" loading="lazy" decoding="async" />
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

      <SiteFooter caution={CAUTION[flavor.line]} />
    </div>
  );
}
