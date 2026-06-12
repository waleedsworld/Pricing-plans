/* Pricing Plans — interactive layer.
   Renders the plan cards + market table from data.js and drives the
   profit calculator. No frameworks, no build step. */

(function () {
  "use strict";

  const money = (n) =>
    n == null ? "—" : "$" + Math.round(n).toLocaleString("en-US");

  /* ---------- A/B experiments ----------
     The harness (ab.js) loads first and exposes window.AB. We guard on it so
     the page still works if that script is ever removed. */
  const ab = window.AB || null;

  // Experiment: hero CTA copy. Does "Compare the plans" pull more clicks than
  // the plainer "See the plans"? Sticky per visitor via AB.assign.
  if (ab) {
    const heroCta = document.getElementById("heroCta");
    const HERO_COPY = {
      control: "See the plans",
      compare: "Compare the plans",
    };
    const heroVariant = ab.assign("hero_cta", ["control", "compare"]);
    if (heroCta && HERO_COPY[heroVariant]) {
      heroCta.textContent = HERO_COPY[heroVariant];
    }
    if (heroCta) {
      heroCta.addEventListener("click", () =>
        ab.track("cta_click", { where: "hero", variant: heroVariant })
      );
    }
    // One page-view event carrying the visitor's experiment assignments.
    ab.track("page_view", { path: location.pathname });
  }

  /* ---------- Theme toggle (persisted) ---------- */
  const root = document.documentElement;
  const toggle = document.getElementById("themeToggle");
  const icon = toggle.querySelector(".theme-icon");

  const applyTheme = (t) => {
    root.setAttribute("data-theme", t);
    icon.textContent = t === "dark" ? "☾" : "☀";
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
  grid.innerHTML = RESELLER_PLANS.map((p) => {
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

  /* ---------- Market table ---------- */
  const tbody = document.querySelector("#marketTable tbody");
  tbody.innerHTML = MARKET_ROWS.map((r) => `
    <tr>
      <th scope="row">${r.provider}</th>
      <td>${r.plan}</td>
      <td class="cell-features">${r.features}</td>
      <td class="num">${r.price}</td>
    </tr>`).join("");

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
  const calcPlans = RESELLER_PLANS.filter((p) => p.price != null);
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
    if (ab) ab.track("plan_cta_click", { plan: link.dataset.plan });
    const plan = planById(link.dataset.plan);
    if (!plan) return; // enterprise -> just scrolls
    selPlan.value = plan.id;
    charge.value = plan.suggestedCharge;
    render();
  });

  // First paint
  charge.value = planById(selPlan.value).suggestedCharge;
  render();
})();
