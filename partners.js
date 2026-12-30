// Risk partners shown on the search home.
//
// The first two come from the Figma design. Everyone after them is MADE-UP TEST DATA:
// invented names, employers and rates, there to fill the page while the product is built.
// Their photos (assets/people/) are AI-generated faces of people who do not exist, from
// Personified by All SVG Icons (https://allsvgicons.com/personified-free-avatars/). Its
// licence forbids passing them off as real people, so the page labels each one "Sample".
//
// Phones show the blurb, rate and badge; desktop shows years, location and specialties.
//
// Row: [name, title, company, years, experience, [tag, tag], hourly rate, industry, badge]
//   industry: "hospitality" | "product" | "consumer" | "aviation" | "" (shown under Global only)
//   badge:    "demand" | "new" | ""
//
// Test people are also given an engagement type, a client company size and a date they are free
// to start, in rotation, so the desktop filters have something to filter. The two design partners
// have none of these and show only under "All types" / "All sizes" / "Any dates".
//
//   available: "YYYY-MM-DD", the first day the partner can start. For test people it is counted
//              from today, so some are always free now and the rest in the weeks ahead.

const DESIGN_PARTNERS = [
  {
    name: "Chris de Wolfe",
    title: "Global Director of Risk Management",
    company: "Mars, Inc.",
    years: 28,
    location: "Great Falls, VA 22182, USA",
    engagement: "",
    size: "",
    available: "",
    blurb: "28 years in Insurance and Risk Management for Global Markets",
    tags: ["Risk Management", "Consumer Market"],
    rate: 200,
    industry: "consumer",
    badge: "demand",
    photo: "assets/profile-chris.webp",
    // His profile page, as drawn in the Figma "Profile" frame. The frame's title, tags and
    // prices are its own and differ a little from the card above.
    profileTitle: "Vice President of Risk Management",
    profileTags: ["Consumer Market", "Risk Management", "Risk Analysis"],
    offers: [
      { name: "Consultation", note: "Phone or video", price: 50, unit: "per 30 min" },
      { name: "Retainer", note: "Exclusive access", price: 1200, unit: "per week" },
      { name: "Project", note: "Preset duration", price: 150, unit: "per hour" },
    ],
    experience: [
      { title: "Global Director of Risk Management", company: "Mars Inc.", years: 15, logo: "assets/profile-exp-mars.png" },
      { title: "International Risk Manager", company: "Willis", years: 6, logo: "assets/profile-exp-wtw.png" },
    ],
    // Placeholder reviews from the design, not real client feedback: the page labels them "Sample".
    reviews: [
      { name: "Jesse M", service: "Consultation", date: "April 2025", stars: 5, text: "Could not have put together our company insurance policies without Chris\u2019 expertise." },
      { name: "Albert A", service: "Consultation", date: "May 2025", stars: 5, text: "Chris was a huge help getting our risk analysis project off the ground" },
      { name: "Gillian F", service: "Consultation", date: "May 2025", stars: 5, text: "Chris was a huge help getting our risk analysis project off the ground" },
    ],
  },
  {
    name: "Brian Wobensmith",
    title: "Financial Advisor",
    company: "Financial Growth Partners",
    years: 3,
    // A placeholder: the design gives him no location.
    location: "Arlington, VA, USA",
    engagement: "",
    size: "",
    available: "",
    blurb: "3 years in Insurance Finance, ready to learn quickly on new projects",
    tags: ["Finance", "Insurance Sales"],
    rate: 50,
    industry: "",
    badge: "new",
    photo: "assets/avatar-brian.png",
    // Dummy work history, so his profile's Experience card is not empty.
    experience: [
      { title: "Financial Advisor", company: "Financial Growth Partners", years: 2 },
      { title: "Finance Analyst", company: "Brightcart", years: 1 },
    ],
  },
];

const TEST_ROWS = [
  ["Amara Okafor", "VP of Guest Safety", "Harbor & Vine Hotels", 19, "Hotel Safety and Liability Programs", ["Safety", "Liability"], 165, "hospitality", "demand"],
  ["Liam Castellanos", "Risk Analyst", "Saffron Stay Group", 2, "Hospitality Claims and Incident Reporting", ["Claims", "Reporting"], 55, "hospitality", "new"],
  ["Priya Raman", "Director of Business Continuity", "Larkspur Resorts", 14, "Continuity Planning for Resort Operators", ["Continuity", "Crisis Planning"], 150, "hospitality", ""],
  ["Jonas Lindqvist", "Head of Food Safety Risk", "Copperline Dining", 11, "Food Safety and Restaurant Compliance", ["Food Safety", "Compliance"], 120, "hospitality", ""],
  ["Mei-Ling Zhou", "Senior Insurance Manager", "Harbor & Vine Hotels", 16, "Property Insurance for Hotel Portfolios", ["Insurance", "Property"], 140, "hospitality", ""],
  ["Tobias Hartmann", "Event Risk Consultant", "Saffron Stay Group", 8, "Event and Venue Risk Assessments", ["Events", "Risk Analysis"], 95, "hospitality", ""],
  ["Farah Siddiqui", "Compliance Lead", "Larkspur Resorts", 9, "Licensing and Regulatory Compliance", ["Compliance", "Licensing"], 105, "hospitality", ""],
  ["Declan O'Rourke", "Regional Risk Manager", "Copperline Dining", 21, "Multi-Site Risk for Restaurant Groups", ["Risk Management", "Operations"], 175, "hospitality", "demand"],
  ["Yuki Tanabe", "Claims Specialist", "Harbor & Vine Hotels", 5, "Guest Injury and Property Claims", ["Claims", "Liability"], 70, "hospitality", ""],
  ["Camila Restrepo", "Crisis Response Advisor", "Larkspur Resorts", 13, "Crisis Response for Travel and Leisure", ["Crisis Planning", "Travel"], 135, "hospitality", ""],
  ["Kwame Mensah", "Workplace Safety Manager", "Saffron Stay Group", 7, "Staff Safety and Workers' Compensation", ["Safety", "Workers' Comp"], 85, "hospitality", ""],
  ["Ingrid Solberg", "Insurance Program Director", "Copperline Dining", 24, "Insurance Programs for Franchise Brands", ["Insurance", "Franchise"], 210, "hospitality", ""],

  ["Rafael Monteiro", "Head of Product Safety", "Tallgrass Devices", 17, "Product Safety and Recall Readiness", ["Product Safety", "Recalls"], 180, "product", "demand"],
  ["Hannah Whitlock", "Quality Risk Engineer", "Fernhill Labs", 3, "Quality Risk for Hardware Launches", ["Quality", "Hardware"], 60, "product", "new"],
  ["Arjun Malhotra", "Supply Chain Risk Director", "Quillon Home", 15, "Supplier Risk and Sourcing Resilience", ["Supply Chain", "Sourcing"], 160, "product", ""],
  ["Sofia Marchetti", "Regulatory Affairs Manager", "Brassworks Tools", 12, "Product Certification and Regulation", ["Compliance", "Certification"], 130, "product", ""],
  ["Malik Jefferson", "Product Liability Counsel", "Tallgrass Devices", 20, "Product Liability and Warranty Exposure", ["Liability", "Warranty"], 240, "product", ""],
  ["Elena Petrova", "Cyber Risk Lead", "Fernhill Labs", 10, "Security Risk for Connected Products", ["Cyber Risk", "IoT"], 170, "product", "demand"],
  ["Noah Bergström", "Manufacturing Risk Analyst", "Quillon Home", 4, "Factory Audits and Process Risk", ["Audit", "Manufacturing"], 65, "product", ""],
  ["Thandiwe Nkosi", "Director of Risk Engineering", "Brassworks Tools", 18, "Risk Engineering for Industrial Tools", ["Risk Engineering", "Safety"], 190, "product", ""],
  ["Mateo Vargas", "Insurance Manager", "Tallgrass Devices", 9, "Product Insurance and Coverage Reviews", ["Insurance", "Coverage"], 110, "product", ""],
  ["Aisha Rahimi", "Recall Program Manager", "Fernhill Labs", 11, "Recall Planning and Customer Notices", ["Recalls", "Crisis Planning"], 125, "product", ""],
  ["Callum Fraser", "Launch Risk Consultant", "Quillon Home", 6, "Launch Readiness and Risk Reviews", ["Risk Analysis", "Launch"], 90, "product", ""],
  ["Leilani Kahale", "Sustainability Risk Advisor", "Brassworks Tools", 8, "Materials and Environmental Risk", ["Environmental", "Materials"], 100, "product", ""],
  ["Viktor Novak", "Chief Risk Officer", "Tallgrass Devices", 27, "Enterprise Risk for Product Companies", ["Enterprise Risk", "Strategy"], 320, "product", ""],

  ["Naomi Adeyemi", "Director of Retail Risk", "Brightcart", 16, "Retail Loss Prevention and Insurance", ["Loss Prevention", "Insurance"], 155, "consumer", "demand"],
  ["Henrik Dahl", "Fraud Risk Analyst", "Pebble Lane Retail", 2, "Payment Fraud and Chargeback Analysis", ["Fraud", "Payments"], 50, "consumer", "new"],
  ["Rosa Delgado", "Food Safety Risk Manager", "Alder & Oak Foods", 13, "Food Safety for Packaged Goods", ["Food Safety", "Compliance"], 135, "consumer", ""],
  ["Samir Haddad", "Head of Brand Protection", "Juniper Goods", 19, "Brand and Reputation Risk Programs", ["Reputation", "Brand"], 200, "consumer", ""],
  ["Chloe Beaumont", "Consumer Privacy Lead", "Brightcart", 9, "Privacy Risk for Online Retailers", ["Privacy", "Compliance"], 145, "consumer", ""],
  ["Daniel Achterberg", "Supply Chain Risk Manager", "Alder & Oak Foods", 12, "Supplier and Logistics Risk for Grocery", ["Supply Chain", "Logistics"], 125, "consumer", ""],
  ["Zainab Bello", "Claims Manager", "Pebble Lane Retail", 7, "Customer Injury and Store Claims", ["Claims", "Liability"], 80, "consumer", ""],
  ["Owen Gallagher", "Regional Insurance Advisor", "Juniper Goods", 22, "Insurance Programs for Retail Chains", ["Insurance", "Retail"], 185, "consumer", "demand"],
  ["Lucia Ferrante", "Product Compliance Specialist", "Brightcart", 5, "Labeling and Marketplace Compliance", ["Compliance", "Labeling"], 75, "consumer", ""],
  ["Tariq Mansour", "Business Continuity Manager", "Alder & Oak Foods", 14, "Continuity Planning for Food Brands", ["Continuity", "Crisis Planning"], 140, "consumer", ""],
  ["Freya Lindahl", "E-commerce Risk Consultant", "Pebble Lane Retail", 6, "Marketplace and Fulfillment Risk", ["E-commerce", "Risk Analysis"], 95, "consumer", ""],
  ["Marcus Ellery", "VP of Enterprise Risk", "Juniper Goods", 25, "Enterprise Risk for Consumer Brands", ["Enterprise Risk", "Strategy"], 290, "consumer", ""],
  ["Anjali Deshmukh", "Credit Risk Analyst", "Brightcart", 1, "Consumer Credit and Returns Risk", ["Credit Risk", "Finance"], 45, "consumer", "new"],

  ["Pieter van Rooyen", "Director of Aviation Safety", "Kestrel Air", 23, "Airline Safety Management Systems", ["Aviation Safety", "Audit"], 260, "aviation", "demand"],
  ["Gabriela Souza", "Aviation Insurance Broker", "Meridian Jet Services", 15, "Hull and Liability Cover for Operators", ["Insurance", "Liability"], 195, "aviation", ""],
  ["Idris Bakare", "Ground Operations Risk Lead", "Altura Airports", 10, "Ramp and Ground Handling Risk", ["Ground Ops", "Safety"], 130, "aviation", ""],
  ["Margot Lefèvre", "Regulatory Compliance Manager", "Skyfield Cargo", 12, "Air Cargo Regulation and Audits", ["Compliance", "Cargo"], 150, "aviation", ""],
  ["Ethan Kowalczyk", "Safety Data Analyst", "Kestrel Air", 3, "Incident Data and Safety Reporting", ["Reporting", "Risk Analysis"], 65, "aviation", "new"],
  ["Nia Thompson-Reyes", "Head of Airport Resilience", "Altura Airports", 18, "Continuity Planning for Airports", ["Continuity", "Crisis Planning"], 215, "aviation", ""],
  ["Kenji Morimoto", "Maintenance Risk Engineer", "Meridian Jet Services", 14, "Maintenance and Airworthiness Risk", ["Maintenance", "Engineering"], 170, "aviation", ""],
  ["Beatriz Calderón", "Dangerous Goods Specialist", "Skyfield Cargo", 9, "Dangerous Goods Handling and Training", ["Dangerous Goods", "Training"], 115, "aviation", ""],
  ["Oskar Wennberg", "Chief Risk Officer", "Kestrel Air", 30, "Enterprise Risk for Regional Airlines", ["Enterprise Risk", "Strategy"], 350, "aviation", "demand"],
  ["Salma Idrissi", "Aviation Claims Adjuster", "Meridian Jet Services", 7, "Aircraft Damage and Passenger Claims", ["Claims", "Insurance"], 100, "aviation", ""],
  ["Darius Whitfield", "Security Risk Advisor", "Altura Airports", 16, "Airport Security and Threat Reviews", ["Security", "Threat Analysis"], 180, "aviation", ""],
  ["Imogen Hale", "Fleet Insurance Analyst", "Skyfield Cargo", 4, "Fleet Cover and Renewal Analysis", ["Insurance", "Fleet"], 75, "aviation", ""],
];

// Made-up home cities for the test people, handed out in order.
const TEST_CITIES = [
  "Austin, TX", "Portland, OR", "Columbus, OH", "Raleigh, NC", "Denver, CO",
  "Tampa, FL", "Madison, WI", "Tucson, AZ", "Omaha, NE", "Richmond, VA",
  "Boise, ID", "Savannah, GA", "Providence, RI", "Spokane, WA", "Louisville, KY",
  "Albany, NY", "Santa Fe, NM", "Des Moines, IA", "Charleston, SC", "Minneapolis, MN",
  "Salt Lake City, UT", "Pittsburgh, PA", "Sacramento, CA", "Nashville, TN", "Hartford, CT",
];

const slug = (name) =>
  name
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

const TEST_ENGAGEMENTS = ["virtual", "hybrid", "in-person", "virtual", "travel", "hybrid", "virtual"];
const TEST_SIZES = ["medium", "large", "small", "medium", "small"];
// Days until each test person is free to start.
const TEST_WAITS = [0, 0, 14, 0, 30, 7, 0, 60, 21, 0, 90];

const isoDay = (date) =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
const daysFromToday = (days) => {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return isoDay(date);
};

const TEST_PARTNERS = TEST_ROWS.map(
  ([name, title, company, years, experience, tags, rate, industry, badge], index) => ({
    name,
    title,
    company,
    years,
    location: `${TEST_CITIES[index % TEST_CITIES.length]}, USA`,
    engagement: TEST_ENGAGEMENTS[index % TEST_ENGAGEMENTS.length],
    size: TEST_SIZES[index % TEST_SIZES.length],
    available: daysFromToday(TEST_WAITS[index % TEST_WAITS.length]),
    blurb: `${years} ${years === 1 ? "year" : "years"} in ${experience}`,
    tags,
    rate,
    industry,
    badge,
    photo: `assets/people/${slug(name)}.webp`,
    test: true,
  })
);

// Which desktop service filter each specialty tag falls under. Anything unlisted counts as consulting.
const SERVICE_TAGS = {
  asset: ["Property", "Security", "Loss Prevention", "Fraud", "Cyber Risk", "Privacy", "Fleet", "Supply Chain", "Payments", "Threat Analysis", "Credit Risk"],
  compliance: ["Compliance", "Certification", "Labeling", "Licensing", "Food Safety", "Product Safety", "Aviation Safety", "Dangerous Goods", "Environmental", "Safety", "Audit"],
  mitigation: ["Continuity", "Crisis Planning", "Recalls", "Liability"],
  insurance: ["Insurance", "Insurance Sales", "Claims", "Coverage", "Workers' Comp", "Warranty", "Finance"],
};

const serviceForTag = (tag) =>
  Object.keys(SERVICE_TAGS).find((service) => SERVICE_TAGS[service].includes(tag)) || "consulting";

// ---------- Profile page content ----------
// What a partner sells, as the profile's "Services" card lists it. Worked out from the hourly
// rate unless the partner has their own list.
const offersFor = (rate) => [
  { name: "Consultation", note: "Phone or video", price: Math.round(rate / 2), unit: "per 30 min" },
  { name: "Retainer", note: "Exclusive access", price: rate * 6, unit: "per week" },
  { name: "Project", note: "Preset duration", price: rate, unit: "per hour" },
];

// Test people get a made-up work history and made-up reviews, so their profile pages are not empty.
const EARLIER_ROLES = ["Risk Analyst", "Senior Risk Consultant", "Claims Manager", "Compliance Analyst", "Underwriting Associate"];
const REVIEWERS = ["Jesse M", "Albert A", "Gillian F", "Noor H", "Marcus T", "Elena R", "Sam O", "Dana K"];
const REVIEW_LINES = [
  (first, tag) => `${first} was a huge help getting our ${tag} project off the ground.`,
  (first, tag) => `Clear, practical advice on ${tag}. We had a plan within a week.`,
  (first, tag) => `${first} found gaps in our ${tag} program that we had missed for years.`,
  (first) => `Easy to work with, and ${first} turned around what we needed quickly.`,
];
const OFFER_NAMES = ["Consultation", "Retainer", "Project"];

function sampleExperience(partner, index) {
  const current = Math.max(1, Math.round(partner.years * 0.6));
  const jobs = [{ title: partner.title, company: partner.company, years: current }];
  if (partner.years - current >= 1) {
    const earlier = TEST_PARTNERS[(index + 7) % TEST_PARTNERS.length];
    jobs.push({
      title: EARLIER_ROLES[index % EARLIER_ROLES.length],
      company: earlier.company === partner.company ? TEST_PARTNERS[(index + 8) % TEST_PARTNERS.length].company : earlier.company,
      years: partner.years - current,
    });
  }
  return jobs;
}

function sampleReviews(partner, index) {
  const first = partner.name.split(" ")[0];
  const count = partner.years < 3 ? 1 : 2 + (index % 2);
  return Array.from({ length: count }, (_, n) => {
    const when = new Date();
    when.setDate(1);
    when.setMonth(when.getMonth() - 1 - n * 2 - (index % 3));
    return {
      name: REVIEWERS[(index + n * 3) % REVIEWERS.length],
      service: OFFER_NAMES[(index + n) % OFFER_NAMES.length],
      date: when.toLocaleDateString("en-US", { month: "long", year: "numeric" }),
      stars: 5,
      text: REVIEW_LINES[(index + n) % REVIEW_LINES.length](first, partner.tags[n % partner.tags.length].toLowerCase()),
    };
  });
}

const PARTNERS = [...DESIGN_PARTNERS, ...TEST_PARTNERS].map((partner, position) => ({
  offers: offersFor(partner.rate),
  experience: partner.test ? sampleExperience(partner, position - DESIGN_PARTNERS.length) : [],
  reviews: partner.test ? sampleReviews(partner, position - DESIGN_PARTNERS.length) : [],
  ...partner,
  // "chris-de-wolfe": names the partner in profile links (#/partner/chris-de-wolfe) and favorites.
  id: slug(partner.name),
  services: [...new Set(partner.tags.map(serviceForTag))],
  // "Great Falls, VA 22182, USA" -> "Great Falls, VA": what the Location filter matches on.
  place: (partner.location.match(/^[^,]+, [A-Z]{2}/) || [""])[0],
}));
