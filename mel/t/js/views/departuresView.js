import { FRANKSTON_STATIONS, STATION_BY_ID } from '../data/frankstonData.js';
import { ROUTE35_STOPS } from '../data/route35Data.js';
import { I18N, t } from '../data/i18n.js';
import {
  simulateFrankstonDepartures,
  simulateRoute35Departures,
} from '../engine/scheduleSimulator.js';
import { fetchLiveFrankstonDepartures } from '../engine/ptvClient.js';

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function renderLivePtvRows(livePayload) {
  const departures = livePayload?.data?.departures || [];
  const runs = livePayload?.data?.runs || {};
  const directions = livePayload?.data?.directions || {};

  if (departures.length === 0) {
    return '<div style="padding:14px;color:#94a3b8;font-size:0.85rem;">No upcoming live departures returned by PTV API for this stop.</div>';
  }

  return departures.map((dep) => {
    const iso = dep.estimated_departure_utc || dep.scheduled_departure_utc;
    const depDate = iso ? new Date(iso) : null;
    const diffMin = depDate ? Math.max(0, Math.round((depDate.getTime() - Date.now()) / 60000)) : 0;
    const hhmm = depDate
      ? new Intl.DateTimeFormat('en-AU', { timeZone: 'Australia/Melbourne', hour: '2-digit', minute: '2-digit', hour12: false }).format(depDate)
      : '--:--';
    const run = runs[dep.run_ref] || {};
    const dir = directions[dep.direction_id] || {};
    const isExpress = Number(run.express_stop_count || 0) > 0;

    return `
      <div class="pid-row">
        <div>
          <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
            <span class="pattern-code-pill" style="background:${isExpress ? '#dc2626' : '#475569'};">
              ${isExpress ? `EXPRESS · Skips ${Number(run.express_stop_count)}` : 'ALL STOPS'}
            </span>
            <strong style="font-size:0.93rem;">${escapeHtml(run.destination_name || dir.direction_name || 'Frankston Line')}</strong>
          </div>
          <div style="font-size:0.78rem;color:#94a3b8;margin-top:4px;">
            Platform ${escapeHtml(dep.platform_number || '-')} · ${dep.estimated_departure_utc ? 'Real-time' : 'Scheduled'} (PTV v3)
          </div>
        </div>
        <div class="pid-countdown">
          <span class="pid-min ${diffMin <= 4 ? 'soon' : ''}">${diffMin === 0 ? 'NOW' : `${diffMin} min`}</span>
          <span class="pid-clock">${escapeHtml(hhmm)}</span>
        </div>
      </div>
    `;
  }).join('');
}

export function renderDeparturesView(container, state, callbacks) {
  const { lang, departures, clock, ptv } = state;
  const dText = I18N.departures;

  const trainSim = simulateFrankstonDepartures({
    stationId: departures.frankstonStationId,
    direction: departures.frankstonDirection,
    clockMinutes: clock.clockMinutes,
    dayType: clock.dayType,
    expressOnly: departures.expressOnly,
    count: 6,
  });

  const tramSim = simulateRoute35Departures({
    stopSeq: departures.route35StopSeq,
    clockMinutes: clock.clockMinutes,
    dayType: clock.dayType,
    count: 5,
  });

  const stationOptions = FRANKSTON_STATIONS.map(
    (s) => `<option value="${s.id}">${s.name} [Zone ${s.zone}]</option>`
  ).join('');

  const tramOptions = ROUTE35_STOPS.map(
    (s) => `<option value="${s.seq}">Stop ${s.stopNumber} · ${s.name}</option>`
  ).join('');

  const usingLive = ptv.enabled && Boolean(departures.livePayload);

  container.innerHTML = `
    <div class="section-header">
      <h2>${t(dText.heading, lang)}</h2>
      <p>${t(dText.sub, lang)}</p>
    </div>

    <div class="pid-grid">
      <!-- Metro Trains Frankston Line PID -->
      <div class="pid-board">
        <div class="pid-header metro">
          <div>
            <div style="font-size:0.74rem;opacity:0.88;letter-spacing:0.06em;text-transform:uppercase;">Metro Trains Melbourne</div>
            <strong style="font-size:1.12rem;">Frankston Line · 列车发车屏</strong>
          </div>
          <span class="heritage-pill" style="border-color:rgba(255,255,255,0.4);color:#fff;">
            ${usingLive ? 'PTV LIVE v3' : '2026 SIMULATED'}
          </span>
        </div>

        <div class="pid-controls">
          <select id="dep-f-station" aria-label="Frankston station">${stationOptions}</select>
          <select id="dep-f-dir" aria-label="Frankston direction">
            <option value="inbound">Inbound → Flinders Street (进城)</option>
            <option value="outbound">Outbound → Frankston (出城)</option>
          </select>
          <label class="toggle-check" style="color:#e2e8f0;font-size:0.8rem;">
            <input type="checkbox" id="dep-f-exp" ${departures.expressOnly ? 'checked' : ''} />
            <span>仅看快车 · Express Only</span>
          </label>
          ${ptv.enabled ? `
            <button type="button" id="dep-refresh-live" class="preset-btn active">刷新 PTV 实时 · Refresh</button>
          ` : ''}
        </div>

        <div class="pid-status">
          ${departures.liveError
            ? `PTV 实时拉取失败（已回退离线模拟）：${escapeHtml(departures.liveError)}`
            : usingLive
              ? `Live PTV v3 · Fetched at ${escapeHtml(departures.livePayload.fetchedAt)}`
              : `${lang === 'en' ? trainSim.periodEn : `${trainSim.periodZh} · ${trainSim.periodEn}`}`}
        </div>

        <div class="pid-list">
          ${usingLive
            ? renderLivePtvRows(departures.livePayload)
            : trainSim.departures.length === 0
              ? `
                <div style="padding:16px;border-radius:8px;background:#1e293b;color:#cbd5e1;font-size:0.85rem;">
                  <strong>当前模拟时段 / 站点暂无跨站快车班次。</strong><br />
                  提示：跨站快车主要在工作日早高峰（06:45–09:30 进城）与晚高峰（16:00–19:15 出城）开行，且仅停靠快车站点。请切换上方时段预设（如 <code>早高峰 08:15</code> / <code>晚高峰 17:30</code>）或取消勾选“仅看快车”。
                </div>
              `
              : trainSim.departures.map((d) => `
                <div class="pid-row">
                  <div>
                    <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
                      <span class="pattern-code-pill" style="background:${d.pattern.color};">${d.pattern.code}</span>
                      <strong style="font-size:0.93rem;">${d.destinationName}</strong>
                      <span style="font-size:0.78rem;color:#cbd5e1;">${lang === 'en' ? d.pattern.nameEn : d.pattern.nameZh}</span>
                    </div>
                    <div style="font-size:0.77rem;color:#94a3b8;margin-top:4px;">
                      ${d.viaCityLoop ? 'Via City Loop (CCW)' : 'Direct Flinders Street'} · ${d.platformHint} · 预计 ${d.arrivalTime} 抵达 (${d.travelMinutes} min)
                    </div>
                  </div>
                  <div class="pid-countdown">
                    <span class="pid-min ${d.waitMinutes <= 4 ? 'soon' : ''}">${d.waitMinutes === 0 ? 'NOW' : `${d.waitMinutes} min`}</span>
                    <span class="pid-clock">${d.departureTime}</span>
                  </div>
                </div>
              `).join('')}
        </div>
      </div>

      <!-- Yarra Trams Route 35 tramTRACKER -->
      <div class="pid-board">
        <div class="pid-header tram">
          <div>
            <div style="font-size:0.74rem;opacity:0.9;letter-spacing:0.06em;text-transform:uppercase;">Yarra Trams · Free Tram Zone</div>
            <strong style="font-size:1.12rem;">Route 35 (City Circle) · 电车到站屏</strong>
          </div>
          <span class="heritage-pill">CLOCKWISE · W-CLASS</span>
        </div>

        <div class="pid-controls">
          <select id="dep-r35-stop" aria-label="Route 35 stop" style="flex:1;">${tramOptions}</select>
        </div>

        <div class="pid-status" style="color:#fde68a;background:rgba(197,155,39,0.14);">
          ${lang === 'en' ? tramSim.statusEn : tramSim.statusZh}
        </div>

        <div class="pid-list">
          ${tramSim.departures.length === 0 ? `
            <div style="padding:16px;border-radius:8px;background:#1e293b;color:#fde68a;font-size:0.85rem;">
              <strong>Route 35 当前处于非运营时段。</strong><br />
              Route 35（City Circle）复古电车常规运营时间为每日约 <code>09:30 – 17:00</code>。点击顶部预设 <code>平峰 13:30</code> 或 <code>周末 11:00</code> 可查看白天正常每 12 分钟一班的顺时针到站倒计时。
            </div>
          ` : tramSim.departures.map((d) => `
            <div class="pid-row">
              <div>
                <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
                  <span class="stop-num-badge">35</span>
                  <strong style="font-size:0.93rem;">City Circle · Clockwise</strong>
                  <span style="font-size:0.74rem;color:#fde68a;">FREE ($0)</span>
                </div>
                <div style="font-size:0.77rem;color:#94a3b8;margin-top:4px;">
                  ${d.tramClass} · Harbour Esplanade &#8594; La Trobe &#8594; Spring &#8594; Flinders
                </div>
              </div>
              <div class="pid-countdown">
                <span class="pid-min ${d.waitMinutes <= 3 ? 'soon' : ''}">${d.waitMinutes === 0 ? 'DUE' : `${d.waitMinutes} min`}</span>
                <span class="pid-clock">${d.departureTime}</span>
              </div>
            </div>
          `).join('')}
        </div>
      </div>
    </div>
  `;

  const fStationEl = container.querySelector('#dep-f-station');
  const fDirEl = container.querySelector('#dep-f-dir');
  const r35StopEl = container.querySelector('#dep-r35-stop');

  fStationEl.value = departures.frankstonStationId;
  fDirEl.value = departures.frankstonDirection;
  r35StopEl.value = String(departures.route35StopSeq);

  fStationEl.addEventListener('change', (e) => callbacks.updateDepartures({ frankstonStationId: e.target.value, livePayload: null, liveError: '' }));
  fDirEl.addEventListener('change', (e) => callbacks.updateDepartures({ frankstonDirection: e.target.value }));
  container.querySelector('#dep-f-exp').addEventListener('change', (e) => callbacks.updateDepartures({ expressOnly: e.target.checked }));
  r35StopEl.addEventListener('change', (e) => callbacks.updateDepartures({ route35StopSeq: Number(e.target.value) }));

  const refreshBtn = container.querySelector('#dep-refresh-live');
  if (refreshBtn) {
    refreshBtn.addEventListener('click', async () => {
      const st = STATION_BY_ID.get(departures.frankstonStationId);
      try {
        refreshBtn.textContent = '拉取中…';
        const payload = await fetchLiveFrankstonDepartures(st?.ptvStopId, ptv);
        callbacks.updateDepartures({ livePayload: payload, liveError: '' });
      } catch (err) {
        callbacks.updateDepartures({ livePayload: null, liveError: err.message });
      }
    });
  }
}
