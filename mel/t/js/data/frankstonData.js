/**
 * Curated 2026 Melbourne Metro Trains — Frankston Line Dataset
 * Reflects the Feb 1, 2026 "Big Switch" timetable (Frankston Line returned to
 * counter-clockwise City Loop operations with updated AM/PM Express patterns).
 *
 * IMPORTANT: All station, line, and place names strictly preserve source English.
 */

export const FRANKSTON_LINE_META = {
  lineName: 'Frankston Line',
  operator: 'Metro Trains Melbourne',
  ptvRouteType: 0,
  ptvRouteId: 6,
  lineColor: '#028430',
  loopDirection: 'Counter-clockwise (Parliament -> Melbourne Central -> Flagstaff -> Southern Cross -> Flinders Street)',
  timetableRevision: '2026 Post-Big Switch Curated Dataset',
};

export const FRANKSTON_STATIONS = [
  { id: 'flinders-street', name: 'Flinders Street', zone: '1', isCityLoop: true, isMajorHub: true, kmFromFlinders: 0.0, allStopsMin: 0, route35StopSeq: 16, ptvStopId: 1071, notesEn: 'Primary CBD hub · Direct interchange to Route 35 Stop 5', notesZh: 'CBD 核心枢纽 · 直连 Route 35 Stop 5' },
  { id: 'southern-cross', name: 'Southern Cross', zone: '1', isCityLoop: true, isMajorHub: true, kmFromFlinders: 1.5, allStopsMin: 3, route35StopSeq: 20, ptvStopId: 1181, notesEn: 'V/Line & SkyBus terminal · Walk to Route 35 Spencer Street stops', notesZh: 'V/Line 与 SkyBus 枢纽 · 步行衔接 Spencer Street 电车站' },
  { id: 'flagstaff', name: 'Flagstaff', zone: '1', isCityLoop: true, isMajorHub: false, kmFromFlinders: 2.3, allStopsMin: 5, route35StopSeq: 6, ptvStopId: 1068, notesEn: 'City Loop · Direct interchange to Route 35 Stop 3 (La Trobe Street)', notesZh: 'City Loop · 换乘 Route 35 Stop 3' },
  { id: 'melbourne-central', name: 'Melbourne Central', zone: '1', isCityLoop: true, isMajorHub: true, kmFromFlinders: 3.1, allStopsMin: 7, route35StopSeq: 7, ptvStopId: 1120, notesEn: 'City Loop · Direct interchange to Route 35 Stop 5 & Stop 6', notesZh: 'City Loop · 换乘 Route 35 Stop 5 / 6' },
  { id: 'parliament', name: 'Parliament', zone: '1', isCityLoop: true, isMajorHub: true, kmFromFlinders: 4.0, allStopsMin: 9, route35StopSeq: 12, ptvStopId: 1155, notesEn: 'City Loop · Direct interchange to Route 35 Stop 10 & Stop 0', notesZh: 'City Loop · 换乘 Route 35 Stop 10 / 0' },
  { id: 'richmond', name: 'Richmond', zone: '1', isCityLoop: false, isMajorHub: true, kmFromFlinders: 2.6, allStopsMin: 4, route35StopSeq: null, ptvStopId: 1162, notesEn: 'Major inner rail interchange · MCG & Melbourne Park precinct', notesZh: '内环重要换乘站 · 邻近 MCG' },
  { id: 'south-yarra', name: 'South Yarra', zone: '1', isCityLoop: false, isMajorHub: true, kmFromFlinders: 4.2, allStopsMin: 8, route35StopSeq: null, ptvStopId: 1180, notesEn: 'Sandringham Line interchange · Key Express stop', notesZh: 'Sandringham Line 换乘站 · 快车核心停靠站' },
  { id: 'hawksburn', name: 'Hawksburn', zone: '1', isCityLoop: false, isMajorHub: false, kmFromFlinders: 5.5, allStopsMin: 10, route35StopSeq: null, ptvStopId: 1089, notesEn: 'Bypassed by Peak Express & Limited Express', notesZh: '高峰快车与准快车常规跨站通过' },
  { id: 'toorak', name: 'Toorak', zone: '1', isCityLoop: false, isMajorHub: false, kmFromFlinders: 6.7, allStopsMin: 12, route35StopSeq: null, ptvStopId: 1195, notesEn: 'Bypassed by Peak Express & Limited Express', notesZh: '高峰快车与准快车常规跨站通过' },
  { id: 'armadale', name: 'Armadale', zone: '1', isCityLoop: false, isMajorHub: false, kmFromFlinders: 7.4, allStopsMin: 14, route35StopSeq: null, ptvStopId: 1008, notesEn: 'Bypassed by Peak Express & Limited Express', notesZh: '高峰快车与准快车常规跨站通过' },
  { id: 'malvern', name: 'Malvern', zone: '1', isCityLoop: false, isMajorHub: false, kmFromFlinders: 8.9, allStopsMin: 16, route35StopSeq: null, ptvStopId: 1118, notesEn: '2026 Big Switch: Served by AM Peak Express (Inbound), skipped by PM Peak Express (Outbound)', notesZh: '2026 Big Switch 特点：早高峰进城快车停靠，晚高峰出城快车通过' },
  { id: 'caulfield', name: 'Caulfield', zone: '1', isCityLoop: false, isMajorHub: true, kmFromFlinders: 10.6, allStopsMin: 19, route35StopSeq: null, ptvStopId: 1036, notesEn: 'Major interchange (Pakenham/Cranbourne & Metro Tunnel connection) · All Express trains stop', notesZh: '核心换乘大站（衔接 Metro Tunnel 方向）· 所有快车必停' },
  { id: 'glen-huntly', name: 'Glen Huntly', zone: '1', isCityLoop: false, isMajorHub: false, kmFromFlinders: 12.2, allStopsMin: 22, route35StopSeq: null, ptvStopId: 1081, notesEn: 'Last strictly Zone 1 station · Skipped by Express trains', notesZh: '纯 Zone 1 末站 · 快车跨站通过' },
  { id: 'ormond', name: 'Ormond', zone: '1/2', isCityLoop: false, isMajorHub: false, kmFromFlinders: 13.7, allStopsMin: 24, route35StopSeq: null, ptvStopId: 1152, notesEn: 'Zone 1/2 Overlap station · Automatically billed at cheaper zone', notesZh: 'Zone 1/2 重叠区站 · 自动按更低票区计费' },
  { id: 'mckinnon', name: 'McKinnon', zone: '1/2', isCityLoop: false, isMajorHub: false, kmFromFlinders: 14.5, allStopsMin: 26, route35StopSeq: null, ptvStopId: 1119, notesEn: 'Zone 1/2 Overlap station · Automatically billed at cheaper zone', notesZh: 'Zone 1/2 重叠区站 · 自动按更低票区计费' },
  { id: 'bentleigh', name: 'Bentleigh', zone: '1/2', isCityLoop: false, isMajorHub: false, kmFromFlinders: 15.3, allStopsMin: 28, route35StopSeq: null, ptvStopId: 1020, notesEn: 'Zone 1/2 Overlap station · Served by Local & Inner Limited Express', notesZh: 'Zone 1/2 重叠区站 · 普通车及内段准快车停靠' },
  { id: 'patterson', name: 'Patterson', zone: '2', isCityLoop: false, isMajorHub: false, kmFromFlinders: 16.2, allStopsMin: 30, route35StopSeq: null, ptvStopId: 1157, notesEn: 'First strictly Zone 2 station · Skipped by Cheltenham/Moorabbin Express', notesZh: '纯 Zone 2 首站 · 中段快车跨站通过' },
  { id: 'moorabbin', name: 'Moorabbin', zone: '2', isCityLoop: false, isMajorHub: true, kmFromFlinders: 17.2, allStopsMin: 32, route35StopSeq: null, ptvStopId: 1131, notesEn: 'Triple-track express transition hub · Served by Limited Express (Moorabbin)', notesZh: '三线快慢车转换枢纽 · Moorabbin 准快车停靠' },
  { id: 'highett', name: 'Highett', zone: '2', isCityLoop: false, isMajorHub: false, kmFromFlinders: 18.7, allStopsMin: 34, route35StopSeq: null, ptvStopId: 1094, notesEn: 'Skipped by Cheltenham Peak Express', notesZh: 'Cheltenham 高峰快车跨站通过' },
  { id: 'southland', name: 'Southland', zone: '2', isCityLoop: false, isMajorHub: false, kmFromFlinders: 19.6, allStopsMin: 36, route35StopSeq: null, ptvStopId: 1229, notesEn: 'Westfield Southland access · Skipped by Cheltenham Peak Express', notesZh: '邻近 Westfield Southland · 高峰快车通过' },
  { id: 'cheltenham', name: 'Cheltenham', zone: '2', isCityLoop: false, isMajorHub: true, kmFromFlinders: 21.3, allStopsMin: 39, route35StopSeq: null, ptvStopId: 1038, notesEn: 'Primary Peak Express transition & turn-back hub · All Express trains stop', notesZh: '高峰快车核心转换与折返大站 · 所有快车必停' },
  { id: 'mentone', name: 'Mentone', zone: '2', isCityLoop: false, isMajorHub: false, kmFromFlinders: 23.1, allStopsMin: 42, route35StopSeq: null, ptvStopId: 1123, notesEn: 'Served by all Frankston trains (local south of Cheltenham)', notesZh: 'Cheltenham 以南快车亦逐站停靠' },
  { id: 'parkdale', name: 'Parkdale', zone: '2', isCityLoop: false, isMajorHub: false, kmFromFlinders: 24.7, allStopsMin: 44, route35StopSeq: null, ptvStopId: 1154, notesEn: 'Served by all Frankston trains', notesZh: '全程快车与普通车均停靠' },
  { id: 'mordialloc', name: 'Mordialloc', zone: '2', isCityLoop: false, isMajorHub: true, kmFromFlinders: 26.4, allStopsMin: 47, route35StopSeq: null, ptvStopId: 1134, notesEn: 'Major bayside hub & short-working terminus', notesZh: '海湾线重要枢纽及区间车起终点' },
  { id: 'aspendale', name: 'Aspendale', zone: '2', isCityLoop: false, isMajorHub: false, kmFromFlinders: 28.9, allStopsMin: 50, route35StopSeq: null, ptvStopId: 1011, notesEn: 'Bayside Zone 2 station', notesZh: 'Zone 2 滨海车站' },
  { id: 'edithvale', name: 'Edithvale', zone: '2', isCityLoop: false, isMajorHub: false, kmFromFlinders: 30.6, allStopsMin: 53, route35StopSeq: null, ptvStopId: 1059, notesEn: 'Bayside Zone 2 station', notesZh: 'Zone 2 滨海车站' },
  { id: 'chelsea', name: 'Chelsea', zone: '2', isCityLoop: false, isMajorHub: false, kmFromFlinders: 32.3, allStopsMin: 56, route35StopSeq: null, ptvStopId: 1037, notesEn: 'Bayside Zone 2 station', notesZh: 'Zone 2 滨海车站' },
  { id: 'bonbeach', name: 'Bonbeach', zone: '2', isCityLoop: false, isMajorHub: false, kmFromFlinders: 33.7, allStopsMin: 58, route35StopSeq: null, ptvStopId: 1024, notesEn: 'Bayside Zone 2 station', notesZh: 'Zone 2 滨海车站' },
  { id: 'carrum', name: 'Carrum', zone: '2', isCityLoop: false, isMajorHub: true, kmFromFlinders: 35.4, allStopsMin: 61, route35StopSeq: null, ptvStopId: 1035, notesEn: 'Outer bayside hub & select peak turn-back', notesZh: '外围重要车站及部分高峰区间折返站' },
  { id: 'seaford', name: 'Seaford', zone: '2', isCityLoop: false, isMajorHub: false, kmFromFlinders: 38.9, allStopsMin: 65, route35StopSeq: null, ptvStopId: 1174, notesEn: 'Outer Zone 2 station', notesZh: 'Zone 2 外围车站' },
  { id: 'kananook', name: 'Kananook', zone: '2', isCityLoop: false, isMajorHub: false, kmFromFlinders: 41.3, allStopsMin: 68, route35StopSeq: null, ptvStopId: 1106, notesEn: 'Adjacent to Kananook train stabling facility', notesZh: '邻近 Kananook 车辆段' },
  { id: 'frankston', name: 'Frankston', zone: '2', isCityLoop: false, isMajorHub: true, kmFromFlinders: 43.9, allStopsMin: 72, route35StopSeq: null, ptvStopId: 1073, notesEn: 'Line terminus · Stony Point Line diesel interchange', notesZh: '线路终点站 · 换乘 Stony Point Line' },
];

const ALL_STATION_IDS = FRANKSTON_STATIONS.map((s) => s.id);
const CITY_LOOP_FOUR = ['southern-cross', 'flagstaff', 'melbourne-central', 'parliament'];
const SKIP_CHELTENHAM_TO_CAULFIELD = [
  'glen-huntly',
  'ormond',
  'mckinnon',
  'bentleigh',
  'patterson',
  'moorabbin',
  'highett',
  'southland',
];
const SKIP_MOORABBIN_TO_CAULFIELD = [
  'glen-huntly',
  'ormond',
  'mckinnon',
  'bentleigh',
  'patterson',
];
const SKIP_INNER_NO_MALVERN = ['hawksburn', 'toorak', 'armadale'];
const SKIP_INNER_WITH_MALVERN = ['hawksburn', 'toorak', 'armadale', 'malvern'];

function withoutStations(excluded) {
  const excludedSet = new Set(excluded);
  return ALL_STATION_IDS.filter((id) => !excludedSet.has(id));
}

export const FRANKSTON_PATTERNS = [
  {
    id: 'direct-flinders-express',
    code: 'DXP',
    nameEn: 'Direct Flinders Express',
    nameZh: '直达快车（不绕 City Loop）',
    tier: 'express',
    isExpress: true,
    direction: 'both',
    viaCityLoop: false,
    color: '#DC2626',
    badgeBg: '#FEF2F2',
    badgeBorder: '#FCA5A5',
    operatingWindowEn: 'Select Weekday Peak Express services (Direct to/from Flinders Street)',
    operatingWindowZh: '工作日高峰精选直达快车（直抵/直发 Flinders Street）',
    expressSummaryEn: 'Express Cheltenham ↔ Caulfield ↔ South Yarra ↔ Richmond ↔ Flinders Street (bypasses City Loop)',
    expressSummaryZh: 'Cheltenham ↔ Caulfield ↔ South Yarra 直通跨站，直达 Flinders Street 不绕地下环线',
    minutesSavedFullRun: 18,
    stoppedIds: withoutStations([
      ...CITY_LOOP_FOUR,
      ...SKIP_INNER_WITH_MALVERN,
      ...SKIP_CHELTENHAM_TO_CAULFIELD,
    ]),
  },
  {
    id: 'pm-peak-express',
    code: 'PMX',
    nameEn: 'Peak PM Express',
    nameZh: '晚高峰出城快车',
    tier: 'express',
    isExpress: true,
    direction: 'outbound',
    viaCityLoop: true,
    color: '#D97706',
    badgeBg: '#FFFBEB',
    badgeBorder: '#FCD34D',
    operatingWindowEn: 'Weekday PM Peak Outbound (~16:00–19:15) · City Loop -> Frankston',
    operatingWindowZh: '工作日晚高峰出城（约 16:00–19:15）· 经 City Loop 往 Frankston',
    expressSummaryEn: 'Express South Yarra -> Caulfield (skips Malvern) & Caulfield -> Cheltenham (skips 8 stations)',
    expressSummaryZh: '2026 Big Switch 晚高峰标准跨站：South Yarra 直达 Caulfield（跳过 Malvern），再直达 Cheltenham',
    minutesSavedFullRun: 14,
    stoppedIds: withoutStations([
      ...SKIP_INNER_WITH_MALVERN,
      ...SKIP_CHELTENHAM_TO_CAULFIELD,
    ]),
  },
  {
    id: 'am-peak-express',
    code: 'AMX',
    nameEn: 'Peak AM Express',
    nameZh: '早高峰进城快车',
    tier: 'express',
    isExpress: true,
    direction: 'inbound',
    viaCityLoop: true,
    color: '#028430',
    badgeBg: '#ECFDF5',
    badgeBorder: '#6EE7B7',
    operatingWindowEn: 'Weekday AM Peak Inbound (~06:45–09:30) · Frankston -> City Loop',
    operatingWindowZh: '工作日早高峰进城（约 06:45–09:30）· Frankston 经 City Loop 进城',
    expressSummaryEn: 'Express Cheltenham -> Caulfield (skips 8 stations), stops Malvern, then express to South Yarra',
    expressSummaryZh: '2026 Big Switch 早高峰标准跨站：Cheltenham 直达 Caulfield，保留停靠 Malvern，随后直达 South Yarra',
    minutesSavedFullRun: 13,
    stoppedIds: withoutStations([
      ...SKIP_INNER_NO_MALVERN,
      ...SKIP_CHELTENHAM_TO_CAULFIELD,
    ]),
  },
  {
    id: 'limited-express-moorabbin',
    code: 'LMX',
    nameEn: 'Limited Express (Moorabbin)',
    nameZh: 'Moorabbin 准快车',
    tier: 'limited-express',
    isExpress: true,
    direction: 'both',
    viaCityLoop: true,
    color: '#0072CE',
    badgeBg: '#EFF6FF',
    badgeBorder: '#93C5FD',
    operatingWindowEn: 'Weekday Peak Shoulder & Select Express services · Triple-track Moorabbin transition',
    operatingWindowZh: '工作日高峰加密及过渡时段 · 利用 Moorabbin 三线区间跨站',
    expressSummaryEn: 'All stops south of Moorabbin, then express Moorabbin ↔ Caulfield ↔ South Yarra',
    expressSummaryZh: 'Moorabbin 以南各站停靠（涵盖 Southland / Highett），Moorabbin ↔ Caulfield ↔ South Yarra 跨站快行',
    minutesSavedFullRun: 10,
    stoppedIds: withoutStations([
      ...SKIP_INNER_WITH_MALVERN,
      ...SKIP_MOORABBIN_TO_CAULFIELD,
    ]),
  },
  {
    id: 'limited-express-inner',
    code: 'ILX',
    nameEn: 'Inner Limited Express',
    nameZh: '内环跨站准快车',
    tier: 'limited-express',
    isExpress: true,
    direction: 'both',
    viaCityLoop: true,
    color: '#7C3AED',
    badgeBg: '#F5F3FF',
    badgeBorder: '#C4B5FD',
    operatingWindowEn: 'Peak & Shoulder Peak services (including Mordialloc / Cheltenham short-workings)',
    operatingWindowZh: '高峰及次高峰班次（含部分 Mordialloc / Cheltenham 区间车）',
    expressSummaryEn: 'Stops Zone 1/2 Overlap (Ormond, McKinnon, Bentleigh), then express Caulfield ↔ South Yarra',
    expressSummaryZh: '停靠 Zone 1/2 重叠区与中段各站，仅在 Caulfield ↔ South Yarra 间跨 4 站提速',
    minutesSavedFullRun: 5,
    stoppedIds: withoutStations([...SKIP_INNER_WITH_MALVERN]),
  },
  {
    id: 'all-stations',
    code: 'LOC',
    nameEn: 'Stopping All Stations',
    nameZh: '各站停车（基准对照）',
    tier: 'local',
    isExpress: false,
    direction: 'both',
    viaCityLoop: true,
    color: '#64748B',
    badgeBg: '#F1F5F9',
    badgeBorder: '#CBD5E1',
    operatingWindowEn: 'Off-Peak, Evenings, Weekends & Peak Local services (Counter-clockwise City Loop)',
    operatingWindowZh: '平峰、夜间、周末及高峰普通车（全天逆时针经 City Loop）',
    expressSummaryEn: 'Stops at all 32 stations along the corridor (0 stations skipped)',
    expressSummaryZh: '全线 32 站逐站停靠（不跨站），用于与快车种别对比',
    minutesSavedFullRun: 0,
    stoppedIds: [...ALL_STATION_IDS],
  },
];

export const STATION_BY_ID = new Map(FRANKSTON_STATIONS.map((s, idx) => [s.id, { ...s, index: idx }]));
export const PATTERN_BY_ID = new Map(FRANKSTON_PATTERNS.map((p) => [p.id, p]));
