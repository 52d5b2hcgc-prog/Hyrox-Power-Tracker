# HYROX Power Tracker

This folder is ready to publish as a website or installable web app.

## Easiest Website Option

Use Netlify Drop:

1. Go to `https://app.netlify.com/drop`.
2. Drag this whole folder into the page.
3. Netlify gives you a public link that anyone can open.

## Other Hosting Options

This is a static website, so it also works on Vercel, GitHub Pages, Cloudflare Pages, or any normal web host. Upload these files together:

- `index.html`
- `styles.css`
- `app.js`
- `manifest.webmanifest`
- `service-worker.js`
- `icon.svg`

## App Behavior

When hosted on `https`, the tracker can be installed from supported browsers as an app. Records are saved in each person’s own browser storage, so different people will not see one shared leaderboard yet.

To make everyone log into the same shared database, add a backend such as Supabase, Firebase, or Airtable.
