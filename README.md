# Elliana's photo story

## Run it
1. Install Node.js 22 or newer (nodejs.org).
2. In this folder: `npm install`, then `npm run dev`
3. Open http://localhost:3000

## Add her photos
Drop files into the matching folder in `photos/`:

    00-newborn  01-first-month  02-three-months  03-six-months  04-today

- JPG, PNG, WebP, AVIF or TIFF. iPhone HEIC files must be exported as JPG first.
- Photos are ordered by file name (01.jpg, 02.jpg ...).
- The first photo of the first non-empty chapter becomes the big portrait.
- After adding photos, restart `npm run dev`, or redeploy when live.

## Personalise
Edit `lib/site.ts`: birthday, text and chapters. Colours are in `app/globals.css`.

## Privacy (please read before going live)
- Set a family password with the environment variable `SITE_PASSWORD`
  (locally: put `SITE_PASSWORD=your-password` in `.env.local`).
  Any user name works. Without it, anyone with the link can see the photos.
- Location data is stripped from the copies shown on the site. Your originals
  in `photos/` keep it.
- If you use GitHub, make the repository **private**: the photos are inside it.

## Put it online
Push to a private GitHub repository, import it at vercel.com, add
`SITE_PASSWORD` under Environment Variables, then deploy.
