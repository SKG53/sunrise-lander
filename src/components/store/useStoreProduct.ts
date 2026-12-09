// Live Shopify data for a SUNRISE SELTZERS product page (lib/store.ts):
// the product by handle, the option values in Shopify's order, the variant for
// the chosen value, and per-pack "Save X%" figures. Savings use the same rule
// as the seltzer pages (routes/products_.$slug.tsx on savorsunrise.com): the
// smallest pack (SINGLE CAN = 1) is the baseline, each pack's per-unit price
// is compared with it and rounded to a whole percent; 0 or less isn't shown.
import { useMemo } from "react";
import { useShopifyProduct } from "@/hooks/useShopifyProduct";
import type { ShopifyVariant } from "@/lib/shopify";

export function useStoreProduct(handle: string, optionName: "Pack" | "Size") {
  const { product, loading, error } = useShopifyProduct(handle);

  const values = useMemo(
    () => product?.node.options.find((o) => o.name === optionName)?.values ?? [],
    [product, optionName],
  );

  const byValue = useMemo(() => {
    const m = new Map<string, ShopifyVariant>();
    for (const e of product?.node.variants.edges ?? []) {
      const v = e.node.selectedOptions.find((o) => o.name === optionName)?.value;
      if (v) m.set(v, e.node);
    }
    return m;
  }, [product, optionName]);

  const savings = useMemo(() => {
    const out = new Map<string, number>();
    if (optionName !== "Pack") return out;
    const rows = [...byValue.entries()]
      .map(([value, v]) => {
        const count = /\bsingle\b/i.test(value) ? 1 : parseInt(value.match(/\d+/)?.[0] ?? "", 10);
        const price = parseFloat(v.price.amount);
        return Number.isFinite(count) && count > 0 && Number.isFinite(price) ? { value, count, price } : null;
      })
      .filter((r): r is { value: string; count: number; price: number } => r !== null);
    if (rows.length < 2) return out;
    const base = rows.reduce((a, r) => (r.count < a.count ? r : a), rows[0]);
    const baseUnit = base.price / base.count;
    for (const r of rows) {
      if (r.count === base.count) continue;
      const pct = Math.round((1 - r.price / r.count / baseUnit) * 100);
      if (pct > 0) out.set(r.value, pct);
    }
    return out;
  }, [byValue, optionName]);

  return { product, loading, error, values, byValue, savings };
}

export const money = (amount: string | number) => `$${Number(amount).toFixed(2)}`;
