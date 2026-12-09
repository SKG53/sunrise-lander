// /products/<slug> on srbev.com: one SUNRISE SELTZERS product page per
// Shopify handle (lib/store.ts): 6 drinks and 2 merch items. Any other slug
// (e.g. an old seltzer link) goes to the home page with its query string,
// as on savorsunrise.com while the seltzers are off (lib/productsOff.ts).
import { createFileRoute, redirect } from "@tanstack/react-router";
import { StoreProductPage } from "../components/store/StoreProductPage";
import { StoreMerchPage } from "../components/store/StoreMerchPage";
import { productsOffHref } from "../lib/productsOff";
import { ogImage, merchImage, merchTitle, pageTitle } from "../lib/newLines";
import { SITE_URL, storeDrink, storeMerch } from "../lib/store";

export const Route = createFileRoute("/products_/$slug")({
  beforeLoad: ({ params, location }) => {
    if (!storeDrink(params.slug) && !storeMerch(params.slug)) {
      throw redirect({ href: productsOffHref(location.searchStr), statusCode: 302 });
    }
  },
  loader: ({ params }) => ({ slug: params.slug }),
  head: ({ loaderData }) => {
    const slug = loaderData?.slug ?? "";
    const d = storeDrink(slug);
    const m = storeMerch(slug);
    const title = d ? pageTitle(d) : m ? merchTitle(m) : "SUNRISE Seltzers";
    const description = d ? d.flavor.blurb : m ? m.item.blurb(m.mark) : "";
    const image = d ? ogImage(d) : m ? merchImage(m.slug) : "";
    const url = `${SITE_URL}/products/${slug}`;
    return {
      meta: [
        { title },
        { name: "description", content: description },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
        { property: "og:url", content: url },
        { property: "og:image", content: `${SITE_URL}${image}` },
      ],
      links: [{ rel: "canonical", href: url }],
    };
  },
  component: StorePdp,
});

function StorePdp() {
  const { slug } = Route.useLoaderData();
  const m = storeMerch(slug);
  if (m) return <StoreMerchPage key={slug} page={m} />;
  return <StoreProductPage key={slug} page={storeDrink(slug)!} />;
}
