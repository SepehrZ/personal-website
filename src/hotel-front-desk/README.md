# Hotel Reservation Database

A hotel front desk that runs entirely in the browser: reservations, guests, rooms, payments and reports, on a real SQL database.

Built from my CSIS 2300 (Database I) group project at Douglas College. I designed the E-R diagram and the MySQL database. The original front end was a set of Microsoft Access forms built by a teammate; I later made this web version, with help from AI, and it follows those forms.

![E-R diagram](er-diagram.png)

## What it does
- Room calendar (two weeks or a whole month), with new reservations made by tapping a free day
- Add, edit, search and delete guests, rooms, room types, reservations and payments
- Stops double bookings, overpayments, duplicate emails and deletes that would break a foreign key
- The project's four reports
- Shows the SQL behind every screen

## How it works
| File | Purpose |
| --- | --- |
| `hotel_mysql.sql` | The original MySQL script: five tables, sample data, report queries |
| `db.js` | The same tables and rules in SQLite, plus input checks |
| `app.js`, `index.html`, `styles.css` | The screens |
| `sql-asm.js` | sql.js, SQLite compiled to JavaScript (MIT licence) |

No server is needed. Each visitor gets a private copy of the sample data in their own browser. Refreshing the page starts it again.

## Run it
It is a page of my website, at `/hotel-front-desk/`. To run it on your own computer, use `npm run build` and `npm start` in the main folder, then open `http://localhost:8000/hotel-front-desk/`.

## Tests
In the main folder of the repo:
```
npm test                                       # database and calendar
npm start                                      # then, in a second terminal:
node src/hotel-front-desk/tests/ui.test.js     # needs Playwright
```
