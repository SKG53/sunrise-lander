// PRODUCTS OFF (founder, Dec 7 2026): "We need to deactivate the products page
// and all PDPs temporarily. Remove the PRODUCTS link in the header. Break any
// links to the products page. The PDPs should not be accessible either. So the
// website will still be up, just no products viewable or accessible."
// Founder's calls (Dec 7): home keeps its can cards and tier cards with no
// links and no buttons; the cart and the buying pages (Build Your Box, free
// can) go dark too; old product links land on the home page.
//
// true = off. Every place it touches checks this one flag:
//   /products and /products/<slug>  → 302 to home (query string kept)
//   /box/<deal>, /freecan, /tryfreecan, /webfreecan → 302 to home (lib/sale.ts)
//   header: no Products link, no cart button (SiteHeader.tsx)
//   footer: no Shop column (SiteFooter.tsx)
//   top bar: free-shipping line is plain text (AnnouncementBar.tsx)
//   home: can + tier cards are not links, no Buy Now / Explore / See the Full
//     Lineup, no free-can section (routes/index.tsx)
//   About, Find, Contact, Wholesale, review page: no "shop" buttons
//   /hbe and /event-signup: product cards are not links
//   sitemap: no product, box or free-can URLs
// false brings all of it back exactly as it was.
export const PRODUCTS_OFF = true;

/** Where a products / buying URL goes while PRODUCTS_OFF: home, keeping the
 *  query string (UTMs, ?code=) so ad and email tracking still lands. */
export const productsOffHref = (searchStr = "") => `/${searchStr}`;

// NO THC (founder, Dec 7 2026): "The images of the cans and any reference to
// THC also has to disappear." "The payment processor needs to feel like we
// don't sell thc anymore. We can undo later if we want." Founder's calls:
// policies too; FAQ offline; age gate removed (email popup stays); home keeps
// What's Inside (sun icon in place of the can) and gets only the CBG and CBN
// cards (no THC, no THCV); every other THC section, can image, THC word and
// THC page goes.
//
// true = no THC anywhere on the site. It turns off:
//   age gate (routes/__root.tsx; EmailPopup no longer waits for it)
//   footer "Consume Responsibly" THC warning; COAs links (header, menu, footer)
//   home: can cards + dose cards → CBG / CBN cards; What's Inside centre can →
//     sun icon; story block without cans; home FAQ block (routes/index.tsx)
//   About: can strip; "weedy"; COA line (routes/about.tsx)
//   FAQ, /hbe, /event-signup, /social, /submitreview, /reviewsubmit → home
//   THC wording in page descriptions and in Terms, Shipping, Privacy, Refund
//   sitemap: no /faq
// false brings every one of these back exactly as it was.
export const THC_OFF = true;

// SUNRISE SELTZERS STORE (srbev.com, founder Dec 8 2026): srbev.com is the
// cleaned savorsunrise.com with the SUNRISE SELTZERS mark, selling only the
// SUNRISE SELTZERS products (Energy, Tea, Kava, merch; lib/store.ts). The
// seltzer products stay off (PRODUCTS_OFF above) and THC stays off (THC_OFF).
// true turns on only these:
//   header: Products link + cart (SiteHeader.tsx)
//   footer: Shop column lists the store (SiteFooter.tsx)
//   /products and /products/<slug>: the SUNRISE SELTZERS pages (routes/products*.tsx)
//   sitemap: those pages
// Everything else looks exactly like savorsunrise.com.
export const STORE_ON = true;
