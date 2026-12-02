# Some Times

A daily newspaper-style news page. Live at https://extremekrish.github.io/news

Homepage always shows the latest edition. Previous editions: `archive.html`, or `index.html?date=YYYY-MM-DD`.

## How it works — only the daily file changes

- `index.html` — static shell: masthead, nav, footer. Edit here to change header/footer.
- `style.css` — generated once. All colours, fonts (Crimson Pro, headings; Crimson Pro 300, body), layouts, light/dark mode.
- `script.js` — static. Loads the daily news file and handles the theme toggle.
- `news/YYYY-MM-DD.html` — **the only file generated daily.** One file per day, with the 6 newspaper rows.
- `data/archive.json` — list of editions, newest last.
- `archive.html` — static archive page, reads `data/archive.json`.

To add a day: add `news/YYYY-MM-DD.html`, append one line to `data/archive.json`. The homepage picks up the latest automatically.

Published daily at 06:00 IST — WhatsApp gets the link only.
