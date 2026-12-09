// Sunrise cart drawer + trigger button (site pass 2, Oct 29 2026).
//
// One cart, many views: this drawer and every Build Your Box page show the
// same cart (stores/cartStore.ts).
//
// Top to bottom:
//   0. Notices (no silent changes) and the "One deal per order. Which one?"
//      chooser (lib/dealWallet.ts).
//   1. Free-shipping bar: gold while in progress, green when unlocked
//      ($74.50 live threshold after discounts; copy says $75).
//   2. Deal block: the DEAL leads ("Buy 4, get 1 free"), the code is small and
//      secondary. Progress meter while mid-way; one line once unlocked.
//   3. Lines: "$28.95 × 4" plus the line total. "Includes 1 free" sits on
//      whichever line Shopify actually discounted. The auto-added free pack
//      has a flavor picker limited to packs Shopify will free (≤ the cheapest
//      paid pack). Before a − or Remove would lose the free pack, the line asks.
//   4. Totals, "Your deals" switcher, and a foreign-code offer.
//   5. Buttons: "Continue Shopping" is primary (red, focused on open) until the
//      cart is at free shipping AND no deal is mid-way; then "Checkout" leads.
//      Checkout is always available. Under 480 px the secondary one is a link.
//   6. Email step (unknown shoppers only): EMAIL ONLY (founder). Known shoppers
//      see "Checking out as" / their FULL email in bold on its own line /
//      "Not you?" (founder, Oct 29: full address, not masked).
//   7. "N more items below" pill when cart lines are hidden under the fold
//      (Oct 29); tap scrolls the next hidden line into view.
//   8. BLACK FRIDAY MEGA SALE (Nov 27, lib/megaSale.ts; MEGA_SALE_ENABLED):
//      a second, plum progress bar under the free-shipping bar (FREE 4-pack
//      at every $100 of 30mg + 60mg after discounts); gift lines sit under the
//      paid lines (can, "FREE 4-Pack", flavor, struck list price, FREE, no
//      stepper or Remove, "Change flavor" opens a 12-can picker); an
//      "Add 1 more 4-pack" nudge replaces CartSaleUpsell; the first gift
//      shows a dismissible "FREE 4-pack added!" message (per session).
//      Nov 30 (CYBER WEEK EXTENDED SALE): every time the free 4-pack count
//      goes up while the drawer is open, the bar's fireworks burst once over
//      the gift bar (none on load/reload/other-tab sync, none with reduced
//      motion). The sale line's hint no longer mentions 10mg.
//
// SALE MODE (lib/sale.ts, Nov 2026): while a sale phase is on, the wallet UI
// (deal block, chooser, "Your deals", foreign-code offer) is hidden; a sale
// line shows instead, with Shopify's real savings.
//
// Renders in a portal on <body> (z-index fix: SiteHeader's stacking context
// used to put the drawer under the announcement bar). Focus is trapped while
// open; the drawer is inert when closed; focus returns to the cart button.

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useCartStore, dealLines, isFreeDeclined, freePriceCap, type CartItem } from "@/stores/cartStore";
import { dealByCode, evaluateDeal, freeShipState, wouldLoseFree, FREE_SHIP_LABEL } from "@/lib/deals";
import {
  dismissChoice,
  getActiveCode,
  getChoice,
  listWallet,
  setActiveCode,
  takeNotices,
  WALLET_EVENT,
  type WalletChoice,
  type WalletEntry,
} from "@/lib/dealWallet";
import { clearIdentityEmail, knownEmail, subscribeIdentity } from "@/lib/identity";
import { cardCanSrc, FREE_10MG, LIVE_FOUR_PACKS, packBySlug, type FourPack } from "@/lib/liveFourPacks";
import { activeSale, legacyOffersPaused, MEGA_SALE_ENABLED, SALE_ALL_LABEL, salePrice, type SalePhase } from "@/lib/sale";
import {
  earnedGifts,
  giftByVariant,
  isGiftLine,
  MEGA_COPY,
  MEGA_GIFT_LIST,
  MEGA_GIFT_VARIANTS,
  MEGA_STEP_CENTS,
  qualifyingCents,
  topFlavor,
} from "@/lib/megaSale";
import { CartSaleUpsell } from "./CartSaleUpsell";
import { SaleTitle } from "./SaleFireworks";
import { Fireworks } from "./AnnouncementBar";

/** Dec 7 2026 (founder): "You can remove the cyber week extended sale element
 *  from the cart too. The meters can stay, but the other things can go."
 *  false hides the sale card ("Cyber Week Extended Sale" title, 30% off +
 *  FREE 4-PACK, In your cart), the "FREE 4-pack added!" message, the
 *  "Add 1 more 4-pack" nudge / sale upsell and the empty-cart sale line, and
 *  the totals row reads "30% off" instead of the sale's name. The free-shipping
 *  bar, the free 4-pack bar and the free 4-pack lines themselves stay.
 *  true brings it all back. */
const SHOW_SALE_EXTRAS = false;
import { render10mgLockup } from "@/lib/sunrise-components";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const money = (n: number) => `$${n.toFixed(2)}`;

type WalletState = { active: string | null; entries: WalletEntry[]; choice: WalletChoice | null; notices: string[] };
function useWallet(): WalletState {
  const [state, setState] = useState<WalletState>({ active: null, entries: [], choice: null, notices: [] });
  useEffect(() => {
    const sync = () =>
      setState({ active: getActiveCode(), entries: listWallet(), choice: getChoice(), notices: takeNotices(false) });
    sync();
    window.addEventListener(WALLET_EVENT, sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener(WALLET_EVENT, sync);
      window.removeEventListener("storage", sync);
    };
  }, []);
  return state;
}

function useKnownEmail(): string | null {
  const [email, setEmail] = useState<string | null>(null);
  useEffect(() => {
    setEmail(knownEmail());
    return subscribeIdentity(() => setEmail(knownEmail()));
  }, []);
  return email;
}

const giftFlavor = (handle: string) => {
  const p = packBySlug(handle);
  return p ? `${p.flavor}${p.cannabinoid ? ` + ${p.cannabinoid}` : ""}` : handle;
};
const packLabel = (p: FourPack) => `${p.flavor} · ${p.tier}mg${p.cannabinoid ? ` +${p.cannabinoid}` : ""}`;
const dealLabel = (code: string | null) => dealByCode(code)?.label ?? code ?? "";


// Cyber Week gift bursts (Nov 30): spots over the gift bar; cream would vanish
// on the cream drawer, so gold, orange, red and plum.
const GIFT_FW_SPOTS = [
  { left: "8%", top: "30%" },
  { left: "30%", top: "10%" },
  { left: "52%", top: "40%" },
  { left: "74%", top: "12%" },
  { left: "93%", top: "36%" },
];
const GIFT_FW_COLORS = ["#C4922A", "#DC7F27", "#CC1F39", "#822665"];

export function CartDrawer() {
  const isOpen = useCartStore((s) => s.isOpen);
  const openCart = useCartStore((s) => s.openCart);
  const closeCart = useCartStore((s) => s.closeCart);
  const items = useCartStore((s) => s.items);
  const cart = useCartStore((s) => s.cart);
  const isLoading = useCartStore((s) => s.isLoading);
  const isSyncing = useCartStore((s) => s.isSyncing);
  const isCheckingOut = useCartStore((s) => s.isCheckingOut);
  const storeError = useCartStore((s) => s.error);
  const foreignCode = useCartStore((s) => s.foreignCode);
  const updateQuantity = useCartStore((s) => s.updateQuantity);
  const removeItem = useCartStore((s) => s.removeItem);
  const swapFreeItem = useCartStore((s) => s.swapFreeItem);
  const changeGiftFlavor = useCartStore((s) => s.changeGiftFlavor);
  const megaToast = useCartStore((s) => s.megaToast);
  const dismissMegaToast = useCartStore((s) => s.dismissMegaToast);
  const restoreFreeItem = useCartStore((s) => s.restoreFreeItem);
  const useSavedDeal = useCartStore((s) => s.useSavedDeal);
  const syncCart = useCartStore((s) => s.syncCart);
  const checkout = useCartStore((s) => s.checkout);
  const wallet = useWallet();
  const addItem = useCartStore((s) => s.addItem);
  // Sale mode: the wallet is ignored (client-only, like the wallet itself).
  const [sale, setSale] = useState<SalePhase | null>(null);
  useEffect(() => setSale(activeSale()), [isOpen]);
  const { active, entries, choice } = legacyOffersPaused() ? { active: null, entries: [] as WalletEntry[], choice: null } : wallet;
  const notices = wallet.notices;
  const email = useKnownEmail();

  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const [step, setStep] = useState<"cart" | "email">("cart");
  const [emailInput, setEmailInput] = useState("");
  const [emailError, setEmailError] = useState("");
  const [confirm, setConfirm] = useState<{ lineId: string; qty: number } | null>(null);
  const [picked, setPicked] = useState<string | null>(null);
  // Mega Sale flavor picker: the gift line it's open for.
  const [pickerFor, setPickerFor] = useState<string | null>(null);
  const pickerRef = useRef<string | null>(null);
  pickerRef.current = pickerFor;
  const pickerPanelRef = useRef<HTMLDivElement>(null);
  const asideRef = useRef<HTMLElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const primaryRef = useRef<HTMLButtonElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);
  const wasOpen = useRef(false);

  // "More below" cue (Oct 29): when cart lines are hidden under the fold, a
  // pill sits at the bottom of the list ("2 more items below"); tapping it
  // scrolls the next hidden line into view. Works with either scroller: the
  // list itself (normal) or the whole panel (short screens, max-height 700px).
  const scrollRef = useRef<HTMLDivElement>(null);
  const bodyRef = useRef<HTMLDivElement>(null);
  // Nov 27 review: the bars, sale card and list scroll TOGETHER above the
  // pinned footer (.cart-main), so a laptop screen isn't left showing one
  // line under a fixed stack of bars.
  const mainRef = useRef<HTMLDivElement>(null);
  const [below, setBelow] = useState(0);
  const MORE_CLEARANCE = 56; // px kept clear above the pill when scrolling
  const listView = useCallback(() => {
    const body = bodyRef.current;
    const scroller = scrollRef.current;
    const main = mainRef.current;
    if (!body || !scroller) return null;
    const bottom = Math.min(
      body.getBoundingClientRect().bottom,
      scroller.getBoundingClientRect().bottom,
      main ? main.getBoundingClientRect().bottom : Infinity,
    );
    const rows = Array.from(body.querySelectorAll<HTMLElement>(".cart-items > li"));
    // A line counts as "below" when less than half of it (max 40px) shows
    // above the pill's zone at the bottom of the list.
    const hidden = rows.filter((li) => {
      const r = li.getBoundingClientRect();
      return r.top + Math.min(r.height / 2, 40) > bottom - 48;
    });
    const scrolls = (e: HTMLElement | null) => !!e && e.scrollHeight > e.clientHeight + 1;
    const el = scrolls(body) ? body : main && scrolls(main) ? main : scroller;
    return { bottom, hidden, el };
  }, []);
  useEffect(() => {
    if (!isOpen || step !== "cart" || items.length === 0) {
      setBelow(0);
      return;
    }
    const body = bodyRef.current;
    const scroller = scrollRef.current;
    const main = mainRef.current;
    if (!body || !scroller) return;
    let raf = 0;
    const measure = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => setBelow(listView()?.hidden.length ?? 0));
    };
    measure();
    const t = window.setTimeout(measure, 350); // after the slide-in
    body.addEventListener("scroll", measure, { passive: true });
    scroller.addEventListener("scroll", measure, { passive: true });
    main?.addEventListener("scroll", measure, { passive: true });
    window.addEventListener("resize", measure);
    const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(measure) : null;
    ro?.observe(body);
    ro?.observe(scroller);
    if (main) ro?.observe(main);
    return () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(t);
      body.removeEventListener("scroll", measure);
      scroller.removeEventListener("scroll", measure);
      main?.removeEventListener("scroll", measure);
      window.removeEventListener("resize", measure);
      ro?.disconnect();
    };
  }, [isOpen, step, items, listView]);
  const showMore = () => {
    const v = listView();
    const next = v?.hidden[0];
    if (!v || !next) return;
    const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    const delta = next.getBoundingClientRect().bottom - v.bottom + MORE_CLEARANCE;
    v.el.scrollBy({ top: Math.max(delta, 0), behavior: reduce ? "auto" : "smooth" });
  };

  const totalItems = items.reduce((sum, i) => sum + i.quantity, 0);
  // Which sale groups the cart holds (✓ on that deal's line).
  const saleTiers = items.reduce(
    (acc, i) => {
      const t = Number(/^(\d+)mg-/.exec(i.productHandle)?.[1]);
      if (t === 10) acc.ten = true;
      else if (t === 30 || t === 60) acc.all = true;
      return acc;
    },
    { all: false, ten: false },
  );
  const before = cart?.merchandiseBeforeDiscounts ?? items.reduce((s, i) => s + Number(i.price.amount) * i.quantity, 0);
  const after = cart?.merchandiseAfterDiscounts ?? before;
  const savings = Math.max(0, Math.round((before - after) * 100) / 100);
  const currency = cart?.currency ?? items[0]?.price.currencyCode ?? "USD";

  // Mega Sale: qualifying spend (Shopify's 30/60mg line totals), gifts, nudge.
  const megaOn = MEGA_SALE_ENABLED;
  const paidItems = items.filter((i) => !isGiftLine(i));
  const giftItems = items.filter(isGiftLine);
  const qCents = qualifyingCents(items);
  const earned = earnedGifts(items);
  const stepEndCents = (earned + 1) * MEGA_STEP_CENTS;
  const stepFill = Math.max(0, Math.min((qCents - earned * MEGA_STEP_CENTS) / MEGA_STEP_CENTS, 1));

  // Cyber Week (Nov 30): one burst each time the free 4-pack count rises while
  // the drawer is open. The baseline resets on open, so a reload, a page load
  // or another tab's sync never fires one.
  const giftCount = giftItems.length;
  const giftBase = useRef<number | null>(null);
  const [giftBurst, setGiftBurst] = useState(0);
  useEffect(() => {
    if (!isOpen || !megaOn) {
      giftBase.current = null;
      return;
    }
    if (giftBase.current === null) {
      giftBase.current = giftCount;
      return;
    }
    if (giftCount > giftBase.current && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setGiftBurst((b) => b + 1);
    }
    giftBase.current = giftCount;
  }, [isOpen, megaOn, giftCount]);
  const nudgePack = useMemo(() => {
    if (!megaOn) return null;
    const top = topFlavor(items);
    const p = top ? packBySlug(top.slug) : null;
    if (!p) return null;
    const pct = activeSale()?.pctAll ?? 0;
    const addCents = Math.round((pct > 0 ? salePrice(p.fallbackPrice, pct) : p.fallbackPrice) * 100);
    return qCents < stepEndCents && qCents + addCents >= stepEndCents ? { p, addCents } : null;
  }, [megaOn, items, qCents, stepEndCents]);

  const rule = dealByCode(active);
  const lines = useMemo(() => dealLines(items), [items]);
  const declined = isFreeDeclined(cart?.id ?? null, active);
  const ev = useMemo(() => evaluateDeal(rule, lines, declined), [rule, lines, declined]);
  const ship = freeShipState(after);
  const appliedCode = cart?.discountCodes.find((d) => active && d.code.toUpperCase() === active.toUpperCase());
  const applies = !!appliedCode?.applicable && savings > 0;
  const checkoutPrimary = ship.unlocked && !ev.blocking;
  const busy = isLoading || isSyncing;
  const cap = freePriceCap(rule, items);
  const freePool = (rule?.kind === "bxgy" && rule.getScope.tiers.length === 1 && rule.getScope.tiers[0] === 10 ? FREE_10MG : LIVE_FOUR_PACKS).filter(
    (p) => p.fallbackPrice <= cap + 0.001,
  );

  // Where to show "Free": Shopify frees whole units of the cheapest qualifying
  // price, but with identical prices it may put the discount on a PAID line of
  // the same price instead of the one we marked. The money is identical, so
  // free units are counted per unit price and shown on our marked line first,
  // then on other lines of that price. Line totals follow, and still add up to
  // Shopify's total exactly. Percent codes keep Shopify's own line totals and
  // never show "Free" (fix Oct 29: 25% off five of one flavor = 1.25 packs of
  // discount, which read as "Includes 1 free").
  const freeKind = rule?.kind === "bxgy" || rule?.kind === "freeCan";
  const display = useMemo(() => {
    const out = new Map<string, { freeUnits: number; total: number }>();
    if (!freeKind) {
      items.forEach((i) => {
        const total = i.lineTotal ?? Number(i.price.amount) * i.quantity;
        out.set(i.lineId ?? i.variantId, { freeUnits: 0, total: Math.max(0, Math.round(total * 100) / 100) });
      });
      return out;
    }
    const byPrice = new Map<string, CartItem[]>();
    items.forEach((i) => {
      const k = Number(i.price.amount).toFixed(2);
      byPrice.set(k, [...(byPrice.get(k) ?? []), i]);
    });
    byPrice.forEach((group, k) => {
      const unit = Number(k);
      const freeTotal =
        unit > 0 ? group.reduce((n, i) => n + Math.floor(((i.lineDiscount ?? 0) + 0.005) / unit), 0) : 0;
      let left = freeTotal;
      const ordered = [...group].sort((a, b) => Number(!!b.freeFor) - Number(!!a.freeFor));
      ordered.forEach((i) => {
        const id = i.lineId ?? i.variantId;
        const units = Math.min(left, i.quantity);
        left -= units;
        const residual = Math.max(0, (i.lineDiscount ?? 0) - Math.floor(((i.lineDiscount ?? 0) + 0.005) / (unit || 1)) * unit);
        const total = freeTotal > 0 ? (i.quantity - units) * unit - residual : (i.lineTotal ?? unit * i.quantity);
        out.set(id, { freeUnits: units, total: Math.max(0, Math.round(total * 100) / 100) });
      });
    });
    return out;
  }, [items, freeKind]);

  useEffect(() => {
    if (!isOpen) return;
    syncCart();
    setStep("cart");
    setConfirm(null);
  }, [isOpen, syncCart]);

  useEffect(() => setPicked(choice?.preselect ?? null), [choice]);

  const close = useCallback(() => {
    setPickerFor(null);
    dismissMegaToast();
    takeNotices(true);
    window.dispatchEvent(new CustomEvent(WALLET_EVENT));
    closeCart();
  }, [closeCart, dismissMegaToast]);

  // Open/close: scroll lock, Esc, focus trap, focus in on open, focus back on close.
  useEffect(() => {
    if (!isOpen) {
      if (wasOpen.current) triggerRef.current?.focus({ preventScroll: true });
      wasOpen.current = false;
      return;
    }
    const firstOpen = !wasOpen.current;
    wasOpen.current = true;
    const orig = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        // Flavor picker open: Esc closes the picker only.
        if (pickerRef.current) setPickerFor(null);
        else close();
        return;
      }
      if (e.key !== "Tab" || !asideRef.current) return;
      const scope = pickerPanelRef.current ?? asideRef.current;
      const f = Array.from(
        scope.querySelectorAll<HTMLElement>('button:not([disabled]), a[href], input, select, [tabindex]:not([tabindex="-1"])'),
      ).filter((el) => el.offsetParent !== null);
      if (!f.length) return;
      const first = f[0];
      const last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    // Focus only when the drawer OPENS (not when lines change underneath).
    const t = firstOpen
      ? window.setTimeout(() => (primaryRef.current ?? asideRef.current)?.focus({ preventScroll: true }), 320)
      : undefined;
    return () => {
      document.body.style.overflow = orig;
      window.removeEventListener("keydown", onKey);
      if (t) window.clearTimeout(t);
    };
  }, [isOpen, close]);

  // Picker: focus the current pick on open; back to its "Change flavor" link on close.
  const pickerOpener = useRef<HTMLElement | null>(null);
  useEffect(() => {
    if (pickerFor) {
      pickerOpener.current = document.activeElement as HTMLElement | null;
      const t = window.setTimeout(
        () => pickerPanelRef.current?.querySelector<HTMLElement>(".cart-gift-tile.is-current, .cart-gift-tile")?.focus(),
        30,
      );
      return () => window.clearTimeout(t);
    }
    pickerOpener.current?.focus?.({ preventScroll: true });
    pickerOpener.current = null;
  }, [pickerFor]);
  // A gift that leaves the cart closes its picker.
  useEffect(() => {
    if (pickerFor && !items.some((i) => i.lineId === pickerFor)) setPickerFor(null);
  }, [items, pickerFor]);

  const onCheckout = () => {
    if (knownEmail()) {
      checkout();
      return;
    }
    setStep("email");
    window.setTimeout(() => emailRef.current?.focus(), 30);
  };

  const notYou = () => {
    clearIdentityEmail();
    setEmailInput("");
    setStep("email");
    window.setTimeout(() => emailRef.current?.focus(), 30);
  };

  const onEmailSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const value = emailInput.trim().toLowerCase();
    if (!EMAIL_RE.test(value) || value.length > 320) {
      setEmailError("Please enter a valid email address.");
      emailRef.current?.focus();
      return;
    }
    setEmailError("");
    checkout({ email: value });
  };

  // − / Remove that would cost the free pack: ask first (no silent changes).
  const changeQty = (item: CartItem, qty: number) => {
    if (!item.lineId) return;
    if (wouldLoseFree(rule, lines, item.lineId, qty)) {
      setConfirm({ lineId: item.lineId, qty });
      return;
    }
    if (qty <= 0) removeItem(item.lineId);
    else updateQuantity(item.lineId, qty);
  };

  const renderItem = (item: CartItem) => {
    const unit = Number(item.price.amount);
    const d = display.get(item.lineId ?? item.variantId);
    const lineTotal = d?.total ?? item.lineTotal ?? unit * item.quantity;
    const freeUnits = d?.freeUnits ?? 0;
    const isOursFree = !!item.freeFor;
    const asking = confirm && confirm.lineId === item.lineId;
    return (
      <li key={item.lineId ?? item.variantId} className={`cart-item${isOursFree ? " is-free" : ""}`}>
        <div className="cart-item-image">{item.imageUrl && <img src={item.imageUrl} alt={item.productTitle} />}</div>
        <div className="cart-item-body">
          <div className="cart-item-title">{item.productTitle}</div>
          <div className="cart-item-variant">{item.variantTitle}</div>
          <div className="cart-item-price">
            <span className="cart-item-unit">
              {money(unit)} × {item.quantity}
            </span>
            {freeUnits > 0 && (
              <span className="cart-free-badge">{freeUnits === item.quantity ? "Free" : `Includes ${freeUnits} free`}</span>
            )}
          </div>
          {isOursFree ? (
            <label className="cart-free-swap">
              <span className="cart-free-label">Your free 4-pack · pick a flavor</span>
              <select
                value={item.variantId}
                disabled={busy}
                onChange={(e) => item.lineId && swapFreeItem(item.lineId, e.target.value)}
                aria-label="Choose your free 4-pack"
              >
                {freePool.some((p) => p.variantId === item.variantId) ? null : (
                  <option value={item.variantId}>{item.productTitle}</option>
                )}
                {freePool.map((p) => (
                  <option key={p.variantId} value={p.variantId}>
                    {packLabel(p)}
                  </option>
                ))}
              </select>
            </label>
          ) : (
            <div className="cart-item-qty">
              <button type="button" className="cart-qty-btn" onClick={() => changeQty(item, item.quantity - 1)} aria-label="Decrease quantity" disabled={busy}>
                −
              </button>
              <span className="cart-qty-value">{item.quantity}</span>
              <button type="button" className="cart-qty-btn" onClick={() => changeQty(item, item.quantity + 1)} aria-label="Increase quantity" disabled={busy}>
                +
              </button>
            </div>
          )}
          {asking && (
            <div className="cart-confirm" role="alert">
              <p>This also removes your free 4-pack. {confirm.qty <= 0 ? "Remove anyway?" : "Continue?"}</p>
              <div>
                <button
                  type="button"
                  className="cart-confirm-yes"
                  onClick={() => {
                    const c = confirm;
                    setConfirm(null);
                    if (c.qty <= 0) removeItem(c.lineId);
                    else updateQuantity(c.lineId, c.qty);
                  }}
                >
                  {confirm.qty <= 0 ? "Remove" : "Yes, update"}
                </button>
                <button type="button" className="cart-confirm-no" onClick={() => setConfirm(null)}>
                  Keep my deal
                </button>
              </div>
            </div>
          )}
        </div>
        <div className="cart-item-side">
          <span className="cart-item-total">{money(lineTotal)}</span>
          <button
            type="button"
            className="cart-item-remove"
            onClick={() => (isOursFree ? item.lineId && removeItem(item.lineId) : changeQty(item, 0))}
            aria-label={isOursFree ? "Remove free item" : "Remove item"}
            disabled={busy}
          >
            Remove
          </button>
        </div>
      </li>
    );
  };

  const renderGift = (item: CartItem) => {
    const g = giftByVariant(item.variantId);
    const was = item.compareAt ?? (g ? MEGA_GIFT_LIST[g.tier] : null);
    return (
      <li key={item.lineId ?? item.variantId} className="cart-item is-gift">
        <div className="cart-item-image">{item.imageUrl && <img src={item.imageUrl} alt="" />}</div>
        <div className="cart-item-body">
          <div className="cart-item-title">FREE 4-Pack</div>
          <div className="cart-item-variant">{g?.label ?? item.variantTitle}</div>
          {g && item.lineId && (
            <button
              type="button"
              className="cart-gift-change"
              onClick={() => setPickerFor(item.lineId)}
              disabled={busy}
              aria-haspopup="dialog"
            >
              Change flavor
            </button>
          )}
        </div>
        <div className="cart-item-side">
          {was ? <s className="cart-gift-was">{money(was)}</s> : null}
          <span className="cart-gift-free">FREE</span>
        </div>
      </li>
    );
  };

  const pickerLine = pickerFor ? items.find((i) => i.lineId === pickerFor) ?? null : null;
  const giftPicker = pickerLine ? (
    <div className="cart-gift-picker" onClick={() => setPickerFor(null)}>
      <div
        ref={pickerPanelRef}
        className="cart-gift-sheet"
        role="dialog"
        aria-modal="true"
        aria-labelledby="cart-gift-picker-title"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="cart-gift-sheet-head">
          <p id="cart-gift-picker-title" className="cart-gift-sheet-title">
            Pick your FREE 4-pack
          </p>
          <button type="button" className="cart-close" onClick={() => setPickerFor(null)} aria-label="Close flavor picker">
            ×
          </button>
        </div>
        {([60, 30] as const).map((tier) => (
          <div key={tier} className="cart-gift-group">
            <p className="cart-gift-group-title">{tier}mg</p>
            <ul className="cart-gift-grid">
              {MEGA_GIFT_VARIANTS.filter((v) => v.tier === tier).map((v) => {
                const current = v.variantId === pickerLine.variantId;
                return (
                  <li key={v.variantId}>
                    <button
                      type="button"
                      className={`cart-gift-tile${current ? " is-current" : ""}`}
                      aria-pressed={current}
                      disabled={busy}
                      onClick={() => {
                        const id = pickerLine.lineId as string;
                        setPickerFor(null);
                        if (!current) changeGiftFlavor(id, v.variantId);
                      }}
                    >
                      <img src={cardCanSrc(v.slug)} alt="" loading="lazy" />
                      <span className="cart-gift-tile-name">{giftFlavor(v.slug)}</span>
                      {current && <span className="cart-gift-tile-pick">Your pick</span>}
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </div>
    </div>
  ) : null;

  // Mega Sale: its OWN bar under the free-shipping bar (founder, Nov 27:
  // "separate progress bars for free shipping vs. this free gift"). Plum, not
  // gold/green; fills toward the next $100 of 30mg + 60mg after discounts.
  const megaBar = (
    <div className={`cart-gift-meter${earned > 0 ? " has-gift" : ""}`}>
      {giftBurst > 0 && (
        <Fireworks key={giftBurst} className="fw-layer cart-gift-fw" spots={GIFT_FW_SPOTS} colors={GIFT_FW_COLORS} />
      )}
      <p className="cart-ship-text">
        <span aria-hidden="true">🎁 </span>
        {earned > 0 ? (
          <>
            <strong>
              {earned} FREE 4-pack{earned === 1 ? "" : "s"} added
            </strong>{" "}
            · {money((stepEndCents - qCents) / 100)} to your next one
          </>
        ) : (
          <>
            You're <strong>{money((stepEndCents - qCents) / 100)}</strong> away from a FREE 4-pack
          </>
        )}
      </p>
      <div
        className="cart-meter is-gift"
        role="progressbar"
        aria-valuemin={earned * 100}
        aria-valuemax={(earned + 1) * 100}
        aria-valuenow={Math.min(qCents, stepEndCents) / 100}
        aria-label="Progress to your next FREE 4-pack"
      >
        <span style={{ width: `${Math.round(stepFill * 100)}%` }} />
      </div>
    </div>
  );

  const megaNudge = nudgePack ? (
    <div className="cart-upsell cart-mega-nudge" aria-label="Free 4-pack offer">
      <div className="cart-upsell-item">
        <img src={cardCanSrc(nudgePack.p.slug)} alt="" className="cart-upsell-img" loading="lazy" />
        <span className="cart-upsell-name">
          {MEGA_COPY.nudge}
          <span className="cart-upsell-tier">
            {" "}
            · {giftFlavor(nudgePack.p.slug)} {nudgePack.p.tier}mg 4-pack, {money(nudgePack.addCents / 100)}
          </span>
        </span>
        <button
          type="button"
          className="cart-upsell-add"
          disabled={busy}
          onClick={() =>
            addItem(
              {
                variantId: nudgePack.p.variantId,
                productHandle: nudgePack.p.slug,
                productTitle: nudgePack.p.flavor,
                variantTitle: "4 PACK",
                imageUrl: cardCanSrc(nudgePack.p.slug),
                price: { amount: nudgePack.p.fallbackPrice.toFixed(2), currencyCode: "USD" },
                quantity: 1,
                selectedOptions: [{ name: "Pack", value: "4 PACK" }],
              },
              { open: true },
            )
          }
          aria-label={`Add 1 more ${nudgePack.p.flavor} ${nudgePack.p.tier}mg 4-pack and unlock a FREE 4-pack`}
        >
          Add
        </button>
      </div>
    </div>
  ) : null;

  const dealBlock =
    rule && ev.status !== "none" ? (
      ev.status === "complete" ? (
        <p className="cart-deal is-complete">
          <strong>{rule.label} ✓</strong> <span className="cart-deal-code">code {rule.code}</span>
        </p>
      ) : (
        <div className={`cart-deal is-${ev.status}`}>
          <p className="cart-deal-label">
            <strong>{rule.label}</strong> <span className="cart-deal-code">code {rule.code}</span>
          </p>
          {ev.status === "progress" && ev.need > 1 && (
            <div className="cart-meter is-deal" role="progressbar" aria-valuemin={0} aria-valuemax={ev.need} aria-valuenow={Math.min(ev.have, ev.need)} aria-label="Deal progress">
              <span style={{ width: `${Math.round(Math.min(ev.have / ev.need, 1) * 100)}%` }} />
            </div>
          )}
          <p className="cart-deal-msg">{ev.message}</p>
          {ev.status === "progress" && declined && ev.qualifies && rule.kind === "bxgy" && (
            <button type="button" className="cart-deal-add" onClick={restoreFreeItem} disabled={busy}>
              Add my free 4-pack
            </button>
          )}
        </div>
      )
    ) : null;

  // Black Friday Sale card. While the Mega Sale is on it sits UNDER the cart
  // lines (Nov 27 review: on a laptop the bars + card + footer left room for
  // one line), so the shopper sees their items first; otherwise at the top.
  const saleCard = sale ? (
    <div className={`cart-deal cart-sale${savings > 0 ? " is-complete" : ""}`}>
      <p className="cart-sale-title">
        <SaleTitle size="sm">{sale.name}</SaleTitle>
      </p>
      <div className="cart-sale-cards">
        <div className={`cart-sale-card is-all${saleTiers.all ? " is-on" : ""}`}>
          <span className="cart-sale-pct">{sale.pctAll}% off</span>
          {/* Mega Sale (founder, Nov 27): the card says the gift too. */}
          {megaOn && <span className="cart-sale-mega">+ FREE 4-PACK with every $100</span>}
          {/* 60mg + 30mg lockups removed (founder, Nov 27): the site only sells
              30mg + 60mg now, so the card doesn't need to name them. */}
          {saleTiers.all ? (
            <span className="cart-sale-on">✓ In your cart</span>
          ) : (
            <span className="cart-sale-on is-off">{SALE_ALL_LABEL} not in your cart</span>
          )}
        </div>
        {sale.pctTen > 0 && (
        <div className={`cart-sale-card is-ten${saleTiers.ten ? " is-on" : ""}`}>
          <span className="cart-sale-pct">{sale.pctTen}% off</span>
          <span className="cart-sale-lockups" aria-label="10mg">
            <span dangerouslySetInnerHTML={{ __html: render10mgLockup(17, "#FEFBE0") }} />
          </span>
          {saleTiers.ten ? (
            <span className="cart-sale-on">✓ In your cart</span>
          ) : (
            <span className="cart-sale-on is-off">10mg not in your cart</span>
          )}
        </div>
        )}
      </div>
      <p className="cart-sale-note">Applied automatically at checkout.</p>
    </div>
  ) : null;

  const drawer = (
    <>
      {isOpen && (
        <div
          className="cart-overlay"
          onClick={close}
          aria-hidden="true"
          style={{ position: "fixed", inset: 0, background: "rgba(26, 26, 26, 0.45)", zIndex: 9998 }}
        />
      )}
      <aside
        ref={asideRef}
        className={`cart-drawer ${isOpen ? "is-open" : ""}`}
        role="dialog"
        aria-modal="true"
        aria-label="Shopping cart"
        aria-hidden={!isOpen}
        inert={!isOpen}
        tabIndex={-1}
        style={{
          position: "fixed",
          top: 0,
          right: 0,
          width: "100%",
          maxWidth: "420px",
          height: "100dvh",
          transform: isOpen ? "translateX(0)" : "translateX(100%)",
          zIndex: 9999,
          background: "#f7efe0",
        }}
      >
        <header className="cart-header">
          <h2 className="cart-title">Your Cart</h2>
          <button type="button" className="cart-close" onClick={close} aria-label="Close cart">
            ×
          </button>
        </header>

        <div className="cart-scroll" ref={scrollRef}>
          <div className="cart-main" ref={mainRef}>
          {SHOW_SALE_EXTRAS && megaToast && (
            <div className="cart-mega-toast" role="status">
              <p>{megaToast}</p>
              <button type="button" className="cart-mega-toast-x" onClick={dismissMegaToast} aria-label="Dismiss">
                ×
              </button>
            </div>
          )}
          {(notices.length > 0 || choice) && (
            <div className="cart-notices" aria-live="polite">
              {notices.map((n) => (
                <p key={n} className="cart-notice">
                  {n}
                </p>
              ))}
              {choice && (
                <form
                  className="cart-choice"
                  onSubmit={(e) => {
                    e.preventDefault();
                    setActiveCode(picked ?? choice.preselect);
                  }}
                >
                  <p className="cart-choice-title">One deal per order. Which one?</p>
                  {choice.codes.map((c) => (
                    <label key={c} className="cart-choice-opt">
                      <input type="radio" name="cart-deal-choice" value={c} checked={(picked ?? choice.preselect) === c} onChange={() => setPicked(c)} />
                      <span>{dealLabel(c)}</span>
                    </label>
                  ))}
                  <div className="cart-choice-actions">
                    <button type="submit" className="cart-btn is-primary cart-btn-sm">
                      Use this deal
                    </button>
                    <button type="button" className="cart-email-back" onClick={dismissChoice}>
                      Decide later
                    </button>
                  </div>
                </form>
              )}
            </div>
          )}

          {items.length > 0 && (
            <div className="cart-meters" aria-live="polite">
              <div className={`cart-ship${ship.unlocked ? " is-unlocked" : ""}`}>
                <p className="cart-ship-text">
                  {ship.unlocked ? (
                    <strong>Free shipping unlocked ✓</strong>
                  ) : (
                    <>
                      You're <strong>{money(ship.away)}</strong> away from free shipping
                    </>
                  )}
                </p>
                <div
                  className="cart-meter"
                  role="progressbar"
                  aria-valuemin={0}
                  aria-valuemax={FREE_SHIP_LABEL}
                  aria-valuenow={Math.min(after, FREE_SHIP_LABEL)}
                  aria-label="Progress to free shipping"
                >
                  <span style={{ width: `${Math.round(ship.fill * 100)}%` }} />
                </div>
              </div>
              {megaOn && megaBar}
              {dealBlock}
              {SHOW_SALE_EXTRAS && !megaOn && saleCard}
            </div>
          )}

          <div className="cart-body" ref={bodyRef}>
            {items.length === 0 ? (
              <div className="cart-empty">
                <p className="cart-empty-title">Your cart is empty</p>
                <p className="cart-empty-sub">Pick a flavor - start with our seltzers.</p>
                {rule && (
                  <p className="cart-empty-sub">
                    Your deal, <strong>{rule.label}</strong>, is saved and applies automatically.
                  </p>
                )}
                {SHOW_SALE_EXTRAS && sale && (
                  <p className="cart-empty-sub">
                    <strong>
                      {sale.pctAll}% off {SALE_ALL_LABEL}
                      {sale.pctTen > 0 && ` + ${sale.pctTen}% off 10mg`}
                    </strong>{" "}
                    applies automatically.
                  </p>
                )}
                <a href={rule?.boxPath ?? "/products"} className="cart-empty-cta" onClick={close}>
                  {rule?.boxPath ? "Build Your Box" : "Browse Products"}
                </a>
              </div>
            ) : (
              <ul className="cart-items">
                {paidItems.map(renderItem)}
                {giftItems.map(renderGift)}
              </ul>
            )}
            {SHOW_SALE_EXTRAS && megaOn && items.length > 0 && saleCard && <div className="cart-sale-after">{saleCard}</div>}
            {below > 0 && (
              <div className="cart-more">
                <span className="cart-more-fade" aria-hidden="true" />
                <button
                  type="button"
                  className="cart-more-btn"
                  onClick={showMore}
                  aria-label={`Scroll to see ${below} more item${below === 1 ? "" : "s"} in your cart`}
                >
                  {below} more item{below === 1 ? "" : "s"} below
                  <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true" focusable="false">
                    <path d="M2 4.25 6 8.25 10 4.25" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </button>
              </div>
            )}
          </div>
          </div>

          {items.length > 0 && step === "cart" && (
            <footer className="cart-footer">
              <div className="cart-row">
                <span>Subtotal</span>
                <span>{money(before)}</span>
              </div>
              {foreignCode && (
                <div className="cart-row cart-code">
                  <span>
                    Code {foreignCode} is on your cart.
                    {rule && (
                      <>
                        {" "}
                        <button type="button" className="cart-code-remove" onClick={() => useSavedDeal()} disabled={busy}>
                          Use your deal ({rule.label}) instead
                        </button>
                      </>
                    )}
                  </span>
                </div>
              )}
              {!foreignCode && rule && (
                <div className={`cart-row cart-code${applies ? " is-applied" : ""}`}>
                  <span className="cart-code-text">
                    {rule.label} <span className="cart-deal-code">· code {rule.code}</span>
                    {!applies && <span className="cart-code-hint"> · applies when your cart qualifies</span>}
                  </span>
                  {applies && <span>−{money(savings)}</span>}
                </div>
              )}
              {entries.length > 1 && (
                <label className="cart-code-switch">
                  <span>Your deals:</span>
                  <select value={active ?? ""} onChange={(e) => setActiveCode(e.target.value || null)} disabled={busy}>
                    {entries.map((en) => (
                      <option key={en.code} value={en.code}>
                        {dealLabel(en.code)}
                      </option>
                    ))}
                    <option value="">No deal</option>
                  </select>
                </label>
              )}
              {entries.length === 1 && active && (
                <button type="button" className="cart-code-remove" onClick={() => setActiveCode(null)} disabled={busy}>
                  Remove deal
                </button>
              )}
              {entries.length === 1 && !active && (
                <button type="button" className="cart-code-remove" onClick={() => setActiveCode(entries[0].code)} disabled={busy}>
                  Use my deal: {dealLabel(entries[0].code)}
                </button>
              )}
              {sale && (
                <div className={`cart-row cart-code${savings > 0 ? " is-applied" : ""}`}>
                  <span className="cart-code-text">
                    {SHOW_SALE_EXTRAS ? sale.name : `${sale.pctAll}% off`}
                    {savings === 0 && <span className="cart-code-hint"> · applies to 30mg + 60mg drinks automatically</span>}
                  </span>
                  {savings > 0 && <span>−{money(savings)}</span>}
                </div>
              )}
              {!SHOW_SALE_EXTRAS
                ? null
                : megaOn
                ? megaNudge
                : sale && <CartSaleUpsell sale={sale} items={items} busy={busy} onAdd={(it) => addItem(it, { open: true })} />}
              <div className="cart-total">
                <span>Total</span>
                <span className="cart-total-amount">
                  {money(after)} {currency}
                </span>
              </div>

              <div className={`cart-actions${checkoutPrimary ? " checkout-first" : ""}`}>
                <button
                  ref={checkoutPrimary ? undefined : primaryRef}
                  type="button"
                  className={`cart-btn ${checkoutPrimary ? "is-secondary" : "is-primary"}`}
                  onClick={close}
                >
                  Continue Shopping
                </button>
                <button
                  ref={checkoutPrimary ? primaryRef : undefined}
                  type="button"
                  className={`cart-btn ${checkoutPrimary ? "is-primary" : "is-secondary"}`}
                  onClick={onCheckout}
                  disabled={busy || isCheckingOut}
                >
                  {isCheckingOut ? "Opening checkout…" : busy ? "Updating…" : "Checkout"}
                </button>
              </div>
              {email && (
                <p className="cart-identity">
                  <span className="cart-identity-label">Checking out as</span>
                  <strong className="cart-identity-email">{email}</strong>
                  <button type="button" className="cart-code-remove" onClick={notYou}>
                    Not you?
                  </button>
                </p>
              )}
              {storeError && <p className="cart-error">{storeError}</p>}
              <p className="cart-footer-note">
                {ship.unlocked ? "Free shipping · taxes calculated at checkout." : "Shipping & taxes calculated at checkout."}
              </p>
            </footer>
          )}

          {items.length > 0 && step === "email" && (
            <footer className="cart-footer">
              <form className="cart-email" onSubmit={onEmailSubmit} noValidate>
                <label className="cart-field">
                  <span className="cart-email-title">Your email for order updates</span>
                  <input
                    ref={emailRef}
                    type="email"
                    autoComplete="email"
                    inputMode="email"
                    value={emailInput}
                    onChange={(e) => setEmailInput(e.target.value)}
                    placeholder="you@email.com"
                    required
                  />
                </label>
                {emailError && <p className="cart-error">{emailError}</p>}
                {storeError && <p className="cart-error">{storeError}</p>}
                <button type="submit" className="cart-btn is-primary" disabled={isCheckingOut || busy}>
                  {isCheckingOut ? "Opening checkout…" : "Continue to Checkout"}
                </button>
                <button type="button" className="cart-email-back" onClick={() => setStep("cart")}>
                  Back to cart
                </button>
                <p className="cart-footer-note">We'll fill this in at checkout so you don't type it twice.</p>
              </form>
            </footer>
          )}
        </div>
        {giftPicker}
      </aside>
    </>
  );

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        className="cart-trigger"
        onClick={openCart}
        aria-label={`Open cart, ${totalItems} item${totalItems === 1 ? "" : "s"}`}
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <circle cx="9" cy="21" r="1" />
          <circle cx="20" cy="21" r="1" />
          <path d="M1 1h4l2.7 13.4a2 2 0 0 0 2 1.6h9.7a2 2 0 0 0 2-1.6L23 6H6" />
        </svg>
        {totalItems > 0 && <span className="cart-trigger-badge">{totalItems}</span>}
      </button>
      {mounted && createPortal(drawer, document.body)}
    </>
  );
}
