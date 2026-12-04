/**
 * Bilingual UI dictionary (Bilingual default / Chinese / English).
 * Rule: Place names, station names, streets, and landmarks are NEVER translated.
 */

export const I18N = {
  appTitle: {
    bi: 'Melbourne 1区–2区 轨道与电车查询 · Zone 1–2 Transit Explorer',
    zh: 'Melbourne 1区–2区 轨道与电车查询',
    en: 'Melbourne Zone 1–2 Transit Explorer',
  },
  appSubtitle: {
    bi: 'Frankston Line 跨站快车种别 · Route 35 免费环线电车 · 2026 Curated Timetable + Optional PTV Live API',
    zh: 'Frankston Line 跨站快车种别 · Route 35 免费环线电车 · 2026 离线时刻表 + 可选 PTV 实时 API',
    en: 'Frankston Line Express Patterns · Route 35 City Circle Tram · 2026 Timetable & Optional PTV API',
  },
  tabs: {
    frankston: { bi: 'Frankston 跨站种别 · Express Matrix', zh: 'Frankston 跨站种别', en: 'Frankston Express' },
    route35: { bi: 'Route 35 环线电车 · City Circle', zh: 'Route 35 环线电车', en: 'Route 35 Tram' },
    transfer: { bi: '1区↔2区 换乘助手 · Zone 1–2', zh: '1区↔2区 换乘助手', en: 'Zone 1–2 Transfer' },
    departures: { bi: '发车看板 · Departures', zh: '模拟/实时发车看板', en: 'Live / Sim Departures' },
  },
  ptvBtn: {
    bi: 'PTV API 设置 · Live',
    zh: 'PTV 实时接口设置',
    en: 'PTV API Settings',
  },
  modeSimulated: {
    bi: '离线 2026 模拟数据 · Offline Sim',
    zh: '当前：内置 2026 离线模拟数据',
    en: 'Mode: 2026 Built-in Offline Schedule',
  },
  modeLive: {
    bi: 'PTV 实时数据已连接 · PTV Live v3',
    zh: '当前：PTV Timetable API v3 实时模式',
    en: 'Mode: PTV Timetable API v3 Live',
  },
  clockLabel: {
    bi: 'Melbourne 时间 · Sim Clock',
    zh: 'Melbourne 模拟时间',
    en: 'Melbourne Clock',
  },
  presets: {
    live: { bi: '实时 · Now', zh: '墨尔本当前时间', en: 'Live Now' },
    amPeak: { bi: '早高峰 08:15 · AM Peak', zh: '工作日早高峰 08:15', en: 'Weekday AM 08:15' },
    interpeak: { bi: '平峰 13:30 · Off-Peak', zh: '工作日平峰 13:30', en: 'Weekday 13:30' },
    pmPeak: { bi: '晚高峰 17:30 · PM Peak', zh: '工作日晚高峰 17:30', en: 'Weekday PM 17:30' },
    weekend: { bi: '周末 11:00 · Weekend', zh: '周末 11:00', en: 'Weekend 11:00' },
  },
  frankston: {
    heading: { bi: 'Frankston Line 停站少（跨站）种别查询 · Express Stopping Patterns', zh: 'Frankston Line 停站少（跨站）种别查询', en: 'Frankston Line Express & Limited Express Patterns' },
    sub: {
      bi: '基于 2026 Big Switch 时刻表：全天逆时针经 City Loop，工作日高峰开行多级跨站快车（所有站名保留源语言英文）。',
      zh: '基于 2026 Big Switch 时刻表：常规列车逆时针经 City Loop，工作日高峰开行多级跨站快车。',
      en: 'Based on the 2026 Big Switch timetable: counter-clockwise City Loop running with weekday peak express tiers.',
    },
    origin: { bi: '出发站 · Origin', zh: '出发站', en: 'Origin Station' },
    destination: { bi: '目的站 · Destination', zh: '目的站', en: 'Destination Station' },
    anyStation: { bi: '不限（查看全线）· Any Station', zh: '不限（查看全线）', en: 'Any Station (Full Line)' },
    expressOnly: { bi: '仅显示跨站快车种别 · Express / Limited Only', zh: '仅显示跨站快车种别', en: 'Express / Limited Express Only' },
    showAllStopsRef: { bi: '显示各站停车参照列 · Show All Stations Ref', zh: '显示各站停车参照列', en: 'Show All Stations Ref' },
    directionLabel: { bi: '方向 · Direction', zh: '运行方向', en: 'Direction' },
    dirAll: { bi: '全部 · All', zh: '全部方向', en: 'All' },
    dirInbound: { bi: '进城 (往 Flinders Street) · Inbound', zh: '进城（往 CBD）', en: 'Inbound (to City)' },
    dirOutbound: { bi: '出城 (往 Frankston) · Outbound', zh: '出城（往 Frankston）', en: 'Outbound (to Frankston)' },
    zoneFilter: { bi: '票区筛选 · Zone', zh: '票区筛选', en: 'Zone Filter' },
    matrixTitle: { bi: '种别停站一览图 · Stopping Pattern Matrix', zh: '种别停站一览图', en: 'Stopping Pattern Matrix' },
    legendStop: { bi: '● 停靠 · Stops', zh: '● 停靠', en: '● Stops' },
    legendHub: { bi: '◎ 枢纽/必停 · Hub', zh: '◎ 主要换乘/必停', en: '◎ Major Hub' },
    legendPass: { bi: '｜ 跨站通过 · Express Pass', zh: '｜ 跨站通过', en: '｜ Express Pass' },
    matchingPatterns: { bi: '区间可乘种别分析 · Matching Services', zh: '区间可乘种别分析', en: 'Matching Services for Your Trip' },
    skippedStations: { bi: '跨越跳过站点 · Skipped Stations', zh: '跨越跳过站点', en: 'Skipped Stations' },
    noExpressTip: {
      bi: '所选区间无同时停靠起终点的跨站快车，建议乘坐 Stopping All Stations 普通车，或在 Caulfield / Cheltenham / Moorabbin 换乘快车。',
      zh: '所选起终点暂无直通跨站快车同时停靠，建议改乘各站停车或在 Caulfield / Cheltenham 换乘快车。',
      en: 'No express pattern stops at both selected stations. Take Stopping All Stations or transfer at Caulfield / Cheltenham / Moorabbin.',
    },
  },
  route35: {
    heading: { bi: 'Route 35（City Circle）免费复古环线电车 · Free Heritage Tram', zh: 'Route 35（City Circle）免费复古环线电车', en: 'Route 35 (City Circle) Free Heritage Tram' },
    sub: {
      bi: '仅顺时针（Clockwise Only）环绕 Melbourne CBD 与 Docklands，全程 Free Tram Zone（Zone 1 免费），约 12 分钟一班。',
      zh: '仅顺时针单向环绕 CBD 与 Docklands，全程位于 Free Tram Zone，无需刷 Myki 卡。',
      en: 'Operates clockwise only around Melbourne CBD & Docklands within the Free Tram Zone every ~12 mins.',
    },
    boardStop: { bi: '上车站 · Board At', zh: '上车站', en: 'Board Stop' },
    alightStop: { bi: '下车站 · Alight At', zh: '下车站', en: 'Alight Stop' },
    searchPlaceholder: { bi: '按站名、街道或地标筛选（如 Aquarium, Docklands, Flinders）…', zh: '按英文站名、街道或地标筛选…', en: 'Filter by stop, street or landmark…' },
    mapTitle: { bi: '交互式顺时针环线图 · Clockwise Loop Map', zh: '交互式顺时针环线图', en: 'Interactive Clockwise Loop Map' },
    walkWarning: {
      bi: '提示：Route 35 仅顺时针单向运行，该目的地位于当前站点逆时针近邻方向，坐车绕行大半圈较慢，建议步行或改乘双向干线电车。',
      zh: '提示：Route 35 为顺时针单向，此行程需绕行大半圈，直接步行通常更快。',
      en: 'Tip: Route 35 runs clockwise only. This destination is shortly behind your stop, so walking or another tram route is usually faster.',
    },
  },
  transfer: {
    heading: { bi: 'Zone 1 ↔ Zone 2 联程换乘与票区助手 · Transfer & Fare Helper', zh: 'Zone 1 ↔ Zone 2 联程换乘与票区助手', en: 'Zone 1 ↔ Zone 2 Transfer & Fare Helper' },
    sub: {
      bi: '规划 Frankston Line（Zone 2 / 1-2 重叠区 / Zone 1）与 Route 35 免费环线电车的最优 CBD 换乘方案。',
      zh: '结合 Frankston 快车与 Route 35 顺时针方向，自动推荐省时换乘点并解读 Myki 票区规则。',
      en: 'Optimises CBD interchange between Frankston Line Express trains and clockwise Route 35 trams with Myki zone guidance.',
    },
    trainStation: { bi: 'Frankston Line 站点 · Train Station', zh: 'Frankston Line 站点', en: 'Frankston Line Station' },
    tramStop: { bi: 'Route 35 目标站 · Tram Stop', zh: 'Route 35 站点', en: 'Route 35 Stop' },
    tripDir: { bi: '出行方向 · Trip Direction', zh: '出行方向', en: 'Trip Direction' },
    toCity: { bi: '郊区进城 → 转 Route 35 · Suburb to CBD', zh: '进城：Frankston Line → Route 35', en: 'Inbound: Frankston Line → Route 35' },
    fromCity: { bi: 'CBD 乘 Route 35 → 回 Frankston 沿线 · CBD to Suburb', zh: '出城：Route 35 → Frankston Line', en: 'Outbound: Route 35 → Frankston Line' },
  },
  departures: {
    heading: { bi: '发车看板 · Simulated & Optional PTV Live Departures', zh: '参考时刻表与实时发车看板', en: 'Timetable & Live/Simulated Departures' },
    sub: {
      bi: '切换上方时段预设可实时预览早/晚高峰跨站快车发车规律；配置 PTV API Key 后可切换官方实时数据。',
      zh: '切换上方模拟时段即可体验早晚高峰快车与平峰差异；支持接入官方 PTV Timetable API v3。',
      en: 'Switch time presets above to inspect peak express vs off-peak departures, or connect your PTV API v3 credentials.',
    },
  },
};

export function t(node, lang = 'bi') {
  if (!node) return '';
  if (typeof node === 'string') return node;
  return node[lang] || node.bi || node.en || '';
}
