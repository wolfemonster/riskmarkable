// Builds the partner cards from partners.js, then wires up search, the phone's industry chips,
// the desktop filter column, the desktop results view (filter bar, count, sort) and favorites.

const list = document.querySelector(".cards");
const sectionBreak = list.querySelector(".cards-break");
const template = document.getElementById("card-template");
const noResults = document.querySelector(".no-results");
const search = document.getElementById("search");
const chips = [...document.querySelectorAll(".chip")];
const serviceButtons = [...document.querySelectorAll(".service")];
const filterBarMain = document.querySelector(".filterbar-main");
const filtersButton = document.querySelector(".filters-button");
const filtersCount = document.querySelector(".filters-count");
const resultsCount = document.querySelector(".results-count");
const sortHolder = document.querySelector(".sort");

// The three filters that have a field in the filter column and a segment in the results bar.
// value "" means no filter.
const FILTERS = [
  {
    key: "engagement",
    label: "Type",
    options: [
      { value: "", label: "All types", note: "Any way of working together", icon: "desk-phone" },
      { value: "virtual", label: "Virtual", note: "Meeting on video and phone calls", icon: "type-virtual" },
      { value: "in-person", label: "In-person", note: "Meeting in offices or working spaces", icon: "type-in-person" },
      { value: "hybrid", label: "Hybrid", note: "Combination of remote and in person", icon: "type-hybrid" },
      { value: "travel", label: "Travel", note: "Requires travel to more than 1 location", icon: "type-travel" },
    ],
  },
  {
    key: "industry",
    label: "Industry",
    options: [
      { value: "", label: "Any industry", icon: "industry-global" },
      { value: "hospitality", label: "Hospitality", icon: "industry-hospitality" },
      { value: "product", label: "Product", icon: "industry-product" },
      { value: "consumer", label: "Consumer", icon: "industry-consumer" },
      { value: "aviation", label: "Aviation", icon: "industry-aviation" },
    ],
  },
  {
    key: "size",
    label: "Company size",
    options: [
      { value: "", label: "All sizes", icon: "desk-users" },
      { value: "small", label: "Small (under 500)", icon: "desk-users" },
      { value: "medium", label: "Medium (500+)", icon: "desk-users" },
      { value: "large", label: "Large (5,000+)", icon: "desk-users" },
    ],
  },
];

// Location has a field (and the phone's control at the top of the page) but no bar segment.
// Its choices are the places the partners are in.
const LOCATION = {
  key: "location",
  field: "place",
  options: [
    { value: "", label: "Anywhere" },
    ...[...new Set(PARTNERS.map((partner) => partner.place).filter(Boolean))]
      .sort()
      .map((place) => ({ value: place, label: place })),
  ],
};
const ALL_FILTERS = [...FILTERS, LOCATION];

const SORTS = [
  { value: "best", label: "Best match" },
  { value: "rate-low", label: "Rate: low to high" },
  { value: "rate-high", label: "Rate: high to low" },
  { value: "experience", label: "Most experience" },
];

// start is the "YYYY-MM-DD" the project begins: it keeps partners who are free by then.
const state = { engagement: "", industry: "", size: "", location: "", start: "", sort: "best", services: new Set() };

const iconStyle = (name, size) => `--icon:url(assets/${name}.svg);--s:${size}px`;

// ---------- Cards ----------

const initials = (name) =>
  name
    .split(/[\s-]+/)
    .filter((part) => /^\p{Lu}/u.test(part))
    .map((part) => part[0])
    .slice(0, 2)
    .join("");

function buildCard(partner, index) {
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

  item.partner = partner;
  item.order = index;
  item.text = [partner.name, partner.title, partner.company, partner.blurb, partner.location, ...partner.tags]
    .join(" ")
    .toLowerCase();
  return item;
}

const items = PARTNERS.map(buildCard);
list.append(...items);

// ---------- Filtering and sorting ----------

// "Best match" is one full row of the desktop grid: three cards, or two when only two (or one) fit.
function bestCount() {
  const columns = getComputedStyle(list).gridTemplateColumns.split(" ").length;
  return Math.max(2, Math.min(3, columns));
}

const SORTERS = {
  best: (a, b) => a.order - b.order,
  "rate-low": (a, b) => a.partner.rate - b.partner.rate || a.order - b.order,
  "rate-high": (a, b) => b.partner.rate - a.partner.rate || a.order - b.order,
  experience: (a, b) => b.partner.years - a.partner.years || a.order - b.order,
};

function applyFilters() {
  const query = search.value.trim().toLowerCase();
  const ordered = [...items].sort(SORTERS[state.sort]);
  list.append(...ordered);

  const shown = ordered.filter((item) => {
    const { partner } = item;
    const match =
      ALL_FILTERS.every(({ key, field }) => !state[key] || partner[field || key] === state[key]) &&
      (!state.start || (partner.available !== "" && partner.available <= state.start)) &&
      (state.services.size === 0 || partner.services.some((service) => state.services.has(service))) &&
      item.text.includes(query);
    item.hidden = !match;
    return match;
  });

  // Desktop home: the first row of matches sits under "Best match", the rest under "All recommendations".
  const best = bestCount();
  sectionBreak.hidden = shown.length <= best;
  if (shown.length > best) shown[best].before(sectionBreak);

  noResults.hidden = shown.length > 0;
  resultsCount.textContent = `${shown.length} ${shown.length === 1 ? "result" : "results"}`;

  const active =
    ALL_FILTERS.filter(({ key }) => state[key]).length + (state.start ? 1 : 0) + state.services.size + (query ? 1 : 0);
  filtersCount.textContent = active;
  filtersCount.hidden = active === 0;
  filtersButton.setAttribute("aria-label", active ? `Filters, ${active} active` : "Filters");

  list.scrollLeft = 0;
}

// One setting, several controls: the filter-column field, the results-bar segment and the
// phone's controls (industry chips, the Location menu) all show the same value.
function setFilter(key, value) {
  state[key] = value;
  const filter = ALL_FILTERS.find((f) => f.key === key);
  const option = filter.options.find((o) => o.value === value);

  document.querySelectorAll(`select[data-filter="${key}"]`).forEach((select) => (select.value = value));
  document.querySelectorAll(`[data-filter-value="${key}"]`).forEach((el) => (el.textContent = option.label));

  const segment = document.querySelector(`.seg[data-filter="${key}"]`);
  if (segment) {
    segment.querySelector(".seg-text").textContent = option.label;
    segment.querySelector(".seg-value .icon").style.cssText = iconStyle(option.icon, 16);
    segment.classList.toggle("is-set", value !== "");
    segment.menu.select(value);
  }

  if (key === "industry") {
    const current = chips.find((chip) => chip.dataset.industry === (value || "global"));
    chips.forEach((chip) => chip.setAttribute("aria-pressed", String(chip === current)));
  }
  applyFilters();
}

// ---------- Drop-down menus (results bar and sort) ----------

let openMenu = null;
const scrim = document.createElement("div");
scrim.className = "scrim";
scrim.hidden = true;
document.body.append(scrim);

function placeScrim() {
  // Dim everything below the filter bar, as the wireframes do.
  const bar = document.querySelector(".filterbar").getBoundingClientRect();
  scrim.style.top = `${Math.max(0, bar.bottom + 18)}px`;
}

function createMenu(holder, button, options, { dims, onPick }) {
  const pop = document.createElement("ul");
  pop.className = "menu-pop";
  pop.setAttribute("role", "listbox");
  pop.hidden = true;

  options.forEach((option) => {
    const li = document.createElement("li");
    li.className = "menu-option";
    li.setAttribute("role", "option");
    li.setAttribute("aria-selected", "false");
    li.tabIndex = -1;
    li.dataset.value = option.value;
    if (option.icon) {
      const tile = document.createElement("span");
      tile.className = "menu-tile";
      const icon = document.createElement("span");
      icon.className = "icon";
      icon.style.cssText = iconStyle(option.icon, 24);
      tile.append(icon);
      li.append(tile);
    }
    const text = document.createElement("span");
    text.className = "menu-text";
    const label = document.createElement("span");
    label.className = "menu-label";
    label.textContent = option.label;
    text.append(label);
    if (option.note) {
      const note = document.createElement("span");
      note.className = "menu-note";
      note.textContent = option.note;
      text.append(note);
    }
    li.append(text);
    pop.append(li);
  });
  holder.append(pop);

  const optionEls = [...pop.children];
  const menu = {
    holder,
    close(refocus) {
      if (pop.hidden) return;
      pop.hidden = true;
      holder.classList.remove("is-open");
      button.setAttribute("aria-expanded", "false");
      scrim.hidden = true;
      window.removeEventListener("scroll", placeScrim);
      openMenu = null;
      if (refocus) button.focus();
    },
    open() {
      if (openMenu) openMenu.close();
      pop.hidden = false;
      holder.classList.add("is-open");
      button.setAttribute("aria-expanded", "true");
      if (dims) {
        placeScrim();
        scrim.hidden = false;
        window.addEventListener("scroll", placeScrim, { passive: true });
      }
      openMenu = menu;
      (optionEls.find((el) => el.getAttribute("aria-selected") === "true") || optionEls[0]).focus();
    },
    select(value) {
      optionEls.forEach((el) => el.setAttribute("aria-selected", String(el.dataset.value === value)));
    },
  };

  button.setAttribute("aria-haspopup", "listbox");
  button.setAttribute("aria-expanded", "false");
  button.addEventListener("click", () => (pop.hidden ? menu.open() : menu.close()));

  pop.addEventListener("click", (event) => {
    const li = event.target.closest(".menu-option");
    if (!li) return;
    menu.close(true);
    onPick(li.dataset.value);
  });
  pop.addEventListener("keydown", (event) => {
    const at = optionEls.indexOf(document.activeElement);
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      const step = event.key === "ArrowDown" ? 1 : -1;
      optionEls[(at + step + optionEls.length) % optionEls.length].focus();
    } else if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      if (at >= 0) optionEls[at].click();
    } else if (event.key === "Tab") {
      menu.close();
    }
  });
  return menu;
}

document.addEventListener("click", (event) => {
  if (openMenu && !openMenu.holder.contains(event.target)) openMenu.close();
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && openMenu) openMenu.close(true);
});

// Results bar: one segment per filter, each with its menu.
const barSearch = filterBarMain.querySelector(".search-go");
FILTERS.forEach((filter) => {
  const segment = document.createElement("div");
  segment.className = "seg";
  segment.dataset.filter = filter.key;

  const button = document.createElement("button");
  button.className = "seg-button";
  button.type = "button";
  button.innerHTML =
    '<span class="seg-label"></span><span class="seg-value"><span class="icon"></span><span class="seg-text"></span></span>';
  button.querySelector(".seg-label").textContent = filter.label;
  button.querySelector(".seg-text").textContent = filter.options[0].label;
  button.querySelector(".icon").style.cssText = iconStyle(filter.options[0].icon, 16);
  segment.append(button);
  barSearch.before(segment);

  segment.menu = createMenu(segment, button, filter.options, {
    dims: true,
    onPick: (value) => setFilter(filter.key, value),
  });
  segment.querySelector(".menu-pop").setAttribute("aria-label", filter.label);
  segment.menu.select("");
});

// The same options in the page's invisible native menus (filter column, phone Location).
ALL_FILTERS.forEach((filter) => {
  document.querySelectorAll(`select[data-filter="${filter.key}"]`).forEach((select) => {
    filter.options.forEach((option) => select.add(new Option(option.label, option.value)));
    select.addEventListener("change", () => setFilter(filter.key, select.value));
  });
});

// Start date: a native date picker behind the field.
const startInput = document.querySelector('input[data-filter="start"]');
const startValue = document.querySelector('[data-filter-value="start"]');
const startClear = document.querySelector(".field-clear");
startInput.min = isoDay(new Date());

function setStart(value) {
  state.start = value;
  startInput.value = value;
  startClear.hidden = value === "";
  startValue.textContent = value
    ? new Date(`${value}T00:00`).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })
    : "Any dates";
  applyFilters();
}
// An unfinished or cleared entry reads as "", which is "Any dates".
startInput.addEventListener("change", () => setStart(startInput.value));
startInput.addEventListener("click", () => {
  try {
    startInput.showPicker();
  } catch {
    // Older browsers open their own picker, or leave the date to be typed.
  }
});
startClear.addEventListener("click", () => {
  setStart("");
  startInput.focus();
});

// Sort menu.
const sortButton = document.createElement("button");
sortButton.className = "sort-button";
sortButton.type = "button";
sortButton.setAttribute("aria-labelledby", "sort-label sort-value");
sortButton.innerHTML =
  '<span id="sort-value"></span><span class="icon" style="--icon:url(assets/chevron-down-light.svg);--s:24px"></span>';
sortButton.firstElementChild.textContent = SORTS[0].label;
sortHolder.append(sortButton);
const sortMenu = createMenu(sortHolder, sortButton, SORTS, {
  dims: false,
  onPick: (value) => {
    state.sort = value;
    sortButton.firstElementChild.textContent = SORTS.find((s) => s.value === value).label;
    sortMenu.select(value);
    applyFilters();
  },
});
sortHolder.querySelector(".menu-pop").setAttribute("aria-labelledby", "sort-label");
sortMenu.select("best");

// ---------- Other controls ----------

search.addEventListener("input", applyFilters);

chips.forEach((chip) => {
  chip.addEventListener("click", () => {
    setFilter("industry", chip.dataset.industry === "global" ? "" : chip.dataset.industry);
    // The design has two "Global" chips; keep the one that was tapped lit.
    chips.forEach((c) => c.setAttribute("aria-pressed", String(c === chip)));
  });
});

serviceButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const on = button.getAttribute("aria-pressed") !== "true";
    button.setAttribute("aria-pressed", String(on));
    if (on) state.services.add(button.dataset.service);
    else state.services.delete(button.dataset.service);
    applyFilters();
  });
});

// Desktop: the bar stays put. The search button (or Enter) closes the filter column and shows
// the matches as a list; "Filters" opens and closes the column.
function showResults(on) {
  if (openMenu) openMenu.close();
  document.body.classList.toggle("results", on);
  filtersButton.setAttribute("aria-expanded", String(!on));
  window.scrollTo(0, 0);
}
barSearch.addEventListener("click", () => showResults(true));
search.addEventListener("keydown", (event) => {
  if (event.key === "Enter") showResults(true);
});
filtersButton.addEventListener("click", () => showResults(!document.body.classList.contains("results")));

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
  search.placeholder = desktop.matches ? "Services or providers" : "Search for Risk Mitigaters";
  search.setAttribute(
    "aria-label",
    desktop.matches ? "Search service options and specific providers" : "Search for Risk Mitigaters",
  );
}
desktop.addEventListener("change", labelSearch);
labelSearch();

// Keep the "Best match" row in step with the number of columns.
let columnsSeen = bestCount();
window.addEventListener("resize", () => {
  if (openMenu) openMenu.close();
  if (bestCount() !== columnsSeen) {
    columnsSeen = bestCount();
    applyFilters();
  }
});

applyFilters();
