// SUNRISE New Lines: Energy, Tea, Kava. TEST PAGES on srbev.com (founder,
// Dec 8 2026): same data as the savorsunrise.com New Lines build, served under
// /neverpull/newlines so the founder can review and edit before they go on the
// main site. Hidden: robots noindex (root + each page) and no links from any
// public page; reached only from the Test Hub (/neverpull/spin-test, group
// "Products").
//
//   /neverpull/newlines           "Products" page: drinks picker (all 12)
//                                 + Merchandise (shirts, hoodies)
//   /neverpull/newlines/<slug>    one product page per mark + flavor, and
//                                 per mark + merch item (MERCH below)
//
// Built as if live on the main site today (founder, Dec 8): no other products,
// prices, store data, COAs, age wording or links to the seltzers; the picker
// and "More flavors" show only these 12. Two marks sell the same six flavors:
// Savor Sunrise and SUNRISE Seltzers. One mark per page.
//
// Founder decisions (Dec 2): Add to Cart is INERT; packs Single / 4 / 12 /
// 20 / 40 (no prices until the real products exist).

export type MarkKey = "savor-sunrise" | "sunrise-seltzers";
export type LineKey = "energy" | "tea" | "kava";

export type Mark = {
  key: MarkKey;
  name: string;
  /** Transparent logo (WebP). 480 = header/cards, 960 = hero. */
  logo480: string;
  logo960: string;
  /** Natural aspect ratio (width / height) of the logo files. */
  aspect: number;
  /** 1200×630 share image (cream field + mark). */
  og: string;
};

export const MARKS: Record<MarkKey, Mark> = {
  "savor-sunrise": {
    key: "savor-sunrise",
    name: "Savor Sunrise",
    logo480: "/images/newlines/marks/savor-sunrise-mark-480.webp",
    logo960: "/images/newlines/marks/savor-sunrise-mark-960.webp",
    aspect: 4000 / 921,
    og: "/images/newlines/og/savor-sunrise-og.png",
  },
  "sunrise-seltzers": {
    key: "sunrise-seltzers",
    name: "SUNRISE Seltzers",
    logo480: "/images/newlines/marks/sunrise-seltzers-mark-480.webp",
    logo960: "/images/newlines/marks/sunrise-seltzers-mark-960.webp",
    aspect: 4000 / 1138,
    og: "/images/newlines/og/sunrise-seltzers-og.png",
  },
};
export const MARK_ORDER: MarkKey[] = ["savor-sunrise", "sunrise-seltzers"];

export const LINES: Record<LineKey, { key: LineKey; name: string }> = {
  energy: { key: "energy", name: "Energy" },
  tea: { key: "tea", name: "Tea" },
  kava: { key: "kava", name: "Kava" },
};
export const LINE_ORDER: LineKey[] = ["energy", "tea", "kava"];

export type Flavor = {
  /** `<line>-<flavor>`. */
  key: string;
  line: LineKey;
  flavor: string;
  /** Kava blend name (Boost / Balance / Breathe), shown as a pill with its
   *  can icon above the flavor name. */
  variety?: string;
  /** Badge color from the can (sampled from the labels). */
  varietyColor?: string;
  /** Can icon: sun (Boost), balance circle (Balance), moon + stars (Breathe). */
  varietyIcon?: "sun" | "balance" | "moon";
  descriptor: string;
  pills: string[];
  blurb: string;
  ingredients: string;
  /** "What's Inside / Each can?" items, same layout as the seltzer pages
   *  (first half left column, rest right). Plain descriptions, no claims. */
  inside: Ingredient[];
  gtin12: string;
  /** Flavor color (same hex as the seltzer flavor). */
  color: string;
};

export type Ingredient = { name: string; desc: string };

// Shared "What's Inside" entries (copy reused from the seltzer pages where the
// ingredient is the same; plain, factual descriptions for the rest).
const I = {
  sparklingWater: { name: "Carbonated Filtered Water", desc: "Filtered water, carbonated for a crisp, clean sparkle." },
  roWater: { name: "Purified Water", desc: "Reverse-osmosis filtered water carefully chosen for a clean, uncompromising flavor." },
  brewedTea: { name: "Brewed Tea", desc: "Real brewed tea is the base of every can." },
  sugar: { name: "Pure Cane Sugar", desc: "A touch of real sugar for smooth, naturally derived sweetness." },
  flavoring: { name: "Natural Flavoring", desc: "Sourced from simple ingredients and botanicals, our flavors deliver bright, authentic notes true to their names." },
  citric: { name: "Citric Acid", desc: "A naturally occurring acid found in citrus fruits, used to balance flavors." },
  benzoate: { name: "Sodium Benzoate", desc: "A widely used food-safe preservative that helps keep each can fresh without altering its flavor profile." },
  limeJuice: { name: "Fresh Lime Juice", desc: "Real lime juice for a bright, tart finish." },
  lemonJuice: { name: "Fresh Lemon Juice", desc: "Real lemon juice for a crisp citrus lift." },
  theanine: { name: "L-Theanine", desc: "An amino acid found naturally in tea leaves." },
  ginger: { name: "Ginger Root Extract", desc: "An extract of ginger root for a warm, subtle spice." },
  b12: { name: "Vitamin B12", desc: "2.5mcg per can, 100% of the Daily Value." },
  lemonBalm: { name: "Lemon Balm Extract", desc: "An extract of lemon balm, a leafy herb in the mint family." },
  kava: { name: "Noble Kava Root", desc: "Noble kava root extract from the South Pacific: 1,200mg per can." },
  magnesium: { name: "Magnesium", desc: "Magnesium citrate: 50mg per can." },
} satisfies Record<string, Ingredient>;

export const FLAVORS: Flavor[] = [
  {
    key: "energy-blood-orange",
    line: "energy",
    flavor: "Blood Orange",
    descriptor: "Sparkling Energy Drink · 12 fl oz (355 mL)",
    pills: ["150mg Caffeine", "Ginger", "L-Theanine", "Vitamin B12"],
    blurb: "Sparkling blood orange with 150mg of caffeine per can, plus ginger, L-theanine and vitamin B12.",
    ingredients:
      "Carbonated Filtered Water, Pure Cane Sugar, Natural Flavoring, Citric Acid, Ginger Root Extract, Green Tea Caffeine, L-Theanine, Sodium Benzoate (to preserve freshness), Vitamin B12",
    gtin12: "850084833304",
    inside: [I.sparklingWater, I.sugar, I.flavoring, I.citric, { name: "Green Tea Caffeine", desc: "Caffeine from green tea: 150mg per can." }, I.theanine, I.ginger, I.b12],
    color: "#DC7F27",
  },
  {
    key: "tea-peach-mango",
    line: "tea",
    flavor: "Peach Mango",
    descriptor: "Herbal Tea Drink · 12 fl oz (355 mL)",
    pills: ["120mg Caffeine", "Ginger", "Vitamin B12"],
    blurb: "Brewed tea with peach and mango, 120mg of caffeine per can, plus ginger and vitamin B12.",
    ingredients:
      "Brewed Tea, Pure Cane Sugar, Natural Flavoring, Citric Acid, Ginger Root Extract, Caffeine, Sodium Benzoate (to preserve freshness), Vitamin B12",
    gtin12: "850084833311",
    inside: [I.brewedTea, I.sugar, I.flavoring, I.citric, { name: "Caffeine", desc: "120mg of caffeine per can." }, I.ginger, I.b12, I.benzoate],
    color: "#E89B5B",
  },
  {
    key: "tea-cherry-limeade",
    line: "tea",
    flavor: "Cherry Limeade",
    descriptor: "Herbal Tea Drink · 12 fl oz (355 mL)",
    pills: ["120mg Caffeine", "Lemon Balm", "Vitamin B12"],
    blurb: "Brewed tea with cherry and fresh lime juice, 120mg of caffeine per can, plus lemon balm and vitamin B12.",
    ingredients:
      "Brewed Tea, Pure Cane Sugar, Natural Flavoring, Fresh Lime Juice, Citric Acid, Lemon Balm Extract, Caffeine, Sodium Benzoate (to preserve freshness), Vitamin B12",
    gtin12: "850084833328",
    inside: [I.brewedTea, I.sugar, I.flavoring, I.limeJuice, { name: "Caffeine", desc: "120mg of caffeine per can." }, I.lemonBalm, I.b12, I.benzoate],
    color: "#67092A",
  },
  {
    key: "kava-orange-lemonade",
    line: "kava",
    flavor: "Orange Lemonade",
    variety: "Boost",
    varietyColor: "#EF4725",
    varietyIcon: "sun",
    descriptor: "Kava Dietary Supplement · 12 fl oz (355 mL)",
    pills: ["120mg Caffeine", "L-Theanine", "Rhodiola", "Ginger"],
    blurb: "Noble kava root with orange lemonade. The Boost blend adds green tea caffeine, L-theanine, rhodiola and ginger.",
    ingredients:
      "Reverse-Osmosis Filtered Water, Pure Cane Sugar, Fresh Lemon Juice, Natural Flavor, Citric Acid, Sodium Benzoate (Preservative), Potassium Sorbate (Preservative)",
    gtin12: "850077119798",
    inside: [I.kava, I.roWater, I.sugar, I.lemonJuice, { name: "Green Tea Caffeine", desc: "Caffeine from green tea: 120mg per can." }, { name: "L-Theanine", desc: "An amino acid found naturally in tea leaves: 250mg per can." }, { name: "Rhodiola", desc: "Rhodiola rosea root extract: 200mg per can." }, { name: "Ginger Extract", desc: "An extract of ginger root: 50mg per can." }],
    color: "#FAA819",
  },
  {
    key: "kava-strawberry-watermelon",
    line: "kava",
    flavor: "Strawberry Watermelon",
    variety: "Balance",
    varietyColor: "#CF1936",
    varietyIcon: "balance",
    descriptor: "Kava Dietary Supplement · 12 fl oz (355 mL)",
    pills: ["Magnesium", "L-Theanine", "Lemon Balm", "Ashwagandha"],
    blurb: "Noble kava root with strawberry watermelon. The Balance blend adds magnesium, L-theanine, lemon balm and ashwagandha.",
    ingredients:
      "Reverse-Osmosis Filtered Water, Pure Cane Sugar, Natural Flavor, Citric Acid, Sodium Benzoate (Preservative), Potassium Sorbate (Preservative)",
    gtin12: "850077119811",
    inside: [I.kava, I.roWater, I.sugar, I.flavoring, I.magnesium, { name: "L-Theanine", desc: "An amino acid found naturally in tea leaves: 200mg per can." }, { name: "Lemon Balm", desc: "Lemon balm extract, from a leafy herb in the mint family: 150mg per can." }, { name: "Ashwa\u00ADgandha", desc: "Ashwagandha root extract: 150mg per can." }],
    color: "#0A6034",
  },
  {
    key: "kava-blueberry-pomegranate",
    line: "kava",
    flavor: "Blueberry Pomegranate",
    variety: "Breathe",
    varietyColor: "#212A57",
    varietyIcon: "moon",
    descriptor: "Kava Dietary Supplement · 12 fl oz (355 mL)",
    pills: ["Glycine", "Magnesium", "L-Theanine", "Botanicals"],
    blurb: "Noble kava root with blueberry pomegranate. The Breathe blend adds glycine, magnesium, L-theanine, lemon balm, chamomile and passionflower.",
    ingredients:
      "Reverse-Osmosis Filtered Water, Pure Cane Sugar, Natural Flavor, Citric Acid, Sodium Benzoate (Preservative), Potassium Sorbate (Preservative)",
    gtin12: "850077119804",
    inside: [I.kava, I.roWater, I.sugar, I.flavoring, { name: "Glycine", desc: "An amino acid: 1,000mg per can." }, I.magnesium, { name: "L-Theanine", desc: "An amino acid found naturally in tea leaves: 200mg per can." }, { name: "Botanicals", desc: "Lemon balm, chamomile and passionflower extracts." }],
    color: "#21285A",
  },
];

/** "Consume Responsibly" text per line (brief §8.3). */
export const CAUTION: Record<LineKey, string> = {
  energy:
    "Contains caffeine. Consult with a healthcare provider if you are pregnant, nursing, taking prescription medications or have a sensitivity to caffeine. Not recommended for children.",
  tea:
    "Contains caffeine. Consult with a healthcare provider if you are pregnant, nursing, taking prescription medications or have a sensitivity to caffeine. Not recommended for children.",
  kava:
    "Do not consume with alcohol. Do not operate machinery after consumption. Do not use if breastfeeding, pregnant, taking medications, or have a history of liver problems. Stop use and consult a doctor if you develop any adverse symptoms. There is a risk of rare, but severe, liver injury with kava-based supplements. This product is not intended to diagnose, treat, cure, or prevent any disease. These statements have not been evaluated by the Food and Drug Administration.",
};

export type NewLinePage = {
  slug: string;
  mark: Mark;
  flavor: Flavor;
};

export const NEW_LINE_PAGES: NewLinePage[] = MARK_ORDER.flatMap((m) =>
  FLAVORS.map((f) => ({ slug: `${m}-${f.key}`, mark: MARKS[m], flavor: f })),
);

export const NEW_LINE_SLUGS: ReadonlySet<string> = new Set(NEW_LINE_PAGES.map((p) => p.slug));

export function getNewLinePage(slug: string): NewLinePage | null {
  return NEW_LINE_PAGES.find((p) => p.slug === slug) ?? null;
}

export function pageFor(mark: MarkKey, flavorKey: string): NewLinePage | null {
  return getNewLinePage(`${mark}-${flavorKey}`);
}

/** Where the test pages live on srbev.com. */
export const NL_BASE = "/neverpull/newlines";
export const productHref = (slug: string) => `${NL_BASE}/${slug}`;
/** The picker; `line` opens that tab (#energy / #tea / #kava). */
export const pickerHref = (line?: LineKey) => (line ? `${NL_BASE}#${line}` : NL_BASE);

/** True on the Products page, the 12 drink pages and the merch pages. */
export function isNewLinePath(pathname: string | null | undefined): boolean {
  if (!pathname) return false;
  const p = pathname.replace(/\/+$/, "");
  if (p === NL_BASE) return true;
  const m = p.match(/^\/neverpull\/newlines\/([^/?#]+)$/);
  if (!m) return false;
  const slug = decodeURIComponent(m[1]);
  return NEW_LINE_SLUGS.has(slug) || MERCH_SLUGS.has(slug);
}

/** Product type without the size: "Sparkling Energy Drink". */
export function productType(f: Flavor): string {
  return f.descriptor.split(" · ")[0];
}

/** Kava pages show the blend: "Orange Lemonade · Boost". */
export function displayFlavor(f: Flavor): string {
  return f.variety ? `${f.flavor} · ${f.variety}` : f.flavor;
}

/** `<title>` per brief §7.4. */
export function pageTitle(p: NewLinePage): string {
  const f = p.flavor;
  return f.variety
    ? `${f.flavor} Kava · ${f.variety} | ${p.mark.name}`
    : `${f.flavor} ${LINES[f.line].name} | ${p.mark.name}`;
}

/** Pack sizes shown on the new pages (founder, Dec 2), in this order. No
 *  prices yet: the real products don't exist in the store. */
export const NEW_LINE_PACKS = ["SINGLE CAN", "4 PACK", "12 PACK", "20 PACK", "40 PACK"] as const;

/** Add to Cart does nothing while false (founder, Dec 2: "Add to Cart is inert"). */
export const NEW_LINE_ADD_TO_CART_ENABLED = false;


/** Can mockups (founder, Dec 2; cut out of "SUNRISE New Cans - Can Mockups v1"
 *  and sized like the seltzer cans: 960×1920, transparent). false = the cream
 *  placeholder panel everywhere. */
export const HAS_CAN_IMAGES = true;
export const canImage = (slug: string) => `/images/newlines/cans/${slug}.webp`;
/** Tight crop (can only, ~668×1812) for the hero, so the can fills the frame
 *  like the seltzer heroes. */
export const canHeroImage = (slug: string) => `/images/newlines/cans/hero/${slug}.webp`;
/** Card size (438×1200, can only), for the picker and "More flavors". */
export const canCardImage = (slug: string) => `/images/newlines/cans/card/${slug}.webp`;
/** 1200×630 share image (cream field + can). Falls back to the mark image. */
export const ogImage = (p: NewLinePage) =>
  HAS_CAN_IMAGES ? `/images/newlines/og/${p.slug}.jpg` : p.mark.og;
export const canAlt = (p: NewLinePage) =>
  `${p.mark.name} ${LINES[p.flavor.line].name} ${p.flavor.flavor} can`;

// ── MERCHANDISE (founder, Dec 8 2026) ───────────────────────────────────
// White Tee and Heather Grey Hoodie, each in both marks, left-chest logo.
// Images: "SUNRISE Merch - Tee and Hoodie Mockups v1", Web 1600 folder
// (transparent WebP, 1600 px wide, unchanged) + a 640 px card copy cropped
// to the garment. Same rules as the drinks: no prices yet, Add to Cart inert.

export type MerchKind = "shirts" | "hoodies";
export type MerchItem = {
  key: "white-tee" | "heather-grey-hoodie";
  kind: MerchKind;
  name: string;
  /** Line under the name (like the drinks' product type). */
  type: string;
  /** Panel color behind the garment (from the wordmark gradient). */
  color: string;
  blurb: (mark: Mark) => string;
  /** Pixel sizes of the full mockup and the card copy (same for both marks). */
  img: { w: number; h: number };
  card: { w: number; h: number };
};

export const MERCH_KINDS: { key: MerchKind; name: string }[] = [
  { key: "shirts", name: "Shirts" },
  { key: "hoodies", name: "Hoodies" },
];

export const MERCH_ITEMS: MerchItem[] = [
  {
    key: "white-tee",
    kind: "shirts",
    name: "White Tee",
    type: "Short-Sleeve T-Shirt",
    color: "#4F308D",
    blurb: (mark) => `A clean white tee with the ${mark.name} logo on the left chest.`,
    img: { w: 1600, h: 1488 },
    card: { w: 640, h: 593 },
  },
  {
    key: "heather-grey-hoodie",
    kind: "hoodies",
    name: "Heather Grey Hoodie",
    type: "Pullover Hoodie",
    color: "#BF252D",
    blurb: (mark) => `A heather grey pullover hoodie with the ${mark.name} logo on the left chest.`,
    img: { w: 1600, h: 1335 },
    card: { w: 640, h: 530 },
  },
];

/** Sizes shown on the merch pages (placeholder set until the real products exist). */
export const MERCH_SIZES = ["S", "M", "L", "XL", "2XL"] as const;

export type MerchPage = { slug: string; mark: Mark; item: MerchItem };

export const MERCH_PAGES: MerchPage[] = MARK_ORDER.flatMap((m) =>
  MERCH_ITEMS.map((item) => ({ slug: `${m}-${item.key}`, mark: MARKS[m], item })),
);
export const MERCH_SLUGS: ReadonlySet<string> = new Set(MERCH_PAGES.map((p) => p.slug));

export function getMerchPage(slug: string): MerchPage | null {
  return MERCH_PAGES.find((p) => p.slug === slug) ?? null;
}

/** Full mockup (1600 px wide, transparent) for the product page. */
export const merchImage = (slug: string) => `/images/newlines/merch/${slug}.webp`;
/** 640 px card copy, cropped to the garment. */
export const merchCardImage = (slug: string) => `/images/newlines/merch/card/${slug}.webp`;
export const merchAlt = (p: MerchPage) => `${p.mark.name} ${p.item.name}`;
export const merchTitle = (p: MerchPage) => `${p.item.name} | ${p.mark.name}`;
