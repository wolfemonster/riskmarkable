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
const filtersDone = document.querySelector(".filters-done");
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

// ---------- Your account: saved profile edits ----------
// There are no accounts yet, so the site acts as if Chris de Wolfe is signed in. Edits to his
// profile are kept in this browser only and are applied here, before his card is built.
const ME = PARTNERS.find((partner) => partner.id === "chris-de-wolfe");
const PROFILE_KEY = "riskmarkable:profile";
const ME_ORIGINAL = { ...ME };

function loadProfile() {
  try {
    const saved = JSON.parse(localStorage.getItem(PROFILE_KEY));
    return saved && typeof saved === "object" && !Array.isArray(saved) ? saved : {};
  } catch {
    return {};
  }
}

// Puts the original profile back, then lays the edits over it. Only well-formed values count.
function applyProfile(edits) {
  Object.assign(ME, ME_ORIGINAL);
  const text = (value) => (typeof value === "string" ? value.trim().slice(0, 200) : "");
  if (text(edits.name)) ME.name = text(edits.name);
  if (text(edits.title)) ME.title = ME.profileTitle = text(edits.title);
  if (text(edits.company)) ME.company = text(edits.company);
  if (typeof edits.location === "string") ME.location = text(edits.location);
  if (typeof edits.blurb === "string") ME.blurb = text(edits.blurb);
  if (Number.isInteger(edits.years) && edits.years >= 0 && edits.years <= 70) ME.years = edits.years;
  if (Array.isArray(edits.tags)) {
    const tags = edits.tags.map(text).filter(Boolean).slice(0, 8);
    ME.tags = ME.profileTags = tags;
  }
  ME.place = (ME.location.match(/^[^,]+, [A-Z]{2}/) || [""])[0];
}
applyProfile(loadProfile());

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
  filtersDone.textContent = `Show ${shown.length} ${shown.length === 1 ? "partner" : "partners"}`;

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

// Desktop: the search button (or Enter) swaps the "Best match" headings for a result count and a
// sort menu. The logo and the Search link bring the headings back.
function showResults(on) {
  if (openMenu) openMenu.close();
  resultsOn = on;
  paintView();
  window.scrollTo(0, 0);
}
document.querySelectorAll('a[href="#/"]').forEach((link) => {
  link.addEventListener("click", () => {
    if (view === "search" && resultsOn) showResults(false);
  });
});

// "Filters" opens the rest of the filters: a panel under the bar on tablet and desktop, a sheet
// over the page (a modal dialog) on phones.
const filtersPanel = document.querySelector(".filters");
function openFilters(on) {
  if (openMenu) openMenu.close();
  if (on === filtersPanel.open) return;
  if (!on) filtersPanel.close();
  else if (desktop.matches) filtersPanel.show();
  else filtersPanel.showModal();
  filtersButton.setAttribute("aria-expanded", String(on));
}
filtersPanel.addEventListener("close", () => filtersButton.setAttribute("aria-expanded", "false"));
filtersPanel.querySelector(".filters-close").addEventListener("click", () => openFilters(false));
filtersPanel.querySelector(".filters-done").addEventListener("click", () => openFilters(false));
// A tap on the dimmed page behind the sheet closes it.
filtersPanel.addEventListener("click", (event) => {
  if (desktop.matches || event.target !== filtersPanel) return;
  const box = filtersPanel.getBoundingClientRect();
  if (event.clientY < box.top) openFilters(false);
});
filtersPanel.querySelector(".filters-clear").addEventListener("click", () => {
  ALL_FILTERS.forEach(({ key }) => setFilter(key, ""));
  state.services.clear();
  serviceButtons.forEach((button) => button.setAttribute("aria-pressed", "false"));
  setStart("");
});
barSearch.addEventListener("click", () => showResults(true));
search.addEventListener("keydown", (event) => {
  if (event.key === "Enter") showResults(true);
});
filtersButton.addEventListener("click", () => openFilters(!filtersPanel.open));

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

// With `booking`, the same form asks which of the partner's services to book.
function openContact(partner, booking = false) {
  contactForm.reset();
  contactForm.hidden = false;
  contactDone.hidden = true;
  showPhoto(dialog, ".contact-photo", partner);
  const service = dialog.querySelector(".contact-service");
  service.hidden = !booking;
  service.querySelector("select").replaceChildren(
    ...partner.offers.map((offer) => new Option(`${offer.name} · $${offer.price} ${offer.unit}`, offer.name)),
  );
  dialog.querySelector(".contact-send").textContent = booking ? "Send request" : "Send message";
  dialog.querySelector("#contact-title").textContent = booking
    ? `Book a service with ${partner.name.split(" ")[0]}`
    : `Contact ${partner.name}`;
  dialog.querySelector(".contact-sub").textContent = `${partner.title} · $${partner.rate}/hr`;
  dialog.querySelector(".contact-done-text").textContent =
    `Messaging isn't connected yet, so nothing went to ${partner.name} and nothing you typed was kept.`;
  dialog.showModal();
}

document.addEventListener("click", (event) => {
  const contact = event.target.closest(".contact[data-id]");
  if (contact) openContact(PARTNERS.find((partner) => partner.id === contact.dataset.id));
  const book = event.target.closest(".book[data-id]");
  if (book) openContact(PARTNERS.find((partner) => partner.id === book.dataset.id), true);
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

function fillList(listEl, labels) {
  listEl.replaceChildren(
    ...labels.map((label) => {
      const li = document.createElement("li");
      li.textContent = label;
      return li;
    }),
  );
}

// Small icons shared by the Services card and the reviews.
const OFFER_ICONS = {
  Consultation: "assets/profile-phone.svg",
  Retainer: "assets/profile-document-check.svg",
  Project: "assets/profile-folder-open.svg",
};

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

function iconEl(url, size) {
  const icon = el("span", "icon");
  icon.style.setProperty("--icon", `url(${url})`);
  icon.style.setProperty("--s", `${size}px`);
  return icon;
}

// ----- Availability calendar -----
// There is no booking data yet, so the free days are worked out: weekdays from the day the
// partner can start, in a pattern that is fixed per partner and week (so it does not change
// between visits).
const WEEK_PATTERNS = [[1, 2, 3, 4, 5], [1], [3, 4, 5], [], [1, 2, 3]];
const textHash = (text) => [...text].reduce((sum, ch) => (sum * 31 + ch.charCodeAt(0)) >>> 0, 7);
const FIRST_MONDAY = Date.UTC(2024, 0, 1);

function isFree(partner, date) {
  const today = isoDay(new Date());
  const from = partner.available > today ? partner.available : today;
  if (isoDay(date) < from) return false;
  const week = Math.floor((Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) - FIRST_MONDAY) / 6048e5);
  return WEEK_PATTERNS[textHash(`${partner.id}:${week}`) % WEEK_PATTERNS.length].includes(date.getDay());
}

const calendar = { partner: null, month: 0 }; // month: how many months ahead of this one
const CALENDAR_MONTHS = 12;

function paintCalendar() {
  const now = new Date();
  const first = new Date(now.getFullYear(), now.getMonth() + calendar.month, 1);
  const days = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate();
  profile.querySelector(".cal-month").textContent = first.toLocaleDateString("en-US", { month: "long", year: "numeric" });
  profile.querySelector(".cal-prev").disabled = calendar.month === 0;
  profile.querySelector(".cal-next").disabled = calendar.month === CALENDAR_MONTHS - 1;

  const cells = Array.from({ length: first.getDay() }, () => {
    const blank = el("li");
    blank.setAttribute("aria-hidden", "true");
    return blank;
  });
  for (let day = 1; day <= days; day += 1) {
    const date = new Date(first.getFullYear(), first.getMonth(), day);
    const free = isFree(calendar.partner, date);
    const weekend = date.getDay() === 0 || date.getDay() === 6;
    const cell = el("li", `cal-day${free ? " cal-day--free" : weekend ? " cal-day--weekend" : ""}`, day);
    const label = date.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" });
    cell.setAttribute("aria-label", `${label}, ${free ? "available" : "not available"}`);
    cells.push(cell);
  }
  profile.querySelector(".cal-grid").replaceChildren(...cells);
}

profile.querySelector(".cal-prev").addEventListener("click", () => {
  calendar.month = Math.max(0, calendar.month - 1);
  paintCalendar();
});
profile.querySelector(".cal-next").addEventListener("click", () => {
  calendar.month = Math.min(CALENDAR_MONTHS - 1, calendar.month + 1);
  paintCalendar();
});

function showProfile(partner) {
  showPhoto(profile, ".profile-photo", partner);
  profile.querySelector(".profile-verified").hidden = Boolean(partner.test);
  profile.querySelector(".profile-name").textContent = partner.name;
  profile.querySelector(".profile-title").textContent = partner.profileTitle || partner.title;
  profile.querySelector(".profile-years span").textContent = `${partner.years} ${partner.years === 1 ? "year" : "years"}`;
  const location = profile.querySelector(".profile-location");
  location.hidden = !partner.location;
  location.querySelector("span").textContent = partner.location;

  const contact = profile.querySelector(".contact");
  contact.dataset.id = partner.id;
  profile.querySelector(".book").dataset.id = partner.id;
  contact.textContent = `Contact ${partner.name.split(" ")[0]}`;
  const fav = profile.querySelector(".fav");
  fav.dataset.id = partner.id;
  fav.setAttribute("aria-label", `Favorite ${partner.name}`);
  paintFavorites();

  fillList(profile.querySelector(".profile-tags"), partner.profileTags || partner.tags);

  profile.querySelector(".offers").replaceChildren(
    ...partner.offers.map((offer) => {
      const row = el("li", "offer");
      const what = el("div");
      what.append(el("p", "offer-name", offer.name), el("p", "offer-note", offer.note));
      const cost = el("div");
      cost.append(el("p", "offer-price", `$${offer.price}`), el("p", "offer-unit", offer.unit));
      row.append(iconEl(OFFER_ICONS[offer.name], 24), what, cost);
      return row;
    }),
  );

  calendar.partner = partner;
  calendar.month = 0;
  paintCalendar();

  const jobs = profile.querySelector(".jobs");
  jobs.replaceChildren(
    ...partner.experience.map((job) => {
      const row = el("li", "job");
      let logo;
      if (job.logo) {
        logo = el("img", "job-logo");
        logo.src = job.logo;
        logo.alt = "";
        logo.width = 48;
        logo.height = 48;
      } else {
        logo = el("span", "job-logo avatar--initials", initials(job.company));
        logo.setAttribute("aria-hidden", "true");
      }
      const where = el("p", "job-where");
      where.append(
        el("span", "job-company", job.company),
        el("span", "job-dot"),
        el("span", "", `${job.years} ${job.years === 1 ? "year" : "years"}`),
      );
      const text = el("div");
      text.append(el("p", "job-title", job.title), where);
      row.append(logo, text);
      return row;
    }),
  );
  jobs.nextElementSibling.hidden = partner.experience.length > 0;

  const reviews = profile.querySelector(".reviews");
  reviews.replaceChildren(
    ...partner.reviews.map((review) => {
      const row = el("li", "review");
      const service = el("span");
      service.append(
        iconEl(review.service === "Consultation" ? "assets/profile-phone-small.svg" : OFFER_ICONS[review.service], 16),
        review.service,
      );
      const stars = el("span", "review-stars", review.stars);
      stars.setAttribute("aria-label", `${review.stars} out of 5 stars`);
      const star = el("img");
      star.src = "assets/profile-star.svg";
      star.alt = "";
      star.width = 16;
      star.height = 16;
      stars.append(star);
      const meta = el("p", "review-meta");
      meta.append(service, el("span", "", review.date), stars);
      row.append(el("p", "review-name", review.name), meta, el("p", "review-text", review.text));
      return row;
    }),
  );
  reviews.nextElementSibling.hidden = partner.reviews.length > 0;
  profile.querySelector(".profile-note").textContent = partner.test
    ? "This is a made-up test profile with an AI-generated photo. Its experience, reviews and availability are samples."
    : "The reviews and availability on this page are placeholders, not real feedback or bookings.";
}

// ---------- Contracts: sample documents ----------
// The agreements and the PDF builder are in contracts.js.
const contractsList = document.querySelector('[data-page="contracts"] .contracts');
const docDialog = document.querySelector(".doc-dialog");
let openContract = null;

function contractRow(contract) {
  const open = el("button", "contract-open");
  open.type = "button";
  open.dataset.contract = contract.id;
  const icon = el("span", "contract-icon");
  icon.append(iconEl("assets/profile-document-check.svg", 24));
  const text = el("span", "contract-text");
  text.append(
    el("span", "contract-title", contract.title),
    el("span", "contract-meta", `${contract.partner.name} · ${contract.kind} agreement · PDF`),
  );
  open.append(icon, text);

  const facts = el("span", "contract-facts");
  facts.append(
    el("span", `status status--${contract.status}`, CONTRACT_STATUS[contract.status]),
    el("span", "contract-when", contract.when),
  );

  const download = el("button", "contract-download");
  download.type = "button";
  download.dataset.download = contract.id;
  download.setAttribute("aria-label", `Download ${contract.title} (PDF)`);
  download.append(iconEl("assets/profile-arrow-down-tray.svg", 16));

  const row = el("li", "contract");
  row.append(open, facts, download);
  return row;
}
contractsList.replaceChildren(...CONTRACTS.map(contractRow));

function showContract(contract) {
  openContract = contract;
  const doc = contractDocument(contract);
  docDialog.querySelector("#doc-title").textContent = contract.title;
  docDialog.querySelector(".doc-file").textContent = `${contract.file} · with ${contract.partner.name}`;
  const signatures = el("div", "doc-signatures");
  signatures.append(...doc.signatures.map(([who, state]) => el("p", "doc-sign", `${who}: ${state}`)));
  docDialog.querySelector(".doc-page").replaceChildren(
    el("p", "doc-notice", doc.notice),
    el("h3", "", doc.title),
    el("p", "doc-sub", doc.subtitle),
    ...doc.sections.flatMap(([heading, text], index) => [el("h4", "", `${index + 1}. ${heading}`), el("p", "", text)]),
    el("h4", "", "Signatures"),
    signatures,
  );
  docDialog.showModal();
  docDialog.querySelector(".doc-scroll").scrollTop = 0;
}

// Saves the contract as a PDF file, built here in the browser: nothing is fetched or sent.
function downloadContract(contract) {
  const url = URL.createObjectURL(new Blob([contractPdf(contract)], { type: "application/pdf" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = contract.file;
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

// Rows open the document or download it, on the Contracts page and on the account page.
function onContractClick(event) {
  const open = event.target.closest("[data-contract]");
  const download = event.target.closest("[data-download]");
  if (open) showContract(CONTRACTS.find((contract) => contract.id === open.dataset.contract));
  if (download) downloadContract(CONTRACTS.find((contract) => contract.id === download.dataset.download));
}
contractsList.addEventListener("click", onContractClick);
docDialog.querySelector(".doc-download").addEventListener("click", () => downloadContract(openContract));
docDialog.querySelector(".doc-close").addEventListener("click", () => docDialog.close());
// A click on the dimmed page behind the viewer closes it.
docDialog.addEventListener("click", (event) => {
  if (event.target === docDialog) docDialog.close();
});

// ---------- Messages: a sample inbox ----------
// Messaging isn't connected, so these conversations are made up, with made-up test partners.
// `days` is how many days ago a message was "sent", so the inbox always looks recent.
const THREADS = [
  {
    id: "amara-okafor",
    unread: true,
    messages: [
      { me: true, days: 2, time: "3:15 PM", text: "Hi Amara, we run three boutique hotels and need a guest safety review before spring. Is that something you take on?" },
      { days: 1, time: "9:02 AM", text: "Hi! Yes, that's most of what I do. A review of three properties usually takes about two weeks. Do you have incident logs from the past year?" },
      { me: true, days: 1, time: "11:40 AM", text: "We do. I can share them once we have an agreement in place." },
      { days: 0, time: "9:42 AM", text: "Perfect. I have time early next week for a first call. Does Tuesday morning work?" },
    ],
  },
  {
    id: "rafael-monteiro",
    messages: [
      { me: true, days: 1, time: "2:20 PM", text: "Rafael, could you look over our recall plan for a new kitchen appliance?" },
      { days: 1, time: "4:05 PM", text: "Happy to. Send over the plan and your supplier list and I'll come back with notes by Friday." },
    ],
  },
  {
    id: "priya-raman",
    messages: [
      { days: 4, time: "5:31 PM", text: "Thanks for the call today. I'll put together a proposal for the continuity plan and send it over early next week." },
      { me: true, days: 4, time: "6:10 PM", text: "Great, thank you. Looking forward to it." },
    ],
  },
  {
    id: "mei-ling-zhou",
    messages: [
      { me: true, days: 9, time: "10:12 AM", text: "Do you offer a retainer for ongoing insurance reviews?" },
      { days: 9, time: "1:48 PM", text: "I do. It covers a monthly review and questions by message in between. I can send the details if that's useful." },
    ],
  },
].map((thread) => ({ ...thread, partner: PARTNERS.find((partner) => partner.id === thread.id) }));

const inbox = document.querySelector(".inbox");
const inboxList = inbox.querySelector(".inbox-list");
let openThreadId = null;

function dayLabel(days) {
  if (days === 0) return "Today";
  if (days === 1) return "Yesterday";
  const date = new Date();
  date.setDate(date.getDate() - days);
  return date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

function paintInbox() {
  inboxList.replaceChildren(
    ...THREADS.map((thread) => {
      const last = thread.messages[thread.messages.length - 1];
      const row = el("button", `inbox-row${thread.unread ? " is-unread" : ""}`);
      row.type = "button";
      row.dataset.thread = thread.id;
      if (thread.id === openThreadId) row.setAttribute("aria-current", "true");
      const photo = el("img", "inbox-photo");
      photo.src = thread.partner.photo;
      photo.alt = "";
      const text = el("span", "inbox-text");
      text.append(
        el("span", "inbox-name", thread.partner.name),
        el("span", "inbox-snippet", `${last.me ? "You: " : ""}${last.text}`),
      );
      const side = el("span", "inbox-side");
      side.append(el("span", "inbox-when", last.days === 0 ? last.time : dayLabel(last.days)));
      if (thread.unread) {
        const dot = el("span", "inbox-dot");
        dot.setAttribute("aria-label", "Unread");
        side.append(dot);
      }
      row.append(photo, text, side);
      const item = el("li");
      item.append(row);
      return item;
    }),
  );
}

function openThread(id) {
  const thread = THREADS.find((t) => t.id === id) || null;
  openThreadId = thread ? thread.id : null;
  inbox.classList.toggle("is-reading", Boolean(thread));
  inbox.querySelector(".inbox-empty").hidden = Boolean(thread);
  inbox.querySelector(".thread").hidden = !thread;
  if (thread) {
    thread.unread = false;
    inbox.querySelector(".thread-photo").src = thread.partner.photo;
    inbox.querySelector(".thread-name").textContent = thread.partner.name;
    inbox.querySelector(".thread-title").textContent = thread.partner.title;
    inbox.querySelector(".thread-profile").href = `#/partner/${thread.partner.id}`;
    const messages = inbox.querySelector(".thread-messages");
    messages.replaceChildren(
      ...thread.messages.map((message) => {
        const item = el("li", `msg${message.me ? " msg--me" : ""}`);
        item.append(
          el("p", "msg-text", message.text),
          el("p", "msg-when", `${message.me ? "You" : thread.partner.name.split(" ")[0]} · ${dayLabel(message.days)}, ${message.time}`),
        );
        return item;
      }),
    );
    messages.scrollTop = messages.scrollHeight;
  }
  paintInbox();
}

inboxList.addEventListener("click", (event) => {
  const row = event.target.closest(".inbox-row");
  if (row) openThread(row.dataset.thread);
});
inbox.querySelector(".thread-back").addEventListener("click", () => openThread(null));
// Where the list and the conversation sit side by side, the newest conversation is open from
// the start, so the right side is never blank. Phones show one at a time and start on the list.
const sideBySide = window.matchMedia("(min-width: 768px)");
function openFirstThread() {
  if (sideBySide.matches && !openThreadId) openThread(THREADS[0].id);
}
sideBySide.addEventListener("change", () => {
  if (view === "messages") openFirstThread();
});
inbox.querySelector(".thread-compose").addEventListener("submit", (event) => event.preventDefault());
paintInbox();

// ---------- Your account: a dashboard and the profile editor ----------
const account = document.querySelector(".account");
const requestsList = account.querySelector(".requests");
const accountContracts = account.querySelector(".account-contracts");
const plural = (count, one, many = `${one}s`) => `${count} ${count === 1 ? one : many}`;

function paintAccount() {
  account.querySelector(".account-photo").src = ME.photo;
  account.querySelector(".account-name").textContent = ME.name;
  account.querySelector(".account-title").textContent = `${ME.profileTitle || ME.title} · ${ME.company}`;
  account.querySelector(".account-facts").textContent = [ME.location, `${plural(ME.years, "year")} of experience`]
    .filter(Boolean)
    .join(" · ");

  // A request is a conversation you started with a partner; it needs a reply when they spoke last.
  const needReply = THREADS.filter((thread) => !thread.messages[thread.messages.length - 1].me);
  const unread = THREADS.filter((thread) => thread.unread).length;
  const live = CONTRACTS.filter((contract) => contract.status === "active").length;
  const unsigned = CONTRACTS.filter((contract) => contract.status === "awaiting").length;
  const numbers = {
    requests: [THREADS.length, needReply.length ? `${needReply.length} need a reply` : "All answered"],
    contracts: [CONTRACTS.length, `${live} active · ${unsigned} to sign`],
    unread: [unread, unread ? "In your inbox" : "All caught up"],
    favorites: [favorites.size, favorites.size ? "Saved partners" : "None saved yet"],
  };
  Object.entries(numbers).forEach(([key, [count, note]]) => {
    account.querySelector(`[data-dash="${key}"]`).textContent = count;
    account.querySelector(`[data-dash-sub="${key}"]`).textContent = note;
  });

  requestsList.replaceChildren(
    ...THREADS.map((thread) => {
      const last = thread.messages[thread.messages.length - 1];
      const contract = CONTRACTS.find((c) => c.partner === thread.partner);
      const row = el("button", `inbox-row${thread.unread ? " is-unread" : ""}`);
      row.type = "button";
      row.dataset.request = thread.id;
      const photo = el("img", "inbox-photo");
      photo.src = thread.partner.photo;
      photo.alt = "";
      const text = el("span", "inbox-text");
      text.append(
        el("span", "inbox-name", contract ? contract.title : thread.partner.name),
        el("span", "inbox-snippet", `${thread.partner.name} · ${last.me ? "You: " : ""}${last.text}`),
        el("span", `status${last.me ? "" : " status--awaiting"}`, last.me ? "Waiting for a reply" : "Reply needed"),
      );
      const side = el("span", "inbox-side");
      side.append(el("span", "inbox-when", last.days === 0 ? last.time : dayLabel(last.days)));
      if (thread.unread) {
        const dot = el("span", "inbox-dot");
        dot.setAttribute("aria-label", "Unread");
        side.append(dot);
      }
      row.append(photo, text, side);
      const item = el("li");
      item.append(row);
      return item;
    }),
  );
  accountContracts.replaceChildren(...CONTRACTS.slice(0, 3).map(contractRow));
}

// A request opens its conversation in Messages.
requestsList.addEventListener("click", (event) => {
  const row = event.target.closest("[data-request]");
  if (!row) return;
  openThread(row.dataset.request);
  location.hash = "#/messages";
});
accountContracts.addEventListener("click", onContractClick);

const editDialog = document.querySelector(".edit-dialog");
const editForm = editDialog.querySelector(".edit-form");
// What the form shows for a profile: the same words the account and the public profile show.
const profileFields = (who) => ({
  name: who.name,
  title: who.profileTitle || who.title,
  company: who.company,
  years: who.years,
  location: who.location,
  blurb: who.blurb,
  tags: (who.profileTags || who.tags).join(", "),
});

account.querySelector(".account-edit").addEventListener("click", () => {
  Object.entries(profileFields(ME)).forEach(([name, value]) => (editForm.elements[name].value = value));
  editDialog.showModal();
});

// Applies a set of edits everywhere Chris shows: the account page and his card (his public
// profile is painted afresh each time it opens).
function saveProfile(edits) {
  try {
    if (Object.keys(edits).length) localStorage.setItem(PROFILE_KEY, JSON.stringify(edits));
    else localStorage.removeItem(PROFILE_KEY);
  } catch {
    // Private windows can refuse storage; the edits still show until the page closes.
  }
  applyProfile(edits);
  const index = items.findIndex((item) => item.partner === ME);
  const card = buildCard(ME, items[index].order);
  items[index].replaceWith(card);
  items[index] = card;
  paintFavorites();
  applyFilters();
  paintAccount();
}

editForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const original = profileFields(ME_ORIGINAL);
  const typed = Object.fromEntries(Object.keys(original).map((name) => [name, editForm.elements[name].value.trim()]));
  // Keep only what differs from the original profile.
  const edits = {};
  Object.keys(original).forEach((name) => {
    if (typed[name] === String(original[name])) return;
    if (name === "years") edits.years = Number(typed.years);
    else if (name === "tags") edits.tags = typed.tags.split(",").map((tag) => tag.trim()).filter(Boolean);
    else edits[name] = typed[name];
  });
  saveProfile(edits);
  editDialog.close();
});
editDialog.querySelector(".edit-reset").addEventListener("click", () => {
  saveProfile({});
  editDialog.close();
});
editDialog.addEventListener("click", (event) => {
  if (event.target === editDialog || event.target.closest("[data-close-edit]")) editDialog.close();
});

// ---------- Become a risk partner (a stub) ----------
// Applications are not open: submitting clears the form and says so. Nothing is sent or kept.
const joinForm = document.querySelector(".join-form");
const joinDone = document.querySelector(".join-done");
function showJoinForm() {
  joinForm.hidden = false;
  joinDone.hidden = true;
}
joinForm.addEventListener("submit", (event) => {
  event.preventDefault();
  joinForm.reset();
  joinForm.hidden = true;
  joinDone.hidden = false;
  joinDone.querySelector("h2").focus();
});
// The hero's button brings the form into view and puts the cursor in it.
document.querySelector(".join-cta").addEventListener("click", () => {
  showJoinForm();
  document.querySelector(".join-apply").scrollIntoView({ behavior: "smooth", block: "start" });
  joinForm.querySelector("input").focus({ preventScroll: true });
});
joinDone.querySelector(".join-again").addEventListener("click", () => {
  showJoinForm();
  joinForm.querySelector("input").focus();
});

// ---------- Pages ----------

const siteTitle = document.title;
// Address -> page. Anything else (and "#/") is search; "#/partner/<id>" is a partner's profile.
const PAGES = {
  "#/favorites": "favorites",
  "#/contracts": "contracts",
  "#/messages": "messages",
  "#/profile": "account",
  "#/become-a-partner": "join",
};
const PAGE_TITLES = {
  favorites: "Favorites",
  contracts: "Contracts",
  messages: "Messages",
  account: "Profile",
  join: "Become a risk partner",
};
// The list page a profile's "Back" link returns to, and how far down the search page was.
let listView = "search";
let searchScroll = 0;

function paintView() {
  document.body.dataset.view = view;
  document.body.classList.toggle("results", view === "search" && resultsOn);
  // Every page sits in the same centred column, so the header lines up with it.
  document.body.classList.add("narrow");
}

function route() {
  const hash = location.hash;
  const partner = hash.startsWith("#/partner/")
    ? PARTNERS.find((p) => p.id === decodeURIComponent(hash.slice("#/partner/".length)))
    : null;
  const next = partner ? "profile" : PAGES[hash] || "search";

  if (openMenu) openMenu.close();
  if (dialog.open) dialog.close();
  if (docDialog.open) docDialog.close();
  if (editDialog.open) editDialog.close();
  if (next !== "search") openFilters(false);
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
  if (view === "messages") openFirstThread();
  if (view === "account") paintAccount();
  if (view !== "join") showJoinForm();

  if (view === "profile") {
    showProfile(partner);
    const back = profile.querySelector(".back");
    back.href = listView === "favorites" ? "#/favorites" : "#/";
    back.querySelector(".back-text").textContent = listView === "favorites" ? "Back to favorites" : "Back to all results";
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
// The panel and the sheet are opened differently, so crossing between them closes it.
desktop.addEventListener("change", () => openFilters(false));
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
