// SUNRISE SELTZERS store on srbev.com (founder, Dec 8 2026).
//
// srbev.com is the cleaned savorsunrise.com with the SUNRISE SELTZERS mark,
// selling only the SUNRISE SELTZERS products: 6 drinks (Energy, Tea, Kava)
// and 2 merch items. One mark per site (Adam Lasi, Dec 8): nothing here shows
// or links to Savor Sunrise or savorsunrise.com.
//
//   /products          drinks (Energy | Tea | Kava tabs) + Merchandise
//   /products/<slug>   one page per product; slug = Shopify handle
//
// Data (flavors, ingredients, images) comes from lib/newLines.ts, the same
// data as the /neverpull/newlines test pages. Prices, variants and Add to
// Cart come from Shopify (the 16 "New Lines" products, Lovable channel).
import {
  FLAVORS,
  LINE_ORDER,
  MARKS,
  MERCH_ITEMS,
  type LineKey,
  type MerchPage,
  type NewLinePage,
} from "./newLines";

/** This site. Used for canonical / share URLs and the sitemap. */
export const SITE_URL = "https://srbev.com";

export const STORE_MARK = MARKS["sunrise-seltzers"];

export const STORE_DRINKS: NewLinePage[] = LINE_ORDER.flatMap((l) =>
  FLAVORS.filter((f) => f.line === l).map((f) => ({
    slug: `${STORE_MARK.key}-${f.key}`,
    mark: STORE_MARK,
    flavor: f,
  })),
);

export const STORE_MERCH: MerchPage[] = MERCH_ITEMS.map((item) => ({
  slug: `${STORE_MARK.key}-${item.key}`,
  mark: STORE_MARK,
  item,
}));

export const storeDrink = (slug: string) => STORE_DRINKS.find((p) => p.slug === slug) ?? null;
export const storeMerch = (slug: string) => STORE_MERCH.find((p) => p.slug === slug) ?? null;

export const storeHref = (slug: string) => `/products/${slug}`;
/** The Products page; `tab` opens that tab (#energy / #tea / #kava / #merch). */
export const productsHref = (tab?: LineKey | "merch") => (tab ? `/products#${tab}` : "/products");
