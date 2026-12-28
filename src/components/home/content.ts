export type Project = { title: string; kind: string; text: string; tags: string[]; wide?: boolean; link?: { href: string; label: string; newTab?: boolean } };

export const projects: Project[] = [
  {
    title: 'Full Monitor Check',
    kind: 'Web tool',
    text: "A free check for your monitor that runs in the browser. Find dead pixels, uneven light and ghosting, and measure your real refresh rate. Pick your port and it works out if your cable is fast enough. 29 tests, or a quick check if you're in a hurry. You can test your own reaction time too.",
    tags: ['JavaScript', 'Canvas', 'HTML & CSS'],
    wide: true,
    link: { href: '/monitor/', label: 'Test your monitor' },
  },
  {
    title: 'Hotel Reservation Database',
    kind: 'SQL database · course project',
    text: 'A hotel front desk you can try in your browser. Book a room on the live calendar, manage guests and payments, run reports, and see the SQL behind each screen. It started as a group project for my Database I course: I designed the E-R diagram and built the MySQL database, and a teammate built the original Microsoft Access forms.',
    tags: ['SQL', 'MySQL', 'SQLite', 'JavaScript', 'HTML & CSS'],
    wide: true,
    link: { href: '/hotel-front-desk/', label: 'Try the front desk' },
  },
  {
    title: 'Date & Time Converter',
    kind: 'Web tool',
    text: 'Change a date between 13 calendars, compare the time in different cities, or count how long is left until a date. It runs in your browser.',
    tags: ['JavaScript', 'HTML & CSS'],
    wide: true,
    link: { href: '/date-converter/', label: 'Convert a date' },
  },
  {
    title: 'Mute Switch',
    kind: 'Firefox extension',
    text: 'A free extension that mutes and unmutes a browser tab with one click, so you can skip ads on Twitch or YouTube without losing your place.',
    tags: ['JavaScript', 'WebExtensions'],
    link: { href: 'https://addons.mozilla.org/en-CA/firefox/addon/mute-switch', label: 'Get it on Firefox', newTab: true },
  },
  {
    title: 'Innovative Game',
    kind: 'Java · high school',
    text: 'A game I designed and programmed in Computer Programming 11, which earned a Certificate of Achievement for Most Innovative Game.',
    tags: ['Java', 'Game design'],
  },
];

export const skills = [
  ['Programming', 'Java, Python, C++, C#'],
  ['Web', 'HTML, CSS, JavaScript'],
  ['Databases', 'MySQL, Microsoft Access'],
  ['Systems', 'Linux and Windows commands and scripting, networking and virtualization basics'],
  ['Tools', 'VS Code, IntelliJ IDEA, Eclipse, PyCharm, Git, Cisco Packet Tracer, Firefox DevTools'],
  ['Business', 'Accounting principles, management basics, macroeconomics, business communication'],
  ['Also', 'Systems analysis and design, Photoshop, Excel, Word, PowerPoint'],
  ['Level', 'Early in my career, learning fast and building as I go'],
];

export const education = [
  ['Douglas College', 'Computing Studies and Information Systems diploma · in progress'],
  ['Terry Fox Secondary', 'Graduated 2018'],
  ['Looking for', 'Entry-level roles and internships'],
];
