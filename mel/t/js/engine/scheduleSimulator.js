import {
  FRANKSTON_PATTERNS,
  PATTERN_BY_ID,
  STATION_BY_ID,
} from '../data/frankstonData.js';
import {
  ROUTE35_META,
  ROUTE35_BY_SEQ,
} from '../data/route35Data.js';
import { estimateBaselineMinutes } from './queryEngine.js';

/**
 * Get current wall-clock time in Australia/Melbourne timezone.
 */
export function getMelbourneNow(date = new Date()) {
  const parts = new Intl.DateTimeFormat('en-AU', {
    timeZone: 'Australia/Melbourne',
    weekday: 'short',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).formatToParts(date);

  const map = Object.fromEntries(parts.map((p) => [p.type, p.value]));
  const hour = Number(map.hour) % 24;
  const minute = Number(map.minute);
  const weekday = map.weekday; // Mon, Tue, Wed, Thu, Fri, Sat, Sun
  const isWeekend = weekday === 'Sat' || weekday === 'Sun';

  return {
    weekday,
    hour,
    minute,
    clockMinutes: hour * 60 + minute,
    dayType: isWeekend ? 'weekend' : 'weekday',
    formattedTime: `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`,
  };
}

export function formatMinutesToHHMM(totalMinutes) {
  const normalized = ((Math.round(totalMinutes) % 1440) + 1440) % 1440;
  const h = Math.floor(normalized / 60);
  const m = normalized % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

/**
 * Determine active Frankston Line timetable regime & rotating pattern templates
 * for a given Melbourne time and direction.
 */
function getFrankstonServiceCycle(clockMinutes, dayType, direction) {
  const isAmPeak = dayType === 'weekday' && clockMinutes >= 6 * 60 + 45 && clockMinutes <= 9 * 60 + 30;
  const isPmPeak = dayType === 'weekday' && clockMinutes >= 16 * 60 && clockMinutes <= 19 * 60 + 15;
  const isShoulder =
    dayType === 'weekday' &&
    ((clockMinutes >= 6 * 60 && clockMinutes < 6 * 60 + 45) ||
      (clockMinutes > 9 * 60 + 30 && clockMinutes <= 10 * 60 + 15) ||
      (clockMinutes >= 15 * 60 + 15 && clockMinutes < 16 * 60));

  if (isAmPeak && direction === 'inbound') {
    return {
      periodEn: 'Weekday AM Peak (Express Active)',
      periodZh: '工作日早高峰（跨站快车高频开行）',
      headway: 5,
      cycle: [
        'am-peak-express',
        'all-stations',
        'direct-flinders-express',
        'limited-express-moorabbin',
        'am-peak-express',
        'limited-express-inner',
      ],
    };
  }

  if (isPmPeak && direction === 'outbound') {
    return {
      periodEn: 'Weekday PM Peak (Express Active)',
      periodZh: '工作日晚高峰（出城跨站快车高频开行）',
      headway: 5,
      cycle: [
        'pm-peak-express',
        'all-stations',
        'direct-flinders-express',
        'limited-express-moorabbin',
        'pm-peak-express',
        'limited-express-inner',
      ],
    };
  }

  if (isAmPeak || isPmPeak) {
    // Counter-peak direction still gets occasional limited express + 10-min locals
    return {
      periodEn: 'Counter-Peak (Select Limited Express)',
      periodZh: '高峰反方向（部分准快车 + 普通车）',
      headway: 8,
      cycle: ['all-stations', 'limited-express-inner', 'all-stations', 'limited-express-moorabbin'],
    };
  }

  if (isShoulder) {
    return {
      periodEn: 'Peak Shoulder (Limited Express Transition)',
      periodZh: '高峰过渡时段（少量准快车 + 普通车）',
      headway: 9,
      cycle: ['all-stations', 'limited-express-moorabbin', 'all-stations', 'limited-express-inner'],
    };
  }

  if (clockMinutes >= 23 * 60 + 45 || clockMinutes < 5 * 60) {
    return {
      periodEn: 'Late Night / Early Morning',
      periodZh: '深夜/清晨低频时段',
      headway: 30,
      cycle: ['all-stations'],
    };
  }

  return {
    periodEn: dayType === 'weekend' ? 'Weekend All Stations (10-min freq)' : 'Weekday Off-Peak All Stations (10-min freq)',
    periodZh: dayType === 'weekend' ? '周末全站停车（约 10 分钟一班）' : '工作日平峰全站停车（约 10 分钟一班）',
    headway: 10,
    cycle: ['all-stations'],
  };
}

/**
 * Simulate upcoming Frankston Line departures from a chosen station.
 */
export function simulateFrankstonDepartures({
  stationId = 'frankston',
  direction = 'inbound',
  clockMinutes = 8 * 60 + 15,
  dayType = 'weekday',
  expressOnly = false,
  count = 6,
} = {}) {
  const station = STATION_BY_ID.get(stationId) || STATION_BY_ID.get('frankston');
  const destId = direction === 'inbound' ? 'flinders-street' : 'frankston';
  const destStation = STATION_BY_ID.get(destId);

  const regime = getFrankstonServiceCycle(clockMinutes, dayType, direction);
  const stationPhaseOffset = (station.index * 2) % regime.headway;
  const firstSlotIndex = Math.ceil((clockMinutes - stationPhaseOffset) / regime.headway);

  const departures = [];
  let cursor = firstSlotIndex;
  let scanned = 0;

  while (departures.length < count && scanned < 40) {
    const depMinute = cursor * regime.headway + stationPhaseOffset;
    const patternId = regime.cycle[((cursor % regime.cycle.length) + regime.cycle.length) % regime.cycle.length];
    const pattern = PATTERN_BY_ID.get(patternId) || FRANKSTON_PATTERNS[FRANKSTON_PATTERNS.length - 1];
    const stopsHere = pattern.stoppedIds.includes(station.id);

    if (stopsHere && (!expressOnly || pattern.isExpress)) {
      const waitMin = Math.max(0, depMinute - clockMinutes);
      const baseDur = estimateBaselineMinutes(station, destStation);
      const savedRatio = station.id === destStation.id ? 0 : Math.min(1, baseDur / 72);
      const savedMin = Math.round(pattern.minutesSavedFullRun * savedRatio);
      const travelMin = Math.max(0, baseDur - savedMin);

      departures.push({
        departureTime: formatMinutesToHHMM(depMinute),
        waitMinutes: waitMin,
        arrivalTime: formatMinutesToHHMM(depMinute + travelMin),
        travelMinutes: travelMin,
        pattern,
        destinationName: destStation.name,
        viaCityLoop: pattern.viaCityLoop,
        platformHint: direction === 'inbound' ? 'Platform 1 / Up' : 'Platform 2 / Down',
      });
    }

    cursor += 1;
    scanned += 1;
  }

  return {
    station,
    direction,
    periodEn: regime.periodEn,
    periodZh: regime.periodZh,
    departures,
  };
}

/**
 * Simulate upcoming clockwise Route 35 departures from a chosen stop (seq 1..24).
 */
export function simulateRoute35Departures({
  stopSeq = 16,
  clockMinutes = 11 * 60,
  dayType = 'weekday',
  count = 5,
} = {}) {
  const stop = ROUTE35_BY_SEQ.get(Number(stopSeq)) || ROUTE35_BY_SEQ.get(16);
  const startMin = ROUTE35_META.operatingHours.sunToThu.startMin; // 09:30
  const endMin = dayType === 'weekend' ? 18 * 60 : ROUTE35_META.operatingHours.sunToThu.endMin; // 17:00 / 18:00
  const freq = ROUTE35_META.frequencyMinutes;

  const stopStart = startMin + stop.minutesFromStart;
  const stopEnd = endMin + stop.minutesFromStart;

  if (clockMinutes < stopStart - 20 || clockMinutes > stopEnd) {
    return {
      stop,
      isOperating: false,
      statusEn: `Outside regular Route 35 hours (~09:30–17:00). Next first tram at this stop: ${formatMinutesToHHMM(stopStart)}.`,
      statusZh: `当前不在 Route 35 常规运营时段（约 09:30–17:00），本站下一首班参考时间：${formatMinutesToHHMM(stopStart)}。`,
      departures: [],
    };
  }

  const baseClock = Math.max(clockMinutes, stopStart);
  const offset = stop.minutesFromStart % freq;
  let nextMin = Math.ceil((baseClock - offset) / freq) * freq + offset;
  if (nextMin < stopStart) nextMin = stopStart;

  const departures = [];
  for (let i = 0; i < count; i += 1) {
    const dep = nextMin + i * freq;
    if (dep > stopEnd) break;
    departures.push({
      departureTime: formatMinutesToHHMM(dep),
      waitMinutes: Math.max(0, dep - clockMinutes),
      tramClass: 'W-Class Heritage',
      direction: 'Clockwise (City Circle)',
      freeZone: true,
    });
  }

  return {
    stop,
    isOperating: departures.length > 0,
    statusEn: 'Operating · Clockwise Every ~12 mins (Free Tram Zone)',
    statusZh: '正常运营中 · 顺时针每 12 分钟一班（Free Tram Zone 免费）',
    departures,
  };
}
