// SUNRISE SELTZERS merch page on srbev.com (/products/<slug>; lib/store.ts).
// The approved test page (components/newlines/NewLineMerchPage.tsx) inside the
// site's own header and footer, with live Shopify prices and sizes and a
// working Add to Cart. "More merch." shows the other SUNRISE SELTZERS item.
import { useState } from "react";
import { SiteHeader } from "../SiteHeader";
import { SiteFooter } from "../SiteFooter";
import { useCartStore } from "@/stores/cartStore";
import { merchAlt, merchCardImage, merchImage, type MerchPage } from "@/lib/newLines";
import { STORE_MERCH, productsHref, storeHref } from "@/lib/store";
import { money, useStoreProduct } from "./useStoreProduct";
import "../newlines/nl-pdp-base.css";
import "../newlines/NewLineProductPage.css";
import "./store.css";

export function StoreMerchPage({ page }: { page: MerchPage }) {
  const { mark, item } = page;
  const { product, loading, values, byValue } = useStoreProduct(page.slug, "Size");
  const addItem = useCartStore((s) => s.addItem);
  const cartLoading = useCartStore((s) => s.isLoading);

  // M is preselected, as on the test page.
  const [picked, setPicked] = useState<string | null>(null);
  const selected = picked && byValue.has(picked) ? picked : byValue.has("M") ? "M" : values[0] ?? null;
  const variant = selected ? byValue.get(selected) ?? null : null;
  const [qty, setQty] = useState(1);
  const others = STORE_MERCH.filter((p) => p.slug !== page.slug);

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

  const style = { ["--flavor-color" as string]: item.color } as React.CSSProperties;
  const inStock = !!variant?.availableForSale;

  return (
    <div className="nl-pdp nl-merch-pdp sr-store">
      <SiteHeader activeNav="products" />

      <main className="nl-page" style={style}>
        <nav className="pd-breadcrumb" aria-label="Breadcrumb">
          <div className="container">
            <ol>
              <li><a href="/">Home</a></li>
              <li aria-hidden="true">·</li>
              <li><a href={productsHref()}>Products</a></li>
              <li aria-hidden="true">·</li>
              <li><a href={productsHref("merch")}>Merchandise</a></li>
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
                <img className="nl-hero-mark" src={mark.logo960} alt={mark.name} width={960} height={Math.round(960 / mark.aspect)} />
                <div className="nl-hero-kicker">
                  <span className="nl-line-label">Merchandise</span>
                </div>
                <h1 className="pd-hero-flavor">{item.name}</h1>
                <div className="pd-hero-descriptor nl-hero-descriptor">{item.type}</div>
                <p className="pd-hero-blurb">{item.blurb(mark)}</p>

                <div className="pd-hero-price">
                  <span className="pd-price-amount">{loading ? "…" : variant ? money(variant.price.amount) : ""}</span>
                </div>

                {values.length > 0 && (
                  <div className="pd-hero-pack" role="radiogroup" aria-label="Size">
                    {values.map((s) => {
                      const isSelected = selected === s;
                      return (
                        <button
                          key={s}
                          type="button"
                          role="radio"
                          aria-checked={isSelected}
                          className={`pd-pack-btn${isSelected ? " is-selected" : ""}`}
                          style={style}
                          onClick={() => setPicked(s)}
                        >
                          <span className="pd-pack-btn-name">{s}</span>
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
                  href={storeHref(o.slug)}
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

      <SiteFooter />
    </div>
  );
}
