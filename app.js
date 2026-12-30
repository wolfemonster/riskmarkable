// Builds the partner cards from partners.js, then wires up search, the phone's industry chips,
// the desktop filter column and results view (filter bar, count, sort), and the three stubs:
// the favorites list (#/favorites), partner profiles (#/partner/<id>) and the contact form.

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
const favEmpty = document.querySelector(".fav-empty");

// Which page is showing: "search", "favorites", "contracts", "messages", "account" (your own
// profile) or "profile" (a partner's). Set by route() from the address.
let view = "search";
// On desktop, whether the search page shows the results list (filter column closed).
let resultsOn = false;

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

  const link = item.querySelector(".card-link");
  link.textContent = partner.name;
  link.href = `#/partner/${partner.id}`;
  item.querySelector(".fav").dataset.id = partner.id;
  item.querySelector(".contact").dataset.id = partner.id;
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

// "Best match" is one full row of the desktop grid: up to four cards, or two when only two (or one) fit.
function bestCount() {
  const columns = getComputedStyle(list).gridTemplateColumns.split(" ").length;
  return Math.max(2, Math.min(4, columns));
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
    // The favorites page lists every favorite, whatever the search page's filters say.
    const match = view === "favorites" ? favorites.has(partner.id) :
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

  noResults.hidden = shown.length > 0 || view === "favorites";
  favEmpty.hidden = shown.length > 0 || view !== "favorites";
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
  resultsOn = on;
  paintView();
  filtersButton.setAttribute("aria-expanded", String(!on));
  window.scrollTo(0, 0);
}
barSearch.addEventListener("click", () => showResults(true));
search.addEventListener("keydown", (event) => {
  if (event.key === "Enter") showResults(true);
});
filtersButton.addEventListener("click", () => showResults(!document.body.classList.contains("results")));

// ---------- Favorites ----------

// Kept in this browser only, so they are still there after a reload.
const FAV_KEY = "riskmarkable:favorites";
function loadFavorites() {
  try {
    const saved = JSON.parse(localStorage.getItem(FAV_KEY));
    return Array.isArray(saved) ? saved.filter((id) => PARTNERS.some((partner) => partner.id === id)) : [];
  } catch {
    return [];
  }
}
const favorites = new Set(loadFavorites());

function paintFavorites() {
  document.querySelectorAll(".fav[data-id]").forEach((button) => {
    button.setAttribute("aria-pressed", String(favorites.has(button.dataset.id)));
  });
  document.querySelectorAll(".fav-count").forEach((count) => {
    count.textContent = favorites.size;
    count.hidden = favorites.size === 0;
  });
}

function setFavorite(id, on) {
  if (on) favorites.add(id);
  else favorites.delete(id);
  try {
    localStorage.setItem(FAV_KEY, JSON.stringify([...favorites]));
  } catch {
    // Private windows can refuse storage; the hearts still work until the page closes.
  }
  paintFavorites();
  if (view === "favorites") applyFilters();
}

document.addEventListener("click", (event) => {
  const fav = event.target.closest(".fav[data-id]");
  if (fav) setFavorite(fav.dataset.id, fav.getAttribute("aria-pressed") !== "true");
});

// ---------- Contact form (a stub: nothing is sent or kept) ----------

const dialog = document.querySelector(".contact-dialog");
const contactForm = dialog.querySelector(".contact-form");
const contactDone = dialog.querySelector(".contact-done");

// Fills a photo slot: the <img> when there is a photo, else the initials placeholder.
function showPhoto(holder, selector, partner) {
  const [photo, placeholder] = holder.querySelectorAll(selector);
  photo.hidden = !partner.photo;
  placeholder.hidden = Boolean(partner.photo);
  if (partner.photo) photo.src = partner.photo;
  else placeholder.textContent = initials(partner.name);
}

function openContact(partner) {
  contactForm.reset();
  contactForm.hidden = false;
  contactDone.hidden = true;
  showPhoto(dialog, ".contact-photo", partner);
  dialog.querySelector("#contact-title").textContent = `Contact ${partner.name}`;
  dialog.querySelector(".contact-sub").textContent = `${partner.title} · $${partner.rate}/hr`;
  dialog.querySelector(".contact-done-text").textContent =
    `Messaging isn't connected yet, so nothing went to ${partner.name} and nothing you typed was kept.`;
  dialog.showModal();
}

document.addEventListener("click", (event) => {
  const contact = event.target.closest(".contact[data-id]");
  if (contact) openContact(PARTNERS.find((partner) => partner.id === contact.dataset.id));
});
contactForm.addEventListener("submit", (event) => {
  event.preventDefault();
  contactForm.reset();
  contactForm.hidden = true;
  contactDone.hidden = false;
  contactDone.querySelector("h2").focus();
});
dialog.addEventListener("click", (event) => {
  // The dialog's own box is its children; a click on the dialog element itself is the backdrop.
  if (event.target === dialog || event.target.closest("[data-close-dialog], .dialog-close")) dialog.close();
});

// ---------- Partner profile (a stub) ----------

const profile = document.querySelector(".profile");
const optionLabel = (key, value) =>
  FILTERS.find((filter) => filter.key === key).options.find((option) => option.value === value).label;
const longDate = (iso) =>
  new Date(`${iso}T00:00`).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });

function fillList(listEl, labels) {
  listEl.replaceChildren(
    ...labels.map((label) => {
      const li = document.createElement("li");
      li.textContent = label;
      return li;
    }),
  );
}

function showProfile(partner) {
  showPhoto(profile, ".profile-photo", partner);
  profile.querySelectorAll("[data-badge]").forEach((pill) => (pill.hidden = pill.dataset.badge !== partner.badge));
  profile.querySelector(".pill--sample").hidden = !partner.test;
  profile.querySelector(".profile-name").textContent = partner.name;
  profile.querySelector(".profile-title").textContent = `${partner.title} @ ${partner.company}`;
  profile.querySelector(".profile-years span:last-child").textContent =
    `${partner.years} ${partner.years === 1 ? "year" : "years"} of experience`;
  const location = profile.querySelector(".profile-location");
  location.hidden = !partner.location;
  location.querySelector("span:last-child").textContent = partner.location;
  profile.querySelector(".profile-about").textContent = `${partner.blurb}.`;
  profile.querySelector(".profile-rate").textContent = `$${partner.rate}/hr`;

  fillList(profile.querySelector(".profile-tags"), partner.tags);
  fillList(
    profile.querySelector(".profile-services"),
    partner.services.map((service) =>
      serviceButtons.find((button) => button.dataset.service === service).textContent.trim(),
    ),
  );

  const details = [
    partner.engagement && ["Engagement type", optionLabel("engagement", partner.engagement)],
    partner.size && ["Client company size", optionLabel("size", partner.size)],
    partner.available && [
      "Availability",
      partner.available <= isoDay(new Date()) ? "Available now" : `From ${longDate(partner.available)}`,
    ],
    ["Contracts", "Hourly, retainer or project"],
  ].filter(Boolean);
  profile.querySelector(".profile-details").replaceChildren(
    ...details.flatMap(([term, value]) => {
      const dt = document.createElement("dt");
      dt.textContent = term;
      const dd = document.createElement("dd");
      dd.textContent = value;
      return [dt, dd];
    }),
  );

  profile.querySelector(".contact").dataset.id = partner.id;
  const fav = profile.querySelector(".fav");
  fav.dataset.id = partner.id;
  fav.setAttribute("aria-label", `Favorite ${partner.name}`);
  paintFavorites();
}

// ---------- Pages ----------

const siteTitle = document.title;
// Address -> page. Anything else (and "#/") is search; "#/partner/<id>" is a partner's profile.
const PAGES = {
  "#/favorites": "favorites",
  "#/contracts": "contracts",
  "#/messages": "messages",
  "#/profile": "account",
};
const PAGE_TITLES = { favorites: "Favorites", contracts: "Contracts", messages: "Messages", account: "Profile" };
// The list page a profile's "Back" link returns to, and how far down the search page was.
let listView = "search";
let searchScroll = 0;

function paintView() {
  document.body.dataset.view = view;
  document.body.classList.toggle("results", view === "search" && resultsOn);
  // Results, favorites and profiles sit in a narrower, centred column.
  document.body.classList.toggle("narrow", view !== "search" || resultsOn);
}

function route() {
  const hash = location.hash;
  const partner = hash.startsWith("#/partner/")
    ? PARTNERS.find((p) => p.id === decodeURIComponent(hash.slice("#/partner/".length)))
    : null;
  const next = partner ? "profile" : PAGES[hash] || "search";

  if (openMenu) openMenu.close();
  if (dialog.open) dialog.close();
  if (view === "search" && next !== "search") searchScroll = window.scrollY;
  view = next;
  if (view === "search" || view === "favorites") listView = view;
  paintView();

  // A partner's profile keeps the section it was opened from lit.
  const section = view === "profile" ? listView : view;
  document.querySelectorAll("[data-view-link]").forEach((link) => {
    if (link.dataset.viewLink === section) link.setAttribute("aria-current", "page");
    else link.removeAttribute("aria-current");
  });
  document.querySelectorAll(".stub").forEach((stub) => (stub.hidden = stub.dataset.page !== view));

  if (view === "profile") {
    showProfile(partner);
    const back = profile.querySelector(".back");
    back.href = listView === "favorites" ? "#/favorites" : "#/";
    back.querySelector(".back-text").textContent = listView === "favorites" ? "Back to favorites" : "Back to search";
    document.title = `${partner.name} · ${siteTitle}`;
  } else {
    if (view === "search" || view === "favorites") applyFilters();
    document.title = view === "search" ? siteTitle : `${PAGE_TITLES[view]} · ${siteTitle}`;
  }
  window.scrollTo(0, view === "search" ? searchScroll : 0);
}
window.addEventListener("hashchange", route);

// The phone's "Search" tab: back to the search page, or straight to the field when already there.
document.querySelectorAll("[data-focus-search]").forEach((link) => {
  link.addEventListener("click", (event) => {
    if (view !== "search") return;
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

paintFavorites();
route();
