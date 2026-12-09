#!/usr/bin/env node
// scope-legacy-css.cjs — srbev.com store port (Dec 2026).
//
// The production build merges every page's CSS into one stylesheet. srbev.com
// now carries two versions of some files: the main site's (public pages) and
// the lander's (src/legacy/, the hidden /neverpull pages). Without scoping,
// the two versions would mix. This script gives each version a zero-
// specificity scope so it only applies on its own pages:
//   main version   → :where(html:not(.lander-legacy)) <selector>
//   legacy version → :where(html.lander-legacy) <selector>
// (__root.tsx sets class="lander-legacy" on <html> for /neverpull pages.)
// Legacy @keyframes are renamed <name>--lg so they can't override the main
// ones. Selectors keep their original specificity, so nothing else changes.
//
// Run from the repo root:  PC=<path to postcss> node scripts/scope-legacy-css.cjs
// It is idempotent: already-scoped rules are left alone.
const fs = require("fs");
const path = require("path");
const postcss = require(process.env.PC || "postcss");

const FILES = [
  "routes/about.css",
  "routes/contact.css",
  "routes/faq.css",
  "routes/find.css",
  "routes/home.css",
  "routes/products.css",
  "routes/products_.$slug.css",
  "routes/review.css",
  "components/CartDrawer.css",
  "components/SpinWheel.css",
];
const MAIN = ":where(html:not(.lander-legacy))";
const LEGACY = ":where(html.lander-legacy)";

// Keyframe names defined in any legacy file (renamed in all of them, so a
// rule in one file that uses a keyframe from another still finds it).
const LEGACY_KF = new Set();
for (const f of FILES) {
  postcss.parse(fs.readFileSync(path.join("src", "legacy", f), "utf8")).walkAtRules(/keyframes$/i, (at) => {
    LEGACY_KF.add(at.params.replace(/--lg$/, ""));
  });
}

function scope(file, prefix, renameKeyframes) {
  const css = fs.readFileSync(file, "utf8");
  const root = postcss.parse(css);
  const names = renameKeyframes ? LEGACY_KF : new Set();
  if (renameKeyframes) {
    root.walkAtRules(/keyframes$/i, (at) => {
      if (!at.params.endsWith("--lg")) at.params = `${at.params}--lg`;
    });
  }
  root.walkRules((rule) => {
    const parent = rule.parent;
    if (parent && parent.type === "atrule" && /keyframes$/i.test(parent.name)) return;
    rule.selectors = rule.selectors.map((s) => (s.startsWith(":where(html") ? s : `${prefix} ${s}`));
  });
  if (names.size) {
    root.walkDecls(/^(-webkit-)?animation(-name)?$/i, (d) => {
      d.value = d.value
        .split(",")
        .map((part) =>
          part
            .trim()
            .split(/\s+/)
            .map((tok) => (names.has(tok) ? `${tok}--lg` : tok))
            .join(" "),
        )
        .join(", ");
    });
  }
  fs.writeFileSync(file, root.toString());
  return names.size;
}

// Lander-only stylesheets used by the hidden pages that animate with a
// keyframe defined in a legacy file: point them at the renamed keyframe.
const REF_ONLY = ["components/SpinWheelV2.css", "routes/index.css"];
function renameRefs(file) {
  const root = postcss.parse(fs.readFileSync(file, "utf8"));
  root.walkDecls(/^(-webkit-)?animation(-name)?$/i, (d) => {
    d.value = d.value
      .split(",")
      .map((part) => part.trim().split(/\s+/).map((tok) => (LEGACY_KF.has(tok) ? `${tok}--lg` : tok)).join(" "))
      .join(", ");
  });
  fs.writeFileSync(file, root.toString());
}
for (const f of REF_ONLY) renameRefs(path.join("src", f));

for (const f of FILES) {
  const k = scope(path.join("src", f), MAIN, false);
  const l = scope(path.join("src", "legacy", f), LEGACY, true);
  console.log(`${f}: scoped (legacy keyframes renamed: ${l})`);
}
