<div align="center">

# 💎 Pricing Plans

**A polished, single-page reseller pricing site — tiers, a live profit calculator, and a real market comparison, all in plain HTML/CSS/JS.**

No build step. No framework. No `node_modules` the size of a small moon. Just open it and go.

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

## 🎬 A look around

Here's the whole thing in motion — modelling a Gold license in the calculator, watching profit and margin move as the sliders slide, then flipping the theme:

<p align="center">
  <img src="assets/demo.gif" alt="Pricing Plans walkthrough — modelling a reseller license in the live profit calculator, then toggling the light theme." width="100%" />
</p>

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
- **Four reseller tiers** — Silver → Gold → Platinum → Enterprise, with "Most popular" highlighting and per-tier profit potential.
- **Market comparison table** — public list prices from seven well-known prep providers, so you can price with context. (Horizontal-scrolls gracefully on small screens.)
- **Light / dark theme** — one toggle, remembered across visits via `localStorage`, and it respects your system preference on first load.
- **Genuinely responsive** — reflows cleanly from a 1440px desktop down to a 390px phone.
- **One source of truth** — all pricing lives in `data.js`; the cards, calculator, and table all read from it. Change a number in one place, the whole page follows.
- **Zero dependencies** — no framework, no bundler, no CDN calls. It's just a handful of files and some markup.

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

## 🛠️ Making it yours

All the numbers live in **`data.js`** — no HTML surgery required.

- **Change tiers / prices** → edit the `RESELLER_PLANS` array. Each plan has a `name`, `seats`, `price`, `suggestedCharge`, and a `features` list. Set `featured: true` on the one you want to spotlight.
- **Update the market table** → edit the `MARKET_ROWS` array.
- **Restyle it** → the whole look is driven by CSS custom properties at the top of `styles.css` (`--accent`, `--bg`, `--surface`, …). Swap the gold accent for your brand color and the entire page reskins.

```
Pricing-plans/
├── index.html       # markup + structure
├── styles.css       # all styling + theming (CSS variables)
├── data.js          # the single source of truth for every number
├── script.js        # rendering + the profit calculator
├── Sat-pricing.md   # the original pricing notes this grew from
├── assets/          # demo GIF + hero still
└── docs/media/      # screenshots
```

---

## 🌐 Live demo

**Deploying soon** — this is a fully static site, so it'll go live on Pages shortly. Until then, `git clone` + the one-liner above gets you the full experience in about ten seconds.

---

## 📄 A note on the market data

The "what the big names charge" table lists **public list prices** gathered purely for comparison. Those companies aren't affiliated with this project, and their prices change over time — treat the numbers as a snapshot, not gospel.

---

<div align="center">

Built by **Waleed Ajmal** · because a pricing table deserves to be more than a pricing table.

</div>
