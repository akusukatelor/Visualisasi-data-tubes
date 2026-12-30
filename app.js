let TUDUM_DATA = null;
let GLOBE_DATA = null;

const CAT_META = {
  te: { label: 'TV English', format: 'TV', lang: 'English', color: '#e5a93b', dim: 'rgba(229, 169, 59, 0.24)' },
  tn: { label: 'TV Non-English', format: 'TV', lang: 'Non-English', color: '#5b8def', dim: 'rgba(91, 141, 239, 0.24)' },
  fe: { label: 'Film English', format: 'Film', lang: 'English', color: '#e50914', dim: 'rgba(229, 9, 20, 0.24)' },
  fn: { label: 'Film Non-English', format: 'Film', lang: 'Non-English', color: '#38b2ac', dim: 'rgba(56, 178, 172, 0.24)' }
};

const MONTH_NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
const TIMELINE_YEARS = ['2021', '2022', '2023', '2024', '2025', '2026'];

const COLORS = {
  film: '#e50914',
  filmDim: 'rgba(229, 9, 20, 0.24)',
  filmFill: 'rgba(229, 9, 20, 0.16)',
  tv: '#e5a93b',
  tvDim: 'rgba(229, 169, 59, 0.24)',
  tvFill: 'rgba(229, 169, 59, 0.16)',
  eng: '#5b8def',
  engFill: 'rgba(91, 141, 239, 0.15)',
  nonEng: '#38b2ac',
  nonEngFill: 'rgba(56, 178, 172, 0.16)',
  grid: '#282828',
  tick: '#a3a3a3',
  surface: '#1b1b1b'
};

const ORIGIN_HINTS = [
  ['squid game', 'KR'], ['alchemy of souls', 'KR'], ['vincenzo', 'KR'], ['business proposal', 'KR'],
  ['the glory', 'KR'], ['hometown cha', 'KR'], ['taxi driver', 'KR'], ['queen of tears', 'KR'],
  ['all of us are dead', 'KR'], ['tangerines', 'KR'], ['teach you a lesson', 'KR'], ['agent kim', 'KR'],
  ['can this love', 'KR'], ['phantom lawyer', 'KR'], ['hospital playlist', 'KR'], ['i am solo', 'KR'],
  ['crash landing on you', 'KR'], ['itaewon class', 'KR'], ['extraordinary attorney', 'KR'],
  ['king the land', 'KR'], ['my demon', 'KR'], ['true beauty', 'KR'], ['descendants of the sun', 'KR'],
  ['shadow strays', 'ID'], ['the elixir', 'ID'], ['the big 4', 'ID'], ['cigarette girl', 'ID'],
  ['agak laen', 'ID'], ['stealing raden saleh', 'ID'], ['pay later', 'ID'], ['terikat janji', 'ID'],
  ['ghost in the cell', 'ID'], ['kang solah', 'ID'], ['alas roban', 'ID'], ['gadis kretek', 'ID'],
  ['bridgerton', 'GB'], ['adolescence', 'GB'], ['fool me once', 'GB'], ['baby reindeer', 'GB'],
  ['harry potter', 'GB'], ['peaky blinders', 'GB'], ['the crown', 'GB'], ['peppa pig', 'GB'],
  ['solo leveling', 'JP'], ['alice in borderland', 'JP'], ['doctor x', 'JP'], ['demon slayer', 'JP'],
  ['spy x family', 'JP'], ['jujutsu kaisen', 'JP'], ['naruto', 'JP'], ['attack on titan', 'JP'],
  ['money heist', 'ES'], ['elite', 'ES'], ['berlin', 'ES'], ['lupin', 'FR'], ['la palma', 'NO'],
  ['paw patrol', 'CA'], ['ms. rachel', 'US'], ['cocomelon', 'US'], ['friends', 'US'],
  ['suits', 'US'], ['brooklyn nine', 'US'], ['stranger things', 'US'], ['wednesday', 'US'],
  ['kpop demon hunters', 'US'], ['one piece', 'US'], ['yo soy betty', 'CO'], ['pasion de gavilanes', 'CO'],
  ['pasión de gavilanes', 'CO'], ['la reina del sur', 'MX'], ['jawan', 'IN'], ['animal', 'IN'],
  ['rrr', 'IN'], ['laapataa ladies', 'IN'], ['maharaja', 'IN'], ['pushpa', 'IN'], ['kalki', 'IN']
];

const state = {
  country: 'All',
  format: 'All',
  lang: 'All',
  year: 'All',
  lineGroup: 'format',
  barMetric: 'hours',
  scatterMode: 'longevity',
  globeView: 'pillars',
  globeMetric: 'weeks',
  selectedWaveId: 'Squid Game: Season 1',
  spotlightTitle: null,
  searchQuery: ''
};

let trendChart = null;
let doughnutChart = null;
let barChart = null;
let scatterChart = null;
let timelineTimer = null;
let currentBarItems = [];

const nfInt = new Intl.NumberFormat('id-ID', { maximumFractionDigits: 0 });
const nfDec1 = new Intl.NumberFormat('id-ID', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
const nfDec2 = new Intl.NumberFormat('id-ID', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

let countryByIso = new Map();
let posterCache = {};
const posterPending = new Set();

function getOriginIso(title, fallbackIso) {
  const cached = posterCache[title];
  if (cached && cached.o) return cached.o;
  const low = (title || '').toLowerCase();
  for (let i = 0; i < ORIGIN_HINTS.length; i++) {
    if (low.includes(ORIGIN_HINTS[i][0])) return ORIGIN_HINTS[i][1];
  }
  return fallbackIso && fallbackIso !== 'All' ? fallbackIso : 'US';
}

function getTitleInitials(title) {
  const words = String(title || '').replace(/[^a-zA-Z0-9\s]/g, '').trim().split(/\s+/).filter(Boolean);
  if (!words.length) return 'NF';
  return words.slice(0, 2).map(w => w[0].toUpperCase()).join('');
}

function posterHtml(title, sizeClass, fallbackIso) {
  const rec = posterCache[title];
  const imgUrl = rec && rec.p ? rec.p : '';
  const origin = getOriginIso(title, fallbackIso);
  const flagUrl = `https://flagcdn.com/w40/${origin.toLowerCase()}.png`;
  const mono = getTitleInitials(title);
  const inner = imgUrl
    ? `<img class="poster-img" src="${escapeHtml(imgUrl)}" alt="" loading="lazy" onerror="this.remove()" />`
    : `<span class="poster-mono">${escapeHtml(mono)}</span>`;

  return `
    <div class="poster-box ${sizeClass}" data-poster-title="${escapeHtml(title)}">
      ${inner}
      <img class="poster-flag" src="${flagUrl}" alt="${origin}" loading="lazy" onerror="this.remove()" />
    </div>
  `;
}

function ensurePoster(title, fallbackIso) {
  if (!title || (posterCache[title] && posterCache[title].p) || posterPending.has(title)) return;
  posterPending.add(title);
  const q = title.replace(/:\s*(Season|Part|Limited Series|Volume).*$/i, '').replace(/\s+\d+$/, '').trim() || title;
  fetch(`https://api.tvmaze.com/search/shows?q=${encodeURIComponent(q)}`)
    .then(r => (r.ok ? r.json() : []))
    .then(list => {
      const hit = (list || []).find(e => e.show && e.show.image && (e.show.image.medium || e.show.image.original));
      if (!hit) return;
      const img = (hit.show.image.medium || hit.show.image.original).replace('http://', 'https://');
      const netIso = hit.show.network?.country?.code || hit.show.webChannel?.country?.code || '';
      const origin = getOriginIso(title, netIso || fallbackIso);
      posterCache[title] = { p: img, o: origin };
      document.querySelectorAll(`[data-poster-title="${CSS.escape(title)}"]`).forEach(box => {
        if (!box.querySelector('.poster-img')) {
          const mono = box.querySelector('.poster-mono');
          if (mono) mono.remove();
          const el = document.createElement('img');
          el.className = 'poster-img';
          el.src = img;
          el.alt = '';
          box.prepend(el);
        }
        const fl = box.querySelector('.poster-flag');
        if (fl && origin) fl.src = `https://flagcdn.com/w40/${origin.toLowerCase()}.png`;
      });
    })
    .catch(() => {});
}

function getActiveCats() {
  return ['te', 'tn', 'fe', 'fn'].filter(cc => {
    const m = CAT_META[cc];
    if (state.format !== 'All' && m.format !== state.format) return false;
    if (state.country === 'All' && state.lang !== 'All' && m.lang !== state.lang) return false;
    return true;
  });
}

function getGlobalSlice() {
  return TUDUM_DATA.slices[state.year] || TUDUM_DATA.slices.All;
}

function getScopeLabel() {
  return state.year === 'All' ? '2021-2026' : state.year;
}

function getCountryName(iso) {
  if (iso === 'All') return 'Global';
  return countryByIso.get(iso)?.n || iso;
}

const kpiRafMap = new WeakMap();
function animateNumber(el, targetValue, decimals = 1) {
  const prevRaf = kpiRafMap.get(el);
  if (prevRaf) cancelAnimationFrame(prevRaf);

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const formatter = decimals === 0 ? nfInt : (decimals === 2 ? nfDec2 : nfDec1);

  if (reduced || !Number.isFinite(targetValue)) {
    el.textContent = Number.isFinite(targetValue) ? formatter.format(targetValue) : '-';
    el.dataset.currentVal = String(targetValue || 0);
    return;
  }

  const startVal = parseFloat(el.dataset.currentVal || '0') || 0;
  const duration = 450;
  const startTime = performance.now();

  function tick(now) {
    const progress = Math.min((now - startTime) / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3);
    const current = startVal + (targetValue - startVal) * eased;
    el.textContent = formatter.format(current);
    if (progress < 1) {
      kpiRafMap.set(el, requestAnimationFrame(tick));
    } else {
      el.textContent = formatter.format(targetValue);
      el.dataset.currentVal = String(targetValue);
    }
  }
  kpiRafMap.set(el, requestAnimationFrame(tick));
}

const legendSpacingPlugin = {
  id: 'legendSpacing',
  beforeInit(chart) {
    if (!chart.legend) return;
    const origFit = chart.legend.fit;
    chart.legend.fit = function fit() {
      origFit.call(this);
      this.height += 14;
    };
  }
};

const doughnutCenterPlugin = {
  id: 'doughnutCenterAlign',
  afterLayout(chart) {
    if (chart.config.type !== 'doughnut') return;
    const centerEl = chart.canvas.parentElement?.querySelector('.doughnut-center');
    if (!centerEl || !chart.chartArea) return;
    const cx = (chart.chartArea.left + chart.chartArea.right) / 2;
    const cy = (chart.chartArea.top + chart.chartArea.bottom) / 2;
    centerEl.style.left = `${cx}px`;
    centerEl.style.top = `${cy}px`;
  }
};

Chart.register(legendSpacingPlugin, doughnutCenterPlugin);

Chart.defaults.font.family = "'Archivo', -apple-system, BlinkMacSystemFont, sans-serif";
Chart.defaults.color = COLORS.tick;
Chart.defaults.plugins.tooltip.backgroundColor = '#141414';
Chart.defaults.plugins.tooltip.borderColor = '#3d3d3d';
Chart.defaults.plugins.tooltip.borderWidth = 1;
Chart.defaults.plugins.tooltip.titleColor = '#f2f3f5';
Chart.defaults.plugins.tooltip.bodyColor = '#c8cdd8';
Chart.defaults.plugins.tooltip.padding = 11;
Chart.defaults.plugins.tooltip.cornerRadius = 8;
Chart.defaults.plugins.tooltip.boxPadding = 5;

function truncateLabel(str, maxLen = 26) {
  return str.length > maxLen ? str.slice(0, maxLen - 1) + '...' : str;
}

function populateCountrySelect() {
  const sel = document.getElementById('countrySelect');
  if (!sel) return;
  const featured = ['ID', 'KR', 'JP', 'US', 'GB', 'IN', 'BR'];
  const rest = GLOBE_DATA.countries.filter(c => !featured.includes(c.id)).sort((a, b) => a.n.localeCompare(b.n, 'id'));
  const opts = ['<option value="All">Global (94 negara)</option>'];
  featured.forEach(iso => {
    const c = countryByIso.get(iso);
    if (c) opts.push(`<option value="${c.id}">${escapeHtml(c.n)}</option>`);
  });
  opts.push('<option disabled>──────────</option>');
  rest.forEach(c => {
    opts.push(`<option value="${c.id}">${escapeHtml(c.n)}</option>`);
  });
  sel.innerHTML = opts.join('');
}

function syncYearScrubber() {
  document.querySelectorAll('[data-yr-step]').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.yrStep === state.year);
  });
}

function syncCountryControls() {
  const sel = document.getElementById('countrySelect');
  if (sel) sel.value = state.country;
  document.querySelectorAll('[data-focus-iso]').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.focusIso === state.country);
  });
  const isGlobal = state.country === 'All';
  document.getElementById('langControlGroup')?.classList.toggle('is-disabled', !isGlobal);
  document.getElementById('lineGroupSeg').hidden = !isGlobal;
  document.getElementById('barMetricSeg').hidden = !isGlobal;
  document.getElementById('scatterModeSeg').hidden = !isGlobal;
}

function syncPlayButtons(isPlaying) {
  ['timelinePlayBtn', 'quickPlayBtn'].forEach(id => {
    const btn = document.getElementById(id);
    if (!btn) return;
    btn.setAttribute('aria-pressed', String(isPlaying));
    const pSvg = btn.querySelector('.play-svg');
    const sSvg = btn.querySelector('.pause-svg');
    if (pSvg) pSvg.hidden = isPlaying;
    if (sSvg) sSvg.hidden = !isPlaying;
  });
}

function startTimeline() {
  stopTimeline();
  syncPlayButtons(true);

  let idx = TIMELINE_YEARS.indexOf(state.year);
  idx = idx === -1 || idx >= TIMELINE_YEARS.length - 1 ? 0 : idx + 1;

  function step() {
    state.year = TIMELINE_YEARS[idx];
    syncYearScrubber();
    updateAll();
    idx = (idx + 1) % TIMELINE_YEARS.length;
  }

  step();
  timelineTimer = setInterval(step, 2200);
}

function stopTimeline() {
  if (timelineTimer) {
    clearInterval(timelineTimer);
    timelineTimer = null;
  }
  syncPlayButtons(false);
}

function isFilterPanelOpen() {
  const panel = document.getElementById('filterPanel');
  return Boolean(panel && !panel.hidden);
}

function positionFilterPanel() {
  const panel = document.getElementById('filterPanel');
  const trigger = document.getElementById('filterTriggerBtn');
  if (!panel || panel.hidden || !trigger) return;

  if (window.innerWidth <= 720) {
    panel.style.top = '';
    panel.style.left = '';
    return;
  }

  const rect = trigger.getBoundingClientRect();
  const panelW = panel.offsetWidth || 390;
  const panelH = panel.offsetHeight || 360;
  const left = Math.max(12, Math.min(rect.left, window.innerWidth - panelW - 12));
  const top = Math.max(12, Math.min(rect.bottom + 8, window.innerHeight - panelH - 12));
  panel.style.left = `${Math.round(left)}px`;
  panel.style.top = `${Math.round(top)}px`;
}

function setFilterPanelOpen(open) {
  const panel = document.getElementById('filterPanel');
  const backdrop = document.getElementById('filterBackdrop');
  const trigger = document.getElementById('filterTriggerBtn');
  if (!panel || !backdrop || !trigger) return;

  panel.hidden = !open;
  backdrop.hidden = !open;
  trigger.setAttribute('aria-expanded', String(open));

  if (open) {
    document.body.style.overflow = window.innerWidth <= 720 ? 'hidden' : '';
    requestAnimationFrame(positionFilterPanel);
  } else {
    document.body.style.overflow = '';
  }
}

function renderActiveFilterChips() {
  const box = document.getElementById('activeFilterChips');
  const badge = document.getElementById('filterCountBadge');
  const resetBtn = document.getElementById('ribbonResetBtn');
  if (!box) return;

  const chips = [];
  let activeCount = 0;

  if (state.country !== 'All') {
    activeCount += 1;
    chips.push({ key: 'country', label: 'Negara', value: getCountryName(state.country), active: true });
  } else {
    chips.push({ key: 'country', label: 'Negara', value: 'Global', active: false });
  }

  if (state.format !== 'All') {
    activeCount += 1;
    chips.push({ key: 'format', label: 'Format', value: state.format === 'TV' ? 'Serial TV' : state.format, active: true });
  }

  if (state.country === 'All' && state.lang !== 'All') {
    activeCount += 1;
    chips.push({ key: 'lang', label: 'Bahasa', value: state.lang, active: true });
  }

  if (state.year !== 'All') {
    activeCount += 1;
    chips.push({ key: 'year', label: 'Periode', value: state.year, active: true });
  } else {
    chips.push({ key: 'year', label: 'Periode', value: '2021-2026', active: false });
  }

  box.innerHTML = chips.map(ch => `
    <span class="active-chip ${ch.active ? 'is-set' : ''}" data-chip-key="${ch.key}">
      <span class="chip-k">${ch.label}</span>
      <span>${escapeHtml(ch.value)}</span>
      ${ch.active ? `<button type="button" class="chip-clear" data-clear-filter="${ch.key}" aria-label="Hapus filter ${ch.label}">&times;</button>` : ''}
    </span>
  `).join('');

  box.querySelectorAll('[data-clear-filter]').forEach(btn => {
    btn.addEventListener('click', e => {
      e.stopPropagation();
      const k = btn.dataset.clearFilter;
      if (k === 'country') {
        selectCountry('All', false);
        return;
      }
      if (k === 'format') {
        state.format = 'All';
        syncSegmented('[data-format]', 'format', 'All');
      } else if (k === 'lang') {
        state.lang = 'All';
        syncSegmented('[data-lang]', 'lang', 'All');
      } else if (k === 'year') {
        stopTimeline();
        state.year = 'All';
        syncYearScrubber();
      }
      updateAll();
    });
  });

  if (badge) {
    badge.hidden = activeCount === 0;
    badge.textContent = String(activeCount);
  }
  if (resetBtn) {
    resetBtn.hidden = activeCount === 0;
  }
}

function getCountryStats(iso, yrKey = state.year) {
  const yd = GLOBE_DATA.byYear[yrKey] || GLOBE_DATA.byYear.All;
  const rec = yd[iso];
  if (!rec) return null;
  if (state.format === 'Film') {
    return {
      uf: rec.uf, ut: 0, wk: rec.wk || 0,
      unique: rec.uf,
      maxWeeks: rec.mf,
      dominant: 'Film',
      top: rec.tf.map(r => ({ t: r[0], w: r[1], r1: r[2], f: 'F' }))
    };
  }
  if (state.format === 'TV') {
    return {
      uf: 0, ut: rec.ut, wk: rec.wk || 0,
      unique: rec.ut,
      maxWeeks: rec.mt,
      dominant: 'TV',
      top: rec.tt.map(r => ({ t: r[0], w: r[1], r1: r[2], f: 'T' }))
    };
  }
  return {
    uf: rec.uf, ut: rec.ut, wk: rec.wk || 0,
    unique: rec.uf + rec.ut,
    maxWeeks: Math.max(rec.mf, rec.mt),
    dominant: rec.mt >= rec.mf ? 'TV' : 'Film',
    top: rec.ta.map(r => ({ t: r[0], w: r[1], r1: r[2], f: r[3] }))
  };
}

function renderKPIs() {
  const isGlobal = state.country === 'All';
  document.getElementById('kpiScopeChip').textContent = isGlobal ? getScopeLabel() : `${getCountryName(state.country)} ${getScopeLabel()}`;

  if (isGlobal) {
    const s = getGlobalSlice();
    const active = getActiveCats();
    const ch = s.catHours;
    const totalM = active.reduce((acc, cc) => acc + ch[cc], 0);
    const filmM = active.filter(c => c.startsWith('f')).reduce((acc, cc) => acc + ch[cc], 0);
    const tvM = active.filter(c => c.startsWith('t')).reduce((acc, cc) => acc + ch[cc], 0);
    const nonEngM = active.filter(c => c.endsWith('n')).reduce((acc, cc) => acc + ch[cc], 0);

    document.getElementById('kpiHeroLabel').textContent = 'Total Jam Tayang Top 10';
    if (totalM >= 1000) {
      animateNumber(document.getElementById('kpiHours'), totalM / 1000, 2);
      document.getElementById('kpiHoursUnit').textContent = 'miliar jam';
    } else {
      animateNumber(document.getElementById('kpiHours'), totalM, 1);
      document.getElementById('kpiHoursUnit').textContent = 'juta jam';
    }

    const filmPct = totalM > 0 ? (filmM / totalM) * 100 : 0;
    const tvPct = totalM > 0 ? (tvM / totalM) * 100 : 0;
    document.getElementById('kpiSplitFilm').style.width = `${filmPct.toFixed(1)}%`;
    document.getElementById('kpiSplitTv').style.width = `${tvPct.toFixed(1)}%`;
    document.getElementById('kpiHoursMeta').innerHTML =
      `<span class="tag-movie">${nfDec1.format(filmPct)}% Film</span>, <span class="tag-tv">${nfDec1.format(tvPct)}% Serial TV</span>`;

    document.getElementById('kpiCard1Label').textContent = 'Porsi Non-English';
    document.getElementById('kpiCard1Tag').textContent = 'Bahasa';
    document.getElementById('kpiCard1Unit').textContent = '%';
    const nonEngPct = totalM > 0 ? (nonEngM / totalM) * 100 : 0;
    animateNumber(document.getElementById('kpiNonEng'), nonEngPct, 1);
    document.getElementById('kpiNonEngMeta').textContent = `${nfDec1.format(nonEngM / 1000)} miliar jam`;

    document.getElementById('kpiCard2Label').textContent = 'Rata-Rata Mingguan';
    document.getElementById('kpiCard2Tag').textContent = 'Mingguan';
    document.getElementById('kpiCard2Unit').textContent = 'juta jam';
    const weeklyAvg = s.weeksCount > 0 ? totalM / s.weeksCount : 0;
    animateNumber(document.getElementById('kpiWeeklyAvg'), weeklyAvg, 1);
    document.getElementById('kpiWeeklyMeta').textContent = `${s.weeksCount} minggu Top 10`;

    document.getElementById('kpiCard3Label').textContent = 'Judul Unik';
    document.getElementById('kpiCard3Tag').textContent = 'Katalog';
    document.getElementById('kpiCard3Unit').textContent = 'judul';
    const uniqueSum = active.reduce((acc, cc) => acc + s.uniqueByCat[cc], 0);
    const maxWks = Math.max(...active.map(cc => s.maxWeeksByCat[cc]), 0);
    animateNumber(document.getElementById('kpiUnique'), uniqueSum, 0);
    document.getElementById('kpiUniqueMeta').textContent = `Rekor ${maxWks} minggu`;
  } else {
    const st = getCountryStats(state.country);
    const totalU = st ? st.unique : 0;
    const filmU = st ? st.uf : 0;
    const tvU = st ? st.ut : 0;
    const filmPct = totalU > 0 ? (filmU / totalU) * 100 : 0;
    const tvPct = totalU > 0 ? (tvU / totalU) * 100 : 0;

    document.getElementById('kpiHeroLabel').textContent = `Judul Unik Top 10 ${getCountryName(state.country)}`;
    animateNumber(document.getElementById('kpiHours'), totalU, 0);
    document.getElementById('kpiHoursUnit').textContent = 'judul';
    document.getElementById('kpiSplitFilm').style.width = `${filmPct.toFixed(1)}%`;
    document.getElementById('kpiSplitTv').style.width = `${tvPct.toFixed(1)}%`;
    document.getElementById('kpiHoursMeta').innerHTML =
      `<span class="tag-movie">${nfInt.format(filmU)} Film</span>, <span class="tag-tv">${nfInt.format(tvU)} Serial TV</span>`;

    document.getElementById('kpiCard1Label').textContent = 'Porsi Serial TV';
    document.getElementById('kpiCard1Tag').textContent = 'Format';
    document.getElementById('kpiCard1Unit').textContent = '%';
    animateNumber(document.getElementById('kpiNonEng'), tvPct, 1);
    document.getElementById('kpiNonEngMeta').textContent = `${nfDec1.format(filmPct)}% Film`;

    document.getElementById('kpiCard2Label').textContent = 'Rekor Bertahan';
    document.getElementById('kpiCard2Tag').textContent = 'Top 10';
    document.getElementById('kpiCard2Unit').textContent = 'minggu';
    animateNumber(document.getElementById('kpiWeeklyAvg'), st ? st.maxWeeks : 0, 0);
    document.getElementById('kpiWeeklyMeta').textContent = st && st.top[0] ? truncateLabel(st.top[0].t, 24) : '-';

    document.getElementById('kpiCard3Label').textContent = 'Minggu Tercatat';
    document.getElementById('kpiCard3Tag').textContent = 'Periode';
    document.getElementById('kpiCard3Unit').textContent = 'minggu';
    animateNumber(document.getElementById('kpiUnique'), st ? st.wk : 0, 0);
    document.getElementById('kpiUniqueMeta').textContent = getScopeLabel();
  }
}

function renderTrendChart() {
  const isGlobal = state.country === 'All';
  let labels = [];
  let datasets = [];
  let yUnit = 'jam';

  if (isGlobal) {
    const isAllYr = state.year === 'All';
    const rows = isAllYr ? TUDUM_DATA.quarterly : (TUDUM_DATA.monthlyByYear[state.year] || []);
    labels = isAllYr ? rows.map(r => r.label) : rows.map(r => MONTH_NAMES[r.m - 1]);
    const active = new Set(getActiveCats());

    if (state.lineGroup === 'format') {
      if (active.has('te') || active.has('tn')) {
        datasets.push({
          label: 'Serial TV',
          data: rows.map(r => round1((active.has('te') ? r.te : 0) + (active.has('tn') ? r.tn : 0))),
          borderColor: COLORS.tv, backgroundColor: COLORS.tvFill, fill: true, tension: 0.28, borderWidth: 2.5, pointRadius: 3, pointHoverRadius: 6, pointBackgroundColor: COLORS.surface, pointBorderWidth: 2
        });
      }
      if (active.has('fe') || active.has('fn')) {
        datasets.push({
          label: 'Film',
          data: rows.map(r => round1((active.has('fe') ? r.fe : 0) + (active.has('fn') ? r.fn : 0))),
          borderColor: COLORS.film, backgroundColor: COLORS.filmFill, fill: true, tension: 0.28, borderWidth: 2.5, pointRadius: 3, pointHoverRadius: 6, pointBackgroundColor: COLORS.surface, pointBorderWidth: 2
        });
      }
    } else {
      if (active.has('te') || active.has('fe')) {
        datasets.push({
          label: 'English',
          data: rows.map(r => round1((active.has('te') ? r.te : 0) + (active.has('fe') ? r.fe : 0))),
          borderColor: COLORS.eng, backgroundColor: COLORS.engFill, fill: true, tension: 0.28, borderWidth: 2.5, pointRadius: 3, pointHoverRadius: 6, pointBackgroundColor: COLORS.surface, pointBorderWidth: 2
        });
      }
      if (active.has('tn') || active.has('fn')) {
        datasets.push({
          label: 'Non-English',
          data: rows.map(r => round1((active.has('tn') ? r.tn : 0) + (active.has('fn') ? r.fn : 0))),
          borderColor: COLORS.nonEng, backgroundColor: COLORS.nonEngFill, fill: true, tension: 0.28, borderWidth: 2.5, pointRadius: 3, pointHoverRadius: 6, pointBackgroundColor: COLORS.surface, pointBorderWidth: 2
        });
      }
    }

    document.getElementById('lineTitle').textContent = isAllYr
      ? 'Tren Jam Tayang Kuartalan 2021-2026'
      : `Tren Jam Tayang Bulanan ${state.year}`;
  } else {
    yUnit = 'judul';
    labels = TIMELINE_YEARS.slice();
    const filmSeries = labels.map(yr => (GLOBE_DATA.byYear[yr]?.[state.country]?.uf || 0));
    const tvSeries = labels.map(yr => (GLOBE_DATA.byYear[yr]?.[state.country]?.ut || 0));
    if (state.format !== 'TV') {
      datasets.push({
        label: 'Film',
        data: filmSeries,
        borderColor: COLORS.film, backgroundColor: COLORS.filmFill, fill: true, tension: 0.28, borderWidth: 2.5, pointRadius: 4, pointHoverRadius: 6, pointBackgroundColor: COLORS.surface, pointBorderWidth: 2
      });
    }
    if (state.format !== 'Film') {
      datasets.push({
        label: 'Serial TV',
        data: tvSeries,
        borderColor: COLORS.tv, backgroundColor: COLORS.tvFill, fill: true, tension: 0.28, borderWidth: 2.5, pointRadius: 4, pointHoverRadius: 6, pointBackgroundColor: COLORS.surface, pointBorderWidth: 2
      });
    }
    document.getElementById('lineTitle').textContent = `Judul Unik Top 10 ${getCountryName(state.country)} 2021-2026`;
  }

  const ctx = document.getElementById('trendLineChart').getContext('2d');
  if (trendChart) trendChart.destroy();
  trendChart = new Chart(ctx, {
    type: 'line',
    data: { labels, datasets },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      interaction: { mode: 'index', intersect: false },
      animation: { duration: 520, easing: 'easeOutQuart' },
      plugins: {
        legend: {
          position: 'top',
          align: 'start',
          labels: { boxWidth: 9, boxHeight: 9, useBorderRadius: true, borderRadius: 5, padding: 18, font: { size: 12, weight: '600' }, color: '#e4e7ee' }
        },
        tooltip: {
          callbacks: {
            label: ctx => yUnit === 'jam'
              ? ` ${ctx.dataset.label}: ${nfDec1.format(ctx.parsed.y)} juta jam`
              : ` ${ctx.dataset.label}: ${nfInt.format(ctx.parsed.y)} judul`
          }
        }
      },
      scales: {
        x: {
          grid: { display: false },
          ticks: { maxRotation: 0, autoSkipPadding: 14, font: { size: 11, weight: '500' } }
        },
        y: {
          beginAtZero: true,
          grid: { color: COLORS.grid },
          border: { display: false },
          ticks: {
            precision: yUnit === 'judul' ? 0 : undefined,
            font: { size: 11, weight: '500' },
            callback: v => yUnit === 'jam' ? (v >= 1000 ? `${(v / 1000).toFixed(1)} M` : `${v} jt`) : nfInt.format(v)
          }
        }
      }
    }
  });
}

function renderDoughnutChart() {
  const isGlobal = state.country === 'All';
  let items = [];

  if (isGlobal) {
    const s = getGlobalSlice();
    const active = getActiveCats();
    items = active.map(cc => ({
      label: CAT_META[cc].label,
      color: CAT_META[cc].color,
      val: s.catHours[cc],
      unit: 'jam'
    }));
    document.getElementById('doughnutTitle').textContent = `Bauran Kategori ${getScopeLabel()}`;
  } else {
    const st = getCountryStats(state.country);
    items = [
      { label: 'Film', color: COLORS.film, val: st ? st.uf : 0, unit: 'judul' },
      { label: 'Serial TV', color: COLORS.tv, val: st ? st.ut : 0, unit: 'judul' }
    ].filter(i => i.val > 0);
    document.getElementById('doughnutTitle').textContent = `Format ${getCountryName(state.country)}`;
  }

  const sum = items.reduce((a, b) => a + b.val, 0);
  const top = items.slice().sort((a, b) => b.val - a.val)[0];

  document.getElementById('doughnutCenterVal').textContent = top && sum > 0 ? `${nfDec1.format((top.val / sum) * 100)}%` : '-';
  document.getElementById('doughnutCenterSub').textContent = top ? top.label : '';

  document.getElementById('doughnutBreakdown').innerHTML = items.map(it => {
    const pct = sum > 0 ? (it.val / sum) * 100 : 0;
    const valStr = it.unit === 'jam'
      ? (it.val >= 1000 ? `${nfDec1.format(it.val / 1000)}M jam` : `${nfInt.format(Math.round(it.val))} jt`)
      : `${nfInt.format(it.val)} judul`;
    return `
      <div class="mix-row">
        <dt><span class="mix-swatch" style="background:${it.color}"></span>${it.label}</dt>
        <dd>${valStr} / ${nfDec1.format(pct)}%</dd>
      </div>
    `;
  }).join('');

  if (doughnutChart && doughnutChart.data.labels.length === items.length) {
    doughnutChart.data.labels = items.map(i => i.label);
    doughnutChart.data.datasets[0].data = items.map(i => i.val);
    doughnutChart.data.datasets[0].backgroundColor = items.map(i => i.color);
    doughnutChart.update();
    return;
  }

  const ctx = document.getElementById('categoryDoughnutChart').getContext('2d');
  if (doughnutChart) doughnutChart.destroy();
  doughnutChart = new Chart(ctx, {
    type: 'doughnut',
    data: {
      labels: items.map(i => i.label),
      datasets: [{
        data: items.map(i => i.val),
        backgroundColor: items.map(i => i.color),
        borderColor: COLORS.surface,
        borderWidth: 2,
        hoverOffset: 5
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      cutout: '68%',
      animation: { duration: 520, easing: 'easeOutQuart' },
      plugins: {
        legend: {
          position: 'top',
          labels: { boxWidth: 9, boxHeight: 9, useBorderRadius: true, borderRadius: 5, padding: 14, font: { size: 11, weight: '600' }, color: '#d0d5df' }
        },
        tooltip: {
          callbacks: {
            label: ctx => {
              const vals = ctx.dataset.data;
              const tot = vals.reduce((a, b) => a + b, 0);
              const v = ctx.parsed;
              const p = tot > 0 ? (v / tot) * 100 : 0;
              return ` ${ctx.label}: ${nfInt.format(Math.round(v))}, ${nfDec1.format(p)}%`;
            }
          }
        }
      }
    }
  });
}

function getActiveTitlesList() {
  if (state.country === 'All') {
    const s = getGlobalSlice();
    const active = new Set(getActiveCats());
    return s.titles.filter(item => active.has(item.c)).map(item => ({
      t: item.t,
      catLabel: CAT_META[item.c].label,
      isFilm: item.c.startsWith('f'),
      color: CAT_META[item.c].color,
      dimColor: CAT_META[item.c].dim,
      h: item.h,
      v: item.v,
      w: item.w,
      r: item.r,
      rt: item.rt,
      y: item.y,
      nc: item.nc || 0,
      r1: item.r1 || 0
    }));
  }

  const st = getCountryStats(state.country);
  if (!st) return [];
  const globalLookup = new Map(TUDUM_DATA.slices.All.titles.map(x => [x.t, x]));
  return st.top.map(item => {
    const g = globalLookup.get(item.t);
    const isFilm = item.f === 'F';
    return {
      t: item.t,
      catLabel: isFilm ? 'Film' : 'Serial TV',
      isFilm,
      color: isFilm ? COLORS.film : COLORS.tv,
      dimColor: isFilm ? COLORS.filmDim : COLORS.tvDim,
      h: g ? g.h : 0,
      v: g ? g.v : 0,
      w: item.w,
      r: item.r1 > 0 ? 1 : 2,
      rt: g ? g.rt : 0,
      y: state.year === 'All' ? (g ? g.y : '2021-2026') : state.year,
      nc: g ? (g.nc || 0) : 0,
      r1: item.r1
    };
  });
}

function setSpotlight(title) {
  state.spotlightTitle = state.spotlightTitle === title ? null : title;
  if (state.spotlightTitle) ensurePoster(state.spotlightTitle, state.country);
  renderSpotlightBar();
  renderBarChart();
  renderScatterChart();
  renderTable();
  renderDossier();
}

function renderSpotlightBar() {
  const bar = document.getElementById('titleSpotlightBar');
  if (!state.spotlightTitle) {
    bar.hidden = true;
    return;
  }

  const list = getActiveTitlesList();
  let item = list.find(x => x.t === state.spotlightTitle);
  if (!item) {
    const g = TUDUM_DATA.slices.All.titles.find(x => x.t === state.spotlightTitle);
    if (g) {
      item = {
        t: g.t, catLabel: CAT_META[g.c].label, isFilm: g.c.startsWith('f'),
        h: g.h, v: g.v, w: g.w, r: g.r, rt: g.rt, nc: g.nc || 0, r1: g.r1 || 0
      };
    }
  }
  if (!item) {
    state.spotlightTitle = null;
    bar.hidden = true;
    return;
  }

  document.getElementById('spotPosterBox').outerHTML = posterHtml(item.t, 'poster-sm', state.country).replace('<div class="poster-box', '<div id="spotPosterBox" class="poster-box');
  ensurePoster(item.t, state.country);

  const pill = document.getElementById('spotPill');
  pill.className = `type-pill ${item.isFilm ? 'movie' : 'tv'}`;
  pill.textContent = item.catLabel;
  document.getElementById('spotTitle').textContent = item.t;

  const parts = [
    item.h > 0 ? `<span>Jam Tayang <strong>${nfDec1.format(item.h)} jt</strong></span>` : '',
    item.v > 0 ? `<span>Views <strong>${nfDec1.format(item.v)} jt</strong></span>` : '',
    item.rt > 0 ? `<span>Durasi <strong>${nfDec1.format(item.rt)} jam</strong></span>` : '',
    `<span>Top 10 <strong>${item.w} minggu</strong></span>`,
    state.country === 'All' && item.nc > 0 ? `<span>Jangkauan <strong>${item.nc}/94 negara</strong></span>` : '',
    item.r1 > 0 ? `<span>Peringkat #1 <strong>${item.r1}${state.country === 'All' ? ' negara' : 'x'}</strong></span>` : ''
  ].filter(Boolean);

  document.getElementById('spotMetrics').innerHTML = parts.join('');
  bar.hidden = false;
}

function renderBarChart() {
  const isGlobal = state.country === 'All';
  const list = getActiveTitlesList().slice();
  const isViews = isGlobal && state.barMetric === 'views';

  const pool = isViews ? list.filter(x => x.v > 0) : list;
  pool.sort((a, b) => isGlobal ? (isViews ? b.v - a.v : b.h - a.h) : (b.w - a.w || b.r1 - a.r1));
  const top12 = pool.slice(0, 12);
  currentBarItems = top12;

  document.getElementById('barTitle').textContent = isGlobal
    ? (isViews ? `Top 12 Views ${getScopeLabel()}` : `Top 12 Jam Tayang ${getScopeLabel()}`)
    : `Top Judul ${getCountryName(state.country)} ${getScopeLabel()}`;

  const values = top12.map(i => isGlobal ? (isViews ? i.v : i.h) : i.w);
  const bgColors = top12.map(i => (!state.spotlightTitle || i.t === state.spotlightTitle) ? i.color : i.dimColor);

  const ctx = document.getElementById('topTitlesBarChart').getContext('2d');
  if (barChart) barChart.destroy();
  barChart = new Chart(ctx, {
    type: 'bar',
    data: {
      labels: top12.map(i => truncateLabel(i.t, 26)),
      datasets: [{
        label: isGlobal ? (isViews ? 'Juta Views' : 'Juta Jam') : 'Minggu di Top 10',
        data: values,
        backgroundColor: bgColors,
        borderRadius: 4,
        barThickness: 17
      }]
    },
    options: {
      indexAxis: 'y',
      responsive: true,
      maintainAspectRatio: false,
      animation: { duration: 500, easing: 'easeOutQuart' },
      onClick: (_, elements) => {
        if (elements.length && currentBarItems[elements[0].index]) {
          setSpotlight(currentBarItems[elements[0].index].t);
        }
      },
      onHover: (evt, elements) => {
        evt.native.target.style.cursor = elements.length ? 'pointer' : 'default';
      },
      plugins: {
        legend: { display: false },
        tooltip: {
          callbacks: {
            title: items => currentBarItems[items[0].dataIndex]?.t || '',
            label: ctx => {
              const item = currentBarItems[ctx.dataIndex];
              if (!item) return '';
              if (!isGlobal) return [` ${item.catLabel}`, ` Bertahan: ${item.w} minggu`, ` Peringkat #1: ${item.r1}x`];
              const lines = [` ${item.catLabel}`, ` Jam Tayang: ${nfDec1.format(item.h)} jt jam`];
              if (item.v > 0) lines.push(` Views: ${nfDec1.format(item.v)} jt`);
              lines.push(` Top 10: ${item.w} minggu`);
              return lines;
            }
          }
        }
      },
      scales: {
        x: {
          beginAtZero: true,
          grid: { color: COLORS.grid },
          border: { display: false },
          ticks: {
            precision: isGlobal ? undefined : 0,
            font: { size: 11, weight: '500' },
            callback: v => isGlobal ? `${nfInt.format(v)} jt` : `${v} mgg`
          }
        },
        y: {
          grid: { display: false },
          ticks: { font: { size: 11.5, weight: '600' }, color: '#e4e7ee' }
        }
      }
    }
  });
}

function renderScatterChart() {
  const isGlobal = state.country === 'All';
  const list = getActiveTitlesList();
  const isRuntime = isGlobal && state.scatterMode === 'runtime';
  const titleEl = document.getElementById('scatterTitle');

  const ctx = document.getElementById('performanceScatterChart').getContext('2d');
  if (scatterChart) scatterChart.destroy();

  const pointRadiusFor = c => (!state.spotlightTitle || !c.raw?.meta) ? 5.5 : (c.raw.meta.t === state.spotlightTitle ? 10 : 4);
  const pointBorderFor = def => c => (state.spotlightTitle && c.raw?.meta?.t === state.spotlightTitle) ? '#ffffff' : def;
  const pointBgFor = (act, dim) => c => (!state.spotlightTitle || c.raw?.meta?.t === state.spotlightTitle) ? act : dim;

  let datasets = [];
  let xTitle = 'Minggu di Top 10';
  let yTitle = 'Jam Tayang, juta jam';

  if (!isGlobal) {
    titleEl.textContent = `Minggu Top 10 vs Peringkat #1 ${getCountryName(state.country)}`;
    xTitle = 'Minggu di Top 10';
    yTitle = 'Jumlah Minggu #1';
    const tvPts = list.filter(i => !i.isFilm);
    const filmPts = list.filter(i => i.isFilm);
    if (tvPts.length) {
      datasets.push({
        label: 'Serial TV',
        data: tvPts.map(i => ({ x: i.w, y: i.r1, meta: i })),
        backgroundColor: pointBgFor('rgba(229, 169, 59, 0.88)', 'rgba(229, 169, 59, 0.22)'),
        borderColor: pointBorderFor('#fae0a8'),
        borderWidth: c => (state.spotlightTitle && c.raw?.meta?.t === state.spotlightTitle ? 2.5 : 1.2),
        pointRadius: pointRadiusFor, pointHoverRadius: 8
      });
    }
    if (filmPts.length) {
      datasets.push({
        label: 'Film',
        data: filmPts.map(i => ({ x: i.w, y: i.r1, meta: i })),
        backgroundColor: pointBgFor('rgba(229, 9, 20, 0.88)', 'rgba(229, 9, 20, 0.22)'),
        borderColor: pointBorderFor('#ff7c82'),
        borderWidth: c => (state.spotlightTitle && c.raw?.meta?.t === state.spotlightTitle ? 2.5 : 1.2),
        pointRadius: pointRadiusFor, pointHoverRadius: 8
      });
    }
  } else if (!isRuntime) {
    titleEl.textContent = `Minggu Top 10 vs Jam Tayang ${getScopeLabel()}`;
    const tvPts = list.filter(i => !i.isFilm).slice(0, 35);
    const filmPts = list.filter(i => i.isFilm).slice(0, 35);
    if (tvPts.length) {
      datasets.push({
        label: 'Serial TV',
        data: tvPts.map(i => ({ x: i.w, y: i.h, meta: i })),
        backgroundColor: pointBgFor('rgba(229, 169, 59, 0.88)', 'rgba(229, 169, 59, 0.22)'),
        borderColor: pointBorderFor('#fae0a8'),
        borderWidth: c => (state.spotlightTitle && c.raw?.meta?.t === state.spotlightTitle ? 2.5 : 1.2),
        pointRadius: pointRadiusFor, pointHoverRadius: 8
      });
    }
    if (filmPts.length) {
      datasets.push({
        label: 'Film',
        data: filmPts.map(i => ({ x: i.w, y: i.h, meta: i })),
        backgroundColor: pointBgFor('rgba(229, 9, 20, 0.88)', 'rgba(229, 9, 20, 0.22)'),
        borderColor: pointBorderFor('#ff7c82'),
        borderWidth: c => (state.spotlightTitle && c.raw?.meta?.t === state.spotlightTitle ? 2.5 : 1.2),
        pointRadius: pointRadiusFor, pointHoverRadius: 8
      });
    }
  } else {
    titleEl.textContent = `Durasi vs Views ${getScopeLabel()}`;
    xTitle = 'Durasi, jam';
    yTitle = 'Views, juta';
    const valid = list.filter(i => i.rt > 0 && i.v > 0 && i.rt <= 25);
    const tvPts = valid.filter(i => !i.isFilm).slice(0, 35);
    const filmPts = valid.filter(i => i.isFilm).slice(0, 35);
    if (tvPts.length) {
      datasets.push({
        label: 'Serial TV',
        data: tvPts.map(i => ({ x: i.rt, y: i.v, meta: i })),
        backgroundColor: pointBgFor('rgba(229, 169, 59, 0.88)', 'rgba(229, 169, 59, 0.22)'),
        borderColor: pointBorderFor('#fae0a8'),
        borderWidth: c => (state.spotlightTitle && c.raw?.meta?.t === state.spotlightTitle ? 2.5 : 1.2),
        pointRadius: pointRadiusFor, pointHoverRadius: 8
      });
    }
    if (filmPts.length) {
      datasets.push({
        label: 'Film',
        data: filmPts.map(i => ({ x: i.rt, y: i.v, meta: i })),
        backgroundColor: pointBgFor('rgba(229, 9, 20, 0.88)', 'rgba(229, 9, 20, 0.22)'),
        borderColor: pointBorderFor('#ff7c82'),
        borderWidth: c => (state.spotlightTitle && c.raw?.meta?.t === state.spotlightTitle ? 2.5 : 1.2),
        pointRadius: pointRadiusFor, pointHoverRadius: 8
      });
    }
  }

  scatterChart = new Chart(ctx, {
    type: 'scatter',
    data: { datasets },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      animation: { duration: 500, easing: 'easeOutQuart' },
      onClick: (_, elements) => {
        if (elements.length) {
          const el = elements[0];
          const pt = scatterChart.data.datasets[el.datasetIndex].data[el.index];
          if (pt && pt.meta) setSpotlight(pt.meta.t);
        }
      },
      onHover: (evt, elements) => {
        evt.native.target.style.cursor = elements.length ? 'pointer' : 'default';
      },
      plugins: {
        legend: {
          position: 'top',
          align: 'start',
          labels: { boxWidth: 9, boxHeight: 9, useBorderRadius: true, borderRadius: 5, padding: 16, font: { size: 11.5, weight: '600' }, color: '#e4e7ee' }
        },
        tooltip: {
          callbacks: {
            title: items => items[0].raw.meta.t,
            label: item => {
              const m = item.raw.meta;
              if (!isGlobal) return [` ${m.catLabel}`, ` Top 10: ${m.w} minggu`, ` Peringkat #1: ${m.r1}x`];
              if (isRuntime) return [` ${m.catLabel}`, ` Durasi: ${nfDec1.format(m.rt)} jam`, ` Views: ${nfDec1.format(m.v)} jt`];
              return [` ${m.catLabel}`, ` Top 10: ${m.w} minggu`, ` Jam Tayang: ${nfDec1.format(m.h)} jt jam`];
            }
          }
        }
      },
      scales: {
        x: {
          beginAtZero: true,
          title: { display: true, text: xTitle, font: { size: 11.5, weight: '600' }, color: '#a1a7b5' },
          grid: { color: COLORS.grid },
          border: { display: false },
          ticks: { precision: isRuntime ? undefined : 0, font: { size: 11, weight: '500' } }
        },
        y: {
          beginAtZero: true,
          title: { display: true, text: yTitle, font: { size: 11.5, weight: '600' }, color: '#b3b3b3' },
          grid: { color: COLORS.grid },
          border: { display: false },
          ticks: { precision: !isGlobal ? 0 : undefined, font: { size: 11, weight: '500' } }
        }
      }
    }
  });
}

function renderTable() {
  const isGlobal = state.country === 'All';
  const list = getActiveTitlesList().slice();
  const isViews = isGlobal && state.barMetric === 'views';
  list.sort((a, b) => isGlobal ? (isViews && b.v !== a.v ? b.v - a.v : b.h - a.h) : (b.w - a.w || b.r1 - a.r1));

  document.getElementById('tableHeading').textContent = `Peringkat ${getCountryName(state.country)} ${getScopeLabel()}`;
  document.getElementById('tableHeadRow').innerHTML = isGlobal
    ? `<th>Judul</th><th>Kategori</th><th class="num">Tahun</th><th class="num">Terbaik</th><th class="num">Minggu Top 10</th><th class="num">Jam Tayang</th><th class="num">Views</th>`
    : `<th>Judul</th><th>Format</th><th class="num">Periode</th><th class="num">Minggu #1</th><th class="num">Minggu Top 10</th><th class="num">Jam Global</th><th class="num">Views Global</th>`;

  const q = state.searchQuery.trim().toLowerCase();
  const rows = list.filter(item => {
    if (!q) return true;
    return item.t.toLowerCase().includes(q) || item.catLabel.toLowerCase().includes(q);
  }).slice(0, 18);

  const tbody = document.getElementById('leaderboardBody');
  if (rows.length === 0) {
    tbody.innerHTML = '<tr><td colspan="7" class="empty-cell">Tidak ada judul yang cocok.</td></tr>';
    return;
  }

  tbody.innerHTML = rows.map(item => {
    const isSel = item.t === state.spotlightTitle;
    return `
      <tr class="row-clickable ${isSel ? 'row-selected' : ''}" data-title-row="${escapeHtml(item.t)}">
        <td>
          <div class="title-cell-wrap">
            ${posterHtml(item.t, 'poster-xs', state.country)}
            <strong>${escapeHtml(item.t)}</strong>
          </div>
        </td>
        <td><span class="type-pill ${item.isFilm ? 'movie' : 'tv'}">${item.catLabel}</span></td>
        <td class="num">${item.y}</td>
        <td class="num">${isGlobal ? '#' + item.r : item.r1 + 'x'}</td>
        <td class="num">${item.w} minggu</td>
        <td class="num">${item.h > 0 ? nfDec1.format(item.h) + ' jt' : '-'}</td>
        <td class="num">${item.v > 0 ? nfDec1.format(item.v) + ' jt' : '-'}</td>
      </tr>
    `;
  }).join('');

  tbody.querySelectorAll('tr.row-clickable').forEach(tr => {
    tr.addEventListener('click', () => setSpotlight(tr.dataset.titleRow));
  });
}

function round1(v) {
  return Math.round(v * 10) / 10;
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function syncSegmented(selector, dataKey, activeVal) {
  document.querySelectorAll(selector).forEach(b => {
    const isAct = b.dataset[dataKey] === activeVal;
    b.classList.toggle('active', isAct);
    b.setAttribute('aria-pressed', String(isAct));
  });
}

function isArcMode() {
  return state.globeView === 'waves' || state.globeView === 'exports';
}

function selectCountry(iso, instant = false) {
  state.country = iso;
  state.spotlightTitle = null;
  syncCountryControls();
  updateAll();
  if (state.globeView === 'pillars') {
    if (iso !== 'All') rotateGlobeTo(iso, instant);
    else globeCtrl.pauseUntil = 0;
  } else {
    const w = getSelectedWave();
    if (w) {
      const targetIso = state.globeView === 'exports' ? w.origin : (iso !== 'All' ? iso : w.origin);
      rotateGlobeTo(targetIso, instant);
    } else if (iso !== 'All') {
      rotateGlobeTo(iso, instant);
    }
  }
}

function updateAll() {
  syncCountryControls();
  renderActiveFilterChips();
  renderKPIs();
  renderTrendChart();
  renderDoughnutChart();
  renderSpotlightBar();
  renderBarChart();
  renderScatterChart();
  renderTable();
  updateGlobeView();
}

const globeCtrl = {
  ready: false,
  scene: null,
  camera: null,
  renderer: null,
  globeGroup: null,
  pillarGroup: null,
  arcGroup: null,
  arcPulses: [],
  originRing: null,
  texCanvas: null,
  texCtx: null,
  globeTexture: null,
  hitPixels: null,
  hitWidth: 1024,
  hitHeight: 512,
  isoByIndex: [null],
  sphereMesh: null,
  pillars: [],
  pillarMap: new Map(),
  raycaster: null,
  pointer: null,
  hoveredIso: null,
  autoRotate: !window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  isDragging: false,
  dragMoved: false,
  lastX: 0,
  lastY: 0,
  velX: 0,
  velY: 0,
  focusTarget: null,
  pauseUntil: 0,
  targetZoom: 3.35
};

function latLonToVec3(lat, lon, r) {
  const phi = (90 - lat) * (Math.PI / 180);
  const theta = (lon + 180) * (Math.PI / 180);
  return new THREE.Vector3(
    -r * Math.sin(phi) * Math.cos(theta),
    r * Math.cos(phi),
    r * Math.sin(phi) * Math.sin(theta)
  );
}

function shortWaveLabel(title) {
  return title
    .replace(': Season ', ' S')
    .replace(': Part ', ' P')
    .replace(': Limited Series', '')
    .replace('Cigarette Girl', 'Gadis Kretek');
}

function getAvailableWaves() {
  const wm = GLOBE_DATA.waveMap || {};
  let entries = [];

  if (state.globeView === 'exports') {
    const expMap = GLOBE_DATA.exportsByCountry || {};
    const raw = state.country === 'All' ? (expMap.All || []) : (expMap[state.country] || []);
    if (raw.length) {
      entries = raw
        .map(item => (Array.isArray(item) ? { id: item[0], origin: item[1] } : { id: item, origin: state.country === 'All' ? '' : state.country }))
        .filter(e => wm[e.id]);
    } else if (state.country !== 'All') {
      entries = Object.entries(wm)
        .filter(([id, rec]) => rec.c && rec.c.length > 1 && getOriginIso(id, '') === state.country)
        .sort((a, b) => b[1].c.length - a[1].c.length)
        .map(([id]) => ({ id, origin: state.country }));
    }
  } else if (state.country === 'All') {
    entries = (GLOBE_DATA.globalWaveIds || []).filter(id => wm[id]).map(id => ({ id, origin: '' }));
  } else if (GLOBE_DATA.countryWaveOverrides && GLOBE_DATA.countryWaveOverrides[state.country]) {
    entries = GLOBE_DATA.countryWaveOverrides[state.country].filter(id => wm[id]).map(id => ({ id, origin: '' }));
  } else {
    const st = getCountryStats(state.country, state.year) || getCountryStats(state.country, 'All');
    const seen = new Set();
    if (st && st.top) {
      st.top.forEach(item => {
        if (wm[item.t] && !seen.has(item.t)) {
          seen.add(item.t);
          entries.push({ id: item.t, origin: '' });
        }
      });
    }
    if (entries.length < 4) {
      const stAll = getCountryStats(state.country, 'All');
      if (stAll && stAll.top) {
        stAll.top.forEach(item => {
          if (wm[item.t] && !seen.has(item.t) && entries.length < 6) {
            seen.add(item.t);
            entries.push({ id: item.t, origin: '' });
          }
        });
      }
    }
  }

  return entries.slice(0, 6).map(({ id, origin: explicitOrigin }) => {
    const rec = wm[id];
    const fallbackOrigin = state.country === 'All' ? 'US' : state.country;
    const origin = explicitOrigin || getOriginIso(id, fallbackOrigin);
    return {
      id,
      label: truncateLabel(shortWaveLabel(id), 22),
      origin: countryByIso.has(origin) ? origin : fallbackOrigin,
      cat: rec.cat,
      countries: rec.c,
      rank1: rec.r1,
      year: rec.yr
    };
  });
}

function getSelectedWave() {
  const waves = getAvailableWaves();
  return waves.find(w => w.id === state.selectedWaveId) || waves[0] || null;
}

function renderWaveChips() {
  const box = document.getElementById('waveChips');
  const lbl = document.getElementById('waveListLabel');
  if (!box) return;
  const waves = getAvailableWaves();
  if (waves.length && !waves.some(w => w.id === state.selectedWaveId)) {
    state.selectedWaveId = waves[0].id;
  }
  if (lbl) {
    if (state.globeView === 'exports') {
      lbl.textContent = state.country === 'All' ? 'Ekspor Lintas Negara' : `Ekspor ${getCountryName(state.country)}`;
    } else {
      lbl.textContent = state.country === 'All' ? 'Hit Global' : `Hit di ${getCountryName(state.country)}`;
    }
  }
  if (!waves.length) {
    box.innerHTML = `<span class="dossier-coords">Belum ada judul ekspor lintas negara tercatat untuk ${escapeHtml(getCountryName(state.country))}.</span>`;
    return;
  }
  box.innerHTML = waves.map(w =>
    `<button type="button" class="country-chip ${w.id === state.selectedWaveId ? 'active' : ''}" data-wave-id="${escapeHtml(w.id)}">${escapeHtml(w.label)}</button>`
  ).join('');

  box.querySelectorAll('[data-wave-id]').forEach(btn => {
    btn.addEventListener('click', () => selectWave(btn.dataset.waveId, false));
  });
}

function drawGlobeTexture(selectedIso, hoveredIso = null) {
  if (!globeCtrl.texCtx || !globeCtrl.texCanvas) return;
  const ctx = globeCtrl.texCtx;
  const W = globeCtrl.texCanvas.width;
  const H = globeCtrl.texCanvas.height;

  ctx.fillStyle = '#0c1018';
  ctx.fillRect(0, 0, W, H);

  ctx.strokeStyle = '#161e2e';
  ctx.lineWidth = 1;
  ctx.beginPath();
  for (let lon = -150; lon <= 150; lon += 30) {
    const x = ((lon + 180) / 360) * W;
    ctx.moveTo(x, 0);
    ctx.lineTo(x, H);
  }
  for (let lat = -60; lat <= 60; lat += 30) {
    const y = ((90 - lat) / 180) * H;
    ctx.moveTo(0, y);
    ctx.lineTo(W, y);
  }
  ctx.stroke();

  function traceRing(ring) {
    ctx.beginPath();
    let prevLon = null;
    for (let i = 0; i < ring.length; i++) {
      const lon = ring[i][0];
      const lat = ring[i][1];
      const x = ((lon + 180) / 360) * W;
      const y = ((90 - lat) / 180) * H;
      if (i === 0 || (prevLon !== null && Math.abs(lon - prevLon) > 180)) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
      prevLon = lon;
    }
    ctx.closePath();
  }

  const polys = GLOBE_DATA.landPolys || [];
  const activeSel = selectedIso && selectedIso !== 'All' ? selectedIso : null;

  if (isArcMode()) {
    const wave = getSelectedWave();
    const reachSet = new Set(wave ? wave.countries : []);
    const rank1Set = new Set(wave ? wave.rank1 : []);
    const originIso = wave ? wave.origin : '';

    for (let i = 0; i < polys.length; i++) {
      const iso = polys[i][0];
      traceRing(polys[i][1]);
      if (iso === originIso) {
        ctx.fillStyle = '#e50914'; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2.2;
      } else if (rank1Set.has(iso)) {
        ctx.fillStyle = '#c4861e'; ctx.strokeStyle = '#f8d27c'; ctx.lineWidth = 1.5;
      } else if (reachSet.has(iso)) {
        ctx.fillStyle = '#7e1522'; ctx.strokeStyle = '#e54d58'; ctx.lineWidth = 1.2;
      } else {
        ctx.fillStyle = '#1d2332'; ctx.strokeStyle = '#333d54'; ctx.lineWidth = 0.8;
      }
      ctx.fill();
      ctx.stroke();
    }

    if (hoveredIso) {
      for (let i = 0; i < polys.length; i++) {
        if (polys[i][0] !== hoveredIso) continue;
        traceRing(polys[i][1]);
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2.0;
        ctx.stroke();
      }
    }
  } else {
    for (let i = 0; i < polys.length; i++) {
      const iso = polys[i][0];
      if (iso === activeSel) continue;
      traceRing(polys[i][1]);
      ctx.fillStyle = iso ? '#303b52' : '#212838';
      ctx.fill();
      ctx.strokeStyle = iso ? '#68799c' : '#3a455e';
      ctx.lineWidth = iso ? 1.2 : 0.85;
      ctx.stroke();
    }

    if (hoveredIso && hoveredIso !== activeSel) {
      for (let i = 0; i < polys.length; i++) {
        if (polys[i][0] !== hoveredIso) continue;
        traceRing(polys[i][1]);
        ctx.fillStyle = '#475678';
        ctx.fill();
        ctx.strokeStyle = '#9db0d8';
        ctx.lineWidth = 1.6;
        ctx.stroke();
      }
    }

    if (activeSel) {
      for (let i = 0; i < polys.length; i++) {
        if (polys[i][0] !== activeSel) continue;
        traceRing(polys[i][1]);
        ctx.fillStyle = '#a31524';
        ctx.fill();
        ctx.strokeStyle = '#ff6b72';
        ctx.lineWidth = 2.0;
        ctx.stroke();
      }
    }
  }

  if (globeCtrl.globeTexture) globeCtrl.globeTexture.needsUpdate = true;
}

function buildHitMap() {
  const HW = globeCtrl.hitWidth;
  const HH = globeCtrl.hitHeight;
  const c = document.createElement('canvas');
  c.width = HW;
  c.height = HH;
  const ctx = c.getContext('2d', { willReadFrequently: true });
  ctx.imageSmoothingEnabled = false;
  ctx.fillStyle = '#000000';
  ctx.fillRect(0, 0, HW, HH);

  const isoToIndex = new Map();
  globeCtrl.isoByIndex = [null];
  GLOBE_DATA.countries.forEach((cm, i) => {
    const idx = i + 1;
    isoToIndex.set(cm.id, idx);
    globeCtrl.isoByIndex[idx] = cm.id;
  });

  const colorFor = idx => `rgb(${idx}, 255, ${(idx * 73) & 255})`;

  const polys = GLOBE_DATA.landPolys || [];
  for (let i = 0; i < polys.length; i++) {
    const idx = isoToIndex.get(polys[i][0]);
    if (!idx) continue;
    const ring = polys[i][1];
    ctx.beginPath();
    let prevLon = null;
    for (let j = 0; j < ring.length; j++) {
      const lon = ring[j][0];
      const lat = ring[j][1];
      const x = ((lon + 180) / 360) * HW;
      const y = ((90 - lat) / 180) * HH;
      if (j === 0 || (prevLon !== null && Math.abs(lon - prevLon) > 180)) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
      prevLon = lon;
    }
    ctx.closePath();
    const col = colorFor(idx);
    ctx.fillStyle = col;
    ctx.fill();
    ctx.strokeStyle = col;
    ctx.lineWidth = 2;
    ctx.stroke();
  }

  GLOBE_DATA.countries.forEach(cm => {
    const idx = isoToIndex.get(cm.id);
    if (!idx) return;
    const x = ((cm.lo + 180) / 360) * HW;
    const y = ((90 - cm.la) / 180) * HH;
    const px = Math.max(0, Math.min(HW - 1, Math.round(x)));
    const py = Math.max(0, Math.min(HH - 1, Math.round(y)));
    if (ctx.getImageData(px, py, 1, 1).data[1] !== 255) {
      ctx.beginPath();
      ctx.arc(x, y, 5, 0, Math.PI * 2);
      ctx.fillStyle = colorFor(idx);
      ctx.fill();
    }
  });

  globeCtrl.hitPixels = ctx.getImageData(0, 0, HW, HH).data;
}

function lookupIsoFromLocalPoint(localVec) {
  if (!globeCtrl.hitPixels) return null;
  const p = localVec.clone().normalize();
  const lat = 90 - Math.acos(Math.max(-1, Math.min(1, p.y))) * (180 / Math.PI);
  let theta = Math.atan2(p.z, -p.x);
  if (theta < 0) theta += Math.PI * 2;
  const lon = theta * (180 / Math.PI) - 180;

  const HW = globeCtrl.hitWidth;
  const HH = globeCtrl.hitHeight;
  const px = Math.max(0, Math.min(HW - 1, Math.floor(((lon + 180) / 360) * HW)));
  const py = Math.max(0, Math.min(HH - 1, Math.floor(((90 - lat) / 180) * HH)));

  const offsets = [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]];
  for (let k = 0; k < offsets.length; k++) {
    const nx = (px + offsets[k][0] + HW) % HW;
    const ny = Math.max(0, Math.min(HH - 1, py + offsets[k][1]));
    const off = (ny * HW + nx) * 4;
    const r = globeCtrl.hitPixels[off];
    const g = globeCtrl.hitPixels[off + 1];
    const b = globeCtrl.hitPixels[off + 2];
    if (g === 255 && r >= 1 && r < globeCtrl.isoByIndex.length && b === ((r * 73) & 255)) {
      return globeCtrl.isoByIndex[r];
    }
  }
  return null;
}

function clearWaveArcs() {
  if (!globeCtrl.arcGroup) return;
  while (globeCtrl.arcGroup.children.length > 0) {
    const obj = globeCtrl.arcGroup.children[0];
    if (obj.geometry) obj.geometry.dispose();
    if (obj.material) obj.material.dispose();
    globeCtrl.arcGroup.remove(obj);
  }
  globeCtrl.arcPulses = [];
  globeCtrl.originRing = null;
}

function buildWaveArcs(wave) {
  clearWaveArcs();
  if (!globeCtrl.ready || !wave) return;

  const originMeta = countryByIso.get(wave.origin);
  if (!originMeta) return;
  const startVec = latLonToVec3(originMeta.la, originMeta.lo, 1.006);

  const ringGeo = new THREE.RingGeometry(0.022, 0.036, 28);
  const ringMat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.9, side: THREE.DoubleSide });
  const ringMesh = new THREE.Mesh(ringGeo, ringMat);
  ringMesh.position.copy(startVec.clone().normalize().multiplyScalar(1.008));
  ringMesh.lookAt(startVec.clone().multiplyScalar(2));
  globeCtrl.arcGroup.add(ringMesh);
  globeCtrl.originRing = { mesh: ringMesh, phase: 0 };

  const rank1Set = new Set(wave.rank1);
  const destIsos = wave.countries.filter(iso => iso !== wave.origin);
  const r1List = destIsos.filter(iso => rank1Set.has(iso));
  const otherList = destIsos.filter(iso => !rank1Set.has(iso));

  const chosen = [];
  const step1 = Math.max(1, Math.floor(r1List.length / 18));
  for (let i = 0; i < r1List.length && chosen.length < 18; i += step1) chosen.push(r1List[i]);
  const rem = 34 - chosen.length;
  const step2 = Math.max(1, Math.floor(otherList.length / Math.max(1, rem)));
  for (let i = 0; i < otherList.length && chosen.length < 34; i += step2) chosen.push(otherList[i]);

  const pulseGeo = new THREE.SphereGeometry(0.012, 8, 8);
  chosen.forEach((iso, idx) => {
    const destMeta = countryByIso.get(iso);
    if (!destMeta) return;
    const endVec = latLonToVec3(destMeta.la, destMeta.lo, 1.006);
    const dist = startVec.distanceTo(endVec);
    const midVec = startVec.clone().add(endVec).multiplyScalar(0.5);
    if (midVec.length() < 0.001) midVec.set(0, 1, 0);
    midVec.normalize().multiplyScalar(1.08 + dist * 0.28);

    const curve = new THREE.QuadraticBezierCurve3(startVec, midVec, endVec);
    const isR1 = rank1Set.has(iso);
    const arcGeo = new THREE.BufferGeometry().setFromPoints(curve.getPoints(36));
    const arcMat = new THREE.LineBasicMaterial({
      color: isR1 ? 0xf5c352 : 0xe54852,
      transparent: true,
      opacity: isR1 ? 0.62 : 0.42
    });
    globeCtrl.arcGroup.add(new THREE.Line(arcGeo, arcMat));

    const pMesh = new THREE.Mesh(pulseGeo.clone(), new THREE.MeshBasicMaterial({ color: isR1 ? 0xffe49e : 0xff8a90 }));
    globeCtrl.arcGroup.add(pMesh);
    globeCtrl.arcPulses.push({
      mesh: pMesh,
      curve,
      t: (idx * 0.17) % 1,
      speed: 0.0045 + (idx % 5) * 0.0008
    });
  });
}

function rotateGlobeTo(iso, instant = false) {
  const meta = countryByIso.get(iso);
  if (!meta || !globeCtrl.ready) return;
  const v = latLonToVec3(meta.la, meta.lo, 1);
  const targetY = -Math.atan2(v.x, v.z);
  const targetX = Math.max(-0.95, Math.min(0.95, (meta.la * Math.PI) / 180));
  if (instant) {
    globeCtrl.globeGroup.rotation.y = targetY;
    globeCtrl.globeGroup.rotation.x = targetX;
    globeCtrl.focusTarget = null;
    globeCtrl.pauseUntil = performance.now() + 4500;
  } else {
    globeCtrl.focusTarget = { x: targetX, y: targetY };
    globeCtrl.pauseUntil = performance.now() + 5500;
    globeCtrl.velX = 0;
    globeCtrl.velY = 0;
  }
}

function selectWave(waveId, instant = false) {
  state.selectedWaveId = waveId;
  const wave = getSelectedWave();
  if (!wave) return;

  document.querySelectorAll('[data-wave-id]').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.waveId === wave.id);
  });

  renderWaveDossier(wave);
  if (isArcMode()) {
    const prefix = state.globeView === 'exports' ? 'Ekspor 3D' : 'Gelombang Hit';
    document.getElementById('globeTitle').textContent = `${prefix}: ${wave.label}`;
    if (globeCtrl.ready) {
      drawGlobeTexture(null, globeCtrl.hoveredIso);
      buildWaveArcs(wave);
      rotateGlobeTo(wave.origin, instant);
    }
  }
}

function updateGlobeView() {
  const isArc = isArcMode();
  const isExport = state.globeView === 'exports';
  document.getElementById('globeMetricGroup').hidden = isArc;
  document.getElementById('pillarDossierView').hidden = isArc;
  document.getElementById('waveDossierView').hidden = !isArc;

  const legendEl = document.getElementById('globeLegend');
  const hintEl = document.getElementById('globeHint');
  const titleEl = document.getElementById('globeTitle');

  if (isArc) {
    renderWaveChips();
    const wave = getSelectedWave();
    if (isExport) {
      titleEl.textContent = wave ? `Ekspor 3D: ${wave.label}` : `Ekspor ${getCountryName(state.country)}`;
      hintEl.textContent = 'Ekspor dari negara asal ke negara Top 10';
    } else {
      titleEl.textContent = wave ? `Gelombang Hit: ${wave.label}` : 'Gelombang Hit 3D';
      hintEl.textContent = 'Busur 3D dari asal ke negara Top 10';
    }
    legendEl.innerHTML = '<span><i class="g-dot g-film"></i>Asal</span><span><i class="g-dot g-tv"></i>#1</span><span><i class="g-dot" style="background:#9c2230"></i>Top 10</span>';
    if (globeCtrl.ready) {
      globeCtrl.pillarGroup.visible = false;
      globeCtrl.arcGroup.visible = true;
      drawGlobeTexture(null, globeCtrl.hoveredIso);
      buildWaveArcs(wave);
    }
    renderWaveDossier(wave);
  } else {
    titleEl.textContent = `Peta 3D ${getCountryName(state.country)}`;
    hintEl.textContent = 'Seret putar / klik negara';
    legendEl.innerHTML = '<span><i class="g-dot g-tv"></i>TV</span><span><i class="g-dot g-film"></i>Film</span><span><i class="g-dot g-sel"></i>Dipilih</span>';
    if (globeCtrl.ready) {
      globeCtrl.pillarGroup.visible = true;
      globeCtrl.arcGroup.visible = false;
      drawGlobeTexture(state.country, globeCtrl.hoveredIso);
      updateGlobePillars();
    }
    renderDossier();
  }
}

function updateGlobePillars() {
  if (!globeCtrl.ready) return;

  let maxVal = 1;
  const vals = new Map();
  GLOBE_DATA.countries.forEach(c => {
    const st = getCountryStats(c.id);
    const v = st ? (state.globeMetric === 'unique' ? st.unique : st.maxWeeks) : 0;
    vals.set(c.id, { v, st });
    if (v > maxVal) maxVal = v;
  });

  globeCtrl.pillars.forEach(p => {
    const entry = vals.get(p.userData.iso);
    const v = entry ? entry.v : 0;
    const st = entry ? entry.st : null;
    const norm = maxVal > 0 ? Math.pow(v / maxVal, 0.85) : 0;
    p.userData.targetHeight = v > 0 ? (0.03 + norm * 0.25) : 0.012;
    p.userData.stats = st;

    const isSel = state.country !== 'All' && p.userData.iso === state.country;
    const isHover = p.userData.iso === globeCtrl.hoveredIso;
    let hex = st && st.dominant === 'Film' ? 0xe50914 : 0xe5a93b;
    if (isSel) hex = 0xffffff;
    else if (isHover) hex = 0xff7c82;

    p.material.color.setHex(hex);
    p.material.emissive.setHex(isSel ? 0x666666 : (isHover ? 0x441014 : 0x000000));
    if (p.userData.dot) {
      p.userData.dot.material.color.setHex(isSel ? 0xffffff : hex);
      p.userData.dot.scale.setScalar(isSel ? 1.55 : (isHover ? 1.3 : 1));
    }
  });
}

function renderDossier() {
  const isGlobal = state.country === 'All';
  const flagEl = document.getElementById('dossierFlag');
  document.getElementById('dossierScope').textContent = getScopeLabel();

  if (isGlobal) {
    const s = getGlobalSlice();
    const active = getActiveCats();
    const uniqueSum = active.reduce((acc, cc) => acc + s.uniqueByCat[cc], 0);
    const maxWks = Math.max(...active.map(cc => s.maxWeeksByCat[cc]), 0);
    const top5 = getActiveTitlesList().slice(0, 5);

    document.getElementById('dossierCountry').textContent = 'Global';
    document.getElementById('dossierCoords').textContent = '94 negara Top 10';
    if (flagEl) flagEl.hidden = true;
    document.getElementById('dossierUnique').textContent = `${nfInt.format(uniqueSum)} judul`;
    document.getElementById('dossierMaxWeeks').textContent = `${maxWks} minggu`;
    document.getElementById('dossierListTitle').textContent = `Top 5 Global`;

    const listEl = document.getElementById('dossierList');
    listEl.innerHTML = top5.map((item, idx) => `
      <li class="dossier-item ${item.t === state.spotlightTitle ? 'active' : ''}" data-dossier-title="${escapeHtml(item.t)}">
        <div class="dossier-item-left">
          <span class="dossier-rank">${idx + 1}</span>
          ${posterHtml(item.t, 'poster-xs', 'All')}
          <span class="dossier-title" title="${escapeHtml(item.t)}">${escapeHtml(item.t)}</span>
        </div>
        <div class="dossier-item-right">
          <span class="dossier-wks">${nfDec1.format(item.h)} jt</span>
        </div>
      </li>
    `).join('');
  } else {
    const meta = countryByIso.get(state.country);
    if (!meta) return;
    const st = getCountryStats(meta.id);

    document.getElementById('dossierCountry').textContent = meta.n;
    if (flagEl) {
      flagEl.hidden = false;
      flagEl.src = `https://flagcdn.com/w40/${meta.id.toLowerCase()}.png`;
      flagEl.alt = meta.n;
      flagEl.onerror = () => { flagEl.hidden = true; };
    }
    const latStr = `${nfDec1.format(Math.abs(meta.la))}°${meta.la >= 0 ? 'N' : 'S'}`;
    const lonStr = `${nfDec1.format(Math.abs(meta.lo))}°${meta.lo >= 0 ? 'E' : 'W'}`;
    document.getElementById('dossierCoords').textContent = `${latStr} ${lonStr}`;

    if (!st) {
      document.getElementById('dossierUnique').textContent = '-';
      document.getElementById('dossierMaxWeeks').textContent = '-';
      document.getElementById('dossierList').innerHTML = '<li class="dossier-item">Data tidak tersedia.</li>';
      return;
    }

    document.getElementById('dossierUnique').textContent = `${nfInt.format(st.unique)} judul`;
    document.getElementById('dossierMaxWeeks').textContent = `${st.maxWeeks} minggu`;
    document.getElementById('dossierListTitle').textContent = `Top 5 di ${meta.n}`;

    const listEl = document.getElementById('dossierList');
    listEl.innerHTML = st.top.slice(0, 5).map((item, idx) => `
      <li class="dossier-item ${item.t === state.spotlightTitle ? 'active' : ''}" data-dossier-title="${escapeHtml(item.t)}">
        <div class="dossier-item-left">
          <span class="dossier-rank">${idx + 1}</span>
          ${posterHtml(item.t, 'poster-xs', meta.id)}
          <span class="dossier-title" title="${escapeHtml(item.t)}">${escapeHtml(item.t)}</span>
        </div>
        <div class="dossier-item-right">
          <span class="dossier-wks">${item.w} mgg</span>
        </div>
      </li>
    `).join('');
  }

  document.querySelectorAll('[data-dossier-title]').forEach(li => {
    li.addEventListener('click', () => setSpotlight(li.dataset.dossierTitle));
  });
}

function buildReachPopoverHtml(wave, activeSeg = '') {
  const total = 94;
  const r1Count = wave ? wave.rank1.length : 0;
  const inCount = wave ? wave.countries.length : 0;
  const t10Only = Math.max(0, inCount - r1Count);
  const outCount = Math.max(0, total - inCount);

  const r1Pct = (r1Count / total) * 100;
  const t10Pct = (t10Only / total) * 100;
  const outPct = (outCount / total) * 100;

  let sampleHtml = '';
  if (wave && inCount > 0) {
    const r1Set = new Set(wave.rank1);
    const pool = activeSeg === 't10'
      ? wave.countries.filter(c => !r1Set.has(c))
      : (r1Count > 0 ? wave.rank1 : wave.countries);
    const sampleTitle = activeSeg === 't10'
      ? 'Contoh Top 10'
      : (r1Count > 0 ? 'Contoh #1' : 'Contoh Top 10');
    const names = pool.slice(0, 5).map(iso => countryByIso.get(iso)?.n || iso);
    const extra = pool.length > 5 ? ` +${pool.length - 5} lainnya` : '';
    if (names.length) {
      sampleHtml = `<div class="rp-sample"><strong>${sampleTitle}:</strong> ${escapeHtml(names.join(', '))}${extra}</div>`;
    }
  }

  return `
    <div class="rp-head">
      <strong>${state.globeView === 'exports' ? 'Rincian Ekspor' : 'Rincian Jangkauan'}</strong>
      <span>${inCount}/${total} negara</span>
    </div>
    <div class="rp-rows">
      <div class="rp-row ${activeSeg === 'r1' ? 'is-hi' : ''}">
        <span class="rp-label"><i class="rp-dot rp-dot-r1"></i>Peringkat #1</span>
        <span class="rp-val">${r1Count} negara (${nfDec1.format(r1Pct)}%)</span>
      </div>
      <div class="rp-row ${activeSeg === 't10' ? 'is-hi' : ''}">
        <span class="rp-label"><i class="rp-dot rp-dot-t10"></i>Top 10 Lainnya</span>
        <span class="rp-val">${t10Only} negara (${nfDec1.format(t10Pct)}%)</span>
      </div>
      <div class="rp-row ${activeSeg === 'out' ? 'is-hi' : ''}">
        <span class="rp-label"><i class="rp-dot rp-dot-out"></i>Di Luar Top 10</span>
        <span class="rp-val">${outCount} negara (${nfDec1.format(outPct)}%)</span>
      </div>
    </div>
    ${sampleHtml}
  `;
}

function renderWaveDossier(wave) {
  const reachLabelEl = document.getElementById('waveReachLabel');
  const reachPctEl = document.getElementById('waveReachPct');
  const barR1El = document.getElementById('waveBarR1');
  const barT10El = document.getElementById('waveBarT10');
  const popEl = document.getElementById('waveReachPopover');

  if (!wave) {
    const fallbackIso = state.country === 'All' ? 'US' : state.country;
    document.getElementById('wavePosterBox').outerHTML = posterHtml('', 'poster-md', fallbackIso).replace('<div class="poster-box', '<div id="wavePosterBox" class="poster-box');
    document.getElementById('waveTitle').textContent = getCountryName(state.country);
    document.getElementById('waveOriginText').textContent = 'Belum ada judul ekspor lintas negara';
    document.getElementById('waveYearChip').textContent = '-';
    document.getElementById('waveReach').textContent = '0/94';
    document.getElementById('waveRank1').textContent = '0 negara';
    if (reachLabelEl) reachLabelEl.textContent = 'Jangkauan Ekspor';
    if (reachPctEl) reachPctEl.textContent = '0,0%';
    if (barR1El) barR1El.style.width = '0%';
    if (barT10El) barT10El.style.width = '0%';
    if (popEl) popEl.innerHTML = buildReachPopoverHtml(null);
    return;
  }

  const originMeta = countryByIso.get(wave.origin);
  document.getElementById('wavePosterBox').outerHTML = posterHtml(wave.id, 'poster-md', wave.origin).replace('<div class="poster-box', '<div id="wavePosterBox" class="poster-box');
  ensurePoster(wave.id, wave.origin);

  document.getElementById('waveTitle').textContent = wave.label;
  document.getElementById('waveOriginText').textContent = `Asal ${originMeta ? originMeta.n : wave.origin}, ${wave.cat}`;
  document.getElementById('waveYearChip').textContent = wave.year || '2021-2026';
  document.getElementById('waveReach').textContent = `${wave.countries.length}/94`;
  document.getElementById('waveRank1').textContent = `${wave.rank1.length} negara`;

  const reachPct = (wave.countries.length / 94) * 100;
  const r1Pct = (wave.rank1.length / 94) * 100;
  const t10OnlyPct = Math.max(0, reachPct - r1Pct);

  if (reachLabelEl) reachLabelEl.textContent = state.globeView === 'exports' ? 'Jangkauan Ekspor' : 'Jangkauan Global';
  if (reachPctEl) reachPctEl.textContent = `${nfDec1.format(reachPct)}%`;
  if (barR1El) barR1El.style.width = `${r1Pct.toFixed(1)}%`;
  if (barT10El) barT10El.style.width = `${t10OnlyPct.toFixed(1)}%`;
  if (popEl) popEl.innerHTML = buildReachPopoverHtml(wave);
}

function syncSpinIcon() {
  const btn = document.getElementById('globeSpinToggle');
  if (!btn) return;
  btn.setAttribute('aria-pressed', String(globeCtrl.autoRotate));
  document.getElementById('spinPauseSvg').hidden = !globeCtrl.autoRotate;
  document.getElementById('spinPlaySvg').hidden = globeCtrl.autoRotate;
}

function initGlobe() {
  const wrap = document.getElementById('globeCanvasWrap');
  const stage = document.getElementById('globeStage');
  const tooltip = document.getElementById('globeTooltip');
  renderWaveChips();

  if (!wrap || typeof THREE === 'undefined') {
    if (wrap) wrap.innerHTML = '<div class="globe-fallback">Visualisasi 3D memerlukan dukungan WebGL.</div>';
    return;
  }

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
  } catch (err) {
    wrap.innerHTML = '<div class="globe-fallback">WebGL tidak aktif di browser ini.</div>';
    return;
  }

  const width = wrap.clientWidth || 640;
  const height = wrap.clientHeight || 440;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(width, height);
  wrap.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 100);
  camera.position.set(0, 0, globeCtrl.targetZoom);

  scene.add(new THREE.AmbientLight(0xe4eaf7, 0.92));
  const keyLight = new THREE.DirectionalLight(0xffffff, 0.85);
  keyLight.position.set(4, 3, 5);
  scene.add(keyLight);
  const rimLight = new THREE.DirectionalLight(0xe50914, 0.28);
  rimLight.position.set(-5, -2, -3);
  scene.add(rimLight);

  const globeGroup = new THREE.Group();
  scene.add(globeGroup);

  const texCanvas = document.createElement('canvas');
  texCanvas.width = 2048;
  texCanvas.height = 1024;
  globeCtrl.texCanvas = texCanvas;
  globeCtrl.texCtx = texCanvas.getContext('2d');
  const globeTexture = new THREE.CanvasTexture(texCanvas);
  globeTexture.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  globeCtrl.globeTexture = globeTexture;
  drawGlobeTexture(state.country);

  const sphereMesh = new THREE.Mesh(
    new THREE.SphereGeometry(1, 64, 64),
    new THREE.MeshPhongMaterial({ map: globeTexture, specular: 0x1c2230, shininess: 10 })
  );
  globeGroup.add(sphereMesh);
  globeCtrl.sphereMesh = sphereMesh;
  buildHitMap();

  globeGroup.add(new THREE.Mesh(
    new THREE.SphereGeometry(1.042, 40, 40),
    new THREE.MeshBasicMaterial({ color: 0x3f4f72, transparent: true, opacity: 0.16, side: THREE.BackSide })
  ));

  const pillarGroup = new THREE.Group();
  const arcGroup = new THREE.Group();
  arcGroup.visible = false;
  globeGroup.add(pillarGroup);
  globeGroup.add(arcGroup);

  const pillarGeo = new THREE.CylinderGeometry(0.0085, 0.011, 1, 8);
  pillarGeo.translate(0, 0.5, 0);
  const dotGeo = new THREE.SphereGeometry(0.014, 8, 8);
  const upVec = new THREE.Vector3(0, 1, 0);

  GLOBE_DATA.countries.forEach(c => {
    const normal = latLonToVec3(c.la, c.lo, 1).normalize();
    const basePos = normal.clone().multiplyScalar(1.002);
    const pillar = new THREE.Mesh(pillarGeo, new THREE.MeshPhongMaterial({ color: 0xe5a93b, shininess: 40 }));
    pillar.position.copy(basePos);
    pillar.quaternion.setFromUnitVectors(upVec, normal);
    pillar.scale.set(1, 0.05, 1);

    const dot = new THREE.Mesh(dotGeo, new THREE.MeshBasicMaterial({ color: 0xe5a93b }));
    dot.position.copy(basePos);

    pillar.userData = { iso: c.id, name: c.n, lat: c.la, lon: c.lo, targetHeight: 0.06, dot };
    pillarGroup.add(pillar);
    pillarGroup.add(dot);
    globeCtrl.pillars.push(pillar);
    globeCtrl.pillarMap.set(c.id, pillar);
  });

  globeCtrl.scene = scene;
  globeCtrl.camera = camera;
  globeCtrl.renderer = renderer;
  globeCtrl.globeGroup = globeGroup;
  globeCtrl.pillarGroup = pillarGroup;
  globeCtrl.arcGroup = arcGroup;
  globeCtrl.raycaster = new THREE.Raycaster();
  globeCtrl.pointer = new THREE.Vector2(-9, -9);
  globeCtrl.ready = true;
  syncSpinIcon();

  const dom = renderer.domElement;
  function updatePointer(e) {
    const rect = dom.getBoundingClientRect();
    globeCtrl.pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    globeCtrl.pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    return { x: e.clientX - rect.left, y: e.clientY - rect.top };
  }

  function pickCountry() {
    globeCtrl.raycaster.setFromCamera(globeCtrl.pointer, camera);
    if (state.globeView === 'pillars') {
      const pillarHits = globeCtrl.raycaster.intersectObjects(globeCtrl.pillars, false);
      if (pillarHits.length) {
        const hit = pillarHits[0];
        const worldNormal = hit.object.position.clone().applyQuaternion(globeGroup.quaternion).normalize();
        if (worldNormal.z >= -0.15) return hit.object;
      }
    }
    if (globeCtrl.sphereMesh) {
      const sphereHits = globeCtrl.raycaster.intersectObject(globeCtrl.sphereMesh, false);
      if (sphereHits.length) {
        const localPt = globeGroup.worldToLocal(sphereHits[0].point.clone());
        const iso = lookupIsoFromLocalPoint(localPt);
        if (iso) return globeCtrl.pillarMap.get(iso) || null;
      }
    }
    return null;
  }

  dom.addEventListener('pointerdown', e => {
    globeCtrl.isDragging = true;
    globeCtrl.dragMoved = false;
    globeCtrl.lastX = e.clientX;
    globeCtrl.lastY = e.clientY;
    globeCtrl.focusTarget = null;
    dom.setPointerCapture(e.pointerId);
  });

  dom.addEventListener('pointermove', e => {
    const pos = updatePointer(e);
    if (globeCtrl.isDragging) {
      const dx = e.clientX - globeCtrl.lastX;
      const dy = e.clientY - globeCtrl.lastY;
      if (Math.abs(dx) + Math.abs(dy) > 3) globeCtrl.dragMoved = true;
      globeGroup.rotation.y += dx * 0.006;
      globeGroup.rotation.x = Math.max(-1.1, Math.min(1.1, globeGroup.rotation.x + dy * 0.006));
      globeCtrl.velY = dx * 0.0025;
      globeCtrl.velX = dy * 0.0025;
      globeCtrl.lastX = e.clientX;
      globeCtrl.lastY = e.clientY;
      tooltip.hidden = true;
      return;
    }

    const hit = pickCountry();
    if (hit) {
      const iso = hit.userData.iso;
      if (globeCtrl.hoveredIso !== iso) {
        globeCtrl.hoveredIso = iso;
        drawGlobeTexture(state.country, iso);
        if (state.globeView === 'pillars') updateGlobePillars();
      }
      dom.style.cursor = 'pointer';

      if (isArcMode()) {
        const wave = getSelectedWave();
        const isOrigin = wave && wave.origin === iso;
        const isR1 = wave && wave.rank1.includes(iso);
        const isIn = wave && wave.countries.includes(iso);
        const status = isOrigin ? 'Asal produksi' : (isR1 ? 'Peringkat #1' : (isIn ? 'Masuk Top 10' : 'Di luar Top 10'));
        tooltip.innerHTML = `<strong>${escapeHtml(hit.userData.name)}</strong><div class="gt-sub">${status}</div>`;
      } else {
        const st = hit.userData.stats;
        const topHit = st && st.top[0] ? `${escapeHtml(st.top[0].t)} (${st.top[0].w} mgg)` : '-';
        tooltip.innerHTML = `<strong>${escapeHtml(hit.userData.name)}</strong><div class="gt-sub">Rekor ${st ? st.maxWeeks + ' mgg' : '-'}, ${st ? nfInt.format(st.unique) + ' judul' : '-'}</div><div class="gt-sub">${topHit}</div>`;
      }
      tooltip.hidden = false;
      const tipX = Math.min(pos.x + 14, stage.clientWidth - 230);
      const tipY = Math.max(12, Math.min(pos.y - 12, stage.clientHeight - 86));
      tooltip.style.transform = `translate(${tipX}px, ${tipY}px)`;
    } else {
      if (globeCtrl.hoveredIso !== null) {
        globeCtrl.hoveredIso = null;
        drawGlobeTexture(state.country, null);
        if (state.globeView === 'pillars') updateGlobePillars();
      }
      dom.style.cursor = 'grab';
      tooltip.hidden = true;
    }
  });

  dom.addEventListener('pointerup', e => {
    const wasDrag = globeCtrl.dragMoved;
    globeCtrl.isDragging = false;
    if (!wasDrag) {
      updatePointer(e);
      const hit = pickCountry();
      if (hit) {
        if (isArcMode()) rotateGlobeTo(hit.userData.iso, false);
        else selectCountry(hit.userData.iso, false);
      }
    }
  });

  dom.addEventListener('pointerleave', () => {
    globeCtrl.isDragging = false;
    globeCtrl.hoveredIso = null;
    tooltip.hidden = true;
    drawGlobeTexture(state.country, null);
    if (state.globeView === 'pillars') updateGlobePillars();
  });

  dom.addEventListener('wheel', e => {
    e.preventDefault();
    globeCtrl.targetZoom = Math.max(2.35, Math.min(4.4, globeCtrl.targetZoom + e.deltaY * 0.0016));
  }, { passive: false });

  if (typeof ResizeObserver !== 'undefined') {
    new ResizeObserver(() => {
      const w = wrap.clientWidth;
      const h = wrap.clientHeight;
      if (w > 0 && h > 0) {
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
      }
    }).observe(wrap);
  }

  rotateGlobeTo('ID', true);
  globeCtrl.pauseUntil = 0;

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function animate() {
    requestAnimationFrame(animate);
    if (state.globeView === 'pillars') {
      for (let i = 0; i < globeCtrl.pillars.length; i++) {
        const p = globeCtrl.pillars[i];
        const diff = p.userData.targetHeight - p.scale.y;
        if (Math.abs(diff) > 0.0008) p.scale.y += diff * 0.14;
      }
    } else if (!reducedMotion) {
      for (let i = 0; i < globeCtrl.arcPulses.length; i++) {
        const ap = globeCtrl.arcPulses[i];
        ap.t = (ap.t + ap.speed) % 1;
        ap.mesh.position.copy(ap.curve.getPoint(ap.t));
      }
      if (globeCtrl.originRing) {
        globeCtrl.originRing.phase = (globeCtrl.originRing.phase + 0.02) % 1;
        globeCtrl.originRing.mesh.scale.setScalar(1 + globeCtrl.originRing.phase * 2.2);
        globeCtrl.originRing.mesh.material.opacity = (1 - globeCtrl.originRing.phase) * 0.85;
      }
    }

    camera.position.z += (globeCtrl.targetZoom - camera.position.z) * 0.12;
    if (!globeCtrl.isDragging) {
      if (globeCtrl.focusTarget) {
        const dy = shortestAngleDiff(globeGroup.rotation.y, globeCtrl.focusTarget.y);
        const dx = globeCtrl.focusTarget.x - globeGroup.rotation.x;
        globeGroup.rotation.y += dy * 0.1;
        globeGroup.rotation.x += dx * 0.1;
        if (Math.abs(dy) < 0.004 && Math.abs(dx) < 0.004) globeCtrl.focusTarget = null;
      } else {
        globeGroup.rotation.y += globeCtrl.velY;
        globeGroup.rotation.x = Math.max(-1.1, Math.min(1.1, globeGroup.rotation.x + globeCtrl.velX));
        globeCtrl.velY *= 0.92;
        globeCtrl.velX *= 0.92;
        if (globeCtrl.autoRotate && globeCtrl.hoveredIso === null && performance.now() > globeCtrl.pauseUntil) {
          globeGroup.rotation.y += 0.0018;
        }
      }
    }
    renderer.render(scene, camera);
  }
  animate();
}

function shortestAngleDiff(from, to) {
  let diff = (to - from + Math.PI) % (Math.PI * 2) - Math.PI;
  if (diff < -Math.PI) diff += Math.PI * 2;
  return diff;
}

function resetAllFilters() {
  stopTimeline();
  state.country = 'All';
  state.format = 'All';
  state.lang = 'All';
  state.year = 'All';
  state.lineGroup = 'format';
  state.barMetric = 'hours';
  state.scatterMode = 'longevity';
  state.globeView = 'pillars';
  state.globeMetric = 'weeks';
  state.spotlightTitle = null;
  state.searchQuery = '';

  syncYearScrubber();
  const searchEl = document.getElementById('titleSearch');
  if (searchEl) searchEl.value = '';
  syncSegmented('[data-format]', 'format', 'All');
  syncSegmented('[data-lang]', 'lang', 'All');
  syncSegmented('[data-line-group]', 'lineGroup', 'format');
  syncSegmented('[data-bar-metric]', 'barMetric', 'hours');
  syncSegmented('[data-scatter-mode]', 'scatterMode', 'longevity');
  syncSegmented('[data-globe-view]', 'globeView', 'pillars');
  syncSegmented('[data-globe-metric]', 'globeMetric', 'weeks');
  updateAll();
}

function initEvents() {
  populateCountrySelect();

  document.getElementById('filterTriggerBtn')?.addEventListener('click', () => {
    setFilterPanelOpen(!isFilterPanelOpen());
  });

  document.getElementById('filterBackdrop')?.addEventListener('click', () => setFilterPanelOpen(false));
  document.getElementById('filterCloseBtn')?.addEventListener('click', () => setFilterPanelOpen(false));
  document.getElementById('filterDoneBtn')?.addEventListener('click', () => setFilterPanelOpen(false));

  window.addEventListener('resize', () => {
    if (isFilterPanelOpen()) {
      document.body.style.overflow = window.innerWidth <= 720 ? 'hidden' : '';
      positionFilterPanel();
    }
  });

  document.getElementById('countrySelect')?.addEventListener('change', e => {
    selectCountry(e.target.value, false);
  });

  document.querySelectorAll('[data-format]').forEach(btn => {
    btn.addEventListener('click', () => {
      state.format = btn.dataset.format;
      syncSegmented('[data-format]', 'format', state.format);
      updateAll();
    });
  });

  document.querySelectorAll('[data-lang]').forEach(btn => {
    btn.addEventListener('click', () => {
      if (state.country !== 'All') return;
      state.lang = btn.dataset.lang;
      syncSegmented('[data-lang]', 'lang', state.lang);
      updateAll();
    });
  });

  function toggleTimeline() {
    if (timelineTimer) stopTimeline();
    else startTimeline();
  }

  document.getElementById('timelinePlayBtn')?.addEventListener('click', toggleTimeline);
  document.getElementById('quickPlayBtn')?.addEventListener('click', toggleTimeline);

  document.querySelectorAll('[data-yr-step]').forEach(btn => {
    btn.addEventListener('click', () => {
      stopTimeline();
      state.year = btn.dataset.yrStep;
      syncYearScrubber();
      updateAll();
    });
  });

  document.querySelectorAll('[data-line-group]').forEach(btn => {
    btn.addEventListener('click', () => {
      state.lineGroup = btn.dataset.lineGroup;
      syncSegmented('[data-line-group]', 'lineGroup', state.lineGroup);
      renderTrendChart();
    });
  });

  document.querySelectorAll('[data-bar-metric]').forEach(btn => {
    btn.addEventListener('click', () => {
      state.barMetric = btn.dataset.barMetric;
      syncSegmented('[data-bar-metric]', 'barMetric', state.barMetric);
      renderBarChart();
      renderTable();
    });
  });

  document.querySelectorAll('[data-scatter-mode]').forEach(btn => {
    btn.addEventListener('click', () => {
      state.scatterMode = btn.dataset.scatterMode;
      syncSegmented('[data-scatter-mode]', 'scatterMode', state.scatterMode);
      renderScatterChart();
    });
  });

  document.querySelectorAll('[data-globe-view]').forEach(btn => {
    btn.addEventListener('click', () => {
      state.globeView = btn.dataset.globeView;
      syncSegmented('[data-globe-view]', 'globeView', state.globeView);
      updateGlobeView();
      if (isArcMode()) {
        const w = getSelectedWave();
        if (w) rotateGlobeTo(w.origin, false);
        else if (state.country !== 'All') rotateGlobeTo(state.country, false);
      } else if (state.country !== 'All') {
        rotateGlobeTo(state.country, false);
      }
    });
  });

  document.querySelectorAll('[data-globe-metric]').forEach(btn => {
    btn.addEventListener('click', () => {
      state.globeMetric = btn.dataset.globeMetric;
      syncSegmented('[data-globe-metric]', 'globeMetric', state.globeMetric);
      updateGlobeView();
    });
  });

  document.getElementById('globeSpinToggle')?.addEventListener('click', () => {
    globeCtrl.autoRotate = !globeCtrl.autoRotate;
    syncSpinIcon();
  });

  document.getElementById('globeZoomIn')?.addEventListener('click', () => {
    globeCtrl.targetZoom = Math.max(2.35, globeCtrl.targetZoom - 0.35);
  });

  document.getElementById('globeZoomOut')?.addEventListener('click', () => {
    globeCtrl.targetZoom = Math.min(4.4, globeCtrl.targetZoom + 0.35);
  });

  document.querySelectorAll('[data-focus-iso]').forEach(btn => {
    btn.addEventListener('click', () => selectCountry(btn.dataset.focusIso, false));
  });

  document.getElementById('spotCloseBtn')?.addEventListener('click', () => {
    state.spotlightTitle = null;
    renderSpotlightBar();
    renderBarChart();
    renderScatterChart();
    renderTable();
    renderDossier();
  });

  document.addEventListener('keydown', e => {
    if (e.key !== 'Escape') return;
    if (isFilterPanelOpen()) {
      setFilterPanelOpen(false);
    } else if (state.spotlightTitle) {
      state.spotlightTitle = null;
      renderSpotlightBar();
      renderBarChart();
      renderScatterChart();
      renderTable();
      renderDossier();
    }
  });

  document.getElementById('titleSearch').addEventListener('input', e => {
    state.searchQuery = e.target.value;
    renderTable();
  });

  const reachBlock = document.getElementById('waveReachBlock');
  const reachPop = document.getElementById('waveReachPopover');
  if (reachBlock && reachPop) {
    let reachPinned = false;
    let lastSeg = null;
    const showReachPop = (seg = '', force = false) => {
      if (!force && !reachPop.hidden && seg === lastSeg) return;
      lastSeg = seg;
      const w = getSelectedWave();
      reachPop.innerHTML = buildReachPopoverHtml(w, seg);
      reachPop.hidden = false;
    };

    reachBlock.addEventListener('pointerenter', () => showReachPop('', true));
    reachBlock.addEventListener('pointermove', e => {
      const segEl = e.target.closest('[data-seg]');
      const seg = segEl ? segEl.dataset.seg : (e.target.id === 'waveReachTrack' ? 'out' : '');
      showReachPop(seg);
    });
    reachBlock.addEventListener('pointerleave', () => {
      reachPinned = false;
      lastSeg = null;
      reachPop.hidden = true;
    });
    reachBlock.addEventListener('focus', () => showReachPop('', true));
    reachBlock.addEventListener('blur', () => {
      reachPinned = false;
      lastSeg = null;
      reachPop.hidden = true;
    });
    reachBlock.addEventListener('click', e => {
      e.stopPropagation();
      reachPinned = !reachPinned;
      if (reachPinned) showReachPop('', true);
      else {
        lastSeg = null;
        reachPop.hidden = true;
      }
    });
    document.addEventListener('click', () => {
      if (reachPinned) {
        reachPinned = false;
        lastSeg = null;
        reachPop.hidden = true;
      }
    });
  }

  document.getElementById('resetFilters')?.addEventListener('click', resetAllFilters);
  document.getElementById('ribbonResetBtn')?.addEventListener('click', resetAllFilters);
}

async function bootstrap() {
  try {
    const [tudumRes, globeRes] = await Promise.all([
      fetch('data/tudum.json'),
      fetch('data/globe.json')
    ]);
    if (!tudumRes.ok || !globeRes.ok) throw new Error('Gagal memuat berkas data JSON.');
    [TUDUM_DATA, GLOBE_DATA] = await Promise.all([tudumRes.json(), globeRes.json()]);
    countryByIso = new Map(GLOBE_DATA.countries.map(c => [c.id, c]));
    posterCache = Object.assign({}, GLOBE_DATA.posters || {});
    initEvents();
    initGlobe();
    updateAll();
  } catch (err) {
    console.error(err);
    const wrap = document.getElementById('globeCanvasWrap');
    if (wrap) wrap.innerHTML = '<div class="globe-fallback">Gagal memuat data JSON. Jalankan melalui server HTTP atau buka URL publik.</div>';
  }
}

document.addEventListener('DOMContentLoaded', bootstrap);
