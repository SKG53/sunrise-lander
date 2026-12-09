// /products on srbev.com: the SUNRISE SELTZERS Products page (lib/store.ts,
// STORE_ON in lib/productsOff.ts). Drinks (Energy | Tea | Kava) then
// Merchandise, SUNRISE SELTZERS only. The savorsunrise.com seltzer catalog
// that lives at this path on the main site is not part of this site.
import { createFileRoute } from "@tanstack/react-router";
import { SiteHeader } from "../components/SiteHeader";
import { SiteFooter } from "../components/SiteFooter";
import { StorePicker } from "../components/store/StorePicker";
import { SITE_URL, STORE_MARK } from "../lib/store";

export const Route = createFileRoute("/products")({
  component: ProductsPage,
  head: () => ({
    meta: [
      { title: `Products · ${STORE_MARK.name}` },
      { name: "description", content: "SUNRISE Seltzers: Energy, Tea and Kava drinks, plus tees and hoodies." },
      { property: "og:title", content: `Products · ${STORE_MARK.name}` },
      { property: "og:url", content: `${SITE_URL}/products` },
    ],
    links: [{ rel: "canonical", href: `${SITE_URL}/products` }],
  }),
});

function ProductsPage() {
  return (
    <div className="nl-pick sr-store">
      <SiteHeader activeNav="products" />
      <main>
        <StorePicker />
      </main>
      <SiteFooter />
    </div>
  );
}
