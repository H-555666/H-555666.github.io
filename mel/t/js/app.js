import { I18N, t } from './data/i18n.js';
import { getMelbourneNow, formatMinutesToHHMM } from './engine/scheduleSimulator.js';
import {
  loadPtvCredentials,
  savePtvCredentials,
  clearPtvCredentials,
  testPtvConnection,
} from './engine/ptvClient.js';
import { renderFrankstonView } from './views/frankstonView.js';
import { renderRoute35View } from './views/route35View.js';
import { renderTransferView } from './views/transferView.js';
import { renderDeparturesView } from './views/departuresView.js';

const PRESET_CLOCKS = {
  amPeak: { clockMinutes: 8 * 60 + 15, dayType: 'weekday', label: 'Weekday AM Peak' },
  interpeak: { clockMinutes: 13 * 60 + 30, dayType: 'weekday', label: 'Weekday Off-Peak' },
  pmPeak: { clockMinutes: 17 * 60 + 30, dayType: 'weekday', label: 'Weekday PM Peak' },
  weekend: { clockMinutes: 11 * 60, dayType: 'weekend', label: 'Weekend' },
};

const state = {
  lang: 'bi',
  activeTab: 'frankston',
  preset: 'amPeak',
  clock: { ...PRESET_CLOCKS.amPeak },
  ptv: loadPtvCredentials(),
  frankston: {
    originId: 'frankston',
    destId: 'flinders-street',
    direction: 'all',
    zoneFilter: 'all',
    expressOnly: true,
    showAllStopsRef: true,
    selectedStationId: 'cheltenham',
    selectedPatternId: '',
  },
  route35: {
    fromSeq: 16, // Flinders Street Station / Swanston Street
    toSeq: 1, // Waterfront City / Docklands Drive
    selectedSeq: 16,
    searchQuery: '',
  },
  transfer: {
    frankstonStationId: 'chelsea',
    route35StopSeq: 19, // Melbourne Aquarium / Flinders Street
    toCity: true,
  },
  departures: {
    frankstonStationId: 'cheltenham',
    frankstonDirection: 'inbound',
    expressOnly: false,
    route35StopSeq: 16,
    livePayload: null,
    liveError: '',
  },
};

function syncClockFromPreset() {
  if (state.preset === 'live') {
    const now = getMelbourneNow();
    state.clock = {
      clockMinutes: now.clockMinutes,
      dayType: now.dayType,
      label: `${now.weekday} (Live Melbourne)`,
    };
  } else {
    state.clock = { ...PRESET_CLOCKS[state.preset] };
  }
}

function renderChrome() {
  const { lang, ptv } = state;
  document.getElementById('app-title').textContent = t(I18N.appTitle, lang);
  document.getElementById('app-subtitle').textContent = t(I18N.appSubtitle, lang);
  document.getElementById('ptv-btn-label').textContent = t(I18N.ptvBtn, lang);
  document.getElementById('sim-clock-label').textContent = t(I18N.clockLabel, lang);

  document.querySelector('#tab-frankston .tab-label').textContent = t(I18N.tabs.frankston, lang);
  document.querySelector('#tab-route35 .tab-label').textContent = t(I18N.tabs.route35, lang);
  document.querySelector('#tab-transfer .tab-label').textContent = t(I18N.tabs.transfer, lang);
  document.querySelector('#tab-departures .tab-label').textContent = t(I18N.tabs.departures, lang);

  for (const key of Object.keys(I18N.presets)) {
    const el = document.getElementById(`preset-${key}`);
    if (el) el.textContent = t(I18N.presets[key], lang);
  }

  document.getElementById('sim-clock-display').textContent = formatMinutesToHHMM(state.clock.clockMinutes);
  document.getElementById('sim-day-badge').textContent = state.clock.label;

  const modePill = document.getElementById('data-mode-pill');
  const statusDot = document.getElementById('ptv-status-dot');
  if (ptv.enabled) {
    modePill.textContent = t(I18N.modeLive, lang);
    modePill.classList.add('live');
    statusDot.classList.add('connected');
  } else {
    modePill.textContent = t(I18N.modeSimulated, lang);
    modePill.classList.remove('live');
    statusDot.classList.remove('connected');
  }

  document.querySelectorAll('.lang-btn').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.lang === state.lang);
  });

  document.querySelectorAll('.preset-btn').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.preset === state.preset);
  });

  document.querySelectorAll('.nav-tab').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.tab === state.activeTab);
  });

  document.querySelectorAll('.view-panel').forEach((panel) => {
    panel.classList.toggle('active', panel.id === `view-${state.activeTab}`);
  });
}

const callbacks = {
  updateFrankston(patch) {
    Object.assign(state.frankston, patch);
    renderActiveView();
  },
  updateRoute35(patch, opts = {}) {
    Object.assign(state.route35, patch);
    renderActiveView();
    if (opts.preserveSearchFocus) {
      const el = document.getElementById('r35-search');
      if (el) {
        el.focus();
        const len = el.value.length;
        el.setSelectionRange(len, len);
      }
    }
  },
  updateTransfer(patch) {
    Object.assign(state.transfer, patch);
    renderActiveView();
  },
  updateDepartures(patch) {
    Object.assign(state.departures, patch);
    renderActiveView();
  },
  jumpToDepartures(stationId, direction) {
    state.departures.frankstonStationId = stationId || 'frankston';
    state.departures.frankstonDirection = direction === 'outbound' ? 'outbound' : 'inbound';
    state.activeTab = 'departures';
    renderAll();
  },
};

function renderActiveView() {
  if (state.activeTab === 'frankston') {
    renderFrankstonView(document.getElementById('view-frankston'), state, callbacks);
  } else if (state.activeTab === 'route35') {
    renderRoute35View(document.getElementById('view-route35'), state, callbacks);
  } else if (state.activeTab === 'transfer') {
    renderTransferView(document.getElementById('view-transfer'), state, callbacks);
  } else if (state.activeTab === 'departures') {
    renderDeparturesView(document.getElementById('view-departures'), state, callbacks);
  }
}

function renderAll() {
  syncClockFromPreset();
  renderChrome();
  renderActiveView();
}

function initModal() {
  const modal = document.getElementById('ptv-modal');
  const devInput = document.getElementById('ptv-devid-input');
  const keyInput = document.getElementById('ptv-apikey-input');
  const enableBox = document.getElementById('ptv-enable-checkbox');
  const feedback = document.getElementById('ptv-test-feedback');

  function showFeedback(kind, msg) {
    feedback.className = `feedback-box ${kind}`;
    feedback.textContent = msg;
  }

  function openModal() {
    devInput.value = state.ptv.devId;
    keyInput.value = state.ptv.apiKey;
    enableBox.checked = state.ptv.enabled;
    feedback.className = 'feedback-box hidden';
    modal.classList.remove('hidden');
  }

  function closeModal() {
    modal.classList.add('hidden');
  }

  document.getElementById('ptv-settings-btn').addEventListener('click', openModal);
  document.getElementById('ptv-modal-close').addEventListener('click', closeModal);
  modal.addEventListener('click', (e) => {
    if (e.target === modal) closeModal();
  });

  document.getElementById('ptv-test-btn').addEventListener('click', async () => {
    const devId = devInput.value.trim();
    const apiKey = keyInput.value.trim();
    if (!devId || !apiKey) {
      showFeedback('err', '请先填入 devid 与 API Key 后再测试连接。');
      return;
    }
    showFeedback('ok', '正在通过本地 HMAC-SHA1 代理测试 PTV API v3 (/v3/routes/6)…');
    try {
      const res = await testPtvConnection({ devId, apiKey });
      showFeedback('ok', `连接成功！已读取线路：${res.routeName} (${res.fetchedAt})`);
    } catch (err) {
      showFeedback('err', `连接失败：${err.message}`);
    }
  });

  document.getElementById('ptv-save-btn').addEventListener('click', () => {
    state.ptv = savePtvCredentials({
      devId: devInput.value,
      apiKey: keyInput.value,
      enabled: enableBox.checked,
    });
    state.departures.livePayload = null;
    state.departures.liveError = '';
    closeModal();
    renderAll();
  });

  document.getElementById('ptv-clear-btn').addEventListener('click', () => {
    state.ptv = clearPtvCredentials();
    devInput.value = '';
    keyInput.value = '';
    enableBox.checked = false;
    state.departures.livePayload = null;
    state.departures.liveError = '';
    showFeedback('ok', '已清除本地 PTV 凭证，切回内置 2026 离线模拟数据。');
    renderChrome();
  });
}

function initGlobalEvents() {
  document.querySelectorAll('.lang-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.lang = btn.dataset.lang;
      renderAll();
    });
  });

  document.querySelectorAll('.preset-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.preset = btn.dataset.preset;
      renderAll();
    });
  });

  document.querySelectorAll('.nav-tab').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.activeTab = btn.dataset.tab;
      renderAll();
    });
  });

  // Update live Melbourne clock every 30s when in 'live' preset
  setInterval(() => {
    if (state.preset === 'live') {
      renderAll();
    }
  }, 30000);
}

initModal();
initGlobalEvents();
renderAll();
