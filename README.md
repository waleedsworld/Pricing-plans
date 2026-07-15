<div align="center">

# 💎 Pricing Plans

**A polished, single-page reseller pricing site — tiers, a live profit calculator, and a real market comparison, all in plain HTML/CSS/JS.**

No build step. No framework. No `node_modules` the size of a small moon. Just open it and go.

<p>
  <img alt="No build step" src="https://img.shields.io/badge/build-none%20required-2ea44f" />
  <img alt="Zero dependencies" src="https://img.shields.io/badge/dependencies-0-blue" />
  <img alt="Vanilla JS" src="https://img.shields.io/badge/vanilla-HTML%20%C2%B7%20CSS%20%C2%B7%20JS-f7df1e" />
  <img alt="Light and dark theme" src="https://img.shields.io/badge/theme-light%20%2F%20dark-8957e5" />
  <img alt="License MIT" src="https://img.shields.io/badge/license-MIT-black" />
</p>

</div>

<p align="center">
  <img src="docs/media/hero-dark.png" alt="Pricing Plans hero — 'Sell world-class SAT prep. Keep world-class margins.'" width="100%" />
</p>

---

## ✨ What is this?

This started life as a lonely little markdown table of reseller prices. It grew up.

**Pricing Plans** is a clean, responsive one-pager for a software reseller program (built around SAT-prep tutoring software, but the pattern fits any white-label product). It answers the three questions every reseller actually has:

1. **What are the tiers?** — Silver, Gold, Platinum, Enterprise, laid out as proper pricing cards.
2. **What do I actually take home?** — a live profit calculator: pick a license, drag the sliders, watch your margin move.
3. **Am I priced sanely?** — a side-by-side table of what the big prep names charge for comparable packages.

It's fully static, so it deploys anywhere that can serve a folder — GitHub Pages, Cloudflare Pages, Netlify, or the trusty `python -m http.server`.

---

## 🎬 See it move

<p align="center">
  <img src="assets/demo.gif" alt="Animated walkthrough: hero → plan cards → 'Model this tier' → dragging the calculator sliders" width="100%" />
</p>

> **Recording not committed yet.** Drop a short screen capture at `assets/demo.gif` and it lights up here — see [`assets/README.md`](assets/README.md) for the recommended length and settings. Static screenshots below in the meantime.

| Reseller tiers | Profit calculator |
| :---: | :---: |
| ![Plans grid](docs/media/plans-dark.png) | ![Calculator](docs/media/calculator-dark.png) |

| Light theme (full page) | Mobile |
| :---: | :---: |
| ![Light full page](docs/media/full-light.png) | <img src="docs/media/mobile-dark.png" alt="Mobile view" width="260" /> |

---

## 🧮 The good stuff (features)

- **Live profit calculator** — choose a tier, set your seat count and price-per-seat, and the readout updates instantly: revenue, license cost, profit, and margin. It even warns you when you're **under water** and tells you the break-even price per seat.
- **Smart deep-links** — click "Model this tier" on any plan card and the calculator jumps to that license, pre-loaded with a sensible starting price.
- **Shareable scenarios** — hit **Copy shareable link** and the calculator's exact state (tier, seats, price-per-seat) is encoded into the URL. Send it to a partner and the page reopens on the identical numbers.
- **Sortable market table** — click any column heading to sort providers by name, plan, or price (ranged prices sort on their low end); click again to reverse.
- **Four reseller tiers** — Silver → Gold → Platinum → Enterprise, with "Most popular" highlighting and per-tier profit potential.
- **Market comparison table** — public list prices from seven well-known prep providers, so you can price with context. (Horizontal-scrolls gracefully on small screens.)
- **Light / dark theme** — one toggle, remembered across visits via `localStorage`, and it respects your system preference on first load.
- **Genuinely responsive** — reflows cleanly from a 1440px desktop down to a 390px phone.
- **One source of truth** — all pricing lives in `data.js`; the cards, calculator, and table all read from it. Change a number in one place, the whole page follows.
- **Built-in A/B testing** — a tiny, dependency-free harness (`ab.js`) does sticky per-visitor variant assignment and fires conversion events. The hero CTA copy ships as a live experiment out of the box.
- **Zero dependencies** — no framework, no bundler, no CDN calls. It's just a handful of files and some markup.

---

## 🧪 A/B testing

`ab.js` is a self-contained experimentation layer under `window.AB` — no libraries, no network calls. Each visitor gets a stable id in `localStorage`, and assignments are **deterministic**: the same visitor id + experiment always hashes to the same variant, so a returning visitor keeps their bucket across reloads.

```js
// Sticky-assign a visitor to a variant (even split, or pass weights):
const v = AB.assign("hero_cta", ["control", "compare"]);   // -> "control" | "compare"
AB.assign("price_layout", ["a", "b"], [9, 1]);             // 90/10 weighted split

// Read it back anywhere:
AB.variant("hero_cta");
AB.isVariant("hero_cta", "compare");

// Fire a conversion / interaction event:
AB.track("cta_click", { where: "hero" });

// Observe events (wire this to your analytics of choice):
AB.onTrack((evt) => console.log(evt.name, evt.experiments, evt.props));
// …or subscribe via the DOM:
window.addEventListener("ab:track", (e) => sendSomewhere(e.detail));
```

Every tracked event carries the visitor id and their full experiment assignments, so any downstream sink can attribute conversions to variants. The page already ships one live experiment — the hero call-to-action copy — plus `page_view` and `plan_cta_click` events. Handy debug helpers: `AB.events()`, `AB.override(exp, variant)`, and `AB.reset()`.

---

## 🚀 Run it locally (beginner-friendly, copy-paste ready)

You don't need Node, npm, or any build tools. If you can open a terminal, you're good.

### Prerequisites

- Any modern web browser (Chrome, Firefox, Safari, Edge).
- **Optional:** Python 3 (it ships on macOS and most Linux) *or* Node.js — only needed to run a tiny local web server. Check with:

  ```bash
  python3 --version   # or:  node --version
  ```

### Option A — the absolute simplest

Just double-click `index.html`. It opens in your browser. Done. 🎉

> The calculator, theme toggle, and everything else work straight from the filesystem.

### Option B — with a local server (recommended)

Serving over `http://` is a touch closer to production. Pick whichever you have.

```bash
# 1. Grab the code
git clone https://github.com/waleedsworld/Pricing-plans.git
cd Pricing-plans

# 2a. If you have Python 3:
python3 -m http.server 5403

# 2b. …or if you prefer Node:
npx serve -l 5403
```

Then open **http://localhost:5403** in your browser. That's it — no install, no config, no waiting for a spinner.

---

## 🕹️ Using it

- **Compare tiers** — scroll to *Reseller plans*. The Gold card is flagged **Most popular**; Enterprise is a "contact us" tier with custom seats.
- **Model a deal** — hit **Model this tier** on any card (or scroll to *Profit calculator*). Pick a license, drag **Seats you sell** and **You charge per seat**, and read off revenue, license cost, profit, and margin live. The seat slider auto-caps at the license's seat limit, and if the numbers go red the app tells you the exact break-even price per seat.
- **Sanity-check your price** — the *Market pricing* table shows public list prices for comparable 1:1 SAT packages so you're not pricing in a vacuum.
- **Flip the theme** — the ☾ / ☀ button top-right toggles light/dark and remembers your choice on the next visit.

---

## 🏗️ Architecture

Deliberately boring in the best way: four files, no build, one direction of data flow.

```
Pricing-plans/
├── index.html       # markup + structure (empty mount points the script fills)
├── styles.css       # all styling + theming (CSS custom properties)
├── data.js          # the single source of truth for every number
├── ab.js            # dependency-free A/B testing harness (window.AB)
├── script.js        # rendering + the profit calculator (one IIFE, no globals leaked)
├── assets/          # animated demo.gif lives here
├── docs/media/      # screenshots used in this README
├── Sat-pricing.md   # the original pricing notes this grew from
└── LICENSE          # MIT
```

**How a number becomes pixels:**

```
data.js                 script.js                       index.html
────────                ─────────                       ──────────
RESELLER_PLANS  ─┐
                 ├─►  render plan cards        ─────►  #planGrid
                 ├─►  populate calc <select>   ─────►  #calcPlan
                 └─►  compute profit / margin  ─────►  #outProfit · #marginFill · #calcNote
MARKET_ROWS      ────►  render table rows      ─────►  #marketTable tbody
```

- **`data.js`** exposes two plain arrays — `RESELLER_PLANS` and `MARKET_ROWS` — as script globals. It holds *only* data, no behaviour.
- **`script.js`** runs inside a single IIFE (`"use strict"`), so it leaks nothing to `window`. On load it renders the cards and table from those arrays, wires up the theme toggle, and drives the calculator (`render()` recomputes on every slider `input` and `<select> change`). Deep-links work by matching a card's `data-plan` id back to the plan.
- **`styles.css`** does the theming with CSS custom properties (`--accent`, `--bg`, `--surface`, …) scoped under `[data-theme]`; the toggle just flips that attribute on `<html>`.
- **`index.html`** ships the static shell with empty containers (`#planGrid`, `#marketTable tbody`, the calculator controls) that the script populates.

No bundler, no transpile step, no runtime dependency graph — the browser loads `data.js` then `script.js` and you're done.

---

## 🛠️ Making it yours

All the numbers live in **`data.js`** — no HTML surgery required.

- **Change tiers / prices** → edit the `RESELLER_PLANS` array. Each plan has a `name`, `seats`, `price`, `suggestedCharge`, and a `features` list. Set `featured: true` on the one you want to spotlight. Use `null` for `seats`/`price` to make a "contact us" tier (like Enterprise).
- **Update the market table** → edit the `MARKET_ROWS` array.
- **Restyle it** → the whole look is driven by CSS custom properties at the top of `styles.css` (`--accent`, `--bg`, `--surface`, …). Swap the gold accent for your brand color and the entire page reskins.

---

## 🌐 Live demo

**Deploying soon** — this is a fully static site, so it'll go live on Pages shortly. Until then, `git clone` + the one-liner above gets you the full experience in about ten seconds.

---

## 📄 A note on the market data

The "what the big names charge" table lists **public list prices** gathered purely for comparison. Those companies aren't affiliated with this project, and their prices change over time — treat the numbers as a snapshot, not gospel.

---

## 📝 License

Released under the [MIT License](LICENSE). Use it, fork it, reskin it, ship it.

---

<div align="center">

Built by **Waleed Ajmal** · because a pricing table deserves to be more than a pricing table.

</div>
