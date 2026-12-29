# ImpactX Proof preview

Run `npm install` and `npm run dev -- --port 5180` from this repository.
Run `npm run build` to generate the production site in `dist`.
The build generates route HTML, canonical tags, JSON-LD and a sitemap.
Serve the contents of `dist` with a static host that supports directory indexes.

The main site retains its existing components. The Chapter 1 route opens the existing story page.
The homepage introduces the Proof funnel above the existing sections.

Copy the variables from `.env.proof.example` into `.env.local` to connect approved links.
The simulation submission URL must accept a JSON POST and allow requests from the site origin.
It receives the participant fields, six decision fields and a client timestamp.
Without an endpoint the receipt is a local preview and no response is sent.
The timer and timestamp run in the browser and are not authoritative records for ranking.
Starter cards are created in the browser. Verified finishers and ranked scorecards await human review.
Confirm the workshop date and event details before publishing the event schema.
