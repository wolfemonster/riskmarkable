# Riskmarkable

The search home for [riskmarkable.com](https://riskmarkable.com): find risk management partners by industry.

Plain HTML, CSS and JavaScript with no build step. GitHub Pages serves the `main` branch from the repository root; `CNAME` holds the custom domain.

## Run it locally

```bash
python3 -m http.server 8765
```

Then open <http://localhost:8765>.

## Where the design comes from

The Figma file "Frisk":

- **Phones** follow the two "Designs" frames (light and dark). The page picks light or dark from the system setting.
- **Tablet and desktop** (768px and wider) take their structure from the desktop wireframes ("Search 3" in the wireframe section: search bar on top, service and project filters on the left, "Best match" and "All recommendations" cards on the right) and their look from the phone design. The Riskmarkable logo comes from the "References" page.

Icons and photos in `assets/` are exported from that file.

## Not built yet

Favorites, Contracts, Messages, Profile, "Become a risk partner", the header menu and the Contact button have no destination: the design has no screens for them. On desktop, only the search bar, the service chips and the Industry field filter the list; Engagement type, Company size, Start date and Location are placeholders. The wireframes' list view with the filter bar and sort ("Search 4") is not built.

Everyone in `partners.js` after the first two entries is made-up test data. Their photos in `assets/people/` are AI-generated faces of people who do not exist, from [Personified](https://allsvgicons.com/personified-free-avatars/) by All SVG Icons, used under its [Free Asset License](https://allsvgicons.com/free-assets-license/). That licence does not allow presenting them as real people, which is why each test card carries a "Sample" label; keep the label for as long as those photos are used.
