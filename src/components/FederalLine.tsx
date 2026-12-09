// FEDERAL LINE (founder, Dec 7 2026): "Just want a simple FEDERAL HEMP RULES
// CHANGE / DECEMBER 11, 2026." Gold eyebrow + red date pill. Home: right under
// the hero, above Infused Seltzers. /products (founder, Dec 7: "match home
// page"): right under the page hero, above the tier switcher. Change the date
// here only.
import "./FederalLine.css";

export function FederalLine({ className = "" }: { className?: string }) {
  return (
    <section className={`home-fed ${className}`.trim()}>
      <div className="container">
        <h2 className="sr-only">Federal hemp rules change December 11, 2026.</h2>
        <p className="home-fed-eyebrow" aria-hidden="true">Federal hemp rules change</p>
        <p className="home-fed-pill" aria-hidden="true">DECEMBER 11, 2026</p>
      </div>
    </section>
  );
}
