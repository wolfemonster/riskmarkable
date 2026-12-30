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

- **Phones** follow the two "Designs" frames (light and dark). The page picks light or dark from the system setting. Tablet and desktop always use the light look for now.
- **Tablet and desktop** (768px and wider) take their structure from the desktop wireframes and their look from the phone design. One bar across the top holds free search, the Type, Industry and Company size menus, the search button and "Filters". "Filters" opens a panel under the bar with the filters the bar itself does not have: services, start date and location. On phones the same button sits inside the search field and opens every filter as a sheet over the page. The partners are cards under "Best match" and "All recommendations" ("Search 3" in the wireframe section); after the search button or Enter they are the same cards with a result count and a sort menu ("Search 4"), and the logo or the Search link brings the headings back. The cards go up to four across and stay at four on wider screens. The header carries the phone tab bar's sections: Search, Favorites, Contracts and Messages as links (icons only on tablets), and Profile as the account pill on the right. The Riskmarkable logo comes from the "References" page.
- **Partner profiles** follow the "Profile" frame: the person on the left; Services, Availability, Experience and Reviews as cards on the right. The frame sets its headings in Bogart, a trial font that cannot be shipped, so the page uses Fraunces, the closest free match. The site keeps its own header rather than the frame's.

Icons and photos in `assets/` are exported from that file.

## Pages

It is one HTML page; the part after `#` in the address picks what shows:

- `#/` — search (the default).
- `#/favorites` — the partners you have hearted. Favorites are kept in the browser's local storage, so they stay after a reload but do not follow you to another device.
- `#/contracts` — sample agreements with test partners (`contracts.js`). Each opens in a document viewer and downloads as a PDF, which is built in the browser from the same text; every one is marked "Sample document. Not a real agreement."
- `#/profile` — your own profile: an empty state for now.
- `#/messages` — a sample inbox: made-up conversations with test partners, an empty state until one is picked, and a reply box that is switched off.
- `#/partner/<id>` — a partner's profile, opened by clicking anywhere on a card except Contact and the heart. The id is the name in lower case with dashes (`#/partner/chris-de-wolfe`).

Favorites, Contracts, Messages, Profile and the contact form are **stubs**, built without a design to follow. What is real and what is not on a partner's profile:

- Chris de Wolfe's title, tags, prices, work history and reviews are the ones drawn in the "Profile" frame. The reviews are the design's placeholders, not client feedback, so the card says "Sample".
- Everyone else's prices are worked out from their hourly rate. Test partners get a made-up work history and made-up reviews. Brian Wobensmith's location (Arlington, VA) and work history are placeholders too: the design gives him neither.
- Availability is worked out, not booked: weekdays from the day the partner can start, in a pattern fixed per partner and week.
- "Resume" has no file behind it yet and is greyed out.
- The Contact button opens a form, but there is nowhere to send it yet. Submitting says so, and nothing typed is sent or kept.

## Not built yet

"Become a risk partner" has no destination. Profile (your own account) is an empty page, and Contracts and Messages are samples: there are no accounts, contracts or messaging behind them, and the design has no screens for them. Sending a contact message needs a backend. The search bar, the service chips and all five project filters work. Start date keeps partners who are free to start by the chosen day. Location lists the places partners are in, and is also the "Location" control at the top of the phone layout. The industries are the phone design's (Hospitality, Product, Consumer, Aviation), not the wireframes' placeholder list.

Everyone in `partners.js` after the first two entries is made-up test data, including their engagement type, company size and the day they are free to start (counted from today, so the spread never goes stale); the two design partners have none of these, so they only show under "All types", "All sizes" and "Any dates". Their photos in `assets/people/` are AI-generated faces of people who do not exist, from [Personified](https://allsvgicons.com/personified-free-avatars/) by All SVG Icons, used under its [Free Asset License](https://allsvgicons.com/free-assets-license/). That licence does not allow presenting them as real people, which is why each test card carries a "Sample" label; keep the label for as long as those photos are used.
