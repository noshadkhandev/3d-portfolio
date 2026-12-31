# Nowshad Ahmad portfolio

Use Node 24 and npm. Run `npm ci`, copy `.env.example` to `.env.local`, then run `npm run dev`. The development site opens at http://localhost:3000.

## Content

- Edit app/data.ts for identity, project links and categories, skills, services and credentials. Check the skills list before publishing. The CV and three project images come from [the previous public portfolio](https://github.com/noshadkhandev/my-portfolio/tree/HEAD/public). The original CV uses Nowshad Ahmad. Confirm the CV before launch.
- The hero devices use public/portrait.jpeg. The two crops are defined in app/portrait.ts. Run `node hero-motion.test.mjs` on Node 24 to check portrait clearance. The downloadable originals in public/certificates are smit.jpeg and google-ai.pdf. The Google preview uses google-ai.png, a 3200 × 2473 rendering of page one. Keep each certificate’s ratio in app/data.ts in sync with its preview dimensions.
- Project screenshots are displayed only in the Projects gallery. The phone crops the same image to fit. Replace images under public and adjust img in projects. Procedural Three.js geometry lives in app/Scene.tsx.
- Use the arrows, drag, swipe or focus the project stage and press the left and right arrow keys. Select the center to read the case study and explore the device previews. The same controls work on the technology stage. The All Skills button shows the full list. Update skills, icons and membership in app/data.ts and app/Showcase.tsx together.
- The default theme is dark. The theme button saves the choice locally. The portfolio uses the Asia/Karachi time zone. Service demos run locally and never charge a card or call an external API. Discuss This Project preselects the service in the contact form.

## Email and deployment

1. Add a sending domain in Resend and verify DNS. Store a sending key in RESEND_API_KEY and set CONTACT_FROM to an address on that domain. Keep secrets server-side. The API sends plain text to the configured portfolio email. Missing credentials give HTTP 503. Use provider quotas and Vercel firewall rate limits on POST /api/contact before opening traffic.
2. Push this project to a private Git repository. Import it into Vercel with the Next.js preset, Node 24 and the default root. Set SITE_URL to the full public HTTPS origin without a trailing slash, plus the two email variables. Set the build command to npm run build.
3. Deploy. Check /sitemap.xml, /robots.txt, /opengraph-image and the downloaded CV. Send a test message and confirm inbox delivery. Redeploy after changing the origin.

## Local production checks

Run `npm run build` and `npm start -- -p 3123`. In a second terminal run `npm test`. This uses installed Edge on Windows. For another Chromium browser set BROWSER_PATH to its executable. BASE_URL overrides the local origin. Screenshots go in .test. Use Lighthouse against production and check physical devices for frame rate and gestures.

Run `node experience.test.cjs` with the production server running to check the eight responsive layouts, simulated touch controls, services, certificates, themes, and WebGL scenes. The browser tests use Edge by default and support BROWSER_PATH and BASE_URL.
