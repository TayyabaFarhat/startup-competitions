// ═══════════════════════════════════════════════════════════════
// Startup Competitions Dashboard — script.js
// All data logic preserved. UI improvements added.
// ═══════════════════════════════════════════════════════════════

let allCompetitions = [];
let activeTab = 'all';

const NOW = new Date();
const MS_48H = 48 * 60 * 60 * 1000;
const MS_7D  = 7  * 24 * 60 * 60 * 1000;

// ── Theme Toggle ───────────────────────────────────────────────
const html = document.documentElement;
const savedTheme = localStorage.getItem('theme') || 'light';
html.setAttribute('data-theme', savedTheme);

document.getElementById('themeToggle').addEventListener('click', () => {
  const next = html.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
  html.setAttribute('data-theme', next);
  localStorage.setItem('theme', next);
});

// ── Cmd+K to focus search ──────────────────────────────────────
document.addEventListener('keydown', e => {
  if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
    e.preventDefault();
    document.getElementById('searchInput').focus();
  }
});

// ── Fetch Data ─────────────────────────────────────────────────
async function loadData() {
  try {
    const res = await fetch('competitions.json?v=' + Date.now());
    const data = await res.json();
    allCompetitions = Array.isArray(data.competitions) ? data.competitions : (Array.isArray(data) ? data : []);
    setMeta(data.last_updated || null);
    hideSkeleton();
    render();
  } catch (e) {
    console.error('Failed to load competitions.json', e);
    hideSkeleton();
    document.getElementById('cardsGrid').style.display = 'grid';
    document.getElementById('emptyState').style.display = 'block';
    document.getElementById('emptyState').querySelector('p').textContent =
      'Could not load data. Make sure competitions.json is in the same directory.';
  }
}

function hideSkeleton() {
  document.getElementById('skeletonGrid').style.display = 'none';
  document.getElementById('cardsGrid').style.display = 'grid';
}

function setMeta(ts) {
  if (!ts) { document.getElementById('lastUpdated').textContent = 'Unknown'; return; }
  const d = new Date(ts);
  document.getElementById('lastUpdated').textContent = d.toLocaleDateString('en-GB', {
    day: 'numeric', month: 'short', year: 'numeric'
  });
}

// ── Render ─────────────────────────────────────────────────────
function render() {
  const search   = document.getElementById('searchInput').value.toLowerCase().trim();
  const category = document.getElementById('filterCategory').value;
  const status   = document.getElementById('filterStatus').value;
  const sortBy   = document.getElementById('sortBy').value;

  let items = allCompetitions.filter(c => {
    if (activeTab !== 'all' && c.type !== activeTab) return false;
    if (category && c.category !== category) return false;
    if (status && c.status !== status) return false;
    if (search) {
      const hay = [c.name, c.organizer, c.eligibility, c.category, c.country].join(' ').toLowerCase();
      if (!hay.includes(search)) return false;
    }
    return true;
  });

  items = sortItems(items, sortBy);
  updateStats(items);

  const grid  = document.getElementById('cardsGrid');
  const empty = document.getElementById('emptyState');

  if (items.length === 0) {
    grid.innerHTML = '';
    empty.style.display = 'block';
  } else {
    empty.style.display = 'none';
    grid.innerHTML = items.map((c, i) => cardHTML(c, i)).join('');
  }
}

function updateStats(filtered) {
  const open  = allCompetitions.filter(c => c.status === 'Open').length;
  const soon  = allCompetitions.filter(c => c.status === 'Closing Soon').length;
  const newW  = allCompetitions.filter(c => isRecent(c, MS_7D)).length;
  const total = allCompetitions.length;

  // Hero stats (always show full totals)
  animateNum('hStatOpen',  open);
  animateNum('hStatSoon',  soon);
  animateNum('hStatNew',   newW);
  animateNum('hStatTotal', total);

  // Count chip
  document.getElementById('totalCount').textContent = total + ' competitions';

  // Results count
  document.getElementById('resultsCount').textContent =
    `Showing ${filtered.length} of ${total} competitions`;
}

function animateNum(id, target) {
  const el = document.getElementById(id);
  if (!el) return;
  const current = parseInt(el.textContent) || 0;
  if (current === target) return;
  const step = Math.ceil(Math.abs(target - current) / 12);
  let val = current;
  const tick = () => {
    val = val < target ? Math.min(val + step, target) : Math.max(val - step, target);
    el.textContent = val;
    if (val !== target) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

// ── Sort ───────────────────────────────────────────────────────
function sortItems(items, sortBy) {
  return [...items].sort((a, b) => {
    if (sortBy === 'deadline') {
      const da = parseDate(a.deadline), db = parseDate(b.deadline);
      if (!da && !db) return 0;
      if (!da) return 1; if (!db) return -1;
      return da - db;
    }
    if (sortBy === 'prize')   return parsePrize(b.prize_money) - parsePrize(a.prize_money);
    if (sortBy === 'name')    return (a.name||'').localeCompare(b.name||'');
    if (sortBy === 'newest')  return new Date(b.last_updated||0) - new Date(a.last_updated||0);
    return 0;
  });
}

// ── Card HTML ──────────────────────────────────────────────────
function cardHTML(c, i) {
  const status      = c.status || 'Open';
  const isClosed    = status === 'Closed';
  const isSoon      = status === 'Closing Soon';
  const isNew       = isRecent(c, MS_48H);
  const appLink     = c.application_link || '#';
  const deadlineCls = isClosed ? 'deadline-closed' : isSoon ? 'deadline-soon' : '';

  const statusBadge = isClosed
    ? `<span class="badge badge-closed"><span class="badge-dot"></span>Closed</span>`
    : isSoon
    ? `<span class="badge badge-soon"><span class="badge-dot"></span>Closing Soon</span>`
    : `<span class="badge badge-open"><span class="badge-dot"></span>Open</span>`;

  const newBadge = isNew ? `<span class="badge badge-new">✦ New</span>` : '';

  const applyBtn = isClosed
    ? `<span class="apply-btn apply-btn-disabled">Applications Closed</span>`
    : `<a class="apply-btn apply-btn-active" href="${esc(appLink)}" target="_blank" rel="noopener noreferrer">
        Apply Now
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M7 17L17 7M7 7h10v10"/></svg>
      </a>`;

  return `
  <article class="card" data-status="${esc(status)}" style="animation-delay:${Math.min(i*55,400)}ms">
    <div class="card-top">
      <h2 class="card-title">${esc(c.name)}</h2>
      <div class="card-badges">
        ${statusBadge}
        ${newBadge}
      </div>
    </div>

    <div class="card-meta">
      <span class="meta-item">
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
        ${esc(c.organizer||'—')}
      </span>
      <span class="meta-sep">·</span>
      <span class="meta-item">
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><path d="M2 12h20M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>
        ${esc(c.country||'Global')}
      </span>
    </div>

    <div class="card-info">
      <div class="info-item">
        <span class="info-label">Deadline</span>
        <span class="info-value ${deadlineCls}">${esc(c.deadline||'TBA')}</span>
      </div>
      <div class="info-item">
        <span class="info-label">Prize</span>
        <span class="info-value prize-value">${esc(c.prize_money||'—')}</span>
      </div>
    </div>

    ${c.eligibility ? `<p class="card-eligibility">${esc(c.eligibility)}</p>` : ''}

    <div class="card-footer">
      <span class="tag-chip">${esc(c.category||'General')}</span>
      <span class="tag-chip tag-type">${esc(c.type||'International')}</span>
      ${applyBtn}
    </div>
  </article>`;
}

// ── Helpers ────────────────────────────────────────────────────
function esc(str) {
  if (!str) return '';
  return String(str)
    .replace(/&/g,'&amp;').replace(/</g,'&lt;')
    .replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}
function isRecent(c, ms) {
  if (!c.last_updated) return false;
  return (NOW - new Date(c.last_updated)) < ms;
}
function parseDate(str) {
  if (!str || ['TBA','—','Rolling','rolling'].includes(str)) return null;
  const d = new Date(str); return isNaN(d) ? null : d;
}
function parsePrize(str) {
  if (!str) return 0;
  const n = parseFloat(str.replace(/[^0-9.]/g,''));
  if (isNaN(n)) return 0;
  if (/million|mn/i.test(str)) return n * 1_000_000;
  if (/k\b/i.test(str)) return n * 1_000;
  return n;
}

// ── Filter Resets ──────────────────────────────────────────────
function resetFilters() {
  document.getElementById('searchInput').value = '';
  document.getElementById('filterCategory').value = '';
  document.getElementById('filterStatus').value = '';
  document.getElementById('sortBy').value = 'deadline';
  setActiveTab('all');
  render();
}

function setActiveTab(tab) {
  activeTab = tab;
  // Sync both nav tabs and tab pills
  document.querySelectorAll('.nav-tab').forEach(b => {
    b.classList.toggle('active', b.dataset.tab === tab);
  });
  document.querySelectorAll('.pill').forEach(b => {
    b.classList.toggle('active', b.dataset.tab === tab);
  });
}

// ── Event Listeners ────────────────────────────────────────────
document.getElementById('searchInput').addEventListener('input', render);
document.getElementById('filterCategory').addEventListener('change', render);
document.getElementById('filterStatus').addEventListener('change', render);
document.getElementById('sortBy').addEventListener('change', render);

// Both nav tabs and pill tabs trigger tab switch
document.querySelectorAll('.nav-tab, .pill').forEach(btn => {
  btn.addEventListener('click', () => {
    setActiveTab(btn.dataset.tab);
    render();
  });
});

// ── Init ───────────────────────────────────────────────────────
loadData();
