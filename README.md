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
- **Tablet and desktop** (768px and wider) borrow the Riskmarkable header, the left sidebar and the rounded results panel from the desktop frames on the "References" page.

Icons and photos in `assets/` are exported from that file.

## Not built yet

Favorites, Contracts, Messages, Profile, "Become a risk partner", "About", "Sign up / Sign in" and the Contact button have no destination: the design has no screens for them.
