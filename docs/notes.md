# Notes

The site is a Next.js app (App Router). The README explains the folders and the commands.

Addresses and headers:
- The rules for Vercel are in next.config.ts.
- "trailingSlash" sends /admin to /admin/ before any other rule. So a rule for a page needs the slash at the end.
- Google may list only the home page and the three project pages. To add a page, use searchable() from src/lib/metadata.ts, and add it to searchPages in next.config.ts and to public/sitemap.xml.
- public/google2ed793d746dd652a.html proves to Google that the site is mine. Keep it.

Christmas layer (Santa hat, tree, flying sleigh, click messages):
- Shows by itself from Dec 15 to Dec 31 (the visitor's own date).
- Test any holiday look on a computer with Ctrl + Alt + a number key (list in public/flag.js).
- To change the dates, edit the "season" line in public/flag.js.
- Test keys, so that each holiday keeps the same key: numbers belong to the first holidays (1-9, 0, - and =), and 0 is always back to normal. Each new holiday gets a letter: V Valentine's Day, E Easter, A April Fools' Day, S Sizdah Bedar, G Earth Day (green), M or O Mother's Day (the NVIDIA overlay takes Ctrl + Alt + M), F Father's Day, C Canada Day, T Thanksgiving, H Halloween, Y Yalda Night.
- src/lib/holidays/kit.js and src/styles/kit.css are the shared base of the newer scenes (size, speech bubbles, loop). April Fools' Day, Sizdah Bedar, Earth Day, Mother's Day, Father's Day, Canada Day, Thanksgiving, Halloween and Yalda Night use it. Such a look has two classes, for example "canada kit".
- Yalda Night takes over from Christmas for one night: the last day of autumn in the Persian calendar (Dec 20 or 21), from 6 in the morning until 6 the next morning.
- On Yalda Night, Grandma reads Hafez from "Poems from the Divan of Hafiz" by Gertrude Bell (1897, public domain). Those lines are exact quotes, so do not change them.
- On Halloween the name is made of bones. src/fonts/bones.woff2 is the Workbench font with every bar redrawn as a bone. The style is at the end of src/styles/kit.css.
- The drawings are plain JavaScript modules in src/lib/holidays. src/lib/holidays/index.ts loads only the ones that the date needs.

Full Monitor Check (the monitor tester) is the page at /monitor/:
- The page is in src/components/monitor. The tests are one plain JavaScript module, src/lib/monitor/engine.js.
- The engine finds elements by their id and changes them itself. If you change an id in a component, change it in the engine too.
- It has no server code. Results stay in the visitor's own browser.

Date & Time Converter is the page at /date-converter/:
- The page is in src/components/date-converter. The date rules are in src/lib/date.
- The city list (src/lib/date/cities.js) comes from GeoNames (geonames.org), license CC BY 4.0. Keep the credit in the city dropdown.

Hotel Reservation Database is the page at /hotel-front-desk/:
- It has its own README in docs/hotel-front-desk.
- It has no server. The database runs in the visitor's browser, so each visitor changes only their own copy.

Rules for project pages, so they all match:
- Each project has its own folder in src/app with its own layout.tsx and page.tsx. It opens at /folder-name/ in the same tab.
- Each project page starts with <SiteBar page="Project name" />.
- Page titles end with "- Sepehr".
- Put the title in <TypedTitle>, and it types itself (again when clicked).
- On cards, a double arrow means a page of this website. A slanted arrow means another website, which opens in a new tab.
- Do not write style={...} on elements that the server renders. The security headers block it. Use a class, or set the style in an effect.

Security:
- Pages may load code, styles and fonts only from this site, and may send data only to this site.
- Next.js puts small inline scripts in its pages, so the headers allow inline scripts. They do not allow inline styles.
- The bait addresses (/.env, /admin/ and others) are deliberate. Link to them only with a plain <a rel="nofollow">. The Link component opens pages in advance, and that sets the bait cookies for real visitors.
- Fonts are in src/fonts, so no other company is contacted when a page opens. Their licenses are in public/licenses. The license of sql.js (the hotel database) is there too.
- Never put passwords or keys in this repository. Everything a web page uses can be read by its visitors.
- The link preview needs a full address (src/lib/metadata.ts). On Vercel it uses the main domain of the project, and in other places https://sepehr.tech/.
- Vercel Web Analytics and Speed Insights are not installed. Test them with the security headers before you add them.
- The page for wrong addresses is src/app/global-not-found.tsx. Pictures for the icon and link preview are in public/img.
