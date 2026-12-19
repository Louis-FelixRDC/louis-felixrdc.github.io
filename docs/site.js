const $ = selector => document.querySelector(selector);
const root = document.documentElement;
function setMode(night) {
  root.dataset.theme = night ? 'night' : 'day';
  $('.theme').setAttribute('aria-label', night ? 'Switch to light mode' : 'Switch to dark mode');
}
setMode(root.dataset.theme === 'night');
$('.theme').addEventListener('click', () => {
  const change = () => {
    setMode(root.dataset.theme !== 'night');
    try { localStorage.setItem('lf-theme', root.dataset.theme); } catch {}
  };
  if (!document.startViewTransition || matchMedia('(prefers-reduced-motion: reduce)').matches || $('.still').classList.contains('stopped')) {
    change();
    return;
  }
  const button = $('.theme').getBoundingClientRect();
  root.style.setProperty('--origin', (button.x + button.width / 2) + 'px ' + (button.y + button.height / 2) + 'px');
  document.startViewTransition(change);
});

for (const trigger of document.querySelectorAll('[data-open]')) {
  trigger.setAttribute('aria-haspopup', 'dialog');
  trigger.addEventListener('click', () => {
    const dialog = document.getElementById(trigger.dataset.open);
    if (dialog.id === 'tour') {
      $('[data-back] span').textContent = $('#find').open ? 'Back to the directory' : 'Try the directory';
    }
    dialog.showModal();
    dialog.scrollTop = 0;
    const movie = dialog.querySelector('video');
    if (movie) {
      movie.muted = true;
      movie.play().catch(() => {});
    }
  });
}
// The video can open directly from the card or on top of an existing search.
$('[data-back]').addEventListener('click', () => {
  $('#tour').close();
  if (!$('#find').open) {
    $('#find').showModal();
    $('#find').scrollTop = 0;
  }
});
for (const dialog of document.querySelectorAll('dialog')) {
  dialog.querySelector('.close').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => {
    const rect = dialog.getBoundingClientRect();
    if (event.target === dialog && (event.clientX < rect.left || event.clientX > rect.right ||
        event.clientY < rect.top || event.clientY > rect.bottom)) dialog.close();
  });
  dialog.addEventListener('close', () => dialog.querySelector('video')?.pause());
}

// Keep each player's identifier independent of the display name.
const players = [
  {id: 1, name: 'Nova', game: 'Skyward', platform: 'PC', style: 'Support'},
  {id: 2, name: 'Echo', game: 'Moon Orchard', platform: 'Switch', style: 'Co-op'},
  {id: 3, name: 'Nova', game: 'Moon Orchard', platform: 'PC', style: 'Casual'},
  {id: 4, name: 'Orbit', game: 'Skyward', platform: 'Console', style: 'Support'}
];
let removed = new Set();
let last = null;
const search = $('#search');
function renderDirectory() {
  const query = search.value.toLowerCase().trim().split(/\s+/);
  const matches = players.filter(p => !removed.has(p.id) &&
    query.every(term => [p.name, p.game, p.platform, p.style].some(v => v.toLowerCase().includes(term))));
  const list = $('#results');
  list.replaceChildren();
  for (const player of matches) {
    const row = document.createElement('div');
    row.className = 'person';
    const text = document.createElement('div');
    const name = document.createElement('strong');
    name.textContent = player.name;
    const details = document.createElement('small');
    details.textContent = [player.game, player.platform, player.style].join(', ');
    text.append(name, details);
    const remove = document.createElement('button');
    remove.textContent = 'Remove';
    remove.setAttribute('aria-label', 'Remove ' + player.name + ' from ' + player.game);
    remove.addEventListener('click', () => {
      removed.add(player.id);
      last = player;
      renderDirectory();
      $('#undo').focus();
    });
    row.append(text, remove);
    list.append(row);
  }
  $('#undo').hidden = !last;
  $('#count').textContent = (matches.length === 0 ? 'No matching players' : matches.length + ' of ' + (players.length - removed.size) + ' shown') +
    (last ? '. Removed ' + last.name + '.' : '');
}
search.addEventListener('input', renderDirectory);
$('#undo').addEventListener('click', () => {
  if (last) removed.delete(last.id);
  last = null; renderDirectory(); search.focus();
});
$('#reset').addEventListener('click', () => {
  removed.clear(); last = null; search.value = ''; renderDirectory(); search.focus();
});
renderDirectory();

// This is an in-memory illustration of the API contract. No credentials or requests.
const examples = new Map([['Alex',2100],['Robin',null]]);
const user = $('#person'), goal = $('#goal');
function showResponse(method, valid = true) {
  const value = examples.get(user.value);
  const route = '/api/users/me' + (method === 'PUT' ? '/calorie-goal' : '');
  const body = valid ? {calorieGoal:value} : {error:'calorieGoal must be a positive integer.'};
  $('#response').textContent = method + ' ' + route + '\n' + (valid ? '200 OK' : '400 Bad Request') + '\n' + JSON.stringify(body);
  $('#explain').textContent = !valid ? 'Use a positive whole number. The saved value is unchanged.' :
    value === null ? user.value + ' has no saved goal yet.' :
    user.value + ' has a saved goal of ' + value.toLocaleString('en') + ' kcal.';
}
function switchAccount() {
  goal.value = examples.get(user.value) ?? '';
  showResponse('GET');
}
user.addEventListener('change', switchAccount);
$('#goal-form').addEventListener('submit', event => {
  event.preventDefault();
  const draft = goal.value.trim();
  const valid = /^\d+$/.test(draft) && +draft > 0 && +draft <= 2147483647;
  if (valid) examples.set(user.value, +draft);
  showResponse('PUT', valid);
});
switchAccount();
