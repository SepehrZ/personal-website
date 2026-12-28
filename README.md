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
  scripts/      used by the build
  docs/         notes about how things work
  build.sh      copies src into public, the folder that goes online
  render.yaml   settings for Render
  vercel.json   settings for Vercel
```

## Run it on your computer

```
sh build.sh
python3 -m http.server 8000 -d public
```

Then open http://localhost:8000
