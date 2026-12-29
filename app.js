// Builds the partner cards from partners.js, then wires up search, industry chips and favorites.

const list = document.querySelector(".cards");
const template = document.getElementById("card-template");
const noResults = document.querySelector(".no-results");
const search = document.getElementById("search");
const chips = document.querySelectorAll(".chip");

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

  item.querySelector(".card-name").textContent = partner.name;
  item.querySelector(".card-role").textContent = partner.title;
  item.querySelector(".card-company").textContent = `@ ${partner.company}`;
  item.querySelector(".card-blurb").textContent = partner.blurb;
  item.querySelector(".card-rate").textContent = `$${partner.rate}/hr`;
  item.querySelector(".fav").setAttribute("aria-label", `Favorite ${partner.name}`);

  const tags = item.querySelector(".tags");
  partner.tags.forEach((tag) => {
    const li = document.createElement("li");
    li.textContent = tag;
    tags.append(li);
  });

  item.dataset.industry = partner.industry;
  item.dataset.text = [partner.name, partner.title, partner.company, partner.blurb, ...partner.tags]
    .join(" ")
    .toLowerCase();
  return item;
}

list.append(...PARTNERS.map(buildCard));
const items = [...list.children];

// Show the cards that match both the selected industry and the search text.
let industry = "global";

function applyFilters() {
  const query = search.value.trim().toLowerCase();
  let shown = 0;
  items.forEach((item) => {
    const match =
      (industry === "global" || item.dataset.industry === industry) &&
      item.dataset.text.includes(query);
    item.hidden = !match;
    if (match) shown += 1;
  });
  noResults.hidden = shown > 0;
  list.scrollLeft = 0;
}

search.addEventListener("input", applyFilters);

chips.forEach((chip) => {
  chip.addEventListener("click", () => {
    chips.forEach((c) => c.setAttribute("aria-pressed", String(c === chip)));
    industry = chip.dataset.industry;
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
