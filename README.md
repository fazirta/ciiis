# Ciiis

A photobooth that runs in your phone's browser. It's free and there's no sign-up.

Live at [ciiis.id](https://ciiis.id). The site itself is in Indonesian.

![Photo strips made with Ciiis](app/opengraph-image.jpg)

There are three ways to use it:

- The regular booth. Pick a theme, follow the poses, then change the frame, filter, stickers and text. You can save the result as a strip, a story, a short video, a 4R print or single photos.
- Sebelahan, for two people in different places. One person takes their half and sends a link, the other one fills in the rest. The link works for 24 hours.
- Hajatan, for weddings and other events. Guests scan a QR code and take photos on their own phones. The strips end up in one album, which can also be shown on a TV.

## Stack

- [Next.js 16](https://nextjs.org) (App Router) and React 19
- TypeScript
- Tailwind CSS v4
- Canvas for the strips and [Mediabunny](https://mediabunny.dev) for the videos
- [Cloudflare R2](https://developers.cloudflare.com/r2/) for the Sebelahan and Hajatan photos
- [Vitest](https://vitest.dev) and [Playwright](https://playwright.dev) for the tests
- Vercel for hosting, with Web Analytics and Speed Insights
- [PostHog](https://posthog.com) to see which features get used, without cookies

## Running it locally

You need Node.js 26. If you use nvm, `nvm use` picks it up from `.nvmrc`.

```bash
npm install
npm run dev
```

Then open [http://localhost:3000](http://localhost:3000). There's nothing to configure: without R2 keys, shared photos go to a local `.data` folder.

Browsers only allow the camera on `localhost` and `https`. To try it on a phone, run `cloudflared tunnel --url http://localhost:3000` and open the link it prints.

Themes and their poses are in `lib/themes.ts`, frames are in `lib/frames.ts`. After changing either one, keep the dev server running and run `npm run images` to update the sample pictures.

## Tests

`npm test` runs the unit tests and `npm run test:e2e` runs the browser tests. For the browser tests, install Chromium once with `npx playwright install chromium`.

## Where the photos go

Photos from the regular booth never leave the phone. Sebelahan photos are encrypted in the browser before they're uploaded, and the key is in the part of the link after the `#`, which browsers don't send to the server. Hajatan photos are only uploaded when a guest agrees to share them. The album closes after 30 days, and each photo is deleted about a month after it was uploaded.

Event IDs, Sebelahan codes and keys are stripped from page addresses before they reach any analytics. PostHog is told things like which theme or frame was picked and whether the camera started. It never gets photos, names or the text on a strip. The events are listed in `lib/track.ts`.

## Deployment

Every push to `main` goes through the tests and is then deployed to Vercel from GitHub Actions. That needs three repository secrets: `VERCEL_TOKEN`, `VERCEL_ORG_ID` and `VERCEL_PROJECT_ID`. The app's own variables are listed in `.env.example` and are set in the Vercel project.

Sebelahan and Hajatan need a private R2 bucket with this CORS policy:

```json
[
  {
    "AllowedOrigins": ["https://ciiis.id"],
    "AllowedMethods": ["GET", "PUT"],
    "AllowedHeaders": ["content-type", "cache-control"],
    "MaxAgeSeconds": 3600
  }
]
```

It also needs two lifecycle rules, one that deletes `duos/` after 1 day and one that deletes `events/` after 31 days.

To take down an event, delete its `events/<id>/` folder from the bucket. The ID is in the album's address.

## License

Ciiis is licensed under the [AGPL-3.0](LICENSE). You can use and change the code, but if you put a modified version online, you have to share its source with the people using it.
