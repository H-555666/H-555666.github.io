import {
  FRANKSTON_STATIONS,
  FRANKSTON_PATTERNS,
  STATION_BY_ID,
} from '../data/frankstonData.js';
import { I18N, t } from '../data/i18n.js';
import { queryFrankstonPatterns } from '../engine/queryEngine.js';

function zoneBadgeHtml(zone) {
  if (zone === '1') return '<span class="zone-badge zone-1">Zone 1</span>';
  if (zone === '1/2') return '<span class="zone-badge zone-12">Zone 1/2</span>';
  return '<span class="zone-badge zone-2">Zone 2</span>';
}

function patternTitle(p, lang) {
  if (lang === 'en') return p.nameEn;
  if (lang === 'zh') return p.nameZh;
  return `${p.nameEn} · ${p.nameZh}`;
}

function patternSummary(p, lang) {
  if (lang === 'en') return p.expressSummaryEn;
  if (lang === 'zh') return p.expressSummaryZh;
  return `${p.expressSummaryZh} (${p.expressSummaryEn})`;
}

export function renderFrankstonView(container, state, callbacks) {
  const { lang, frankston } = state;
  const fText = I18N.frankston;

  const query = queryFrankstonPatterns({
    originId: frankston.originId,
    destId: frankston.destId,
    direction: frankston.direction,
    expressOnly: frankston.expressOnly,
  });

  // Columns shown in the Japanese-railway-style matrix
  const matrixPatterns = FRANKSTON_PATTERNS.filter((p) => {
    if (!p.isExpress) return frankston.showAllStopsRef;
    if (frankston.direction !== 'all' && p.direction !== 'both' && p.direction !== frankston.direction) {
      return false;
    }
    return true;
  });

  const visibleStations = FRANKSTON_STATIONS.filter((st) => {
    if (frankston.zoneFilter === 'all') return true;
    return st.zone === frankston.zoneFilter;
  });

  const lowIdx = query.hasPair ? Math.min(query.origin.index, query.dest.index) : -1;
  const highIdx = query.hasPair ? Math.max(query.origin.index, query.dest.index) : -1;

  const stationOptions = FRANKSTON_STATIONS.map((st) => {
    const tag = st.zone === '1/2' ? '[Zone 1/2]' : `[Zone ${st.zone}]`;
    return `<option value="${st.id}">${st.name} ${tag}</option>`;
  }).join('');

  const inspectedStation = frankston.selectedStationId
    ? STATION_BY_ID.get(frankston.selectedStationId)
    : null;

  container.innerHTML = `
    <div class="section-header">
      <h2>${t(fText.heading, lang)}</h2>
      <p>${t(fText.sub, lang)}</p>
    </div>

    <div class="card">
      <div class="filter-bar">
        <div class="field-group">
          <label for="f-origin">${t(fText.origin, lang)}</label>
          <select id="f-origin">
            <option value="">${t(fText.anyStation, lang)}</option>
            ${stationOptions}
          </select>
        </div>

        <button type="button" id="f-swap" class="swap-btn" title="Swap Origin &amp; Destination">&#8644;</button>

        <div class="field-group">
          <label for="f-dest">${t(fText.destination, lang)}</label>
          <select id="f-dest">
            <option value="">${t(fText.anyStation, lang)}</option>
            ${stationOptions}
          </select>
        </div>
      </div>

      <div class="chip-row">
        <div class="chip-group">
          <span class="chip-label">${t(fText.directionLabel, lang)}:</span>
          <button type="button" class="chip ${frankston.direction === 'all' ? 'active' : ''}" data-f-dir="all">${t(fText.dirAll, lang)}</button>
          <button type="button" class="chip ${frankston.direction === 'inbound' ? 'active' : ''}" data-f-dir="inbound">${t(fText.dirInbound, lang)}</button>
          <button type="button" class="chip ${frankston.direction === 'outbound' ? 'active' : ''}" data-f-dir="outbound">${t(fText.dirOutbound, lang)}</button>
        </div>

        <div class="chip-group">
          <span class="chip-label">${t(fText.zoneFilter, lang)}:</span>
          <button type="button" class="chip ${frankston.zoneFilter === 'all' ? 'active' : ''}" data-f-zone="all">All</button>
          <button type="button" class="chip ${frankston.zoneFilter === '1' ? 'active' : ''}" data-f-zone="1">Zone 1</button>
          <button type="button" class="chip ${frankston.zoneFilter === '1/2' ? 'active' : ''}" data-f-zone="1/2">Zone 1/2</button>
          <button type="button" class="chip ${frankston.zoneFilter === '2' ? 'active' : ''}" data-f-zone="2">Zone 2</button>
        </div>

        <div class="chip-group">
          <label class="toggle-check">
            <input type="checkbox" id="f-express-only" ${frankston.expressOnly ? 'checked' : ''} />
            <span>${t(fText.expressOnly, lang)}</span>
          </label>
          <label class="toggle-check">
            <input type="checkbox" id="f-show-local" ${frankston.showAllStopsRef ? 'checked' : ''} />
            <span>${t(fText.showAllStopsRef, lang)}</span>
          </label>
        </div>
      </div>
    </div>

    <div class="frankston-layout">
      <!-- Left: Japanese Railway Stopping Pattern Matrix -->
      <div class="card">
        <div class="card-title">
          <span>${t(fText.matrixTitle, lang)}</span>
          <span style="font-size:0.78rem;font-weight:500;color:var(--ink-soft);">
            ${visibleStations.length} Stations · Click row/column to inspect
          </span>
        </div>

        <div class="matrix-legend">
          <span>${t(fText.legendHub, lang)}</span>
          <span>${t(fText.legendStop, lang)}</span>
          <span>${t(fText.legendPass, lang)}</span>
          <span><span class="r35-mini-tag">R35</span> Route 35 Interchange</span>
        </div>

        <div class="matrix-scroll">
          <table class="matrix-table">
            <thead>
              <tr>
                <th class="station-col">Station (Source English) &amp; Zone</th>
                ${matrixPatterns.map((p) => `
                  <th>
                    <button type="button" class="pattern-th-btn ${frankston.selectedPatternId === p.id ? 'selected' : ''}" data-pattern-col="${p.id}">
                      <span class="pattern-code-pill" style="background:${p.color};">${p.code}</span>
                      <span class="pattern-th-name">${lang === 'en' ? p.nameEn : p.nameZh.split('（')[0]}</span>
                    </button>
                  </th>
                `).join('')}
              </tr>
            </thead>
            <tbody>
              ${visibleStations.map((st) => {
                const idx = STATION_BY_ID.get(st.id).index;
                const isEndpoint = st.id === frankston.originId || st.id === frankston.destId;
                const inSpan = query.hasPair && idx > lowIdx && idx < highIdx;
                const isSelected = st.id === frankston.selectedStationId;
                return `
                  <tr class="matrix-row ${inSpan ? 'in-trip-span' : ''} ${isEndpoint ? 'is-endpoint' : ''} ${isSelected ? 'is-selected-station' : ''}" data-station-row="${st.id}">
                    <td class="station-cell">
                      <div class="station-name-wrap">
                        <span class="station-name ${st.isMajorHub ? 'major-hub' : ''}">${st.name}</span>
                        ${st.isCityLoop ? '<span class="loop-tag">Loop</span>' : ''}
                        ${st.route35StopSeq ? '<span class="r35-mini-tag">R35</span>' : ''}
                      </div>
                      ${zoneBadgeHtml(st.zone)}
                    </td>
                    ${matrixPatterns.map((p) => {
                      const stops = p.stoppedIds.includes(st.id);
                      const colHi = frankston.selectedPatternId === p.id;
                      return `
                        <td class="rail-cell ${colHi ? 'col-highlighted' : ''}">
                          <span class="rail-track ${stops ? '' : 'pass-through'}" style="background:${p.color};"></span>
                          ${stops
                            ? `<span class="rail-stop-dot ${st.isMajorHub ? 'hub' : ''}" style="color:${p.color};" title="${st.name}: Stops (${p.nameEn})"></span>`
                            : `<span class="rail-pass-arrow" title="${st.name}: Express Pass-through">｜</span>`}
                        </td>
                      `;
                    }).join('')}
                  </tr>
                `;
              }).join('')}
            </tbody>
          </table>
        </div>
      </div>

      <!-- Right: Express Pattern Cards & Station Inspector -->
      <div class="analysis-stack">
        ${query.hasPair && query.mykiZone ? `
          <div class="fare-banner">
            <div>
              <div style="font-size:0.78rem;color:var(--ink-soft);font-weight:700;">
                ${query.origin.name} &#8594; ${query.dest.name} (${query.effectiveDirection === 'inbound' ? 'Inbound · 进城' : 'Outbound · 出城'})
              </div>
              <div style="font-weight:750;font-size:0.95rem;margin-top:2px;">
                Myki: ${lang === 'en' ? query.mykiZone.labelEn : `${query.mykiZone.labelZh} (${query.mykiZone.labelEn})`}
              </div>
              <div style="font-size:0.8rem;color:var(--ink-muted);margin-top:3px;">
                ${lang === 'en' ? query.mykiZone.detailEn : query.mykiZone.detailZh}
              </div>
            </div>
            <button type="button" class="btn-outline" id="f-jump-dep" style="white-space:nowrap;">
              查看发车 · Departures
            </button>
          </div>
        ` : ''}

        ${inspectedStation ? `
          <div class="station-inspector">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
              <strong>${inspectedStation.name}</strong>
              <div style="display:flex;gap:6px;align-items:center;">
                ${zoneBadgeHtml(inspectedStation.zone)}
                <span style="font-size:0.76rem;color:var(--ink-soft);">${inspectedStation.kmFromFlinders} km from Flinders Street</span>
              </div>
            </div>
            <p style="margin:6px 0 0;font-size:0.83rem;color:var(--ink-muted);">
              ${lang === 'en' ? inspectedStation.notesEn : `${inspectedStation.notesZh} · ${inspectedStation.notesEn}`}
            </p>
          </div>
        ` : ''}

        <div class="card">
          <div class="card-title">
            <span>${t(fText.matchingPatterns, lang)}</span>
            <span style="font-size:0.8rem;color:var(--ink-soft);">${query.results.length} 种别 / patterns</span>
          </div>

          ${query.results.length === 0 ? `
            <div class="warn-box">
              ${t(fText.noExpressTip, lang)}
              <div style="margin-top:8px;">
                <button type="button" class="btn-outline" id="f-enable-local-fallback">
                  包含 Stopping All Stations 普通车 · Include Local
                </button>
              </div>
            </div>
          ` : `
            <div class="analysis-stack">
              ${query.results.map((item) => {
                const p = item.pattern;
                return `
                  <article class="pattern-card" style="border-left-color:${p.color};">
                    <div class="pattern-card-head">
                      <div>
                        <h3 class="pattern-card-title">${patternTitle(p, lang)}</h3>
                        <div class="pattern-card-sub">${lang === 'en' ? p.operatingWindowEn : p.operatingWindowZh}</div>
                      </div>
                      <span class="pattern-code-pill" style="background:${p.color};">${p.code}</span>
                    </div>
                    <div style="font-size:0.83rem;color:var(--ink-muted);">
                      ${patternSummary(p, lang)}
                    </div>
                    <div class="metrics-row">
                      <span class="metric-pill highlight">
                        ${item.skippedCount > 0 ? `跨 ${item.skippedCount} 站 · Skips ${item.skippedCount}` : '不跨站 · All Stops'}
                      </span>
                      <span class="metric-pill">
                        约 ${item.estimatedMinutes} min
                      </span>
                      ${item.minutesSaved > 0 ? `
                        <span class="metric-pill" style="color:var(--express-red);border-color:#fecaca;background:#fef2f2;">
                          省时 ~${item.minutesSaved} min
                        </span>
                      ` : ''}
                      <span class="metric-pill">
                        ${p.viaCityLoop ? 'Via City Loop (CCW)' : 'Direct Flinders Street'}
                      </span>
                    </div>
                    ${item.skippedStations.length > 0 ? `
                      <div style="font-size:0.76rem;font-weight:650;color:var(--ink-soft);margin-top:6px;">
                        ${t(fText.skippedStations, lang)} (${item.skippedStations.length}):
                      </div>
                      <div class="skipped-list">
                        ${item.skippedStations.map((s) => `<span class="skipped-chip">${s.name}</span>`).join('')}
                      </div>
                    ` : ''}
                  </article>
                `;
              }).join('')}
            </div>
          `}
        </div>
      </div>
    </div>
  `;

  // Sync select values
  const originEl = container.querySelector('#f-origin');
  const destEl = container.querySelector('#f-dest');
  originEl.value = frankston.originId;
  destEl.value = frankston.destId;

  // Bind events
  originEl.addEventListener('change', (e) => callbacks.updateFrankston({ originId: e.target.value }));
  destEl.addEventListener('change', (e) => callbacks.updateFrankston({ destId: e.target.value }));

  container.querySelector('#f-swap').addEventListener('click', () => {
    callbacks.updateFrankston({
      originId: frankston.destId,
      destId: frankston.originId,
    });
  });

  container.querySelectorAll('[data-f-dir]').forEach((btn) => {
    btn.addEventListener('click', () => callbacks.updateFrankston({ direction: btn.dataset.fDir }));
  });

  container.querySelectorAll('[data-f-zone]').forEach((btn) => {
    btn.addEventListener('click', () => callbacks.updateFrankston({ zoneFilter: btn.dataset.fZone }));
  });

  container.querySelector('#f-express-only').addEventListener('change', (e) => {
    callbacks.updateFrankston({ expressOnly: e.target.checked });
  });

  container.querySelector('#f-show-local').addEventListener('change', (e) => {
    callbacks.updateFrankston({ showAllStopsRef: e.target.checked });
  });

  container.querySelectorAll('[data-station-row]').forEach((row) => {
    row.addEventListener('click', () => {
      const id = row.dataset.stationRow;
      callbacks.updateFrankston({
        selectedStationId: frankston.selectedStationId === id ? '' : id,
      });
    });
  });

  container.querySelectorAll('[data-pattern-col]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.patternCol;
      callbacks.updateFrankston({
        selectedPatternId: frankston.selectedPatternId === id ? '' : id,
      });
    });
  });

  const fallbackBtn = container.querySelector('#f-enable-local-fallback');
  if (fallbackBtn) {
    fallbackBtn.addEventListener('click', () => {
      callbacks.updateFrankston({ expressOnly: false, showAllStopsRef: true });
    });
  }

  const jumpDepBtn = container.querySelector('#f-jump-dep');
  if (jumpDepBtn) {
    jumpDepBtn.addEventListener('click', () => {
      callbacks.jumpToDepartures(frankston.originId, query.effectiveDirection);
    });
  }
}
