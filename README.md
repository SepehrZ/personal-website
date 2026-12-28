# personal-website

My personal website. Plain HTML, CSS and JavaScript, with no frameworks.

Live site: https://sepehr-site.onrender.com/

## Projects on the site

- **Full monitor check** (`src/monitor`): tests a screen for dead pixels, colour and refresh rate.
- **Hotel front desk** (`src/hotel-front-desk`): a hotel booking database that runs in the browser.
- **Date & time converter** (`src/date-converter`): calendars, time zones and the time between two dates.

## Folders

```
personal-website/
  src/          the website
  scripts/      used by the build, and a small server for testing
  docs/         notes about how things work
  package.json  commands: build, start and test
  build.sh      copies src into public, the folder that goes online
  render.yaml   settings for Render
  vercel.json   settings for Vercel
```

## Run it on your computer

```
npm run build
npm start
```

Then open http://localhost:8000

You need [Node.js](https://nodejs.org) 18 or newer. There are no packages to install.
On Windows, run the build in Git Bash or WSL.

`npm test` runs the tests for the hotel database.

## Put it on Vercel

1. In Vercel, import this repository as a new project.
2. Keep the settings that Vercel shows. They come from `vercel.json`.
3. Deploy.
4. To use your own domain, add it in the project under Settings > Domains. Then set the DNS records that Vercel shows you.
5. After you add a domain, deploy again. The link preview then uses the new address.

The site needs no environment variables that you set yourself.
