// Discipline Tracker - backend
// Node.js + Express REST API. Data is stored in a local JSON file
// (data.json) so it survives restarts without needing a database.
const express = require('express');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3001;
const DATA_FILE = path.join(__dirname, 'data.json');

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// ---- tiny JSON-file storage helpers ----
function loadCheckins() {
  try {
    return JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
  } catch {
    return []; // file does not exist yet
  }
}

function saveCheckins(checkins) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(checkins, null, 2));
}

// The four habits tracked every day
const HABITS = ['workout', 'protein', 'study', 'reel'];

// ---- API routes ----

// GET /api/checkins -> all check-ins, newest first
app.get('/api/checkins', (req, res) => {
  const checkins = loadCheckins().sort((a, b) => b.date.localeCompare(a.date));
  res.json(checkins);
});

// POST /api/checkins -> add or update the check-in for a date
// Body: { date: "2026-12-22", workout: true, protein: true, study: false, reel: true, note: "..." }
app.post('/api/checkins', (req, res) => {
  const { date, note = '' } = req.body;
  if (!date || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    return res.status(400).json({ error: 'date is required in YYYY-MM-DD format' });
  }

  const checkins = loadCheckins();
  const entry = { date, note: String(note).slice(0, 200) };
  for (const habit of HABITS) entry[habit] = Boolean(req.body[habit]);

  const index = checkins.findIndex((c) => c.date === date);
  if (index >= 0) checkins[index] = entry; // update same day
  else checkins.push(entry);

  saveCheckins(checkins);
  res.status(index >= 0 ? 200 : 201).json(entry);
});

// DELETE /api/checkins/:date -> remove one day's check-in
app.delete('/api/checkins/:date', (req, res) => {
  const checkins = loadCheckins();
  const remaining = checkins.filter((c) => c.date !== req.params.date);
  if (remaining.length === checkins.length) {
    return res.status(404).json({ error: 'No check-in found for that date' });
  }
  saveCheckins(remaining);
  res.json({ message: 'Deleted' });
});

// GET /api/stats -> total days, current streak, best streak, habit completion %
app.get('/api/stats', (req, res) => {
  const checkins = loadCheckins().sort((a, b) => a.date.localeCompare(b.date));
  const doneDates = new Set(
    checkins.filter((c) => HABITS.some((h) => c[h])).map((c) => c.date)
  );

  // Walk backwards from today (or yesterday, if today is not logged yet)
  const dayMs = 24 * 60 * 60 * 1000;
  const toKey = (d) => d.toISOString().slice(0, 10);
  let cursor = new Date();
  if (!doneDates.has(toKey(cursor))) cursor = new Date(cursor - dayMs);

  let currentStreak = 0;
  while (doneDates.has(toKey(cursor))) {
    currentStreak++;
    cursor = new Date(cursor - dayMs);
  }

  // Best streak anywhere in the history
  let bestStreak = 0;
  let run = 0;
  let previous = null;
  for (const date of [...doneDates].sort()) {
    run = previous && (new Date(date) - new Date(previous)) === dayMs ? run + 1 : 1;
    bestStreak = Math.max(bestStreak, run);
    previous = date;
  }

  const habitStats = {};
  for (const habit of HABITS) {
    const done = checkins.filter((c) => c[habit]).length;
    habitStats[habit] = checkins.length
      ? Math.round((done / checkins.length) * 100)
      : 0;
  }

  res.json({
    totalDays: checkins.length,
    currentStreak,
    bestStreak,
    habitCompletionPercent: habitStats,
  });
});

app.listen(PORT, () => {
  console.log(`Discipline Tracker running at http://localhost:${PORT}`);
});
