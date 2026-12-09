// EMAIL POPUP (founder, Dec 7 2026): "The pop up can go back to just the age
// gate plus a simple email collection. Stay in the know with Sunrise (enter
// email) kind of thing." Replaces the sale popup (SalePopup.tsx, kept for
// rollback) and Spin & Save in routes/__root.tsx.
//
// Card: SUNRISE wordmark · STAY IN THE KNOW · email field · Subscribe.
// Sign-up is the footer's exact flow (SiteFooter.tsx): the Supabase gate
// (/api/public/newsletter) decides success; HubSpot + Klaviyo
// (newsletter-hubspot / newsletter-klaviyo) fire alongside, not awaited, so
// the visitor gets the same Welcome flow as a footer sign-up. form/source
// "popup" tells the two apart.
//
// Same timing and rules as the sale popup: once per visit, after the 21+
// gate, on the first of a 6s timer or desktop exit intent. Never shown to
// email visitors, on review pages, Free Can pages or Build Your Box pages.
// X, ESC and the backdrop all close it.

import { useCallback, useEffect, useRef, useState } from "react";
import { isEmailVisitor, readUtms } from "../lib/utms";
import { setIdentityEmail } from "../lib/identity";
import { renderWordmark } from "../lib/sunrise-components";
import { THC_OFF } from "../lib/productsOff";
import "./SalePopup.css";
import "./EmailPopup.css";

const SEEN_KEY = "sunrise:email-popup-seen";
const AGE_KEY = "sunrise:age-verified";
const FALLBACK_MS = 6000;
const EXIT_GUARD_MS = 2000;

const onNoPopupPath = () =>
  /^\/(submitreview|reviewsubmit|tryfreecan|webfreecan|freecan)\/?$/.test(
    window.location.pathname,
  ) || /^\/box\//.test(window.location.pathname);

export function EmailPopup() {
  const [open, setOpen] = useState(false);
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "submitting" | "success" | "error">("idle");
  const [statusMsg, setStatusMsg] = useState("");
  const wmRef = useRef<HTMLDivElement>(null);

  const close = useCallback(() => {
    try {
      sessionStorage.setItem(SEEN_KEY, "true");
    } catch {
      /* private mode */
    }
    setOpen(false);
  }, []);

  useEffect(() => {
    let armed = false;
    let done = false;
    let armedAt = 0;
    const timers: number[] = [];
    const eligible = () => {
      if (onNoPopupPath()) return false;
      try {
        if (sessionStorage.getItem(SEEN_KEY) === "true") return false;
        // No THC (lib/productsOff.ts): no age gate to wait for.
        if (!THC_OFF && sessionStorage.getItem(AGE_KEY) !== "true") return false;
        if (isEmailVisitor()) return false;
      } catch {
        return false;
      }
      return true;
    };
    const cleanup = () => {
      document.removeEventListener("mouseout", onMouseOut);
      timers.forEach((t) => clearTimeout(t));
    };
    const reveal = () => {
      if (done || onNoPopupPath()) return;
      done = true;
      cleanup();
      setOpen(true);
    };
    function onMouseOut(e: MouseEvent) {
      if (Date.now() - armedAt < EXIT_GUARD_MS || e.relatedTarget) return;
      if ((e.clientY ?? 1) <= 0) reveal();
    }
    const arm = () => {
      if (armed || done || !eligible()) return;
      armed = true;
      armedAt = Date.now();
      document.addEventListener("mouseout", onMouseOut);
      timers.push(window.setTimeout(reveal, FALLBACK_MS));
    };
    arm();
    window.addEventListener("sunrise:age-verified", arm);
    return () => {
      cleanup();
      window.removeEventListener("sunrise:age-verified", arm);
    };
  }, []);

  // Scroll lock + ESC while open; wordmark like the age gate.
  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();
    window.addEventListener("keydown", onKey);
    const small = window.matchMedia("(max-width: 520px)").matches;
    if (wmRef.current) wmRef.current.innerHTML = renderWordmark(small ? 26 : 30);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [open, close]);

  const subscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (status === "submitting") return;
    setStatus("submitting");
    setStatusMsg("");
    try {
      const res = await fetch("/api/public/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, source: "popup" }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setStatus("error");
        setStatusMsg(data?.error || "Something went wrong. Please try again.");
        return;
      }
      fetch("/api/public/newsletter-hubspot", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, ...readUtms() }),
      }).catch(() => {});
      fetch("/api/public/newsletter-klaviyo", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email,
          ...readUtms(),
          form: "popup",
          page: `${location.host.replace(/^www\./, "")}${location.pathname}`,
        }),
      }).catch(() => {});
      setIdentityEmail(email);
      setStatus("success");
      setStatusMsg("Cheers! You’re on the list. ☀️");
      setEmail("");
      try {
        sessionStorage.setItem(SEEN_KEY, "true");
      } catch {
        /* private mode */
      }
    } catch {
      setStatus("error");
      setStatusMsg("Network error. Please try again.");
    }
  };

  if (!open) return null;
  return (
    <div className="sale-pop email-pop" role="dialog" aria-modal="true" aria-labelledby="email-pop-title">
      <div className="sale-pop-backdrop" onClick={close} aria-hidden="true" />
      <div className="sale-pop-card email-pop-card">
        <button type="button" className="sale-pop-close" onClick={close} aria-label="Close">
          ×
        </button>
        <div className="sale-pop-wordmark" ref={wmRef} aria-hidden="true" />
        <h2 id="email-pop-title" className="email-pop-title">Stay in the know</h2>
        {status === "success" ? (
          <>
            <p className="email-pop-success" role="status" aria-live="polite">
              {statusMsg}
            </p>
            <button type="button" className="sale-pop-cta email-pop-done" onClick={close}>
              Keep browsing
            </button>
          </>
        ) : (
          <form className="email-pop-form" onSubmit={subscribe}>
            <input
              type="email"
              className="email-pop-input"
              placeholder="Email address"
              aria-label="Email address"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={status === "submitting"}
            />
            <button type="submit" className="sale-pop-cta email-pop-btn" disabled={status === "submitting"}>
              {status === "submitting" ? "…" : "Subscribe"}
            </button>
            {status === "error" && (
              <p className="email-pop-error" role="alert">
                {statusMsg}
              </p>
            )}
          </form>
        )}
      </div>
    </div>
  );
}
