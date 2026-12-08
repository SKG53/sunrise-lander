// New Lines product pages: srbev.com TEST pages (founder, Dec 8 2026).
// /neverpull/newlines/<mark>-<line>-<flavor>, 12 slugs from lib/newLines.ts;
// anything else 404s. Hidden: noindex here and site-wide, linked only from the
// Test Hub (/neverpull/spin-test, "Products") and from each other.
import { createFileRoute, notFound } from "@tanstack/react-router";
import { NewLineProductPage } from "../components/newlines/NewLineProductPage";
import { getNewLinePage, pageTitle } from "../lib/newLines";

export const Route = createFileRoute("/neverpull/newlines_/$slug")({
  component: NewLinePdp,
  loader: ({ params }) => {
    if (!getNewLinePage(params.slug)) throw notFound();
    return { slug: params.slug };
  },
  head: ({ loaderData }) => {
    const p = loaderData ? getNewLinePage(loaderData.slug) : null;
    return {
      meta: [
        { title: p ? `${pageTitle(p)} (neverpull)` : "SUNRISE (neverpull)" },
        { name: "robots", content: "noindex, nofollow" },
        ...(p ? [{ name: "description", content: p.flavor.blurb }] : []),
      ],
    };
  },
});

function NewLinePdp() {
  const { slug } = Route.useLoaderData();
  const page = getNewLinePage(slug)!;
  return <NewLineProductPage key={slug} page={page} />;
}
