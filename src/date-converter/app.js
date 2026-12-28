/* Date & Time Converter
   No libraries. The browser already knows calendars and time zones (Intl), so we ask it.
   Order of this file: helpers, calendars, time zones, time between, date box, zone picker, the three tabs. */
(function () {
  'use strict';

  /* ================= small helpers ================= */
  var DAY = 86400000; /* milliseconds in one day */

  function $(selector) { return document.querySelector(selector); }
  function $$(selector) { return Array.from(document.querySelectorAll(selector)); }

  /* make an element, with an optional class and text */
  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text != null) node.textContent = text;
    return node;
  }
  function button(className, text) {
    var b = el('button', className, text);
    b.type = 'button';
    return b;
  }
  function plural(n, word) { return n.toLocaleString('en-US') + ' ' + word + (n === 1 ? '' : 's'); }

  /* read a short message to screen readers only */
  function say(text) { $('#say').textContent = text; }

  /* Date.UTC turns year 26 into 1926, so set the year by hand */
  function utc(y, m, d, h, mi, s) {
    var date = new Date(0);
    date.setUTCFullYear(y, m - 1, d);
    date.setUTCHours(h || 0, mi || 0, s || 0, 0);
    return date;
  }

  /* making a formatter is slow, so keep each one after its first use */
  var formatters = {};
  function format(locale, options) {
    var key = locale + JSON.stringify(options);
    if (!formatters[key]) formatters[key] = new Intl.DateTimeFormat(locale, options);
    return formatters[key];
  }
  /* turn a date into an object such as {year:'2026', month:'12', day:'27'} */
  function pieces(date, locale, options) {
    var out = {};
    format(locale, options).formatToParts(date).forEach(function (p) { out[p.type] = p.value; });
    return out;
  }

  /* Nothing is kept between visits: every visit starts fresh, with today's date.
     Choices left by an older version are deleted. */
  var saved = {};
  try { localStorage.removeItem('date-converter'); } catch (e) { /* storage blocked: nothing to delete */ }
  window.addEventListener('pageshow', function (e) { if (e.persisted) location.reload(); });
  function save(name, value) { saved[name] = value; }

  /* ================= calendars ================= */
  /* type:   can you type a date in it? (the others have leap months or eras, so they are read only)
     common: shown before "Show all"
     start:  its first day, written as a Gregorian date */
  var CALS = [
    { id: 'gregory', name: 'Gregorian', group: 'Solar', type: true, common: true, start: [1, 1, 1] },
    { id: 'persian', name: 'Persian (Solar Hijri)', group: 'Solar', type: true, common: true, start: [622, 3, 21] },
    { id: 'indian', name: 'Indian National', group: 'Solar', type: true, common: true, start: [79, 3, 22] },
    { id: 'buddhist', name: 'Buddhist', group: 'Solar', type: true, start: [1, 1, 1] },
    { id: 'coptic', name: 'Coptic', group: 'Solar', type: true, months: 13, start: [284, 8, 29] },
    { id: 'ethiopic', name: 'Ethiopic', group: 'Solar', type: true, months: 13, start: [8, 8, 27] },
    { id: 'roc', name: 'Minguo (Taiwan)', group: 'Solar', type: true, yearDigits: 3, start: [1912, 1, 1] },
    { id: 'japanese', name: 'Japanese', group: 'Solar', start: [1, 1, 1] },
    { id: 'hebrew', name: 'Hebrew', group: 'Lunisolar', common: true, start: [1, 1, 1] },
    { id: 'chinese', name: 'Chinese', group: 'Lunisolar', common: true, start: [1, 1, 1] },
    { id: 'dangi', name: 'Korean (Dangi)', group: 'Lunisolar', start: [1, 1, 1] },
    { id: 'islamic-umalqura', name: 'Islamic (Umm al-Qura)', group: 'Lunar', type: true, common: true, start: [622, 7, 19] },
    { id: 'islamic-civil', name: 'Islamic (civil)', group: 'Lunar', type: true, start: [622, 7, 19] }
  ];
  function calInfo(id) { return CALS.find(function (c) { return c.id === id; }); }

  /* Calendar dates are kept as noon UTC. Noon keeps them away from midnight mistakes. */
  function noon(y, m, d) { return utc(y, m, d, 12); }
  function dayNumber(date) { return Math.floor(date.getTime() / DAY); }
  function dayToDate(n) { return new Date(n * DAY + DAY / 2); }
  function today() { var now = wallClock(new Date(), LOCAL); return noon(now.y, now.m, now.d); }
  function startDay(cal) { var s = calInfo(cal).start; return dayNumber(noon(s[0], s[1], s[2])); }
  var LAST_DAY = dayNumber(noon(9999, 12, 31));

  /* Browsers have mistakes in three moon calendars (Chrome puts Chinese New Year 2027 one day late),
     so the real month lengths are stored here. Outside these years the browser's answer is used.
     Every 4 letters are one year, written in base 36: leap month x 8192 + one bit per month (1 = 30 days, 0 = 29).
     Made with the Python packages hijridate (1343-1500), lunar_python (1901-2099) and korean_lunar_calendar (1912-2049). */
  var TABLES = {
    'islamic-umalqura': { year: 1343, first: [1924, 8, 1],
      odd: {'1343-9': 28, '1345-5': 31, '1345-8': 28, '1348-11': 31, '1348-12': 28, '1349-10': 28, '1349-11': 31, '1364-8': 28}, /* a few old months really had 28 or 31 days */
      data: '02y5011w0285019o00oc005x01xx028a026t011x01wt012i028l00yc02mt018r00wn02mt011x011x02mt01g502mt011x011x' +
      '02mt01cl011x02w502lm023u02j90191012q02p5011x023u011x010t02250122011x01fx02mr02ms011y02mt00k502mt02ms' +
      '02md0191010t021p0122025101be02mj010q021j00xa01va012k028l023u021h00x901ul00ka015l02pe02as028a021h00j9' +
      '012t029602c202bo02a10239010t014d029601ck02q102oi023q01ue00j2012l00oa028l023u01u500wt01ul00je014l014a' +
      '02mt023e01ta00ha0125025601ck01b9011n023b011q023y014c02ax02oi0279018r02i30122028l01ci02w502tm0239010t' +
      '023x00oc01g901ci01at010t021n00xm01x600qc0295028i023q00xi01v100ks01cp02wi02ms02lm021i00xa01v102ne028k' +
      '027d0237010r021j0112024501be02vn' },
    'chinese': { year: 1901, first: [1901, 2, 19], data:
      '01g202w5100a018r023f0thy012i028p0h8y01g217ad027902170zor00j1012j0ew902p51e3602vm02lh10st021i00ja0tkl' +
      '01ck02w90ioi02vm14iu010r021j0zau028q01ck0lvt01ft1cpf0237010r13yz023x012i0uol02as02890hw302391cfh0112' +
      '023x0zvu014i02p10oqy02mi1gnp023b011y141h025101ci0s6d02w5018q0lg7023f1cgq012i0295107m028i02790tor0217' +
      '1inf00j1012l146h02p502oi0v1h02lh1wel021i00ja131x01cl02w911n602vm02li0l06021j1iom00nu01cl103t01ft01ar' +
      '0tgr010r021n0guy012i1dn902as028910ur0239010t0re502451p62015e02p117pm02mi02hh0tgu011y02450gxe01ci14th' +
      '01et018r0y3b02i301220l3q0295224y028i0279174b021700x70wnv014d02960i1e02oi1e0502lh021h0zot00xi014l0lnu' +
      '02x51klu02vm02li13yu021j00ye0qmt01g501ft0lub01ar1cff010r021n0ztm012i02910tvu028a1jth0239010t14190245' +
      '014a0rl102p102mi0olx02hi1d8u011y02450zw201ci02w50s3u01aj1h1z00x70123142e029601g20tut0285022z0gpn' },
    'dangi': { year: 1912, first: [1912, 2, 18], data:
      '027902170za3023x012i0ew902ax1dn602oi02lh10st01ue00j90tkd01ck02p50ihe02vm14iu010n021j0zau025601ck0lux' +
      '01ft1cpf0237010r13yz01v102960uok02as02890hw302391cff010t023x0zu202pe02p00oqx02mi1jth023a011y141h0251' +
      '01ci0s6d02w502tm0lg6023f1cgm012i028p107m01g201et0tor02171i9700j1012j146h02p502oi0un902lh1wel021i00ja' +
      '167h01ck02p511g202vm02li0l06021j1i9i028q01ck0yix01ft01ar0tgn010r021n0guy00oa1dn902as028910ur0239010t' +
      '0l0d023x1p62015e02p111e202mi02390tgt011y02450gx601ci14th02w502tm0y3a02hn01220l3p0295224y01g2027916bv' +
      '021700x70wnv012l02950i1e02oi1e0502lh02190zot00ja014l' }
  };
  /* open a table into a list of months: {day: first day number, y, m, leap} */
  function monthsOf(table) {
    if (table.months) return table.months;
    table.months = [];
    var day = dayNumber(noon(table.first[0], table.first[1], table.first[2]));
    for (var i = 0; i < table.data.length; i += 4) {
      var code = parseInt(table.data.slice(i, i + 4), 36);
      var leapMonth = Math.floor(code / 8192);
      var count = leapMonth ? 13 : 12;
      for (var n = 0; n < count; n++) {
        var isLeap = leapMonth > 0 && n === leapMonth; /* the leap month comes right after its twin */
        var m = leapMonth && n >= leapMonth ? n : n + 1;
        table.months.push({ day: day, y: table.year + i / 4, m: m, leap: isLeap });
        var odd = table.odd && table.odd[(table.year + i / 4) + '-' + m];
        day += odd || ((code >> n) & 1 ? 30 : 29);
      }
    }
    table.end = day;
    return table.months;
  }
  function lookUp(date, cal) {
    var table = TABLES[cal];
    if (!table) return null;
    var months = monthsOf(table), day = dayNumber(date);
    if (day < months[0].day || day >= table.end) return null;
    var low = 0, high = months.length - 1;
    while (low < high) {
      var middle = Math.ceil((low + high) / 2);
      if (months[middle].day <= day) low = middle; else high = middle - 1;
    }
    return { y: months[low].y, m: months[low].m, d: day - months[low].day + 1, leap: months[low].leap };
  }

  /* These two only count years from another start, so no lookup is needed */
  var YEAR_SHIFT = { buddhist: 543, roc: -1911 };

  /* year, month and day numbers of a date in any calendar you can type in */
  function numbers(date, cal) {
    if (YEAR_SHIFT[cal]) return { y: date.getUTCFullYear() + YEAR_SHIFT[cal], m: date.getUTCMonth() + 1, d: date.getUTCDate() };
    var known = lookUp(date, cal);
    if (known) return known;
    var p = pieces(date, 'en-US-u-ca-' + cal, { year: 'numeric', month: 'numeric', day: 'numeric', timeZone: 'UTC' });
    return { y: parseInt(p.relatedYear || p.year, 10), m: parseInt(p.month, 10), d: parseInt(p.day, 10),
      leap: /[a-z]/i.test(p.month) }; /* a leap month comes back as "6bis" */
  }

  var ERAS = [['Reiwa', 2019, 5, 1], ['Heisei', 1989, 1, 8], ['Showa', 1926, 12, 25], ['Taisho', 1912, 7, 30], ['Meiji', 1868, 10, 23]];
  function japaneseYear(date) {
    var era = ERAS.find(function (e) { return date >= noon(e[1], e[2], e[3]); });
    var year = date.getUTCFullYear();
    return era ? era[0] + ' ' + (year - era[1] + 1) : String(year);
  }

  /* a date written out in one calendar, such as "Dey 6, 1405" */
  /* Only the Gregorian calendar is written both ways, so only that one follows the Day/Month choice.
     Every other calendar keeps its own order: month before day in East Asia, day before month in the rest. */
  var MONTH_FIRST = ['chinese', 'dangi', 'japanese', 'roc'];
  function orderOf(cal) {
    if (cal === 'gregory') return order;
    return MONTH_FIRST.includes(cal) ? 'mdy' : 'dmy';
  }
  /* "27 December 2026" or "December 27, 2026" */
  function inOrder(cal, month, day, year) {
    return orderOf(cal) === 'dmy' ? day + ' ' + month + ' ' + year : month + ' ' + day + ', ' + year;
  }
  function writeDate(date, cal) {
    if (dayNumber(date) < startDay(cal)) return 'Before year 1';
    var n;
    if (cal === 'japanese' || YEAR_SHIFT[cal]) {
      var part = pieces(date, 'en-US', { month: 'long', day: 'numeric', timeZone: 'UTC' });
      return inOrder(cal, part.month, part.day, cal === 'japanese' ? japaneseYear(date) : numbers(date, cal).y);
    }
    if (cal === 'chinese' || cal === 'dangi') { /* these months have numbers, not names */
      n = numbers(date, cal);
      return (n.leap ? 'Leap month ' : 'Month ') + n.m + ', day ' + n.d + ', ' + n.y;
    }
    if (cal === 'islamic-umalqura') {
      n = numbers(date, cal);
      return inOrder(cal, islamicMonth(n.m), n.d, n.y);
    }
    var p = pieces(date, 'en-US-u-ca-' + cal, { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' });
    return inOrder(cal, p.month, p.day, p.year);
  }
  function islamicMonth(m) {
    var date = findDate('islamic-civil', 1448, m, 1); /* any year works, only the name is needed */
    return pieces(date, 'en-US-u-ca-islamic-civil', { month: 'long', timeZone: 'UTC' }).month;
  }
  function longDate(date) {
    var p = pieces(date, 'en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC' });
    return p.weekday + ', ' + inOrder('gregory', p.month, p.day, p.year);
  }

  /* The other direction: find the day that has this year, month and day.
     Days are in order, so halve the search again and again, like looking up a word in a dictionary. */
  function findDate(cal, y, m, d) {
    var target = (y * 14 + m) * 32 + d;
    var low = startDay(cal), high = LAST_DAY;
    while (low < high) {
      var middle = Math.floor((low + high) / 2);
      var p = numbers(dayToDate(middle), cal);
      if ((p.y * 14 + p.m) * 32 + p.d < target) low = middle + 1; else high = middle;
    }
    var found = numbers(dayToDate(low), cal);
    return found.y === y && found.m === m && found.d === d ? dayToDate(low) : null;
  }

  /* say in plain words why a typed date does not work */
  function explain(cal, y, m, d) {
    var info = calInfo(cal), months = info.months || 12;
    if (y < 1) return 'The year starts at 1.';
    if (m < 1 || m > months) {
      var swapped = m >= 1 && d >= 1 && d <= months && m <= 31;
      return 'The month goes from 1 to ' + months + '.' + (swapped && cal === 'gregory' ? ' If ' + m + ' is the day, change the date order.' : '');
    }
    if (d < 1) return 'The day starts at 1.';
    var first = findDate(cal, y, m, 1);
    if (!first) return 'That date is out of range. This page works up to the year 9999 (Gregorian).';
    var length = 31;
    while (length > 1 && !findDate(cal, y, m, length)) length--;
    var monthName = cal === 'islamic-umalqura' ? islamicMonth(m) : pieces(first, 'en-US-u-ca-' + (YEAR_SHIFT[cal] ? 'gregory' : cal), { month: 'long', timeZone: 'UTC' }).month;
    return monthName + ' ' + y + ' has only ' + length + ' days.';
  }

  /* ================= time zones ================= */
  var LOCAL = 'UTC';
  try { LOCAL = Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC'; } catch (e) { /* keep UTC */ }
  /* Since BC stopped changing its clocks in 2026, some phones there call their zone "Dawson Creek", a small BC town
     that has always been on UTC-7. The time is the same, so show the name most people in BC expect.
     Dawson Creek can still be picked from the list. */
  if (LOCAL === 'America/Dawson_Creek') LOCAL = 'America/Vancouver';

  /* well-known cities first: zone, name to show, country, extra words you can search for */
  var COMMON = [
    ['America/Vancouver', 'Vancouver', 'Canada', 'bc british columbia pacific pst'],
    ['America/Edmonton', 'Calgary / Edmonton', 'Canada', 'alberta mountain mst'],
    ['America/Winnipeg', 'Winnipeg', 'Canada', 'manitoba central cst'],
    ['America/Toronto', 'Toronto / Montreal', 'Canada', 'ontario quebec eastern est'],
    ['America/Halifax', 'Halifax', 'Canada', 'nova scotia atlantic'],
    ['America/Los_Angeles', 'Los Angeles', 'United States', 'usa la california pacific pst'],
    ['America/Denver', 'Denver', 'United States', 'usa colorado mountain mst'],
    ['America/Chicago', 'Chicago', 'United States', 'usa illinois central cst'],
    ['America/New_York', 'New York', 'United States', 'usa nyc eastern est'],
    ['America/Mexico_City', 'Mexico City', 'Mexico', ''],
    ['America/Sao_Paulo', 'São Paulo', 'Brazil', 'rio'],
    ['Europe/London', 'London', 'United Kingdom', 'uk england gmt bst'],
    ['Europe/Paris', 'Paris', 'France', 'cet'],
    ['Europe/Berlin', 'Berlin', 'Germany', 'munich frankfurt cet'],
    ['Europe/Istanbul', 'Istanbul', 'Turkey', 'türkiye ankara'],
    ['Europe/Moscow', 'Moscow', 'Russia', ''],
    ['Africa/Cairo', 'Cairo', 'Egypt', ''],
    ['Africa/Lagos', 'Lagos', 'Nigeria', ''],
    ['Asia/Riyadh', 'Riyadh', 'Saudi Arabia', 'jeddah mecca'],
    ['Asia/Dubai', 'Dubai', 'United Arab Emirates', 'uae abu dhabi'],
    ['Asia/Tehran', 'Tehran', 'Iran', 'persia'],
    ['Asia/Karachi', 'Karachi', 'Pakistan', 'lahore islamabad'],
    ['Asia/Kolkata', 'Delhi / Mumbai', 'India', 'kolkata calcutta bangalore ist'],
    ['Asia/Bangkok', 'Bangkok', 'Thailand', ''],
    ['Asia/Shanghai', 'Beijing / Shanghai', 'China', ''],
    ['Asia/Hong_Kong', 'Hong Kong', 'Hong Kong', ''],
    ['Asia/Manila', 'Manila', 'Philippines', ''],
    ['Asia/Singapore', 'Singapore', 'Singapore', ''],
    ['Asia/Seoul', 'Seoul', 'South Korea', 'kst'],
    ['Asia/Tokyo', 'Tokyo', 'Japan', 'osaka jst'],
    ['Australia/Sydney', 'Sydney', 'Australia', 'canberra'],
    ['Pacific/Auckland', 'Auckland', 'New Zealand', 'wellington']
  ];

  /* time zone names: short name, minutes ahead of UTC, full name.
     These never change with the season: PST is always UTC-8 and PDT is always UTC-7. */
  var NAMED = [
    ['UTC', 0, 'Coordinated Universal Time'], ['GMT', 0, 'Greenwich Mean Time'],
    ['PST', -480, 'Pacific Standard Time'], ['PDT', -420, 'Pacific Daylight Time'],
    ['MST', -420, 'Mountain Standard Time'], ['MDT', -360, 'Mountain Daylight Time'],
    ['CST', -360, 'Central Standard Time'], ['CDT', -300, 'Central Daylight Time'],
    ['EST', -300, 'Eastern Standard Time'], ['EDT', -240, 'Eastern Daylight Time'],
    ['AST', -240, 'Atlantic Standard Time'], ['ADT', -180, 'Atlantic Daylight Time'],
    ['NST', -210, 'Newfoundland Standard Time'], ['NDT', -150, 'Newfoundland Daylight Time'],
    ['AKST', -540, 'Alaska Standard Time'], ['AKDT', -480, 'Alaska Daylight Time'], ['HST', -600, 'Hawaii Standard Time'],
    ['BRT', -180, 'Brasilia Time'], ['ART', -180, 'Argentina Time'],
    ['WET', 0, 'Western European Time'], ['BST', 60, 'British Summer Time'],
    ['CET', 60, 'Central European Time'], ['CEST', 120, 'Central European Summer Time'],
    ['EET', 120, 'Eastern European Time'], ['EEST', 180, 'Eastern European Summer Time'],
    ['MSK', 180, 'Moscow Time'], ['TRT', 180, 'Turkey Time'],
    ['WAT', 60, 'West Africa Time'], ['CAT', 120, 'Central Africa Time'], ['SAST', 120, 'South Africa Standard Time'], ['EAT', 180, 'East Africa Time'],
    ['AST (Arabia)', 180, 'Arabia Standard Time'], ['IRST', 210, 'Iran Standard Time'], ['GST', 240, 'Gulf Standard Time'],
    ['PKT', 300, 'Pakistan Standard Time'], ['IST', 330, 'India Standard Time'], ['NPT', 345, 'Nepal Time'],
    ['ICT', 420, 'Indochina Time'], ['CST (China)', 480, 'China Standard Time'], ['HKT', 480, 'Hong Kong Time'],
    ['SGT', 480, 'Singapore Time'], ['PHT', 480, 'Philippine Time'], ['JST', 540, 'Japan Standard Time'], ['KST', 540, 'Korea Standard Time'],
    ['AWST', 480, 'Australian Western Standard Time'], ['ACST', 570, 'Australian Central Standard Time'],
    ['AEST', 600, 'Australian Eastern Standard Time'], ['AEDT', 660, 'Australian Eastern Daylight Time'],
    ['NZST', 720, 'New Zealand Standard Time'], ['NZDT', 780, 'New Zealand Daylight Time']
  ];
  /* every UTC offset in use, from UTC-12 to UTC+14, in minutes (the extra ones are half and quarter hours) */
  var OFFSETS = [-570, -210, 210, 270, 330, 345, 390, 525, 570, 630, 765];
  for (var hour = -12; hour <= 14; hour++) OFFSETS.push(hour * 60);
  OFFSETS.sort(function (a, b) { return a - b; });
  function offsetText(minutes) {
    var size = Math.abs(minutes), rest = size % 60;
    return (minutes < 0 ? '-' : '+') + Math.floor(size / 60) + (rest ? ':' + String(rest).padStart(2, '0') : '');
  }

  /* A zone with a fixed distance from UTC is written "PST@-480": the name, then the minutes.
     Browsers know city zones only, so for these the clock is moved by hand and then read as UTC. */
  var FIXED = {};
  NAMED.forEach(function (z) { FIXED[z[0] + '@' + z[1]] = z[1]; });
  OFFSETS.forEach(function (m) { FIXED['UTC' + offsetText(m) + '@' + m] = m; });
  /* Daylight saving comes from the browser, which knows the rules of every zone.
     These places changed their rules in 2026, so an old phone or browser may still have the old ones.
     Their new time is written here: minutes ahead of UTC, from when, until when. Source: IANA time zone data 2026f. */
  var NEW_RULES = {};
  [[-420, '2026-11-01T00:00:00Z', '', 'America/Vancouver'],                                          /* BC stays on UTC-7 */
    [-360, '2026-11-01T00:00:00Z', '', 'America/Edmonton America/Yellowknife America/Inuvik'],        /* Alberta, NWT: UTC-6 */
    [-300, '2026-11-01T00:00:00Z', '', 'America/Winnipeg America/Rainy_River'],                       /* Manitoba: UTC-5 */
    [0, '2026-09-20T01:00:00Z', '', 'Africa/Casablanca Africa/El_Aaiun'],                          /* Morocco: UTC+0 */
    [-240, '2026-11-01T00:00:00Z', '2027-03-14T12:00:00Z', 'America/Havana']                          /* Cuba: this winter only */
  ].forEach(function (r) {
    r[3].split(' ').forEach(function (tz) { NEW_RULES[tz] = [r[0], new Date(r[1]), r[2] ? new Date(r[2]) : Infinity]; });
  });

  /* a city that has no zone of its own is written "San Diego|America/Los_Angeles": its name, then the zone it uses */
  function realZone(tz) { return tz.split('|').pop(); }
  function inZone(date, tz) {
    if (!(tz in FIXED)) {
      tz = realZone(tz);
      var rule = NEW_RULES[tz];
      if (rule && date >= rule[1] && date < rule[2]) return { date: new Date(date.getTime() + rule[0] * 60000), tz: 'UTC' };
      return { date: date, tz: tz };
    }
    return { date: new Date(date.getTime() + FIXED[tz] * 60000), tz: 'UTC' };
  }
  /* some browsers still use the old spelling of a city */
  var NEW_NAMES = { Calcutta: 'Kolkata', Saigon: 'Ho Chi Minh', Katmandu: 'Kathmandu', Rangoon: 'Yangon', Kiev: 'Kyiv',
    Godthab: 'Nuuk', Faeroe: 'Faroe', Asmera: 'Asmara', Truk: 'Chuuk', Ponape: 'Pohnpei', Enderbury: 'Kanton' };

  function cityOf(tz) {
    if (tz in FIXED) return tz.split('@')[0];
    if (tz.includes('|')) return tz.split('|')[0];
    var row = COMMON.find(function (c) { return c[0] === tz; });
    if (row) return row[1];
    var city = tz.split('/').pop().replace(/_/g, ' ');
    if (city === 'Kolkata' || city === 'Calcutta') return 'Delhi / Mumbai';
    return NEW_NAMES[city] || city;
  }
  function isZone(tz) {
    if (typeof tz !== 'string') return false;
    if (tz in FIXED) return true;
    try { format('en-US', { timeZone: realZone(tz) }); return true; } catch (e) { return false; }
  }

  /* what a wall clock in this zone shows at this moment */
  function wallClock(date, tz) {
    var there = inZone(date, tz);
    var p = pieces(there.date, 'en-US', { timeZone: there.tz, hourCycle: 'h23', era: 'short', year: 'numeric', month: 'numeric',
      day: 'numeric', hour: 'numeric', minute: 'numeric', second: 'numeric' });
    var year = /^B/.test(p.era) ? 1 - p.year : +p.year; /* 1 BC is year 0 */
    return { y: year, m: +p.month, d: +p.day, h: +p.hour % 24, mi: +p.minute, s: +p.second };
  }
  /* how far the zone is ahead of UTC at this moment, in milliseconds */
  function offset(date, tz) {
    var w = wallClock(date, tz);
    return utc(w.y, w.m, w.d, w.h, w.mi, w.s).getTime() - Math.floor(date.getTime() / 1000) * 1000;
  }
  function offsetLabel(tz, date) {
    var minutes = Math.round(offset(date, tz) / 60000);
    var sign = minutes < 0 ? '-' : '+';
    minutes = Math.abs(minutes);
    var rest = minutes % 60;
    return 'UTC' + sign + Math.floor(minutes / 60) + (rest ? ':' + String(rest).padStart(2, '0') : '');
  }

  /* A clock time in a zone -> the real moment.
     When clocks change, a time can be skipped (none) or happen twice. "problem" says which one. */
  function toMoment(w, tz) {
    var asUtc = utc(w.y, w.m, w.d, w.h, w.mi, w.s).getTime();
    var before = offset(new Date(asUtc - DAY), tz);
    var after = offset(new Date(asUtc + DAY), tz);
    var fits = [before, after].filter(function (o, i, list) {
      return list.indexOf(o) === i && offset(new Date(asUtc - o), tz) === o;
    });
    if (!fits.length) return { date: new Date(asUtc - before), problem: 'skipped' };
    var times = fits.map(function (o) { return asUtc - o; });
    return { date: new Date(Math.min.apply(null, times)), problem: fits.length > 1 ? 'twice' : '' };
  }

  /* show 3:45 PM or 15:45, the same way as this device */
  var HOUR12 = new Intl.DateTimeFormat(undefined, { hour: 'numeric' }).resolvedOptions().hour12 !== false;
  function clockText(date, tz, seconds) {
    var there = inZone(date, tz);
    var options = { timeZone: there.tz, hour: 'numeric', minute: '2-digit' };
    if (seconds) options.second = '2-digit';
    if (HOUR12) options.hour12 = true; else options.hourCycle = 'h23';
    return format('en-US', options).format(there.date);
  }
  function dateText(date, tz) {
    var there = inZone(date, tz);
    var p = pieces(there.date, 'en-US', { timeZone: there.tz, weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' });
    return p.weekday + ', ' + inOrder('gregory', p.month, p.day, p.year);
  }
  /* "5 h 30 min ahead of you" */
  function compareToYou(date, tz) {
    var minutes = Math.round((offset(date, tz) - offset(date, LOCAL)) / 60000);
    if (minutes === 0) return 'Same time as you';
    var size = Math.abs(minutes), h = Math.floor(size / 60), mi = size % 60;
    var text = [h ? h + ' h' : '', mi ? mi + ' min' : ''].filter(Boolean).join(' ');
    return text + (minutes > 0 ? ' ahead of you' : ' behind you');
  }
  /* a kind note when the clocks changed at the chosen time */
  function clockChangeNote(moment, tz) {
    if (!moment) return '';
    var city = cityOf(tz);
    if (moment.problem === 'skipped') {
      return 'The clocks in ' + city + ' jump forward past that time, so this uses ' + clockText(moment.date, tz) + ' instead.';
    }
    if (moment.problem === 'twice') return 'That time happens twice in ' + city + ' because the clocks go back. This uses the first one.';
    return '';
  }

  /* ================= time between ================= */
  /* Count like a person: whole months, then whole days, then hours and minutes. */
  function gapBetween(a, b, tz) {
    var low = a <= b ? a : b, high = a <= b ? b : a;
    var start = wallClock(low, tz), end = wallClock(high, tz);

    /* the moment that is this many months and days after the start */
    function step(months, days) {
      if (!months && !days) return low;
      var monthIndex = start.m - 1 + months;
      var y = start.y + Math.floor(monthIndex / 12), m = monthIndex % 12 + 1;
      var lastDay = utc(y, m + 1, 0).getUTCDate(); /* January 31 + 1 month = last day of February */
      var day = utc(y, m, Math.min(start.d, lastDay) + days);
      return toMoment({ y: day.getUTCFullYear(), m: day.getUTCMonth() + 1, d: day.getUTCDate(), h: start.h, mi: start.mi, s: start.s }, tz).date;
    }
    /* the most whole days that fit after this many months */
    function wholeDays(months) {
      var days = Math.ceil((high - step(months, 0)) / DAY) + 1;
      while (days > 0 && step(months, days) > high) days--;
      return days;
    }

    var months = (end.y - start.y) * 12 + end.m - start.m;
    while (months > 0 && step(months, 0) > high) months--;
    var days = wholeDays(months);
    var seconds = Math.floor((high - step(months, days)) / 1000);
    var total = high - low;
    return {
      direction: Math.sign(b - a),
      years: Math.floor(months / 12), months: months % 12, days: days,
      hours: Math.floor(seconds / 3600), minutes: Math.floor(seconds / 60) % 60, seconds: seconds % 60,
      totalDays: wholeDays(0), totalHours: Math.floor(total / 3600000)
    };
  }

  /* ================= date box: Day / Month / Year boxes plus a month to pick from ================= */
  var dateBoxes = [];
  var order = saved.order === 'mdy' ? 'mdy' : 'dmy';

  /* The zone list always opens straight under its button. If the screen is too short, the page glides down
     to show it, and glides back when the list closes. */
  var calm = matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';
  var backTo = null, holdId = 0;
  function placeList(pop, anchor, list) {
    clearTimeout(holdId);
    document.body.style.minHeight = '';
    list.style.height = '';
    var spot = anchor.getBoundingClientRect(), other = pop.offsetHeight - list.offsetHeight;
    var height = Math.max(120, Math.min(list.offsetHeight, window.innerHeight - spot.height - other - 28));
    list.style.height = height + 'px'; /* fixed, so nothing moves while you type */
    var missing = Math.ceil(spot.bottom + other + height + 14 - window.innerHeight);
    backTo = missing > 0 ? window.scrollY : null;
    if (missing > 0) window.scrollBy({ top: missing, behavior: calm });
  }
  function leaveList() {
    if (backTo === null) return;
    /* closing makes the page shorter: keep its height for a moment, so it glides back instead of snapping */
    document.body.style.minHeight = document.documentElement.scrollHeight + 'px';
    window.scrollTo({ top: backTo, behavior: calm });
    backTo = null;
    holdId = setTimeout(function () { document.body.style.minHeight = ''; }, 600);
  }

  /* Open a pop-up where there is room: under its button, or above it when the bottom of the screen is too close.
     It never makes the page longer, so the page does not jump. */
  function placePopup(pop, anchor, list) {
    pop.classList.remove('up');
    if (list) { placeList(pop, anchor, list); return; }
    var spot = anchor.getBoundingClientRect(), gap = 14;
    var below = window.innerHeight - spot.bottom - gap, above = spot.top - gap;
    var need = pop.offsetHeight;
    if (need <= below) return;
    pop.classList.toggle('up', above > below);
  }

  /* a small calendar drawing for the button */
  function calendarIcon() {
    var NS = 'http://www.w3.org/2000/svg';
    var svg = document.createElementNS(NS, 'svg'), path = document.createElementNS(NS, 'path');
    svg.setAttribute('viewBox', '0 0 20 20');
    svg.setAttribute('aria-hidden', 'true');
    path.setAttribute('d', 'M3 5h14v12H3zM3 9h14M7 2.5V6M13 2.5V6');
    svg.append(path);
    return svg;
  }

  function makeDateBox(host, prefix, label, onChange) {
    var cal = 'gregory';
    var date = today();      /* the last good date */
    var good = true;         /* false while the boxes are empty or wrong */
    var view = null;         /* month shown in the picker */
    var jumped = false;      /* true just after a full box moved us to the next one by itself */

    host.setAttribute('role', 'group');
    host.setAttribute('aria-label', label);
    var fields = el('div', 'fields');
    var note = el('p', 'note');
    note.id = prefix + 'note';
    note.setAttribute('role', 'status');
    var pickBtn = button('pick');
    pickBtn.id = prefix + 'pick';
    pickBtn.setAttribute('aria-label', 'Pick from calendar');
    pickBtn.append(calendarIcon());
    pickBtn.setAttribute('aria-expanded', 'false');
    var grid = el('div', 'grid');
    grid.id = prefix + 'grid';
    grid.hidden = true;
    pickBtn.setAttribute('aria-controls', grid.id);

    /* the three boxes */
    var box = {}, wraps = {};
    [['d', 'Day', 2, 'DD'], ['m', 'Month', 2, 'MM'], ['y', 'Year', 4, 'YYYY']].forEach(function (row) {
      var key = row[0];
      var input = el('input');
      input.type = 'text';
      input.inputMode = 'numeric';
      input.autocomplete = 'off';
      input.id = prefix + key;
      input.maxLength = row[2];
      input.placeholder = row[3];
      input.setAttribute('aria-describedby', note.id);
      var name = el('label', 'fl sr', row[1]);
      name.htmlFor = input.id;
      wraps[key] = el('span', 'fld fld-' + key);
      wraps[key].append(input, name);
      box[key] = input;
      input.onfocus = function () { input.select(); };
      input.oninput = function () { typed(key); };
      input.onpointerdown = function () { jumped = false; };
      input.onchange = function () { check(true); };
      input.onkeydown = function (e) { moveByKey(e, key); };
      input.onpaste = function (e) { pasteDate(e); };
    });
    var readOnly = el('b', 'vo');

    function keys() { return orderOf(cal) === 'dmy' ? ['d', 'm', 'y'] : ['m', 'd', 'y']; }

    /* put the boxes (with slashes) in the chosen order; what was typed stays */
    function arrange() {
      fields.textContent = '';
      if (orderRow) {
        orderRow.hidden = cal !== 'gregory';
        /* calendars with one format show it instead of a switch */
        fixedRow.hidden = cal === 'gregory' || !calInfo(cal).type;
        fixedRow.textContent = orderOf(cal) === 'dmy' ? 'Day / Month / Year' : 'Month / Day / Year';
      }
      if (!calInfo(cal).type) { fields.append(readOnly); return; }
      var k = keys();
      fields.append(wraps[k[0]], el('span', 'slash', '/'), wraps[k[1]], el('span', 'slash', '/'), wraps[k[2]]);
    }
    function showDate() {
      readOnly.textContent = writeDate(date, cal);
      if (!calInfo(cal).type) return;
      var tooEarly = dayNumber(date) < startDay(cal);
      var n = numbers(date, cal);
      box.d.value = tooEarly ? '' : n.d;
      box.m.value = tooEarly ? '' : n.m;
      box.y.value = tooEarly ? '' : n.y;
    }

    function typed(key) {
      var input = box[key];
      input.value = input.value.replace(/\D/g, '');
      jumped = false;
      check(false);
      var next = box[keys()[keys().indexOf(key) + 1]];
      if (next && input.value.length === 2) { next.focus(); jumped = true; }
    }
    /* "/" goes to the next box, Backspace in an empty box goes back */
    function moveByKey(e, key) {
      var place = keys().indexOf(key);
      if (['/', '-', '.', ' '].includes(e.key)) {
        e.preventDefault();
        /* in 25/12/2027 the page already moved on after "25", so that "/" must not move it again */
        if (jumped) return;
        if (box[key].value && place < 2) box[keys()[place + 1]].focus();
      }
      else jumped = false;
      if (e.key === 'Backspace' && !box[key].value && place > 0) {
        e.preventDefault();
        box[keys()[place - 1]].focus();
      }
      if (e.key === 'Enter') check(true);
    }
    /* pasting 27/12/2026 or 2026-12-27 fills all three boxes */
    function pasteDate(e) {
      var found = e.clipboardData.getData('text').match(/\d+/g);
      if (!found || found.length !== 3) return;
      e.preventDefault();
      var k = found[0].length > 2 ? ['y', 'm', 'd'] : keys();
      k.forEach(function (name, i) { box[name].value = found[i].slice(0, box[name].maxLength); });
      check(true);
    }

    /* read the boxes. "done" is true when the person has finished typing */
    function check(done) {
      var message = '', found = null;
      var full = box.d.value && box.m.value && box.y.value;
      var usual = calInfo(cal).yearDigits || 4;
      if (!full) {
        if (done) message = 'Please fill in the day, month and year.';
      } else if (usual === 4 && box.y.value.length < 3) {
        /* 26 could mean 1926 or 2026, so ask instead of guessing (0026 still works for the real year 26) */
        if (done) message = 'Please type all 4 digits of the year.';
      } else if (done || box.y.value.length >= usual) {
        found = findDate(cal, +box.y.value, +box.m.value, +box.d.value);
        if (!found) message = explain(cal, +box.y.value, +box.m.value, +box.d.value);
      }
      /* do not complain about empty boxes while moving between them */
      var inside = fields.contains(document.activeElement);
      if (!full && inside && done) message = '';
      setNote(message);
      good = !!found;
      if (found) { date = found; view = null; if (!grid.hidden) drawGrid(); }
      onChange();
    }
    function setNote(message) {
      if (note.textContent !== message) note.textContent = message;
      ['d', 'm', 'y'].forEach(function (k) { box[k].setAttribute('aria-invalid', message ? 'true' : 'false'); });
    }
    /* leaving the whole group with a box still empty: now it is fair to ask */
    fields.addEventListener('focusout', function (e) {
      if (calInfo(cal).type && !fields.contains(e.relatedTarget)) setTimeout(function () { if (!good) check(true); }, 0);
    });

    /* ---- month picker (always Gregorian) ---- */
    function drawGrid(focusDay) {
      if (!view) view = { y: date.getUTCFullYear(), m: date.getUTCMonth() + 1 };
      grid.textContent = '';
      var first = noon(view.y, view.m, 1);
      var title = format('en-US', { month: 'long', year: 'numeric', timeZone: 'UTC' }).format(first);

      var head = el('div', 'ghead');
      head.append(arrow('«', 'Previous year', -12), arrow('‹', 'Previous month', -1), el('span', 'gtitle', title),
        arrow('›', 'Next month', 1), arrow('»', 'Next year', 12));
      var week = el('div', 'gweek');
      week.setAttribute('aria-hidden', 'true');
      ['S', 'M', 'T', 'W', 'T', 'F', 'S'].forEach(function (letter) { week.append(el('span', '', letter)); });

      var days = el('div', 'gdays');
      for (var i = 0; i < first.getUTCDay(); i++) days.append(el('span'));
      var count = utc(view.y, view.m + 1, 0).getUTCDate();
      var chosen = date.getUTCFullYear() === view.y && date.getUTCMonth() + 1 === view.m ? date.getUTCDate() : 0;
      for (var day = 1; day <= count; day++) days.append(dayButton(day, chosen));
      grid.append(head, week, days);
      if (cal !== 'gregory') grid.append(el('p', 'muted small', 'This picker shows Gregorian months.'));
      if (focusDay) days.querySelectorAll('button')[Math.min(focusDay, count) - 1].focus();
    }
    function moveMonth(by) {
      var to = noon(view.y, view.m + by, 1);
      if (dayNumber(to) < startDay('gregory') || dayNumber(to) > LAST_DAY) return false;
      view = { y: to.getUTCFullYear(), m: to.getUTCMonth() + 1 };
      return true;
    }
    function arrow(sign, name, by) {
      var b = button('gnav', sign);
      b.setAttribute('aria-label', name);
      b.onclick = function () {
        moveMonth(by);
        drawGrid();
        grid.querySelector('[aria-label="' + name + '"]').focus();
        say(grid.querySelector('.gtitle').textContent);
      };
      return b;
    }
    function dayButton(day, chosen) {
      var b = button('gday' + (day === chosen ? ' on' : ''), day);
      var thisDay = noon(view.y, view.m, day);
      b.setAttribute('aria-label', longDate(thisDay));
      b.setAttribute('aria-pressed', String(day === chosen));
      if (dayNumber(thisDay) === dayNumber(today())) b.classList.add('today');
      b.tabIndex = day === (chosen || 1) ? 0 : -1; /* one Tab stop; arrow keys do the rest */
      b.onclick = function () {
        set(thisDay);
        toggleGrid(false); /* done: close it, so the answer is in view */
        pickBtn.focus({ preventScroll: true });
        onChange();
      };
      b.onkeydown = function (e) {
        var jump = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[e.key];
        var months = { PageUp: -1, PageDown: 1 }[e.key];
        if (!jump && !months) return;
        e.preventDefault();
        if (months) { if (moveMonth(months)) drawGrid(day); return; }
        var to = dayToDate(dayNumber(thisDay) + jump);
        if (dayNumber(to) < startDay('gregory') || dayNumber(to) > LAST_DAY) return;
        view = { y: to.getUTCFullYear(), m: to.getUTCMonth() + 1 };
        drawGrid(to.getUTCDate());
      };
      return b;
    }
    function toggleGrid(open) {
      grid.hidden = !open;
      pickBtn.setAttribute('aria-expanded', String(open));
      pickBtn.setAttribute('aria-label', open ? 'Close calendar' : 'Pick from calendar');
      view = null;
      if (open) { drawGrid(); placePopup(grid, field); }
    }
    pickBtn.onclick = function () { toggleGrid(grid.hidden); };
    host.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && !grid.hidden) { toggleGrid(false); pickBtn.focus(); }
    });

    function set(newDate) {
      date = newDate;
      good = true;
      setNote('');
      showDate();
      if (!grid.hidden) { view = null; drawGrid(); }
    }

    /* one line: the date with its calendar button, then extra buttons such as Today */
    var field = el('div', 'datefield');
    field.append(fields, pickBtn);
    var actions = el('div', 'dateline');
    actions.append(field);
    host.classList.add('datebox');
    host.append(actions, grid, note);
    /* Day/Month or Month/Day, right under the date it belongs to */
    var orderRow = el('div', 'radios order');
    var fixedRow = el('p', 'fixedorder');
    if (prefix !== 'f1_') host.append(orderRow, fixedRow); /* Time between has two dates: one choice, under the last one */
    /* a click anywhere else closes the month picker */
    document.addEventListener('pointerdown', function (e) { if (!grid.hidden && !host.contains(e.target)) toggleGrid(false); });
    arrange();
    showDate();

    var api = {
      get: function () { return good ? date : null; },
      set: set,
      actions: actions,
      arrange: arrange,
      redraw: onChange,
      setCalendar: function (id) { cal = id; arrange(); set(date); if (dayNumber(date) < startDay(id)) setNote('This calendar starts later than your last date. Type a new date.'); }
    };
    dateBoxes.push(api);
    return api;
  }

  /* the Day/Month choice appears wherever a date is typed; all copies stay the same */
  function setupOrder() {
    $$('.order').forEach(function (row, i) {
      row.setAttribute('role', 'radiogroup');
      row.setAttribute('aria-label', 'Date order');
      [['dmy', 'Day/Month'], ['mdy', 'Month/Day']].forEach(function (choice) {
        var label = el('label'), radio = el('input');
        radio.type = 'radio';
        radio.name = 'order' + i;
        radio.value = choice[0];
        radio.checked = order === choice[0];
        radio.onchange = function () {
          order = choice[0];
          save('order', order);
          $$('.order input').forEach(function (r) { r.checked = r.value === order; });
          dateBoxes.forEach(function (b) { b.arrange(); b.redraw(); }); /* the boxes swap and the answers are rewritten */
        };
        label.append(radio, choice[1]);
        row.append(label);
      });
    });
  }

  /* ================= zone picker: a dropdown with a search box ================= */
  var zoneList = null;
  /* lower case without accents, so "sao" finds "São" */
  function simple(text) { return text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase(); }

  /* which countries use a zone, asked from the browser (older browsers skip this) */
  function countriesByZone() {
    var found = {};
    try {
      var names = new Intl.DisplayNames('en', { type: 'region', fallback: 'none' });
      var letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
      letters.forEach(function (one) {
        letters.forEach(function (two) {
          var name = names.of(one + two);
          if (!name) return;
          var place = new Intl.Locale('und-' + one + two);
          var zones = place.getTimeZones ? place.getTimeZones() : place.timeZones;
          (zones || []).forEach(function (z) { (found[z] = found[z] || []).push(name); });
        });
      });
    } catch (e) { /* city search still works */ }
    return found;
  }
  /* thousands of extra cities live in cities.js; it is only fetched when a city list is opened */
  var here = document.currentScript.src, cityFile = '';
  function loadCities(done) {
    if (cityFile) return;
    cityFile = 'loading';
    var script = document.createElement('script');
    script.src = here.replace(/app\.js.*$/, 'cities.js');
    script.onload = function () {
      var known = {}, zoneOk = {};
      var now = new Date(), label = {};
      var offsetOf = function (tz) { return label[tz] || (label[tz] = offsetLabel(tz, now)); };
      buildZoneList().forEach(function (z) { if (z.kind === 'city') known[simple(z.name) + offsetOf(z.tz)] = z.place; });
      window.CITY_NAMES.split('|').forEach(function (text) {
        var part = text.split('~'), place = window.CITY_PLACES[part[1]], tz = place[1], id = part[0] + '|' + tz;
        if (!(tz in zoneOk)) zoneOk[tz] = isZone(tz);
        if (!zoneOk[tz]) return;
        /* already in the short list? (its place is the country, or a continent when the browser knows no country) */
        var twin = known[simple(part[0]) + offsetOf(tz)];
        if (twin && (twin === place[0].split(', ').pop() || /^(Asia|Europe|Africa|America|Pacific|Atlantic|Indian|Australia|Arctic|Antarctica)$/.test(twin))) return;
        zoneList.push({ tz: id, name: part[0], place: place[0], common: false, kind: 'more', search: simple(part[0] + ' ' + place[0]) });
      });
      done();
    };
    script.onerror = function () { cityFile = ''; }; /* the short list still works; try again next time */
    document.head.append(script);
  }
  function buildZoneList() {
    if (zoneList) return zoneList;
    var all = [];
    try { all = Intl.supportedValuesOf('timeZone'); } catch (e) { /* the common cities are enough */ }
    var countries = countriesByZone();
    function entry(tz, name, place, words, common, kind) {
      return { tz: tz, name: name, place: place, common: common, kind: kind || 'city',
        search: simple([name, place, words, tz.replace(/[_/]/g, ' ')].join(' ')) };
    }
    var list = COMMON.filter(function (c) { return isZone(c[0]); })
      .map(function (c) { return entry(c[0], c[1], c[2], c[3], true); });
    var used = list.map(function (z) { return z.name; });
    var others = all.filter(function (tz) { return !/^Etc\//.test(tz) && !used.includes(cityOf(tz)); }).map(function (tz) {
      var where = countries[tz] || [];
      var place = where.length === 1 ? where[0] : tz.split('/')[0];
      return entry(tz, cityOf(tz), place, where.join(' '), false);
    });
    others.sort(function (a, b) { return a.name.localeCompare(b.name); });
    var named = NAMED.map(function (z) { return entry(z[0] + '@' + z[1], z[0], z[2], '', false, 'name'); });
    var offsets = OFFSETS.map(function (m) { return entry('UTC' + offsetText(m) + '@' + m, 'UTC' + offsetText(m), 'same as GMT' + offsetText(m), '', false, 'utc'); });
    zoneList = list.concat(others, named, offsets);
    return zoneList;
  }

  /* options: label, value (zone shown on the button), text (fixed button text), onPick(zone) */
  function makeZonePicker(host, options) {
    var value = options.value;
    var shown = [], active = -1;
    var when = new Date();   /* UTC offsets are shown for this moment: London is +0 in winter, +1 in summer */
    var offs = {};
    host.classList.add('zp');
    var label = el('span', 'sr', options.label);
    label.id = host.id + 'Label';
    var btn = button('zpbtn');
    btn.id = host.id + 'Btn';
    btn.setAttribute('aria-haspopup', 'listbox');
    btn.setAttribute('aria-expanded', 'false');
    btn.setAttribute('aria-labelledby', label.id + ' ' + btn.id);
    var pop = el('div', 'zppop');
    pop.hidden = true;
    var search = el('input', 'zpsearch');
    search.type = 'text';
    search.placeholder = 'Search, e.g. Paris or PST';
    search.autocomplete = 'off';
    search.spellcheck = false;
    var list = el('div', 'zplist');
    list.id = host.id + 'List';
    list.setAttribute('role', 'listbox');
    list.setAttribute('aria-label', options.label);
    [['role', 'combobox'], ['aria-label', 'Search city, country or time zone'], ['aria-controls', list.id],
      ['aria-expanded', 'true'], ['aria-autocomplete', 'list']].forEach(function (a) { search.setAttribute(a[0], a[1]); });
    /* three kinds of zones; a search looks through all of them */
    var kind = 'city';
    var kinds = el('div', 'zpkinds');
    [['city', 'City'], ['name', 'PST / EST'], ['utc', 'UTC +/-']].forEach(function (k) {
      var b = button('', k[1]);
      b.dataset.kind = k[0];
      b.onclick = function () { kind = k[0]; search.value = ''; drawList(); };
      kinds.append(b);
    });
    pop.append(kinds, search, list);
    host.append(label, btn, pop);

    function drawButton() {
      btn.textContent = '';
      if (options.text) { btn.append(el('span', '', options.text)); return; }
      btn.append(el('span', '', cityOf(value) + (value === LOCAL ? ' (you)' : '')), el('small', 'sr', offsetLabel(value, when)));
    }
    /* the offset of a zone right now; cities with the same zone share the answer */
    function off(z) {
      var tz = z.tz in FIXED ? z.tz : realZone(z.tz);
      return offs[tz] || (offs[tz] = offsetLabel(tz, when));
    }
    function drawList() {
      var words = simple(search.value).split(/[\s,]+/).filter(Boolean), found = 0;
      shown = buildZoneList().filter(function (z) {
        if (!words.length) return z.kind === kind;
        /* offsets (utc-7) are only looked up in the short list, or the big list would drown it */
        var text = z.kind === 'more' ? z.search : z.search + ' ' + off(z).toLowerCase() + ' ' + off(z).toLowerCase().replace('utc', 'gmt');
        return words.every(function (w) { return text.includes(w); });
      });
      /* with a search, names that start with it come first */
      if (words.length) {
        var whole = simple(search.value.trim()).replace(/^gmt(?=[+-])/, 'utc');
        var starts = function (z) { 
          var n = simple(z.name);
          var score = n === whole ? 0 : simple(z.place) === whole ? 1 : n.startsWith(whole) ? 2 : n.startsWith(words[0]) ? 3 : 4;
          return realZone(z.tz) === LOCAL ? score - 0.5 : score; /* same name twice: the one near you first */
        };
        var rank = new Map();
        shown.forEach(function (z) { rank.set(z, starts(z)); });
        shown.sort(function (a, b) { return rank.get(a) - rank.get(b); });
        found = shown.length;
        shown = shown.slice(0, 60); /* enough to choose from; more letters narrow it down */
      }
      kinds.querySelectorAll('button').forEach(function (b) { b.setAttribute('aria-pressed', String(!words.length && b.dataset.kind === kind)); });
      list.textContent = '';
      var lastGroup = null;
      shown.forEach(function (z, i) {
        var group = z.common ? 'Common cities' : 'All other cities';
        if (!words.length && kind === 'city' && group !== lastGroup) {
          var heading = el('div', 'zpgroup', group);
          heading.setAttribute('role', 'presentation');
          list.append(heading);
          lastGroup = group;
        }
        var item = el('div', 'zpitem');
        item.id = host.id + 'Opt' + i;
        item.setAttribute('role', 'option');
        item.setAttribute('aria-selected', String(!options.text && z.tz === value));
        var name = el('span', 'zpname', z.name);
        if (z.kind !== 'utc') name.append(el('small', '', z.place));
        item.append(name, el('small', 'zpoff', z.kind === 'utc' ? '' : off(z)));
        item.onclick = function () { pick(z.tz); };
        list.append(item);
      });
      if (!shown.length) list.append(el('p', 'muted zpnone', 'No match. Try a big city nearby, the country, or something like UTC+3.'));
      if (words.length) say(plural(found, 'result'));
      setActive(words.length && shown.length ? 0 : -1);
      if (!words.length && kind === 'city') list.append(el('p', 'muted zpnone', 'Type to find thousands more. City data: GeoNames'));
      list.scrollTop = 0;
    }
    function setActive(i) {
      var old = list.querySelector('.active');
      if (old) old.classList.remove('active');
      active = i;
      if (i < 0) { search.removeAttribute('aria-activedescendant'); return; }
      var item = document.getElementById(host.id + 'Opt' + i);
      item.classList.add('active');
      item.scrollIntoView({ block: 'nearest' });
      search.setAttribute('aria-activedescendant', item.id);
    }
    function open() {
      pop.hidden = false;
      btn.setAttribute('aria-expanded', 'true');
      search.value = '';
      var now = buildZoneList().find(function (z) { return z.tz === value; });
      if (now && !options.text) kind = now.kind === 'more' ? 'city' : now.kind;
      offs = {};
      drawList();
      loadCities(function () { if (!pop.hidden && search.value) drawList(); });
      placePopup(pop, btn, list);
      search.focus({ preventScroll: true });
    }
    function close(backToButton) {
      if (pop.hidden) return;
      leaveList();
      pop.hidden = true;
      btn.setAttribute('aria-expanded', 'false');
      if (backToButton) btn.focus({ preventScroll: true });
    }
    function pick(tz) {
      value = tz;
      drawButton();
      close(true);
      options.onPick(tz);
    }
    btn.onclick = function () { if (pop.hidden) open(); else close(true); };
    search.oninput = drawList;
    search.onkeydown = function (e) {
      if (e.key === 'ArrowDown' && active < shown.length - 1) { e.preventDefault(); setActive(active + 1); }
      if (e.key === 'ArrowUp' && active > 0) { e.preventDefault(); setActive(active - 1); }
      if (e.key === 'Enter') { e.preventDefault(); if (shown[active]) pick(shown[active].tz); }
      if (e.key === 'Escape') { e.preventDefault(); close(true); }
    };
    host.addEventListener('focusout', function (e) { if (e.relatedTarget && !host.contains(e.relatedTarget)) close(false); });
    document.addEventListener('pointerdown', function (e) { if (!pop.hidden && !host.contains(e.target)) close(false); });
    drawButton();
    return {
      get: function () { return value; },
      setWhen: function (date) {
        if (options.text) { when = date; return; } /* this button never shows a zone */
        var changed = offsetLabel(value, date) !== offsetLabel(value, when);
        when = date;
        if (changed) drawButton();
      }
    };
  }

  /* put a date box, a time box and a zone together and give back the moment */
  function readMoment(dateBox, timeId, tz) {
    var date = dateBox.get(), time = $(timeId).value;
    if (!date || !time) return null;
    var t = time.split(':');
    return toMoment({ y: date.getUTCFullYear(), m: date.getUTCMonth() + 1, d: date.getUTCDate(), h: +t[0], mi: +t[1], s: 0 }, tz);
  }
  function timeNow() {
    var now = wallClock(new Date(), LOCAL);
    return String(now.h).padStart(2, '0') + ':' + String(now.mi).padStart(2, '0');
  }

  /* ================= tab 1: calendars ================= */
  function setupCalendars() {
    var select = $('#calSel'), out = $('#calOut');
    var showAll = saved.showAll === true;
    CALS.forEach(function (c) {
      var option = el('option', '', c.name);
      option.value = c.id;
      select.append(option);
    });
    var box = makeDateBox($('#calDate'), 'f_', 'Date', draw);
    var todayBtn = button('btn', 'Today');
    todayBtn.id = 'todayBtn';
    todayBtn.onclick = function () { box.set(today()); draw(); };
    box.actions.append(todayBtn);

    function useCalendar(id) {
      select.value = id;
      box.setCalendar(id);
      var canType = !!calInfo(id).type;
      $('#calHint').hidden = canType;
    }
    select.onchange = function () { save('cal', select.value); useCalendar(select.value); draw(); };
    if (calInfo(saved.cal)) useCalendar(saved.cal);

    function draw() {
      var date = box.get();
      out.classList.toggle('bad', !date);
      if (!date) return; /* keep the last answer, faded, until the date is right */
      out.textContent = '';
      out.append(el('h2', 'wday', longDate(date)));
      say(longDate(date));
      /* a short list has no groups; the full list is split by sun and moon */
      (showAll ? ['Solar', 'Lunisolar', 'Lunar'] : ['']).forEach(function (group) {
        var cals = CALS.filter(function (c) {
          return showAll ? c.group === group : c.common || c.id === select.value;
        });
        var section = el('div', 'ogroup');
        if (showAll) section.append(el('h3', '', { Solar: 'Solar (sun)', Lunisolar: 'Lunisolar (moon and sun)', Lunar: 'Lunar (moon)' }[group]));
        var cards = el('div', 'ocards');
        cals.forEach(function (c) {
          var card = el('div', 'ocard' + (c.id === select.value ? ' mine' : ''));
          card.append(el('span', 'oname', c.name), el('span', 'odate', writeDate(date, c.id)));
          cards.append(card);
        });
        section.append(cards);
        out.append(section);
      });
      if (date.getUTCFullYear() < 1583) out.append(el('p', 'muted small', 'For dates this old, today\'s calendar rules are carried backwards. History books may differ.'));
      else if (date.getUTCFullYear() < 1912) out.append(el('p', 'muted small', 'For older dates, moon calendars can be a day or a leap month off.'));
      else if (date.getUTCFullYear() > 2049) out.append(el('p', 'muted small', 'This far ahead, some calendars are estimates and can be a day off.'));
      var more = button('btn showall', showAll ? 'Show fewer' : 'Show all ' + CALS.length + ' calendars');
      more.setAttribute('aria-expanded', String(showAll));
      more.onclick = function () {
        showAll = !showAll;
        save('showAll', showAll);
        draw();
        out.querySelector('.showall').focus({ preventScroll: true });
      };
      out.append(more);
    }
    draw();
  }

  /* ================= tab 2: time zones ================= */
  function setupZones() {
    var host = $('#tzList');
    var cities = Array.isArray(saved.cities) ? saved.cities.filter(isZone) : ['America/New_York', 'Europe/London', 'Asia/Tokyo'];
    var cards = [];
    var box = makeDateBox($('#tzDate'), 'tz_', 'Date', draw);
    $('#tzTime').value = '12:00';
    var source = makeZonePicker($('#tzSrc'), { label: 'Time zone', value: LOCAL, onPick: draw });
    var adder = makeZonePicker($('#tzAdd'), {
      label: 'Compare with', text: '+ Add a city or time zone', onPick: function (tz) {
        if (tz !== LOCAL && !cities.includes(tz)) cities.push(tz);
        save('cities', cities);
        draw();
        say(cityOf(tz) + ' added');
      }
    });
    function live() { return $('input[name=when]:checked').value === 'now'; }

    /* build the cards once, then only change their text, so a button never loses focus */
    function draw() {
      $('#tzCustom').hidden = live();
      var first = live() ? LOCAL : source.get();
      var zones = [first, LOCAL].concat(cities).filter(function (tz, i, list) { return list.indexOf(tz) === i; });
      host.textContent = '';
      cards = zones.map(function (tz, i) {
        var card = el('div', 'zcard' + (i === 0 ? ' mine' : ''));
        var time = el('div', 'ztime'), date = el('div', 'zdate'), compare = el('div', 'zoff');
        card.append(el('h2', 'zcity', cityOf(tz)), time, date, compare);
        if (cities.includes(tz) && i > 0) {
          var remove = button('zx', '×');
          remove.setAttribute('aria-label', 'Remove ' + cityOf(tz));
          remove.onclick = function () {
            cities = cities.filter(function (c) { return c !== tz; });
            save('cities', cities);
            draw();
            say(cityOf(tz) + ' removed');
            $('#tzAddBtn').focus();
          };
          card.append(remove);
        }
        host.append(card);
        return { tz: tz, time: time, date: date, compare: compare };
      });
      tick();
    }
    function tick() {
      var moment = live() ? { date: new Date() } : readMoment(box, '#tzTime', source.get());
      host.classList.toggle('bad', !moment);
      $('#tzNote').textContent = live() ? '' : moment ? clockChangeNote(moment, source.get()) :
        $('#tzTime').value ? '' : 'Please choose a time.';
      if (!moment) return;
      source.setWhen(moment.date);
      adder.setWhen(moment.date);
      cards.forEach(function (c) {
        c.time.textContent = clockText(moment.date, c.tz, live());
        c.date.textContent = dateText(moment.date, c.tz);
        c.compare.textContent = c.tz === LOCAL ? 'Your time' : compareToYou(moment.date, c.tz);
      });
    }
    $$('input[name=when]').forEach(function (r) { r.onchange = draw; });
    $('#tzTime').oninput = tick;
    draw();
    return function () { if (live()) tick(); };
  }

  /* ================= tab 3: time between ================= */
  function setupGap() {
    var out = $('#gapOut');
    var fromBox = makeDateBox($('#f1Date'), 'f1_', 'From date', draw);
    var toBox = makeDateBox($('#t1Date'), 't1_', 'To date', draw);
    $('#f1Time').value = timeNow();
    $('#t1Time').value = '00:00';
    toBox.set(noon(new Date().getFullYear() + 1, 1, 1)); /* start with a countdown to New Year */
    var fromZone = makeZonePicker($('#f1Zone'), { label: 'Time zone', value: LOCAL, onPick: draw });
    var toZone = makeZonePicker($('#t1Zone'), { label: 'Time zone', value: LOCAL, onPick: draw });
    function live() { return $('input[name=from]:checked').value === 'now'; }

    function draw() { show(true); }
    /* "speak" is false for the ticks of the live count, so a screen reader is not flooded */
    function show(speak) {
      $('#f1Custom').hidden = live();
      var tz = live() ? LOCAL : fromZone.get();
      var from = live() ? { date: new Date(Math.floor(Date.now() / 1000) * 1000) } : readMoment(fromBox, '#f1Time', tz);
      var to = readMoment(toBox, '#t1Time', toZone.get());
      $('#f1Note').textContent = live() ? '' : clockChangeNote(from, tz);
      $('#t1Note').textContent = clockChangeNote(to, toZone.get());
      if (from) fromZone.setWhen(from.date);
      if (to) toZone.setWhen(to.date);
      out.textContent = '';
      if (!from || !to) { out.append(el('p', 'muted', 'Fill in the date and time to see the answer.')); return; }

      var gap = gapBetween(from.date, to.date, tz);
      var title = live() ? (gap.direction < 0 ? 'Time since' : 'Time left until') : (gap.direction < 0 ? 'To is earlier than From, by' : 'Time between');
      if (gap.direction === 0) title = 'Same moment';
      /* one quiet line, then the numbers: "Time left until Fri, Jan 1, 2027, 12:00 AM" */
      var line = title;
      if (live() && gap.direction !== 0) {
        line += ' ' + dateText(to.date, toZone.get()) + ', ' + clockText(to.date, toZone.get());
        if (toZone.get() !== LOCAL) line += ' in ' + cityOf(toZone.get());
      }
      out.append(el('h2', 'gaphead', line));

      var units = ['years', 'months', 'days', 'hours', 'minutes'];
      if (live()) units.push('seconds');
      /* skip zeros at the front: "4 days", not "0 years 0 months 4 days" */
      while (units.length > 1 && gap[units[0]] === 0) units.shift();
      var big = el('div', 'gapbig');
      var words = units.map(function (unit) {
        var name = gap[unit] === 1 ? unit.slice(0, -1) : unit;
        var cell = el('div', 'gunit');
        cell.append(el('b', '', gap[unit]), el('span', '', name));
        big.append(cell);
        return gap[unit] + ' ' + name;
      });
      out.append(big);
      var totals = [];
      if (gap.years || gap.months) totals.push(plural(gap.totalDays, 'day'));
      if (totals.length) out.append(el('p', 'gaptot', 'or ' + totals[0]));
      if (speak) say(title + ' ' + words.join(', '));
    }
    $$('input[name=from]').forEach(function (r) { r.onchange = draw; });
    $('#f1Time').oninput = draw;
    $('#t1Time').oninput = draw;
    draw();
    return function () { if (live()) show(false); };
  }

  /* ================= start ================= */
  function setupTabs() {
    var tabs = $$('[role=tab]');
    function open(tab, focus) {
      tabs.forEach(function (t) {
        var on = t === tab;
        t.setAttribute('aria-selected', String(on));
        t.tabIndex = on ? 0 : -1;
        $('#' + t.dataset.tab).hidden = !on;
      });
      if (focus) tab.focus();
      save('tab', tab.dataset.tab);
    }
    tabs.forEach(function (tab, i) {
      tab.onclick = function () { open(tab); };
      tab.onkeydown = function (e) {
        var to = { ArrowRight: i + 1, ArrowLeft: i - 1 + tabs.length, Home: 0, End: tabs.length - 1 }[e.key];
        if (to == null) return;
        e.preventDefault();
        open(tabs[to % tabs.length], true);
      };
    });
    open(tabs.find(function (t) { return t.dataset.tab === saved.tab; }) || tabs[0]);
  }

  setupCalendars();
  var tickZones = setupZones();
  var tickGap = setupGap();
  setupOrder();
  setupTabs();
  say('');
  $('#yr').textContent = new Date().getFullYear();

  /* one clock for the whole page; only the open tab is redrawn, right as each second starts */
  function tick() {
    if (!$('#tz').hidden) tickZones();
    if (!$('#gap').hidden) tickGap();
    setTimeout(tick, 1000 - Date.now() % 1000);
  }
  tick();
})();
