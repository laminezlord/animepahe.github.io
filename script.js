// Releases, newest first. `eps` is the latest aired episode.
const SHOWS = [
  ['Fire Force Season 3 Part 2', 16, 'fire force.jpg'],
  ['Does It Count If You Lose Your Innocence', 4, 'lose.jpg'],
  ['Hell Mode: Hardcore Gamer', 4, 'hell.jpg'],
  ['Dark Moon: The Blood Altar', 4, 'blood.jpg'],
  ["Frieren: Beyond Journey's End Season 2", 31, 'beyond.jpg'],
  ["Cat's Eye", 12, 'eye.jpg'],
  ['The Outcast Season 6', 5, 'outcast.jpg'],
  ['Detective Conan Movie 28: One-Eyed Flashback', 1, 'movie.jpg'],
  ['Beyblade X', 113, 'x.jpg'],
  ['Champignon Witch', 5, 'witch.jpg'],
  ["Anyway, I'm Falling in Love with You. Season 2", 16, 'anyway.jpg'],
  ['Jujutsu Kaisen: The Culling Game Part 1', 52, 'jujutsu kaisen.jpg'],
  ['Elegy for the Henchmen: Fist of the North Star', 4, 'henchmen.jpg'],
  ['Theatre of Darkness: Yamishibai 16', 4, 'theatre.jpg'],
  ['Oedo Fire Slayer: The Legend of Phoenix', 4, 'slayer.jpg'],
  ['Journal with Witch', 5, 'journal.jpg'],
  ['The Daily Life of a Part-time Torturer', 5, 'torturer.jpg'],
  ["Hell's Paradise Season 2", 17, 'hell paradise.jpg'],
  ["Noble Reincarnation: Born Blessed, So I'll Obtain Ultimate Power", 5, 'reincarnation.jpg'],
  ['The Villainess Is Adored by the Prince of the Neighbor Kingdom', 4, 'vilaiiness.jpg'],
  ['Hana-Kimi', 6, 'hana.jpg'],
  ['Kunon the Sorcerer Can See', 4, 'kunon.jpg'],
  ["Kaya-chan Isn't Scary", 4, 'kaya.jpg'],
  ['You and I Are Polar Opposites', 4, 'polar.jpg'],
  ['The Blue Orchestra Season 2', 17, 'orchestra.jpg'],
  ['Hell Teacher Nube Part 2', 18, 'HELL TEACHER.jpg'],
  ["Tamon's B-Side", 6, 'Tamon b.jpg'],
  ['Shiboyugi: Playing Death Games to Put Food on the Table', 5, 'playing death.jpg'],
  ["A Gentle Noble's Vacation Recommendation", 5, 'noble vacation.jpg'],
  ['Jack-of-All-Trades, Party of None', 6, 'Jack of all.jpg'],
  ['[Oshi no Ko] Season 3', 28, 'oshi noko.jpg'],
  ['Easygoing Territory Defense by the Optimistic Lord', 5, 'easy going.jpg'],
  ["An Adventurer's Daily Grind at Age 29", 5, 'an adventurer.jpg'],
  ['The Case Book of Arne', 5, 'the case book.jpg'],
  ['The Darwin Incident', 5, 'the darwin.jpg'],
  ["There Was a Cute Girl in the Hero's Party, So I Tried Confessing to Her", 5, 'cute girl.jpg'],
].map(([title, eps, img], order) => ({ id: slug(title), title, eps, img, order }));

const PER_PAGE = 12;
const $ = s => document.querySelector(s);

function slug(s) { return s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''); }
function esc(s) { return String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }
function load(key, fallback) { try { return JSON.parse(localStorage.getItem('kumo-' + key)) ?? fallback; } catch (e) { return fallback; } }
function persist(key, val) { try { localStorage.setItem('kumo-' + key, JSON.stringify(val)); } catch (e) {} }

const state = {
  view: 'all',
  filter: 'all',
  sort: 'latest',
  query: '',
  page: 1,
  watchlist: new Set(load('watchlist', [])),
  seen: load('seen', {}), // id -> episodes watched
};
function save() {
  persist('watchlist', [...state.watchlist]);
  persist('seen', state.seen);
  const n = state.watchlist.size;
  $('#wlCount').hidden = !n;
  $('#wlCount').textContent = n;
}

// Read the page from the URL so links like ?page=2 (and the old index1.html redirect) work.
const params = new URLSearchParams(location.search);
state.page = Math.max(1, parseInt(params.get('page')) || 1);

function results() {
  const q = state.query.trim().toLowerCase();
  let list = SHOWS.filter(s => {
    if (state.view === 'watchlist' && !state.watchlist.has(s.id)) return false;
    if (q && !s.title.toLowerCase().includes(q)) return false;
    if (state.filter === 'new') return s.eps <= 6;
    if (state.filter === 'long') return s.eps >= 24;
    if (state.filter === 'watching') return (state.seen[s.id] || 0) > 0 && state.seen[s.id] < s.eps;
    return true;
  });
  if (state.sort === 'az') list = [...list].sort((a, b) => a.title.localeCompare(b.title));
  if (state.sort === 'eps') list = [...list].sort((a, b) => b.eps - a.eps);
  return list;
}

function cardHTML(s) {
  const seen = state.seen[s.id] || 0;
  const pct = Math.min(100, seen / s.eps * 100);
  const tag = state.watchlist.has(s.id) ? '<span class="tag saved">Saved</span>' : s.eps <= 4 ? '<span class="tag">New</span>' : '';
  return `<button class="card" data-id="${s.id}">
    <span class="card-art">
      <img src="${encodeURI(s.img)}" alt="" loading="lazy" width="853" height="480">
      ${tag}
      <span class="ep">${s.eps === 1 ? 'Movie' : `Ep <b>${s.eps}</b>`}</span>
      ${seen ? `<span class="card-bar"><span style="width:${pct}%"></span></span>` : ''}
    </span>
    <span class="card-title">${esc(s.title)}</span>
  </button>`;
}

const EMPTY_ICON = '<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M18 46a10 10 0 0 1 1-20 13 13 0 0 1 25-2 11 11 0 0 1 4 22z"/></svg>';

function render() {
  const list = results();
  const pages = Math.max(1, Math.ceil(list.length / PER_PAGE));
  state.page = Math.min(state.page, pages);
  const slice = list.slice((state.page - 1) * PER_PAGE, state.page * PER_PAGE);

  $('#heading').textContent = state.view === 'watchlist' ? 'Your watchlist' : state.query ? `Results for “${state.query.trim()}”` : 'Latest releases';
  $('#count').textContent = list.length
    ? `${list.length} title${list.length === 1 ? '' : 's'}${pages > 1 ? ` · page ${state.page} of ${pages}` : ''}`
    : '';

  if (!list.length) {
    let title = 'No matches', text = 'Try a shorter search, or clear the filters.', btn = '<button class="btn" data-reset>Clear search and filters</button>';
    if (state.view === 'watchlist' && !state.watchlist.size) {
      title = 'Your watchlist is empty';
      text = 'Open any show and choose Add to watchlist to keep it here.';
      btn = '<button class="btn primary" data-goto="all">Browse releases</button>';
    }
    $('#grid').innerHTML = `<div class="empty">${EMPTY_ICON}<h2>${title}</h2><p>${text}</p>${btn}</div>`;
  } else {
    $('#grid').innerHTML = slice.map(cardHTML).join('');
  }

  renderPager(pages);
  document.querySelectorAll('[data-filter]').forEach(b => b.setAttribute('aria-pressed', b.dataset.filter === state.filter));
  document.querySelectorAll('[data-view]').forEach(b => {
    if (b.dataset.view === state.view) b.setAttribute('aria-current', 'page');
    else b.removeAttribute('aria-current');
  });

  const url = new URL(location);
  state.page > 1 ? url.searchParams.set('page', state.page) : url.searchParams.delete('page');
  history.replaceState(null, '', url);
}

function renderPager(pages) {
  const pager = $('#pager');
  if (pages <= 1) { pager.innerHTML = ''; return; }
  let html = `<button data-page="${state.page - 1}" ${state.page === 1 ? 'disabled' : ''} aria-label="Previous page">‹</button>`;
  for (let i = 1; i <= pages; i++) html += `<button data-page="${i}" ${i === state.page ? 'aria-current="page"' : ''}>${i}</button>`;
  html += `<button data-page="${state.page + 1}" ${state.page === pages ? 'disabled' : ''} aria-label="Next page">›</button>`;
  pager.innerHTML = html;
}

function renderHero() {
  const s = SHOWS[0];
  $('#hero').innerHTML = `
    <div class="hero-bg" style="background-image:url('${encodeURI(s.img)}')"></div>
    <div class="rail hero-inner">
      <div>
        <p class="hero-label">Just aired: episode ${s.eps}</p>
        <h2>${esc(s.title)}</h2>
        <p class="hero-meta">${SHOWS.length} shows updated this week. Track the ones you follow and pick up where you left off.</p>
        <div class="hero-actions">
          <button class="btn primary" data-open="${s.id}">Track this show</button>
          <button class="btn" data-goto="watchlist">Open watchlist</button>
        </div>
      </div>
      <button class="hero-art" data-open="${s.id}" aria-label="Open ${esc(s.title)}" style="padding:0;border:0;cursor:pointer"><img src="${encodeURI(s.img)}" alt=""></button>
    </div>`;
}

// ── Detail sheet ──
const sheet = $('#sheet');
let current = null, opener = null;
function openSheet(id) {
  const s = SHOWS.find(x => x.id === id);
  if (!s) return;
  current = s;
  opener = document.activeElement;
  $('#sheetImg').src = encodeURI(s.img);
  $('#sheetTitle').textContent = s.title;
  $('#sheetKicker').textContent = s.eps === 1 ? 'Movie' : `${s.eps} episodes out so far`;
  $('#whereBtn').href = 'https://www.justwatch.com/us/search?q=' + encodeURIComponent(s.title.replace(/ (Season|Part) \d+.*$/i, ''));
  paintSheet();
  sheet.showModal();
}
function paintSheet() {
  const s = current, seen = state.seen[s.id] || 0;
  $('#progText').textContent = seen >= s.eps ? 'All caught up' : `${seen} / ${s.eps}`;
  $('#progBar').style.width = (seen / s.eps * 100) + '%';
  $('#epMinus').disabled = seen === 0;
  $('#epPlus').disabled = $('#epAll').disabled = seen >= s.eps;
  $('#epPlus').textContent = seen >= s.eps ? 'Caught up' : `Watched episode ${seen + 1}`;
  const on = state.watchlist.has(s.id);
  const wl = $('#wlBtn');
  wl.textContent = on ? 'Remove from watchlist' : 'Add to watchlist';
  wl.classList.toggle('on', on);
}
function setSeen(n) {
  state.seen[current.id] = Math.max(0, Math.min(current.eps, n));
  if (!state.seen[current.id]) delete state.seen[current.id];
  if (state.seen[current.id] && !state.watchlist.has(current.id)) state.watchlist.add(current.id);
  save(); paintSheet(); render();
}
$('#epPlus').addEventListener('click', () => setSeen((state.seen[current.id] || 0) + 1));
$('#epMinus').addEventListener('click', () => setSeen((state.seen[current.id] || 0) - 1));
$('#epAll').addEventListener('click', () => { setSeen(current.eps); toast('Marked all episodes watched'); });
$('#wlBtn').addEventListener('click', () => {
  const on = state.watchlist.has(current.id);
  on ? state.watchlist.delete(current.id) : state.watchlist.add(current.id);
  save(); paintSheet(); render();
  toast(on ? 'Removed from watchlist' : 'Added to watchlist');
});
$('#sheetClose').addEventListener('click', () => sheet.close());
sheet.addEventListener('click', e => { if (e.target === sheet) sheet.close(); });
sheet.addEventListener('close', () => { if (opener && document.contains(opener)) opener.focus(); });

let toastTimer;
function toast(msg) {
  const t = $('#toast');
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove('show'), 2200);
}

// ── Events ──
document.addEventListener('click', e => {
  const card = e.target.closest('[data-id]');
  if (card) return openSheet(card.dataset.id);
  const op = e.target.closest('[data-open]');
  if (op) return openSheet(op.dataset.open);
  const view = e.target.closest('[data-view], [data-goto]');
  if (view) {
    state.view = view.dataset.view || view.dataset.goto;
    state.page = 1;
    render();
    $('.main').scrollIntoView({ behavior: 'smooth', block: 'start' });
    return;
  }
  const f = e.target.closest('[data-filter]');
  if (f) { state.filter = f.dataset.filter; state.page = 1; return render(); }
  const p = e.target.closest('[data-page]');
  if (p && !p.disabled) {
    state.page = +p.dataset.page;
    render();
    $('.toolbar').scrollIntoView({ behavior: 'smooth', block: 'start' });
    return;
  }
  if (e.target.closest('[data-reset]')) {
    state.query = ''; state.filter = 'all'; state.page = 1; $('#q').value = '';
    render();
  }
});

const q = $('#q');
q.addEventListener('input', () => { state.query = q.value; state.page = 1; render(); });
$('#sort').addEventListener('change', e => { state.sort = e.target.value; state.page = 1; render(); });
document.addEventListener('keydown', e => {
  if (e.key === '/' && !/INPUT|SELECT|TEXTAREA/.test(document.activeElement.tagName) && !sheet.open) {
    e.preventDefault();
    q.focus();
  }
});

renderHero();
save();
render();
