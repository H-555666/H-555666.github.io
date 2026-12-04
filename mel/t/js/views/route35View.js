import { ROUTE35_META, ROUTE35_STOPS, ROUTE35_BY_SEQ } from '../data/route35Data.js';
import { STATION_BY_ID } from '../data/frankstonData.js';
import { I18N, t } from '../data/i18n.js';
import { queryRoute35Journey } from '../engine/queryEngine.js';

function buildRoute35Svg(journey, selectedSeq) {
  const passedSet = new Set((journey?.passedStops || []).map((s) => s.seq));

  // Build closed clockwise loop polyline points
  const loopPoints = [
    ...ROUTE35_STOPS.map((s) => `${s.x},${s.y}`),
    `${ROUTE35_STOPS[2].x},${ROUTE35_STOPS[2].y}`,
    `${ROUTE35_STOPS[0].x},${ROUTE35_STOPS[0].y}`,
  ].join(' ');

  // Build active highlighted clockwise arc polyline
  const activePoints = journey && journey.passedStops.length > 1
    ? journey.passedStops.map((s) => `${s.x},${s.y}`).join(' ')
    : '';

  return `
    <svg class="route35-svg" viewBox="0 0 760 410" role="img" aria-label="Route 35 City Circle Clockwise Loop Map">
      <defs>
        <linearGradient id="yarraWater" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stop-color="#dbeafe" />
          <stop offset="100%" stop-color="#bfdbfe" />
        </linearGradient>
      </defs>

      <!-- Docklands Water & Yarra River stylized backdrop -->
      <path d="M 16 112 Q 70 140 88 240 L 88 380 L 16 380 Z" fill="url(#yarraWater)" opacity="0.65" />
      <path d="M 88 358 Q 270 368 450 352 T 748 364 L 748 396 L 88 396 Z" fill="url(#yarraWater)" opacity="0.7" />
      <text x="36" y="256" font-size="11" font-weight="700" fill="#2563eb" opacity="0.75" transform="rotate(-90 36 256)">Victoria Harbour / Docklands</text>
      <text x="415" y="382" font-size="11" font-weight="700" fill="#2563eb" opacity="0.78">Yarra River</text>

      <!-- Free Tram Zone dashed frame -->
      <rect x="42" y="28" width="684" height="328" rx="18" fill="#fffbeb" fill-opacity="0.32" stroke="#d97706" stroke-width="1.5" stroke-dasharray="6 5" />
      <text x="58" y="47" font-size="11" font-weight="800" fill="#b45309">FREE TRAM ZONE (Zone 1 · $0 No Myki Required)</text>
      <text x="710" y="47" text-anchor="end" font-size="11" font-weight="800" fill="#6b1d2f">&#8635; CLOCKWISE ONLY (顺时针单向)</text>

      <!-- CBD Hoddle Grid subtle streets -->
      <rect x="214" y="96" width="468" height="218" rx="10" fill="#ffffff" stroke="#e2e8f0" stroke-width="1" />
      <text x="448" y="200" text-anchor="middle" font-size="18" font-weight="800" fill="#cbd5e1" letter-spacing="3">MELBOURNE CBD</text>
      <text x="448" y="220" text-anchor="middle" font-size="11" font-weight="600" fill="#94a3b8">Hoddle Grid · Route 35 Heritage W-Class</text>

      <!-- Street Corridor Labels (placed cleanly inside grid away from stop rings) -->
      <text x="448" y="148" text-anchor="middle" font-size="10.5" font-weight="750" fill="#64748b">La Trobe Street &#8594; (Eastbound)</text>
      <text x="640" y="206" text-anchor="middle" font-size="10" font-weight="750" fill="#64748b" transform="rotate(90 640 206)">Nicholson / Spring St &#8595;</text>
      <text x="448" y="272" text-anchor="middle" font-size="10.5" font-weight="750" fill="#64748b">&#8592; Flinders Street (Westbound)</text>
      <text x="92" y="228" text-anchor="middle" font-size="10" font-weight="750" fill="#64748b" transform="rotate(-90 92 228)">Harbour Esplanade &#8593;</text>

      <!-- Base Clockwise Loop Track -->
      <polyline points="${loopPoints}" fill="none" stroke="#6b1d2f" stroke-width="5.5" stroke-linejoin="round" stroke-linecap="round" opacity="0.88" />

      <!-- Active Selected Journey Arc -->
      ${activePoints ? `
        <polyline points="${activePoints}" fill="none" stroke="#f59e0b" stroke-width="8.5" stroke-linejoin="round" stroke-linecap="round" opacity="0.95" />
      ` : ''}

      <!-- Clockwise Directional Arrows -->
      <polygon points="404,90 416,96 404,102" fill="#fef3c7" stroke="#6b1d2f" stroke-width="1" />
      <polygon points="676,170 688,170 682,182" fill="#fef3c7" stroke="#6b1d2f" stroke-width="1" />
      <polygon points="462,308 450,314 462,320" fill="#fef3c7" stroke="#6b1d2f" stroke-width="1" />
      <polygon points="112,196 124,196 118,184" fill="#fef3c7" stroke="#6b1d2f" stroke-width="1" />

      <!-- Interactive Stop Nodes -->
      ${ROUTE35_STOPS.map((st) => {
        const isFrom = journey && journey.fromStop.seq === st.seq;
        const isTo = journey && journey.toStop.seq === st.seq;
        const isPassed = passedSet.has(st.seq);
        const isSelected = Number(selectedSeq) === st.seq;
        const hasTrain = Boolean(st.frankstonTransferId);

        let fill = '#ffffff';
        let stroke = '#6b1d2f';
        let radius = hasTrain ? 8.5 : 6.5;

        if (isFrom) {
          fill = '#028430';
          stroke = '#ffffff';
          radius = 10;
        } else if (isTo) {
          fill = '#dc2626';
          stroke = '#ffffff';
          radius = 10;
        } else if (isPassed) {
          fill = '#fef3c7';
          stroke = '#d97706';
        }

        const labelDy = st.y < 130 ? -13 : st.y > 290 ? 18 : 4;
        const labelDx = st.x > 660 ? -15 : st.x < 130 && st.y > 140 ? 15 : 0;
        const anchor = st.x > 660 ? 'end' : st.x < 130 && st.y > 140 ? 'start' : 'middle';

        return `
          <g class="svg-stop-node" data-r35-node="${st.seq}">
            ${hasTrain ? `<circle cx="${st.x}" cy="${st.y}" r="${radius + 3.5}" fill="none" stroke="#028430" stroke-width="2" stroke-dasharray="2 2" />` : ''}
            ${isSelected ? `<circle cx="${st.x}" cy="${st.y}" r="${radius + 5.5}" fill="none" stroke="#0072ce" stroke-width="2.5" />` : ''}
            <circle class="stop-ring" cx="${st.x}" cy="${st.y}" r="${radius}" fill="${fill}" stroke="${stroke}" stroke-width="2.5" />
            <text x="${st.x + labelDx}" y="${st.y + labelDy}" text-anchor="${anchor}" font-size="9.5" font-weight="${isFrom || isTo || hasTrain ? '800' : '650'}" fill="${isFrom ? '#028430' : isTo ? '#dc2626' : '#1e293b'}">${st.stopNumber}</text>
            <title>Stop ${st.stopNumber}: ${st.name}${hasTrain ? ' (Frankston Line Interchange)' : ''}</title>
          </g>
        `;
      }).join('')}

      <!-- Key Hub Callouts (spaced cleanly outside stop nodes) -->
      <text x="84" y="66" text-anchor="middle" font-size="9.5" font-weight="750" fill="#6b1d2f">Waterfront City</text>
      <text x="498" y="294" text-anchor="middle" font-size="9.5" font-weight="800" fill="#028430">Flinders Street Stn</text>
      <text x="440" y="124" text-anchor="middle" font-size="9" font-weight="750" fill="#028430">Melbourne Central</text>
      <text x="626" y="202" text-anchor="end" font-size="9" font-weight="750" fill="#028430">Parliament</text>
    </svg>
  `;
}

function renderStopDirectoryItems(filteredStops, selectedSeq) {
  return filteredStops.map((st) => {
    const isSelected = Number(selectedSeq) === st.seq;
    const trainHub = st.frankstonTransferId ? STATION_BY_ID.get(st.frankstonTransferId) : null;
    return `
      <div class="stop-item ${isSelected ? 'active-stop' : ''}" data-r35-list="${st.seq}">
        <div class="stop-item-head">
          <div style="display:flex;align-items:center;gap:8px;min-width:0;">
            <span class="stop-num-badge">${st.stopNumber}</span>
            <strong style="font-size:0.86rem;">${st.name}</strong>
          </div>
          <span style="font-size:0.74rem;color:var(--ink-soft);white-space:nowrap;">+${st.minutesFromStart}m</span>
        </div>
        <div style="font-size:0.78rem;color:var(--ink-muted);margin-top:4px;">
          ${st.landmarks.join(' · ')}
        </div>
        ${trainHub ? `
          <div style="margin-top:5px;">
            <span class="zone-badge zone-1">Frankston Interchange: ${trainHub.name}</span>
          </div>
        ` : ''}
      </div>
    `;
  }).join('');
}

export function renderRoute35View(container, state, callbacks) {
  const { lang, route35 } = state;
  const rText = I18N.route35;

  const journey = queryRoute35Journey(route35.fromSeq, route35.toSeq);
  const inspectedStop = ROUTE35_BY_SEQ.get(Number(route35.selectedSeq)) || journey?.fromStop;

  const searchLower = route35.searchQuery.trim().toLowerCase();
  const filteredStops = ROUTE35_STOPS.filter((st) => {
    if (!searchLower) return true;
    return (
      st.name.toLowerCase().includes(searchLower) ||
      st.street.toLowerCase().includes(searchLower) ||
      st.stopNumber.toLowerCase().includes(searchLower) ||
      st.landmarks.some((l) => l.toLowerCase().includes(searchLower)) ||
      st.descZh.toLowerCase().includes(searchLower)
    );
  });

  const stopOptions = ROUTE35_STOPS.map(
    (s) => `<option value="${s.seq}">Stop ${s.stopNumber} · ${s.name}</option>`
  ).join('');

  container.innerHTML = `
    <div class="heritage-banner">
      <div>
        <h2 style="margin:0;font-size:1.3rem;">${t(rText.heading, lang)}</h2>
        <p style="margin:5px 0 0;opacity:0.92;font-size:0.89rem;">${t(rText.sub, lang)}</p>
        <div class="heritage-badges">
          <span class="heritage-pill">FREE TRAM ZONE · Zone 1 ($0)</span>
          <span class="heritage-pill">&#8635; ${ROUTE35_META.direction}</span>
          <span class="heritage-pill">W-Class Heritage Fleet</span>
          <span class="heritage-pill">~Every ${ROUTE35_META.frequencyMinutes} min · Full Loop ~${ROUTE35_META.fullLoopMinutes} min</span>
        </div>
      </div>
      <div style="text-align:right;font-size:0.82rem;opacity:0.94;">
        <div><strong>Operating Hours / 运营时段</strong></div>
        <div>${lang === 'en' ? ROUTE35_META.operatingHours.sunToThu.labelEn : ROUTE35_META.operatingHours.sunToThu.labelZh}</div>
      </div>
    </div>

    <div class="route35-grid">
      <!-- Left: Interactive SVG Map & Clockwise Calculator -->
      <div class="analysis-stack">
        <div class="card">
          <div class="card-title">
            <span>${t(rText.mapTitle, lang)}</span>
            <span style="font-size:0.76rem;color:var(--ink-soft);">
              <span style="color:#028430;font-weight:700;">● Board</span> ·
              <span style="color:#dc2626;font-weight:700;">● Alight</span> ·
              <span style="color:#028430;font-weight:700;">◌ Frankston Hub</span>
            </span>
          </div>
          <div class="svg-map-wrap">
            ${buildRoute35Svg(journey, route35.selectedSeq)}
          </div>

          <div class="filter-bar" style="margin-top:14px;margin-bottom:0;">
            <div class="field-group">
              <label for="r35-from">${t(rText.boardStop, lang)}</label>
              <select id="r35-from">${stopOptions}</select>
            </div>
            <button type="button" id="r35-swap" class="swap-btn" title="Swap stops">&#8644;</button>
            <div class="field-group">
              <label for="r35-to">${t(rText.alightStop, lang)}</label>
              <select id="r35-to">${stopOptions}</select>
            </div>
          </div>

          ${journey ? `
            <div class="metrics-row" style="margin-top:12px;">
              <span class="metric-pill highlight">Clockwise 顺时针 ${journey.stopsCount} 站 · ${journey.stopsCount} stops</span>
              <span class="metric-pill">预计乘车 ~${journey.travelMinutes} min</span>
              <span class="zone-badge zone-free">Free Tram Zone · $0</span>
            </div>
            ${journey.shouldWarnWalk ? `<div class="warn-box">${t(rText.walkWarning, lang)}</div>` : ''}
            ${journey.stopsCount > 0 ? `
              <div style="margin-top:10px;font-size:0.8rem;color:var(--ink-muted);">
                <strong>沿途经过 / Stops Passed:</strong>
                ${journey.passedStops.map((s) => `<span style="display:inline-block;margin:2px 4px 2px 0;padding:2px 6px;border-radius:4px;background:#f1f5f9;color:#0f172a;">${s.stopNumber} ${s.name.split(' / ')[0]}</span>`).join('')}
              </div>
            ` : ''}
          ` : ''}
        </div>

        ${inspectedStop ? `
          <div class="card">
            <div class="card-title">
              <span>Stop ${inspectedStop.stopNumber} · ${inspectedStop.name}</span>
              <span class="zone-badge zone-free">Free Tram Zone</span>
            </div>
            <div style="font-size:0.86rem;color:var(--ink-muted);">
              <div><strong>Corridor / 街道:</strong> ${inspectedStop.street} (${inspectedStop.section})</div>
              <div style="margin-top:4px;"><strong>Landmarks / 周边地标:</strong> ${inspectedStop.landmarks.join(' · ')}</div>
              <div style="margin-top:4px;">${inspectedStop.descZh}</div>
              ${inspectedStop.frankstonTransferId ? `
                <div style="margin-top:8px;padding:8px 10px;border-radius:6px;background:var(--frankston-soft);border:1px solid #86efac;color:var(--frankston-dark);font-weight:650;">
                  &#128646; Frankston Line Interchange: ${STATION_BY_ID.get(inspectedStop.frankstonTransferId).name}
                </div>
              ` : ''}
            </div>
          </div>
        ` : ''}
      </div>

      <!-- Right: Searchable Complete Clockwise Stop Directory -->
      <div class="card">
        <div class="card-title">
          <span>顺时针完整停靠站清单 · All ${ROUTE35_STOPS.length} Clockwise Stops</span>
        </div>
        <div class="field-group">
          <input type="search" id="r35-search" value="${route35.searchQuery.replace(/"/g, '&quot;')}" placeholder="${t(rText.searchPlaceholder, lang)}" />
        </div>
        <div class="stop-directory" id="r35-stop-directory">
          ${renderStopDirectoryItems(filteredStops, route35.selectedSeq)}
        </div>
      </div>
    </div>
  `;

  const fromEl = container.querySelector('#r35-from');
  const toEl = container.querySelector('#r35-to');
  fromEl.value = String(route35.fromSeq);
  toEl.value = String(route35.toSeq);

  fromEl.addEventListener('change', (e) => callbacks.updateRoute35({ fromSeq: Number(e.target.value), selectedSeq: Number(e.target.value) }));
  toEl.addEventListener('change', (e) => callbacks.updateRoute35({ toSeq: Number(e.target.value), selectedSeq: Number(e.target.value) }));
  container.querySelector('#r35-swap').addEventListener('click', () => {
    callbacks.updateRoute35({ fromSeq: route35.toSeq, toSeq: route35.fromSeq });
  });

  function bindListClicks() {
    container.querySelectorAll('[data-r35-list]').forEach((el) => {
      el.addEventListener('click', () => {
        const seq = Number(el.dataset.r35List);
        callbacks.updateRoute35({ selectedSeq: seq });
      });
    });
  }

  const searchEl = container.querySelector('#r35-search');
  const directoryEl = container.querySelector('#r35-stop-directory');
  searchEl.addEventListener('input', (e) => {
    const val = e.target.value;
    route35.searchQuery = val;
    const q = val.trim().toLowerCase();
    const matched = ROUTE35_STOPS.filter((st) => {
      if (!q) return true;
      return (
        st.name.toLowerCase().includes(q) ||
        st.street.toLowerCase().includes(q) ||
        st.stopNumber.toLowerCase().includes(q) ||
        st.landmarks.some((l) => l.toLowerCase().includes(q)) ||
        st.descZh.toLowerCase().includes(q)
      );
    });
    directoryEl.innerHTML = renderStopDirectoryItems(matched, route35.selectedSeq);
    bindListClicks();
  });

  container.querySelectorAll('[data-r35-node]').forEach((el) => {
    el.addEventListener('click', () => {
      const seq = Number(el.dataset.r35Node);
      callbacks.updateRoute35({ selectedSeq: seq });
    });
  });
  bindListClicks();
}
