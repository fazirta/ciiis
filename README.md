# Ciiis

A photobooth that runs in your phone's browser. It's free and there's no sign-up.

Live at [ciiis.vercel.app](https://ciiis.vercel.app). The site itself is in Indonesian.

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

## Running it locally

You need Node.js 26. If you use nvm, `nvm use` picks it up from `.nvmrc`.

```bash
npm install
npm run dev
```

Then open [http://localhost:3000](http://localhost:3000). There's nothing to configure: without R2 keys, shared photos go to a local `.data` folder.

Browsers only allow the camera on `localhost` and `https`. To try it on a phone, run `cloudflared tunnel --url http://localhost:3000` and open the link it prints.

Most names in the code are Indonesian. Themes and their poses are in `lib/naskah.ts`, frames are in `lib/frame.ts`. After changing either one, keep the dev server running and run `npm run images` to update the sample pictures.

## Tests

`npm test` runs the unit tests and `npm run test:e2e` runs the browser tests. For the browser tests, install Chromium once with `npx playwright install chromium`.

## Where the photos go

Photos from the regular booth never leave the phone. Sebelahan photos are encrypted in the browser before they're uploaded, and the key is in the part of the link after the `#`, which browsers don't send to the server. Hajatan photos are only uploaded when a guest agrees to share them, and they're deleted after 30 days.

## Deployment

The site runs on Vercel. Sebelahan and Hajatan need a private R2 bucket, set through the variables in `.env.example`. Give the bucket a CORS rule that allows `GET` and `PUT` from the site's address, and lifecycle rules that delete `s/` after 1 day and `h/` and `hi/` after 31 days.

## License

No license. You're welcome to read the code, but please ask before using it somewhere else.
