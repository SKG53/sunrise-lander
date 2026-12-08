// New Lines product pages: srbev.com TEST pages (founder, Dec 8 2026).
// /neverpull/newlines/<slug>: the 12 drink slugs (<mark>-<line>-<flavor>) and
// the 4 merch slugs (<mark>-white-tee, <mark>-heather-grey-hoodie) from
// lib/newLines.ts; anything else 404s. Hidden: noindex here and site-wide,
// linked only from the Test Hub (/neverpull/spin-test, "Products") and from
// each other.
import { createFileRoute, notFound } from "@tanstack/react-router";
import { NewLineProductPage } from "../components/newlines/NewLineProductPage";
import { NewLineMerchPage } from "../components/newlines/NewLineMerchPage";
import { getMerchPage, getNewLinePage, merchTitle, pageTitle } from "../lib/newLines";

export const Route = createFileRoute("/neverpull/newlines_/$slug")({
  component: NewLinePdp,
  loader: ({ params }) => {
    if (!getNewLinePage(params.slug) && !getMerchPage(params.slug)) throw notFound();
    return { slug: params.slug };
  },
  head: ({ loaderData }) => {
    const p = loaderData ? getNewLinePage(loaderData.slug) : null;
    const m = loaderData ? getMerchPage(loaderData.slug) : null;
    const title = p ? pageTitle(p) : m ? merchTitle(m) : "SUNRISE";
    const description = p ? p.flavor.blurb : m ? m.item.blurb(m.mark) : null;
    return {
      meta: [
        { title: `${title} (neverpull)` },
        { name: "robots", content: "noindex, nofollow" },
        ...(description ? [{ name: "description", content: description }] : []),
      ],
    };
  },
});

function NewLinePdp() {
  const { slug } = Route.useLoaderData();
  const merch = getMerchPage(slug);
  if (merch) return <NewLineMerchPage key={slug} page={merch} />;
  return <NewLineProductPage key={slug} page={getNewLinePage(slug)!} />;
}
