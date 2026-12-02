# ReUseHub

A digital material exchange for sustainable campus projects. Students list leftover project materials, other students search, reserve and collect them, then log what they built with them.

Team CODENOVA | Technology and Sustainability Project | Primary SDG: SDG 12 (Responsible Consumption and Production)

## Run it
Open `index.html` in a web browser. No install, no server, no database.

## Files
- `index.html`  structure: header, views, welcome modal
- `style.css`   design: palette tokens, layout, responsive rules
- `script.js`   logic: hash router, listings, search and filters, reserve / collect / reuse flow, validation
- `screenshots/` screens of the working prototype

## Modules working
1. Welcome modal (choose leftovers or need materials)
2. Browse: search, category chips, availability / condition / zone filters, sorting
3. List material: validated form with optional photo
4. Item page: Listed -> Reserved -> Collected -> Reused tracker
5. Reserve (Seeker), confirm collected (Lister), mark reused with a note (Seeker)
6. My reservations: reserved by me, listed by me
7. About page

## How to test the exchange
1. Open Browse and pick a listing marked Available.
2. Switch the top-bar toggle to **Seeker**, fill in name and project, press Reserve.
3. Switch to **Lister**, press Confirm collected.
4. Switch to **Seeker**, describe what you built, press Mark as reused.
5. Open My reservations to see it.

## Limitations
- No real login or student verification. The Lister / Seeker toggle only demonstrates the idea.
- Data is saved in the browser (localStorage) and is not shared between users or devices.
- The 8 starting listings are sample data. No real impact is claimed.
- Planned: real database, verified accounts, messaging, notifications, usage statistics.

## Palette
Dusty Periwinkle and Ochre Dusk: background #383b54, panels #454968 / #52577a, text #f9f8ff, accent #ffc847. Welcome modal: charcoal #12131a with pink #ff66b3 and mint #63f5c8.
