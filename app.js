// Builds the partner cards from partners.js, then wires up search, the phone's industry chips,
// the desktop filter column and favorites.

const list = document.querySelector(".cards");
const sectionBreak = list.querySelector(".cards-break");
const template = document.getElementById("card-template");
const noResults = document.querySelector(".no-results");
const search = document.getElementById("search");
const chips = [...document.querySelectorAll(".chip")];
const serviceButtons = [...document.querySelectorAll(".service")];
const industrySelect = document.getElementById("industry-select");
const industryValue = document.getElementById("industry-value");

const initials = (name) =>
  name
    .split(/[\s-]+/)
    .filter((part) => /^\p{Lu}/u.test(part))
    .map((part) => part[0])
    .slice(0, 2)
    .join("");

function buildCard(partner) {
  const item = template.content.firstElementChild.cloneNode(true);

  item.querySelectorAll("[data-badge]").forEach((badge) => {
    if (badge.dataset.badge !== partner.badge) badge.remove();
  });

  const photo = item.querySelector("img.avatar");
  const placeholder = item.querySelector(".avatar--initials");
  if (partner.photo) {
    photo.src = partner.photo;
    placeholder.remove();
  } else {
    placeholder.textContent = initials(partner.name);
    photo.remove();
  }

  if (!partner.test) item.querySelector(".card-sample").remove();

  item.querySelector(".card-name").textContent = partner.name;
  item.querySelector(".card-role").textContent = partner.title;
  item.querySelector(".card-company").textContent = `@ ${partner.company}`;
  item.querySelector(".card-blurb").textContent = partner.blurb;
  item.querySelector(".card-rate").textContent = `$${partner.rate}/hr`;
  item.querySelector(".fav").setAttribute("aria-label", `Favorite ${partner.name}`);

  item.querySelector(".card-years span:last-child").textContent =
    `${partner.years} ${partner.years === 1 ? "year" : "years"}`;
  const location = item.querySelector(".card-location");
  if (partner.location) location.querySelector("span:last-child").textContent = partner.location;
  else location.remove();

  const tags = item.querySelector(".tags");
  partner.tags.forEach((tag) => {
    const li = document.createElement("li");
    li.textContent = tag;
    tags.append(li);
  });

  item.dataset.industry = partner.industry;
  item.dataset.services = partner.services.join(" ");
  item.dataset.text = [partner.name, partner.title, partner.company, partner.blurb, partner.location, ...partner.tags]
    .join(" ")
    .toLowerCase();
  return item;
}

const items = PARTNERS.map(buildCard);
list.append(...items);

// "Best match" is one full row of the desktop grid: three cards, or two when only two (or one) fit.
function bestCount() {
  const columns = getComputedStyle(list).gridTemplateColumns.split(" ").length;
  return Math.max(2, Math.min(3, columns));
}

// Show the cards that match the selected industry, the selected services and the search text.
let industry = "global";
const services = new Set();

function applyFilters() {
  const query = search.value.trim().toLowerCase();
  const shown = items.filter((item) => {
    const match =
      (industry === "global" || item.dataset.industry === industry) &&
      (services.size === 0 || item.dataset.services.split(" ").some((service) => services.has(service))) &&
      item.dataset.text.includes(query);
    item.hidden = !match;
    return match;
  });

  // Desktop: the first row of matches sits under "Best match", the rest under "All recommendations".
  const best = bestCount();
  sectionBreak.hidden = shown.length <= best;
  if (shown.length > best) shown[best].before(sectionBreak);

  noResults.hidden = shown.length > 0;
  list.scrollLeft = 0;
}

search.addEventListener("input", applyFilters);

// The phone's industry chips and the desktop's Industry field are the same setting.
function setIndustry(value) {
  industry = value;
  const current = chips.find((chip) => chip.dataset.industry === value);
  chips.forEach((chip) => chip.setAttribute("aria-pressed", String(chip === current)));
  industrySelect.value = value;
  industryValue.textContent = industrySelect.selectedOptions[0].textContent;
  applyFilters();
}

chips.forEach((chip) => {
  chip.addEventListener("click", () => {
    setIndustry(chip.dataset.industry);
    // The design has two "Global" chips; keep the one that was tapped lit.
    chips.forEach((c) => c.setAttribute("aria-pressed", String(c === chip)));
  });
});
industrySelect.addEventListener("change", () => setIndustry(industrySelect.value));

serviceButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const on = button.getAttribute("aria-pressed") !== "true";
    button.setAttribute("aria-pressed", String(on));
    if (on) services.add(button.dataset.service);
    else services.delete(button.dataset.service);
    applyFilters();
  });
});

// Favorite hearts toggle.
list.addEventListener("click", (event) => {
  const fav = event.target.closest(".fav");
  if (fav) fav.setAttribute("aria-pressed", String(fav.getAttribute("aria-pressed") !== "true"));
});

// "Search" links put the cursor in the search field.
document.querySelectorAll("[data-focus-search]").forEach((link) => {
  link.addEventListener("click", (event) => {
    event.preventDefault();
    search.focus();
  });
});

// The search field is worded differently on phone and desktop.
const desktop = window.matchMedia("(min-width: 768px)");
function labelSearch() {
  const text = desktop.matches ? "Search service options and specific providers" : "Search for Risk Mitigaters";
  search.placeholder = text;
  search.setAttribute("aria-label", text);
}
desktop.addEventListener("change", labelSearch);
labelSearch();

// Keep the "Best match" row in step with the number of columns.
let columnsSeen = bestCount();
window.addEventListener("resize", () => {
  if (bestCount() !== columnsSeen) {
    columnsSeen = bestCount();
    applyFilters();
  }
});

applyFilters();
