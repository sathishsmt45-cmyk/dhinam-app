# Dhinam

A personal life tracker for Sathish. Tasks, money, body, and food live in one phone-sized app. It is installable, works offline, and keeps every entry on the device.

Currency is INR (₹). “Today” follows India time (`Asia/Kolkata`).

## Stack

Vite, React, and TypeScript, styled with Tailwind. Charts use Recharts. The service worker comes from `vite-plugin-pwa`.

Data is stored in IndexedDB (`dhinam`). If IndexedDB is blocked, the app falls back to `localStorage`. There is no account and no server, which is why this is a static Vite app rather than a hosted backend: one `dist/` folder deploys anywhere that serves files.

## Run locally

```bash
npm install
npm run dev
```

Open [http://127.0.0.1:47321](http://127.0.0.1:47321).

```bash
npm test          # date, streak, money, calorie, and backup checks
npm run build     # typecheck, then write dist/ plus the service worker
npm run preview   # serve the production build
```

## What’s in the app

Bottom tabs: Home, Tasks, Money, Body, Food. Settings sits behind the gear.

- **Tasks.** Add, edit, delete. Priority, optional due date, daily habits with a streak. Today, upcoming, and done.
- **Money.** Income and expenses in ₹, custom categories, a monthly summary, spending by category, and income vs expense. Debts show total, paid, remaining, and a progress bar. A payment can also be recorded as a Debt/EMI expense.
- **Body.** Exercise library (push-ups, squats, pull-ups, plank, and the rest, each with a muscle group and a short how-to), custom exercises, and a daily log of sets, reps, added weight or minutes, plus a calorie estimate. Three plans — beginner home, 3-day split, fat loss cardio — start in one tap and fill the week’s rest days. Workout streak, and a 7-day chart of minutes and sessions. Weight with a goal and trend, measurements, steps, and water.
- **Food.** Breakfast, lunch, snacks, dinner, with calories and optional protein, carbs, and fat. A daily calorie ring, shared water intake, a built-in list of common Indian foods, custom foods, and a weekly calorie chart.

Home summarises the day and puts remaining debt first.

English is the default. Settings switches main labels to Tamil, and the theme between light, dark, and the phone’s setting.

## Your data

Nothing is uploaded. Export a JSON backup from Settings whenever you change phones or clear the browser. Import replaces what is on the phone, and the app downloads the current book first.

Sample data is optional. Home offers it when the book is empty, and Settings can remove only those tagged entries or erase everything while keeping your name, language, theme, and goals.

## Install as an app

Use a production build (`npm run build` then `npm run preview`, or a deployed URL).

- Android / desktop Chrome: menu → Install app, or the Install button in Settings when the browser offers it.
- iPhone: Share → Add to Home Screen.

After the first online open, the service worker keeps the app shell available offline. Entries were already local.

## Deploy

`npm run build` writes `dist/`. Routes use hashes (`#/money`), so the host does not need SPA rewrites.

- **Vercel.** Import the repo, framework Vite, output `dist`.
- **Netlify.** Build command `npm run build`, publish directory `dist`.
- **GitHub Pages.** Publish `dist`. For a project site (`https://user.github.io/repo/`), set `base` in `vite.config.ts` to `'/repo/'` and set the manifest `start_url` and `scope` to the same path.

The PWA needs HTTPS, which all three provide.

## Exercise demos

Demos work offline and need no video site. Twelve exercises use two-frame photos from
[free-exercise-db](https://github.com/yuhonas/free-exercise-db) (Unlicense / public domain), bundled as small
images. The other six (burpees, cycling, yoga, pike push-ups, jumping jacks, calf raises) are animated SVG
stick figures drawn for this app. Custom exercises can use an uploaded image/GIF or an image link.

## Privacy note

All data stays in your browser. The optional PIN lock hides the app from casual snoopers; it does not encrypt
your data and is not included in backup files. Web reminders work best while the app is open or installed.
