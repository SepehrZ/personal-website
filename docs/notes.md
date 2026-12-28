# Notes

All website files are in `src`. The build script and host settings are in the main folder.

Static site (HTML, CSS, JS). Render uses render.yaml. Vercel uses vercel.json.
Main files in src: index.html, styles.css, app.js, flag.js, sitebar.css, robots.txt, and the monitor, hotel-front-desk and date-converter folders.

If you change an address rule or a header, change it in render.yaml and in vercel.json.
In vercel.json, "trailingSlash" sends /admin to /admin/ before any other rule. So a rule for a page needs the slash at the end.

Christmas layer (Santa hat, tree, flying sleigh, click messages):
- Shows by itself from Dec 15 to Dec 31 (the visitor's own date).
- Test any holiday look on a computer with Ctrl + Alt + a number key (list at the top of flag.js).
- To change the dates, edit the "season" line in flag.js.

Full Monitor Check (the monitor tester) is the page at /monitor/:
- Files: monitor/index.html, monitor.css, monitor.js, archivo.woff2 (its font).
- It has no server code. Results stay in the visitor's own browser.

Date & Time Converter is the page at /date-converter/:
- Files: date-converter/index.html, style.css, app.js, cities.js.
- The city list comes from GeoNames (geonames.org), licence CC BY 4.0. Keep the credit in the city dropdown.

Hotel Reservation Database is the page at /hotel-front-desk/:
- It has its own README.md in that folder.
- It has no server. The database runs in the visitor's browser, so each visitor changes only their own copy.

Rules for project pages, so they all match:
- Each project has its own folder and opens at /folder-name/ in the same tab.
- Each project page starts with the same bar, styled by /sitebar.css. Copy this into a new page and change the name:
  <link rel="stylesheet" href="/sitebar.css"> (in the head)
  <div class="sitebar" role="navigation" aria-label="Website"><a class="home" href="/#projects"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19 12H5M11 6l-6 6 6 6"/></svg>Back to website</a><span class="where"><i>Sepehr.$H / Projects / </i>Project name</span></div>
- Page titles end with "- Sepehr".
- Put data-type on the title and load /title.js, and the title types itself (again when clicked).
- On cards, a double arrow means a page of this website. A slanted arrow means another website, which opens in a new tab.

Security:
- build.sh copies only what visitors need into the folder "public", and Render and Vercel serve only that folder.
- Security headers are in render.yaml and vercel.json. Pages may load code, styles and fonts only from this site, and may not send data anywhere.
- Fonts are in /fonts, so no other company is contacted when a page opens.
- Never put passwords or keys in this folder. Everything a web page uses can be read by its visitors.
- The link preview uses https://sepehr-site.onrender.com/ in index.html (og:url and og:image). On Vercel, build.sh replaces it with the main domain of the project.
- Vercel Web Analytics and Speed Insights do not work with these headers, because pages may not send data anywhere.
- 404.html is the page for wrong addresses. Pictures for the icon and link preview are in /img.
