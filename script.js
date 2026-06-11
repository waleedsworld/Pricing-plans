/* Pricing Plans — interactive layer.
   Renders the plan cards + market table from data.js and drives the
   profit calculator. No frameworks, no build step. */

(function () {
  "use strict";

  const money = (n) =>
    n == null ? "—" : "$" + Math.round(n).toLocaleString("en-US");

  /* ---------- Theme toggle (persisted) ---------- */
  const root = document.documentElement;
  const toggle = document.getElementById("themeToggle");
  const icon = toggle.querySelector(".theme-icon");
  const themeColorMeta = document.querySelector('meta[name="theme-color"]');
  const THEME_COLORS = { dark: "#0b0f1a", light: "#f6f7fb" };

  const applyTheme = (t) => {
    root.setAttribute("data-theme", t);
    icon.textContent = t === "dark" ? "☾" : "☀";
    // Reflect state for assistive tech (pressed = dark theme active).
    toggle.setAttribute("aria-pressed", String(t === "dark"));
    toggle.setAttribute("aria-label", t === "dark" ? "Switch to light theme" : "Switch to dark theme");
    if (themeColorMeta) themeColorMeta.setAttribute("content", THEME_COLORS[t] || THEME_COLORS.dark);
  };
  const saved = localStorage.getItem("pp-theme");
  applyTheme(saved || (window.matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark"));
  toggle.addEventListener("click", () => {
    const next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
    localStorage.setItem("pp-theme", next);
    applyTheme(next);
  });

  /* ---------- Plan cards ---------- */
  const grid = document.getElementById("planGrid");
  const plans = (typeof RESELLER_PLANS !== "undefined" && Array.isArray(RESELLER_PLANS)) ? RESELLER_PLANS : [];
  if (!plans.length) {
    grid.innerHTML = '<p class="empty-state">No reseller plans are available right now. Please check back soon.</p>';
  } else {
  grid.innerHTML = plans.map((p) => {
    const priceHtml = p.price == null
      ? '<span class="plan-price-custom">Contact us</span>'
      : `<span class="plan-price">${money(p.price)}</span><span class="plan-per">one-time license</span>`;
    const seatsHtml = p.seats == null ? "Custom seats" : `Up to ${p.seats} users`;
    return `
      <article class="plan-card${p.featured ? " is-featured" : ""}">
        ${p.featured ? '<span class="plan-badge">Most popular</span>' : ""}
        <header class="plan-card-head">
          <h3>${p.name}</h3>
          <p class="plan-tagline">${p.tagline}</p>
        </header>
        <div class="plan-price-block">${priceHtml}</div>
        <p class="plan-seats">${seatsHtml}</p>
        <ul class="plan-features">
          ${p.features.map((f) => `<li>${f}</li>`).join("")}
        </ul>
        <a class="btn ${p.featured ? "btn-primary" : "btn-outline"} plan-cta" href="#calculator" data-plan="${p.id}">
          ${p.price == null ? "Talk to us" : "Model this tier"}
        </a>
      </article>`;
  }).join("");
  }

  /* ---------- Market table ---------- */
  const tbody = document.querySelector("#marketTable tbody");
  const rows = (typeof MARKET_ROWS !== "undefined" && Array.isArray(MARKET_ROWS)) ? MARKET_ROWS : [];
  tbody.innerHTML = rows.length
    ? rows.map((r) => `
    <tr>
      <th scope="row">${r.provider}</th>
      <td>${r.plan}</td>
      <td class="cell-features">${r.features}</td>
      <td class="num">${r.price}</td>
    </tr>`).join("")
    : '<tr><td colspan="4" class="empty-state">No market comparison data available.</td></tr>';

  /* ---------- Profit calculator ---------- */
  const selPlan = document.getElementById("calcPlan");
  const seats = document.getElementById("calcSeats");
  const charge = document.getElementById("calcCharge");
  const seatOut = document.getElementById("seatOut");
  const chargeOut = document.getElementById("chargeOut");
  const seatCap = document.getElementById("seatCap");
  const outCost = document.getElementById("outCost");
  const outRevenue = document.getElementById("outRevenue");
  const outSeats2 = document.getElementById("outSeats2");
  const outProfit = document.getElementById("outProfit");
  const outMargin = document.getElementById("outMargin");
  const marginFill = document.getElementById("marginFill");
  const calcNote = document.getElementById("calcNote");

  // Only calculable (non-enterprise) plans go in the selector.
  const calcPlans = plans.filter((p) => p.price != null);
  selPlan.innerHTML = calcPlans
    .map((p) => `<option value="${p.id}">${p.name} — ${money(p.price)} / up to ${p.seats} seats</option>`)
    .join("");

  const planById = (id) => calcPlans.find((p) => p.id === id);

  function syncSeatBounds(plan) {
    seats.max = plan.seats;
    if (+seats.value > plan.seats) seats.value = plan.seats;
    seatCap.textContent = `License covers up to ${plan.seats} seats`;
  }

  function render() {
    const plan = planById(selPlan.value);
    syncSeatBounds(plan);

    const nSeats = +seats.value;
    const perSeat = +charge.value;
    const revenue = nSeats * perSeat;
    const profit = revenue - plan.price;
    const margin = revenue > 0 ? (profit / revenue) * 100 : 0;

    seatOut.textContent = nSeats;
    chargeOut.textContent = money(perSeat);
    seats.setAttribute("aria-valuetext", `${nSeats} seat${nSeats > 1 ? "s" : ""}`);
    charge.setAttribute("aria-valuetext", `${money(perSeat)} per seat`);
    outCost.textContent = money(plan.price);
    outRevenue.textContent = money(revenue);
    outSeats2.textContent = nSeats;
    outProfit.textContent = money(profit);
    outProfit.classList.toggle("is-negative", profit < 0);

    const shownMargin = Math.max(0, Math.min(100, margin));
    marginFill.style.width = shownMargin + "%";
    marginFill.classList.toggle("is-loss", profit < 0);
    outMargin.textContent = profit < 0
      ? `Under water — raise your price`
      : `${Math.round(margin)}% margin`;

    if (profit < 0) {
      const breakeven = Math.ceil(plan.price / nSeats);
      calcNote.hidden = false;
      calcNote.textContent = `At ${nSeats} seat${nSeats > 1 ? "s" : ""} you'd need to charge about ${money(breakeven)}/seat just to break even.`;
    } else {
      calcNote.hidden = true;
    }
  }

  selPlan.addEventListener("change", () => {
    const plan = planById(selPlan.value);
    charge.value = plan.suggestedCharge; // sensible starting point per tier
    render();
  });
  [seats, charge].forEach((el) => el.addEventListener("input", render));

  // Deep-link from a plan card into the calculator with that tier selected.
  grid.addEventListener("click", (e) => {
    const link = e.target.closest("[data-plan]");
    if (!link) return;
    const plan = planById(link.dataset.plan);
    if (!plan) return; // enterprise -> just scrolls
    selPlan.value = plan.id;
    charge.value = plan.suggestedCharge;
    render();
  });

  // First paint (only when there is at least one calculable tier)
  if (calcPlans.length) {
    charge.value = planById(selPlan.value).suggestedCharge;
    render();
  }
})();
