// New Lines "Products" page: srbev.com TEST page (founder, Dec 8 2026).
// /neverpull/newlines: the 12 Energy / Tea / Kava drinks, then Merchandise
// (shirts, hoodies). Renamed from "More to Sip" (Dec 8). Hidden:
// noindex here and site-wide, linked only from the Test Hub
// (/neverpull/spin-test, "Products"). No announcement bar or Spin & Save
// (__root.tsx, isNewLinePath). See lib/newLines.ts.
import { createFileRoute } from "@tanstack/react-router";
import { NewLineHeader } from "../components/newlines/NewLineHeader";
import { NewLineFooter } from "../components/newlines/NewLineFooter";
import { NewLinesPicker } from "../components/newlines/NewLinesPicker";

export const Route = createFileRoute("/neverpull/newlines")({
  component: NewLinesPickerPage,
  head: () => ({
    meta: [
      { title: "Products · Energy, Tea, Kava & Merch (neverpull)" },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
});

function NewLinesPickerPage() {
  return (
    <div className="nl-pick">
      <NewLineHeader />
      <main>
        <NewLinesPicker />
      </main>
      <NewLineFooter />
    </div>
  );
}
