# Ready-made SILKinCOM boat experiences

Local implementation, 2026-11-26. Six itineraries: central lake (1h), villas viewed from the water (2h), Laglio and Villa Oleandra (3h), grand scenic circuit including Como and Nesso (4h), private full day (8h), evening with restaurant stop (4h). All durations are reference schedules; departure changes require route and timing verification. Villa admission and land visits are not included automatically.

## Boarding and supplier assignment

No repositioning supplement at the operating base or nearby docks. Evaluate proximity along the actual navigation route, not a straight-line distance. Do not invent a universal kilometre threshold or apply EUR 100 to every boarding away from base.

- Bellano base: source rate sheet specifies EUR 100 south of Lezzeno / south of Lierna; EUR 60 north of Dervio. Other dock fees and permissions still require confirmation.
- Argegno base: published free pickup areas include Argegno, Lenno, Laglio and Lezzeno. User confirmed EUR 100 for agreed farther pickup zones around Como. Obtain a specific quote for an unclassified dock rather than assuming a price.
- Keep supplier identity, exact assigned boat and purchase costs in admin. Public photography is indicative, not an assignment guarantee.
- Select the supplier based on origin, passenger count, route feasibility and total cost including repositioning. Boat selection does not certify availability.

## Commercial status

Public final retail rates and VAT treatment are not finalized. UI therefore requests a final quote instead of publishing an invented amount. Existing list-price matching remains subject to operator review; no unverified supplier or tariff is auto-assigned. The new activity IDs are accepted by existing request/account schemas and supplier PDF validation, with reference route supplied to the operator.

## Photos

Original B&S fleet photographs authorized by the owner on 2026-11-26; source and permission recorded in output/experience/boats/bs-originals/sources.json. Three preferred exterior photographs show no visible B&S name. Website derivatives are compressed WebP; no AI retouching or content alteration. Supplier sources stay in internal records.

Little Angel now uses the authorized aerial photograph `little-angel-6.jpg` (`little-angel-aerial.webp` publicly), showing the boat without a visible name. Card and dialog crops preserve the boat. The aperitif formula uses the real B&S sharing-platter photo from https://bs-comolakeboat.it/wp-content/uploads/2026/02/img-sunset-drink-bs-boat-service.jpg, compressed as `aperitivo-tagliere.webp`. No visible B&S operator branding. A caption in all seven languages clarifies that the menu, drinks and dietary requirements are agreed in the proposal; a basic tour's prosecco does not automatically include this catering.

The aperitif now has a dedicated, always-visible full-width section below the ready boat tours on Lake Como. Large uncropped platter photograph, description and add/remove button are outside the boat-options disclosure. It uses the existing boat-package state, keeping the radio selector, saved draft and request summary synchronized.

Boat formulas are now permanently expanded on desktop and mobile. A static heading replaces the disclosure; all four formula cards and the undecided choice remain visible. Selecting a formula also shows its complete details without a second disclosure. Removed viewport-dependent opening logic; existing selection, summary and draft persistence remain unchanged.

## Confirmed pricing rule and admin import

Owner confirmed Bellano document prices are already SILKinCOM purchase costs, not an additional 10% discount. Both suppliers: 10% commercial markup + 8% management, each calculated on purchase cost, then round UP to the nearest EUR 5 per tariff line. This is an 18% markup, approximately 15.25% gross share of revenue before rounding and expenses. Suggested resale prices in the B&S document are reference values only, not added a second time.

58 rates and two suppliers imported and read back from production Supabase. Purchase cost, reference resale, 10% markup, 8% management, rounding and final price are separated in private notes. Original unrelated records preserved, backups in output/experience/admin-import. Public cards and selectors show NO prices; amounts are admin-only as explicitly instructed. New frontend and price breakdown remain local pending review.

Boat variants reference the registered rate title; a unique matching active rate can prefill the admin quote. Passenger counts exceeding a base price band stay unpriced for manual review. No automatic boarding supplement based on invented distance thresholds.

## Fleet positioning and current two-hour examples

Commercial positioning, based on photos and documented equipment rather than an onboard inspection: Comfort (Finisterre), Sport (Tornado), Venetian limousine (Victory/Agata), Classic (Little Angel), Signature wooden boat (First One). These are different styles; a visually more prestigious boat is not necessarily more expensive to acquire. Victory is particularly strong visually at its agreed purchase cost. Do not call any of these boats a Riva or promise a collector's vessel.

Two-hour private-base examples at the owner's final +10%/+8% rule, rounded up to EUR 5: Finisterre cost 495 / retail 585; Victory-Agata 1–7 guests cost 500 / retail 590; Tornado cost 585 / retail 695; Little Angel cost 600 / retail 710; First One cost 625 / retail 740. These are private admin rates, never shown in the public catalogue.

Longer Bellano trips increase absolute gross contribution, not the agreed markup percentage: 2h cost 500 / retail 590 / difference 90; 4h cost 920 / retail 1090 / difference 170; 6h cost 1260 / retail 1490 / difference 230; 8h cost 1520 / retail 1795 / difference 275.


## Additional routes and mobile verification

The original four brochure routes retain their IDs. The third is now visibly titled “Laglio e Villa Oleandra dall’acqua”, making its subject recognizable without promising access to a private residence. Two Argegno proposals use existing 8h and Magic Dinner rates for Finisterre, Tornado and First One: no new invented tariffs or DB writes. Sources: https://bs-comolakeboat.it/tours/dream-day-tour/ and https://bs-comolakeboat.it/tours/magic-dinner-tour-luxury/. There are now 23 boat variants under six routes. Restaurant is explicitly **da concordare**: no restaurant selector, named affiliation, meal-price assumption or guaranteed mooring. Meals, table, menu, evening charges and availability require final-quote confirmation.

Milan uses a real Galleria Vittorio Emanuele II photograph. Bellano, Faggeto and Nesso have three separate real location photographs, replacing their shared generic outdoor image. Credits and reuse licenses are in public/experience/cards/credits.json; only resize/WebP conversion/display crops. Responsive image manifest updated without hosted optimization. Correct real-photo captions; rejected a blurry Faggeto candidate. Source candidates and metadata retained in output/experience/location-photos.

Ready-tour layout starts with one column for mobile and switches to two columns above 650 px. Touch controls at least 44–48 px, native accessible modal with keyboard focus, no public prices. Canonicals, hreflang and WebPage/ItemList remain; six route images and anchor URLs are included in structured data. Development stays noindex. Local preview uses hostname localhost consistently with next-intl rewrites; Italian and all six other locales now return HTTP 200. Binding the dev server only to 127.0.0.1 caused the earlier Italian rewrite loop.


Final targeted checks: TypeScript; supplier PDF/email mock isolation suite; 58 tariffs/23 variants pricing and guest-band checks; six-route E2E at 320/390/1440 px (dialogs, focus, add/remove, persistence); four location-photo checks at 320/390/1440 px (distinct assets, responsive load, real captions, no overflow/JS errors). English rendered SEO checked: one H1, production canonical, 8 hreflang entries, 29 unique structured entries and six route photos, development noindex. All seven ready-tour and UI dictionaries covered. No live send, payment, push or deploy in this iteration.


## Photo diversity, 28 November

All six itinerary opening photos are distinct. Full-day First One uses authorized first-one-extra-7.jpg (premium lateral navigation view), Finisterre uses the selected interior, and Tornado uses the selected cockpit. Laglio retains the exterior First One photograph. The selected model still controls the image in card and dialog. Original source and permission inventory: output/experience/boats/bs-originals/sources.json.
