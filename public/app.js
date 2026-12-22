// Frontend logic: talks to the Express API with fetch()
const HABITS = ['workout', 'protein', 'study', 'reel'];
const $ = (id) => document.getElementById(id);

// Default the date picker to today
$('date').value = new Date().toISOString().slice(0, 10);

async function loadAll() {
  const [checkins, stats] = await Promise.all([
    fetch('/api/checkins').then((r) => r.json()),
    fetch('/api/stats').then((r) => r.json()),
  ]);

  $('currentStreak').textContent = stats.currentStreak;
  $('bestStreak').textContent = stats.bestStreak;
  $('totalDays').textContent = stats.totalDays;

  $('habitBars').innerHTML = HABITS.map((habit) => `
    <div class="bar-row">
      <span>${habit}</span>
      <div class="bar"><i style="width:${stats.habitCompletionPercent[habit]}%"></i></div>
      <b>${stats.habitCompletionPercent[habit]}%</b>
    </div>`).join('');

  $('history').innerHTML = checkins.length
    ? checkins.map((c) => `
      <li>
        <div>
          <b>${c.date}</b> — ${HABITS.filter((h) => c[h]).join(', ') || 'nothing logged'}
          ${c.note ? `<small>${c.note}</small>` : ''}
        </div>
        <button onclick="deleteCheckin('${c.date}')">Delete</button>
      </li>`).join('')
    : '<li>No check-ins yet. Log your first day above.</li>';
}

$('checkinForm').addEventListener('submit', async (event) => {
  event.preventDefault();
  const body = { date: $('date').value, note: $('note').value };
  for (const habit of HABITS) body[habit] = $(habit).checked;

  await fetch('/api/checkins', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  loadAll();
});

async function deleteCheckin(date) {
  await fetch(`/api/checkins/${date}`, { method: 'DELETE' });
  loadAll();
}

loadAll();
