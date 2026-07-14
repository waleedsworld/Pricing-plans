// Pricing data — the single source of truth for the whole page.
// Originally captured in Sat-pricing.md; structured here so the UI, the
// calculator, and the market table all read from one place.

const RESELLER_PLANS = [
  {
    id: "silver",
    name: "Silver",
    tagline: "Get your first seats moving",
    seats: 5,
    price: 1500,
    suggestedCharge: 400,
    support: "Basic support",
    featured: false,
    features: [
      "Access for up to 5 users",
      "Basic support",
      "All software updates",
    ],
  },
  {
    id: "gold",
    name: "Gold",
    tagline: "The everyday workhorse",
    seats: 10,
    price: 3000,
    suggestedCharge: 500,
    support: "Full support",
    featured: true,
    features: [
      "Access for up to 10 users",
      "Full support",
      "All software updates",
    ],
  },
  {
    id: "platinum",
    name: "Platinum",
    tagline: "Best margins at scale",
    seats: 50,
    price: 7000,
    suggestedCharge: 300,
    support: "Priority support",
    featured: false,
    features: [
      "Access for up to 50 users",
      "Priority support",
      "Premium updates",
    ],
  },
  {
    id: "enterprise",
    name: "Enterprise",
    tagline: "Built around your business",
    seats: null, // custom
    price: null, // contact
    suggestedCharge: null,
    support: "24/7 dedicated support",
    featured: false,
    features: [
      "Customizable user plans",
      "24/7 dedicated support",
      "Advanced features",
    ],
  },
];

const MARKET_ROWS = [
  { provider: "Kaplan", plan: "Unlimited Prep + Tutoring", features: "Unlimited live & on-demand classes, 10 hours of private tutoring.", price: "$3,999" },
  { provider: "PrepScholar", plan: "Complete + Tutoring", features: "1:1 tutoring, video lessons, lifetime access to materials.", price: "$995–$5,995" },
  { provider: "Varsity Tutors", plan: "SAT Private Tutoring", features: "Fully customizable 1:1 packages, flexible hours.", price: "$3,000–$7,000+" },
  { provider: "Elite Educational Institute", plan: "Elite SAT Premium", features: "Exclusive 1:1 sessions, premium materials, mock tests.", price: "$4,000–$6,000" },
  { provider: "TestMasters", plan: "Private 1:1 Tutoring", features: "Customizable tutoring with SAT specialists, flexible hours.", price: "$3,000–$5,000" },
  { provider: "Manhattan Prep", plan: "1:1 Private SAT Tutoring", features: "Private tutoring, 10+ hours, Manhattan Prep materials.", price: "$2,700–$4,500" },
  { provider: "Revolution Prep", plan: "1:1 Comprehensive Tutoring", features: "Personalized tutoring, mock tests, progress tracking.", price: "$1,398–$2,598 / mo" },
];
