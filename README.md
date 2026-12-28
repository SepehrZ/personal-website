# personal-website

My personal website, built with Next.js, React and TypeScript.

Live site: https://sepehr-site.onrender.com/

## Projects on the site

- **Full monitor check** (`/monitor/`): tests a screen for dead pixels, color and refresh rate.
- **Hotel front desk** (`/hotel-front-desk/`): a hotel booking database that runs in the browser.
- **Date & time converter** (`/date-converter/`): calendars, time zones and the time between two dates.

## Folders

```
personal-website/
  src/app/         the pages, one folder for each address
  src/components/  the React components, one folder for each page
  src/lib/         the logic: database, dates, monitor tests, holiday drawings
  src/styles/      the style sheets
  src/fonts/       the fonts
  public/          files that go online as they are
  tests/           automatic tests
  docs/            notes about how things work
  next.config.ts   security headers, redirects and rewrites
  render.yaml      settings for Render
  vercel.json      tells Vercel that this is a Next.js project
```

## Run it on your computer

You need [Node.js](https://nodejs.org) 22.18 or newer.

```
npm install
npm run dev
```

Then open http://localhost:3000

| Command | What it does |
| --- | --- |
| `npm run build` | Builds the site |
| `npm start` | Runs the site that you built |
| `npm test` | Tests the hotel database and the date rules |
| `npm run test:browser` | Clicks through the hotel page in Chrome. Run `npm run build` and `npm start` first |
| `npm run lint` | Looks for mistakes in the code |
| `npm run typecheck` | Looks for mistakes in the types |

## Put it on Vercel

1. In Vercel, import this repository as a new project.
2. Keep the settings that Vercel shows.
3. Deploy.
4. To use your own domain, add it in the project under Settings > Domains. Then set the DNS records that Vercel shows you.
5. After you add a domain, deploy again. The link preview then uses the new address.

The site needs no environment variables that you set yourself.
