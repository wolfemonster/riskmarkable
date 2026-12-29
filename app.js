// Industry chips: one selected at a time.
const chips = document.querySelectorAll(".chip");
chips.forEach((chip) => {
  chip.addEventListener("click", () => {
    chips.forEach((c) => c.setAttribute("aria-pressed", String(c === chip)));
  });
});

// Favorite hearts toggle.
document.querySelectorAll(".fav").forEach((fav) => {
  fav.addEventListener("click", () => {
    fav.setAttribute("aria-pressed", String(fav.getAttribute("aria-pressed") !== "true"));
  });
});

// Search filters the cards by anything written on them.
const search = document.getElementById("search");
const items = document.querySelectorAll(".card-item");
const noResults = document.querySelector(".no-results");
search.addEventListener("input", () => {
  const query = search.value.trim().toLowerCase();
  let shown = 0;
  items.forEach((item) => {
    const match = item.textContent.toLowerCase().includes(query);
    item.hidden = !match;
    if (match) shown += 1;
  });
  noResults.hidden = shown > 0;
});

// "Search" links put the cursor in the search field.
document.querySelectorAll("[data-focus-search]").forEach((link) => {
  link.addEventListener("click", (event) => {
    event.preventDefault();
    search.focus();
  });
});
