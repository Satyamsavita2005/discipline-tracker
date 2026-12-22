# Discipline Tracker

A daily gym and discipline habit tracker. Log four habits every day —
**workout, protein goal, study/coding, and posting a reel** — and the app
calculates your current streak, best streak, and per-habit completion
percentage. Built to support a daily "discipline series" routine.

## Tech stack

- **Frontend:** HTML, CSS, vanilla JavaScript (no build step)
- **Backend:** Node.js + Express (REST API)
- **Storage:** a local `data.json` file (simple JSON-file storage, no database needed)

## How to run

```bash
npm install
npm start
```

Then open http://localhost:3001 in your browser.
(Set a different port with `PORT=4000 npm start`.)

## API endpoints

| Method | Endpoint              | Description                                   |
|--------|-----------------------|-----------------------------------------------|
| GET    | `/api/checkins`       | All check-ins, newest first                   |
| POST   | `/api/checkins`       | Add or update a day's check-in (JSON body)    |
| DELETE | `/api/checkins/:date` | Delete the check-in for one date              |
| GET    | `/api/stats`          | Total days, current/best streak, habit %      |

Example request body for `POST /api/checkins`:

```json
{ "date": "2026-12-22", "workout": true, "protein": true, "study": true, "reel": false, "note": "Back day" }
```

## Project structure

```
discipline-tracker/
├── server.js        # Express server + REST API
├── package.json
├── data.json        # created automatically on first check-in
└── public/          # frontend (index.html, style.css, app.js)
```

## What I learned

- Building REST APIs with Express (GET / POST / DELETE, status codes, validation)
- Connecting a frontend to a backend with `fetch()`
- Date handling and streak logic in JavaScript
- Simple file-based storage with the `fs` module
