# GORZ. interactive showroom

React + Three.js + Vite storefront inspired by the supplied Showrail video and screenshots, using the GORZ catalogue and supplied product photography.

## Run

```sh
npm install
npm run dev
```

Open the URL printed by Vite. For a distributable static site, run `npm run build`; deploy the `dist` directory. `npm run preview` serves that build locally.

## Included

- Curved reflective chrome rail, metal hangers and hover-facing garments.
- Draggable orbit and lineup collections, hanging price tags, soft contact shadows.
- Full product studio with drag rotation, front/back controls, colour and size selection.
- Mobile layouts, keyboard-accessible controls, focus-trapped dialogs, reduced-motion support and motion pause.
- Product grid, filters, saved shopping bag and Shopify cart permalink checkout on gorz.store.

## Assets and rendering

Transparent assets are in `public/garments/`. Kabul, Sovereign Mind and Lonely Wolf were extracted using the built-in image-generation tool from files in the user's ZIP. The Unshaken black file in that ZIP and the ivory image from GORZ already had transparency and were reused.

Exact background-extraction prompt used for each of the three edits:

> Use case: background-extraction. Edit target: the supplied GORZ T-shirt product photograph. Remove ONLY the background and any hanger. Keep the exact shirt silhouette, fabric texture, lighting, print, words and logo unchanged. Isolate the complete garment front facing, centered with 5% transparent margin on all sides. No cast shadow, no background, no new graphics. Actual transparent alpha PNG. This is an e-commerce product asset, preserve identity meticulously.

The garment engine now builds continuous oval cross-sections from the smoothed photo silhouette, with rounded torso and shoulder volume and closed ends. The front graphic uses projected UV coordinates; the back uses a fabric material. Frame-rate-independent damping keeps interactions responsive. The latest solid-volume revision passes the production build but has not been visually verified because local browser access was unavailable. These are real interactive meshes derived from photographs, not scanned or manufacturer-supplied garment models. Back surfaces and depth are approximations and are labelled in the viewer. Five showroom entries represent four designs, including two actual Unshaken colour variants. Other catalogue items retain their product photography.

For production-accurate 360-degree views, replace these approximate shells with garment GLB models and verified front/back textures.

## Commerce

`src/catalogue.json` is a snapshot of GORZ's public Shopify catalogue taken on 18 December 2026. Prices are USD. Inventory and prices are not live-synced; Shopify confirms current availability, shipping and totals at checkout. No checkout credentials or payment details are collected here. The live gorz.store theme has not been changed or deployed.

## Verification

- Production build.
- Desktop rack, orbit and product studio rendered in-browser.
- Mobile rack and product viewer checked at 390 × 844.
- Size L selection, add to bag, subtotal and removal verified.
- Checkout permalink verified against the selected Shopify variant; no purchase performed.

Key files: `src/App.jsx` (storefront and shopping flow), `src/GarmentScene.jsx` (scene interaction and animation), `src/garment.js` (garment meshes), `src/showroom.css` (reference-inspired presentation).
