# Frontend Engineer Sample Project

A todo list application built in two different ways — once with plain JavaScript and CSS, and once with Angular. Both versions pull data from a public API and let you filter, sort, and edit todo items.

---

## What it does

- Fetches 20 todo items from [JSONPlaceholder](https://jsonplaceholder.typicode.com/todos?_limit=20)
- Assigns a random creation date between January 1, 2025 and July 1, 2025 to each item
- Filter items by date range (from / to)
- Sort the list by item name or creation date
- Click the edit icon on any row to open a sidebar and update its description
- Mark items as complete or delete them
- Fully responsive — works on mobile and desktop

---

## Project Structure

```
sample-project-for-frontend-engineer/
├── design/                  # Reference screenshots (desktop + mobile)
├── project/
│   ├── sub-task-1/          # Vanilla JS + CSS implementation
│   │   ├── index.html
│   │   ├── style.css
│   │   └── app.js
│   └── sub-task-2/          # Angular implementation
│       ├── src/
│       ├── angular.json
│       ├── package.json
│       └── ...
└── README.md
```

---

## Sub-task 1 — Vanilla JavaScript + CSS

No build step, no dependencies. Just open the file in a browser.

### Running it

**Option 1 — Open directly in browser**

Navigate to `project/sub-task-1/` and open `index.html` in any modern browser.

**Option 2 — Serve locally (recommended to avoid CORS issues)**

If you have Python installed:

```bash
cd project/sub-task-1
python3 -m http.server 3000
```

Then open `http://localhost:3000` in your browser.

Or with Node.js:

```bash
npx serve project/sub-task-1
```

### Notes

- No installation needed
- Works in Chrome, Firefox, Safari, Edge
- The API call goes out to `jsonplaceholder.typicode.com` so you need an internet connection on first load

---

## Sub-task 2 — Angular

Built with Angular 20, using signals for state management and SCSS for styling.

### Requirements

- Node.js v18 or higher
- npm v9 or higher

To check your versions:

```bash
node -v
npm -v
```

### Installation

```bash
cd project/sub-task-2
npm install
```

> If you run into an error about `@rollup/rollup-linux-x64-gnu` after installing, delete `node_modules` and `package-lock.json` and run `npm install` again. This is a known npm bug with optional dependencies.

```bash
rm -rf node_modules package-lock.json
npm install
```

### Running the dev server

```bash
npx ng serve
```

Open `http://localhost:4200` in your browser. The app reloads automatically when you save changes.

### Build for production

```bash
npx ng build
```

Output goes to `dist/`. You can serve it with any static file server.

### Running tests

```bash
npx ng test
```

---

## Tech used

| | Sub-task 1 | Sub-task 2 |
|---|---|---|
| Language | JavaScript (ES6+) | TypeScript |
| Styling | CSS (custom properties) | SCSS |
| Framework | None | Angular 20 |
| State | Plain object | Signals + RxJS |
| HTTP | Fetch API | HttpClient |

---

## Design reference

The `design/` folder has four screenshots showing the expected layout:

- `desktop-01.png` — main list view with filters
- `desktop-02.png` — list with sidebar open
- `mobile-01.png` — mobile filter overlay
- `mobile-02.png` — mobile sidebar view

---

## Notes

- Dates are randomly generated on each page load, so the list order will vary
- Descriptions you type in the sidebar are saved in memory for the current session only — refreshing the page resets them (the JSONPlaceholder API is read-only)
- The mobile breakpoint is 640px
