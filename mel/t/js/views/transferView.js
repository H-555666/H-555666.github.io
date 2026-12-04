import { FRANKSTON_STATIONS } from '../data/frankstonData.js';
import { ROUTE35_STOPS } from '../data/route35Data.js';
import { I18N, t } from '../data/i18n.js';
import { planZone12Transfer } from '../engine/queryEngine.js';

export function renderTransferView(container, state, callbacks) {
  const { lang, transfer } = state;
  const trText = I18N.transfer;

  const plan = planZone12Transfer({
    frankstonStationId: transfer.frankstonStationId,
    route35StopSeq: transfer.route35StopSeq,
    toCity: transfer.toCity,
  });

  const suburbanOptions = FRANKSTON_STATIONS.filter((s) => !s.isCityLoop)
    .map((s) => `<option value="${s.id}">${s.name} [Zone ${s.zone}]</option>`)
    .join('');

  const tramOptions = ROUTE35_STOPS.map(
    (s) => `<option value="${s.seq}">Stop ${s.stopNumber} · ${s.name}</option>`
  ).join('');

  const best = plan?.bestOption;

  container.innerHTML = `
    <div class="section-header">
      <h2>${t(trText.heading, lang)}</h2>
      <p>${t(trText.sub, lang)}</p>
    </div>

    <div class="card">
      <div class="filter-bar">
        <div class="field-group">
          <label for="tr-station">${t(trText.trainStation, lang)}</label>
          <select id="tr-station">${suburbanOptions}</select>
        </div>
        <div style="text-align:center;font-weight:800;color:var(--ptv-blue);padding-bottom:9px;">
          ${transfer.toCity ? '&#8594;' : '&#8592;'}
        </div>
        <div class="field-group">
          <label for="tr-tram">${t(trText.tramStop, lang)}</label>
          <select id="tr-tram">${tramOptions}</select>
        </div>
      </div>

      <div class="chip-row">
        <div class="chip-group">
          <span class="chip-label">${t(trText.tripDir, lang)}:</span>
          <button type="button" class="chip ${transfer.toCity ? 'active' : ''}" data-tr-dir="in">${t(trText.toCity, lang)}</button>
          <button type="button" class="chip ${!transfer.toCity ? 'active' : ''}" data-tr-dir="out">${t(trText.fromCity, lang)}</button>
        </div>
        <div style="font-size:0.8rem;color:var(--ink-soft);">
          自动结合 Frankston 跨站快车与 Route 35 顺时针方向优选 CBD 换乘站
        </div>
      </div>
    </div>

    <div class="transfer-grid">
      <!-- Left: Optimal Combined Route -->
      <div class="card">
        ${best ? `
          <div class="card-title">
            <span>推荐最优换乘方案 · Recommended Transfer</span>
            <span class="metric-pill highlight">总计约 ~${best.totalMinutes} min</span>
          </div>

          <div class="fare-banner">
            <div>
              <div style="font-weight:750;font-size:0.92rem;">
                最佳换乘枢纽 / Optimal Hub: ${best.hubStation.name} &#8596; Route 35 Stop ${best.hubTramStop.stopNumber}
              </div>
              <div style="font-size:0.81rem;color:var(--ink-muted);margin-top:3px;">
                ${lang === 'en' ? best.hub.noteEn : best.hub.noteZh}
              </div>
            </div>
            <span class="zone-badge zone-free">Tram $0</span>
          </div>

          <div class="step-timeline">
            ${transfer.toCity ? `
              <div class="step-card leg-train">
                <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
                  <strong>Step 1 · Frankston Line (${plan.station.name} &#8594; ${best.hubStation.name})</strong>
                  <span class="pattern-code-pill" style="background:${best.bestTrain.pattern.color};">${best.bestTrain.pattern.code} · ${best.bestTrain.pattern.nameEn}</span>
                </div>
                <div class="metrics-row">
                  <span class="metric-pill">约 ${best.bestTrain.estimatedMinutes} min</span>
                  <span class="metric-pill highlight">${best.bestTrain.skippedCount > 0 ? `跨 ${best.bestTrain.skippedCount} 站 · 省 ${best.bestTrain.minutesSaved} min` : '各站停车（该站无直达快车）'}</span>
                  <span class="metric-pill">Myki: ${lang === 'en' ? best.mykiZone.labelEn : best.mykiZone.labelZh}</span>
                </div>
              </div>

              ${best.needsTramRide ? `
                <div class="step-card leg-walk">
                  <strong>Step 2 · 站外步行换乘 · Interchange Walk (${best.hub.walkMinutes} min)</strong>
                  <div style="font-size:0.83rem;color:var(--ink-muted);margin-top:3px;">
                    出站 ${best.hubStation.name} 后前往 Route 35 <strong>Stop ${best.hubTramStop.stopNumber} (${best.hubTramStop.name})</strong>，无需再次刷 Myki。
                  </div>
                </div>
                <div class="step-card leg-tram">
                  <strong>Step 3 · Route 35 Clockwise (${best.hubTramStop.name} &#8594; ${plan.tramStop.name})</strong>
                  <div class="metrics-row">
                    <span class="metric-pill">平均候车 ~${best.avgTramWait} min</span>
                    <span class="metric-pill">乘车 ~${best.tramJourney.travelMinutes} min（顺时针 ${best.tramJourney.stopsCount} 站）</span>
                    <span class="zone-badge zone-free">Free Tram Zone · $0</span>
                  </div>
                </div>
              ` : `
                <div class="step-card leg-walk">
                  <strong>直达目标区域 · Direct Arrival</strong>
                  <div style="font-size:0.83rem;color:var(--ink-muted);margin-top:3px;">
                    ${best.hubStation.name} 已直接紧邻 Stop ${plan.tramStop.stopNumber} (${plan.tramStop.name})，出站步行约 ${best.hub.walkMinutes} 分钟即达，无需再乘电车！
                  </div>
                </div>
              `}
            ` : `
              ${best.needsTramRide ? `
                <div class="step-card leg-tram">
                  <strong>Step 1 · Route 35 Clockwise (${plan.tramStop.name} &#8594; ${best.hubTramStop.name})</strong>
                  <div class="metrics-row">
                    <span class="metric-pill">平均候车 ~${best.avgTramWait} min</span>
                    <span class="metric-pill">乘车 ~${best.tramJourney.travelMinutes} min（顺时针 ${best.tramJourney.stopsCount} 站）</span>
                    <span class="zone-badge zone-free">Free Tram Zone · $0</span>
                  </div>
                </div>
                <div class="step-card leg-walk">
                  <strong>Step 2 · 进站刷 Myki · Enter Station (${best.hub.walkMinutes} min)</strong>
                  <div style="font-size:0.83rem;color:var(--ink-muted);margin-top:3px;">
                    由 Stop ${best.hubTramStop.stopNumber} 步行进入 <strong>${best.hubStation.name}</strong> 刷 Myki 进站。
                  </div>
                </div>
              ` : ''}
              <div class="step-card leg-train">
                <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
                  <strong>${best.needsTramRide ? 'Step 3' : 'Step 1'} · Frankston Line (${best.hubStation.name} &#8594; ${plan.station.name})</strong>
                  <span class="pattern-code-pill" style="background:${best.bestTrain.pattern.color};">${best.bestTrain.pattern.code} · ${best.bestTrain.pattern.nameEn}</span>
                </div>
                <div class="metrics-row">
                  <span class="metric-pill">约 ${best.bestTrain.estimatedMinutes} min</span>
                  <span class="metric-pill highlight">${best.bestTrain.skippedCount > 0 ? `跨 ${best.bestTrain.skippedCount} 站 · 省 ${best.bestTrain.minutesSaved} min` : '各站停车'}</span>
                  <span class="metric-pill">Myki: ${lang === 'en' ? best.mykiZone.labelEn : best.mykiZone.labelZh}</span>
                </div>
              </div>
            `}
          </div>

          ${plan.alternatives.length > 0 ? `
            <div style="margin-top:16px;padding-top:12px;border-top:1px solid var(--border);">
              <div style="font-size:0.82rem;font-weight:700;color:var(--ink-soft);margin-bottom:8px;">备选换乘枢纽对比 · Alternative Hubs</div>
              ${plan.alternatives.map((alt) => `
                <div style="display:flex;justify-content:space-between;align-items:center;padding:7px 10px;border-radius:6px;background:var(--surface-subtle);margin-bottom:6px;font-size:0.82rem;">
                  <span><strong>${alt.hubStation.name}</strong> (${alt.bestTrain.pattern.code} + Route 35 ${alt.tramJourney.stopsCount} stops)</span>
                  <span style="font-weight:700;color:var(--ink-muted);">~${alt.totalMinutes} min</span>
                </div>
              `).join('')}
            </div>
          ` : ''}
        ` : ''}
      </div>

      <!-- Right: Zone 1 / Overlap / Zone 2 Reference -->
      <div class="card">
        <div class="card-title">
          <span>Melbourne Zone 1–2 与免费区速查 · Fare Zone Guide</span>
        </div>
        <table class="zone-guide-table">
          <thead>
            <tr>
              <th>Zone / 票区</th>
              <th>Frankston Line &amp; Route 35 范围</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td><span class="zone-badge zone-free">Free Tram Zone</span></td>
              <td><strong>Route 35 全线免费</strong>（CBD + Docklands），上下车无需触碰 Myki。</td>
            </tr>
            <tr>
              <td><span class="zone-badge zone-1">Zone 1</span></td>
              <td><code>Flinders Street</code> / City Loop 4 站 / <code>Richmond</code> ～ <code>Glen Huntly</code>。</td>
            </tr>
            <tr>
              <td><span class="zone-badge zone-12">Zone 1/2 Overlap</span></td>
              <td><strong><code>Ormond</code>, <code>McKinnon</code>, <code>Bentleigh</code></strong>：往返 Zone 2 仅收更低廉的纯 Zone 2 票价；进城按 Zone 1 计费。</td>
            </tr>
            <tr>
              <td><span class="zone-badge zone-2">Zone 2</span></td>
              <td><code>Patterson</code>, <code>Moorabbin</code> ～ <code>Cheltenham</code> ～ <code>Mordialloc</code> ～ <code>Frankston</code>。</td>
            </tr>
          </tbody>
        </table>

        <div class="warn-box" style="margin-top:14px;">
          <strong>2026 Big Switch 实用提示：</strong>
          Frankston Line 已恢复全天逆时针经由 <code>City Loop</code>（<code>Parliament</code> → <code>Melbourne Central</code> → <code>Flagstaff</code> → <code>Southern Cross</code> → <code>Flinders Street</code>），在 CBD 北侧或东侧搭乘 <code>Route 35</code> 时，不必一定坐到 <code>Flinders Street</code> 再绕圈！
        </div>
      </div>
    </div>
  `;

  const stationEl = container.querySelector('#tr-station');
  const tramEl = container.querySelector('#tr-tram');
  stationEl.value = transfer.frankstonStationId;
  tramEl.value = String(transfer.route35StopSeq);

  stationEl.addEventListener('change', (e) => callbacks.updateTransfer({ frankstonStationId: e.target.value }));
  tramEl.addEventListener('change', (e) => callbacks.updateTransfer({ route35StopSeq: Number(e.target.value) }));

  container.querySelectorAll('[data-tr-dir]').forEach((btn) => {
    btn.addEventListener('click', () => callbacks.updateTransfer({ toCity: btn.dataset.trDir === 'in' }));
  });
}
