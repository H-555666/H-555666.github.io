import {
  FRANKSTON_STATIONS,
  FRANKSTON_PATTERNS,
  STATION_BY_ID,
} from '../data/frankstonData.js';
import {
  ROUTE35_META,
  ROUTE35_STOPS,
  ROUTE35_BY_SEQ,
} from '../data/route35Data.js';

const LOOP_STATION_IDS = new Set([
  'southern-cross',
  'flagstaff',
  'melbourne-central',
  'parliament',
]);

/**
 * Evaluate Melbourne Myki fare zone between two Frankston Line stations.
 * Overlap stations (Ormond, McKinnon, Bentleigh) automatically apply the cheaper zone.
 */
export function evaluateMykiZone(origin, dest) {
  if (!origin || !dest) return null;
  const z1 = origin.zone;
  const z2 = dest.zone;

  if (z1 === '2' && z2 === '2') {
    return {
      code: 'ZONE_2',
      labelEn: 'Zone 2 Only (Lower Fare)',
      labelZh: '仅 Zone 2 票价（优惠单区）',
      usesOverlap: false,
      detailEn: 'Entire rail trip stays within Zone 2.',
      detailZh: '全程位于 Zone 2，享受更低廉的纯 2 区票价。',
    };
  }

  if ((z1 === '2' && z2 === '1/2') || (z1 === '1/2' && z2 === '2') || (z1 === '1/2' && z2 === '1/2')) {
    return {
      code: 'ZONE_2_OVERLAP',
      labelEn: 'Zone 2 Only via Zone 1/2 Overlap',
      labelZh: 'Zone 1/2 重叠区优惠 · 按纯 Zone 2 计费',
      usesOverlap: true,
      detailEn: 'Ormond / McKinnon / Bentleigh sit in the Zone 1/2 Overlap, so trips with Zone 2 are billed at the cheaper Zone 2 fare.',
      detailZh: 'Ormond / McKinnon / Bentleigh 处于 Zone 1/2 重叠区，往返 Zone 2 自动按更便宜的纯 Zone 2 计费。',
    };
  }

  if ((z1 === '1' && z2 === '1') || (z1 === '1' && z2 === '1/2') || (z1 === '1/2' && z2 === '1')) {
    const usesOverlap = z1 === '1/2' || z2 === '1/2';
    return {
      code: 'ZONE_1',
      labelEn: usesOverlap ? 'Zone 1 (via Zone 1/2 Overlap)' : 'Zone 1',
      labelZh: usesOverlap ? 'Zone 1 票价（含 1/2 重叠区边界站）' : 'Zone 1 票价',
      usesOverlap,
      detailEn: usesOverlap
        ? 'Overlap boundary station connects to CBD under standard Zone 1 fare.'
        : 'Entire rail trip stays within Zone 1.',
      detailZh: usesOverlap
        ? '经由 Zone 1/2 重叠区站进出 CBD，按标准 Zone 1 计费。'
        : '全程位于 Zone 1 范围内。',
    };
  }

  return {
    code: 'ZONE_1_2',
    labelEn: 'Zone 1 + 2 Combined',
    labelZh: 'Zone 1 + 2 跨区票价',
    usesOverlap: false,
    detailEn: 'Crosses between Zone 1 and Zone 2 (standard metropolitan Zone 1+2 Myki fare cap applies).',
    detailZh: '跨 Zone 1 与 Zone 2 运行，适用墨尔本标准 Zone 1+2 票价与每日封顶。',
  };
}

/**
 * Estimate all-stations baseline travel time (minutes) between two Frankston stations.
 */
export function estimateBaselineMinutes(origin, dest) {
  if (!origin || !dest || origin.id === dest.id) return 0;

  // Both inside City Loop
  if (origin.isCityLoop && dest.isCityLoop) {
    return Math.max(2, Math.abs(origin.allStopsMin - dest.allStopsMin));
  }

  // Direct Flinders <-> suburban
  const aIsLoop4 = LOOP_STATION_IDS.has(origin.id);
  const bIsLoop4 = LOOP_STATION_IDS.has(dest.id);

  if (!aIsLoop4 && !bIsLoop4) {
    return Math.max(2, Math.abs(origin.allStopsMin - dest.allStopsMin));
  }

  // One station is in the 4 City Loop stations (Parliament..Southern Cross)
  const loopStation = aIsLoop4 ? origin : dest;
  const subStation = aIsLoop4 ? dest : origin;
  // Approximate loop offset relative to Richmond (Parliament ~2m, Melb Central ~4m, Flagstaff ~6m, Southern Cross ~8m)
  const loopOffsetFromRichmond = {
    parliament: 2,
    'melbourne-central': 4,
    flagstaff: 6,
    'southern-cross': 8,
  }[loopStation.id] || 5;

  const richmondMin = STATION_BY_ID.get('richmond').allStopsMin;
  const subFromRichmond = Math.abs(subStation.allStopsMin - richmondMin);
  return Math.max(3, subFromRichmond + loopOffsetFromRichmond);
}

/**
 * Query Frankston Line stopping patterns (种别) with optional origin/destination,
 * direction, and express-only filters.
 */
export function queryFrankstonPatterns({
  originId = '',
  destId = '',
  direction = 'all',
  expressOnly = true,
} = {}) {
  const origin = originId ? STATION_BY_ID.get(originId) : null;
  const dest = destId ? STATION_BY_ID.get(destId) : null;
  const hasPair = Boolean(origin && dest && origin.id !== dest.id);

  let effectiveDirection = direction;
  if (hasPair) {
    effectiveDirection = origin.index > dest.index ? 'inbound' : 'outbound';
  }

  const results = [];
  for (const pattern of FRANKSTON_PATTERNS) {
    if (expressOnly && !pattern.isExpress) continue;
    if (effectiveDirection !== 'all' && pattern.direction !== 'both' && pattern.direction !== effectiveDirection) {
      continue;
    }

    const stopSet = new Set(pattern.stoppedIds);
    if (origin && !stopSet.has(origin.id)) continue;
    if (dest && !stopSet.has(dest.id)) continue;

    let skippedStations = [];
    let baselineMinutes = 72;
    let estimatedMinutes = 72 - pattern.minutesSavedFullRun;
    let minutesSaved = pattern.minutesSavedFullRun;

    if (hasPair) {
      const lowIdx = Math.min(origin.index, dest.index);
      const highIdx = Math.max(origin.index, dest.index);

      // Stations strictly between origin and destination
      skippedStations = FRANKSTON_STATIONS.slice(lowIdx + 1, highIdx).filter((st) => {
        // If both stations are suburban or Flinders Street, only count City Loop skips for direct-to-Flinders comparison
        if (LOOP_STATION_IDS.has(st.id)) {
          return !pattern.viaCityLoop && (origin.id === 'flinders-street' || dest.id === 'flinders-street');
        }
        return !stopSet.has(st.id);
      });

      baselineMinutes = estimateBaselineMinutes(origin, dest);
      const loopSkipped = skippedStations.filter((s) => LOOP_STATION_IDS.has(s.id)).length;
      const subSkipped = skippedStations.length - loopSkipped;
      minutesSaved = Math.min(
        Math.max(0, baselineMinutes - 3),
        Math.round(subSkipped * 1.15 + loopSkipped * 1.25)
      );
      estimatedMinutes = Math.max(2, baselineMinutes - minutesSaved);
    } else {
      skippedStations = FRANKSTON_STATIONS.filter((st) => !stopSet.has(st.id));
    }

    results.push({
      pattern,
      effectiveDirection,
      skippedStations,
      skippedCount: skippedStations.length,
      baselineMinutes,
      estimatedMinutes,
      minutesSaved,
    });
  }

  // Sort fastest / most skipped stations first
  results.sort((a, b) => b.skippedCount - a.skippedCount || a.estimatedMinutes - b.estimatedMinutes);

  return {
    origin,
    dest,
    hasPair,
    effectiveDirection,
    mykiZone: hasPair ? evaluateMykiZone(origin, dest) : null,
    results,
  };
}

/**
 * Compute clockwise-only Route 35 journey metrics between two stop sequence numbers (1..24).
 */
export function queryRoute35Journey(fromSeq, toSeq) {
  const fromStop = ROUTE35_BY_SEQ.get(Number(fromSeq));
  const toStop = ROUTE35_BY_SEQ.get(Number(toSeq));
  if (!fromStop || !toStop) return null;

  const totalStops = ROUTE35_STOPS.length;
  const fromIdx = fromStop.seq - 1;
  const toIdx = toStop.seq - 1;
  const stopsCount = (toIdx - fromIdx + totalStops) % totalStops;

  const passedStops = [];
  for (let i = 0; i <= stopsCount; i += 1) {
    passedStops.push(ROUTE35_STOPS[(fromIdx + i) % totalStops]);
  }

  let travelMinutes = 0;
  if (stopsCount > 0) {
    const rawDiff = toStop.minutesFromStart - fromStop.minutesFromStart;
    travelMinutes = rawDiff > 0 ? rawDiff : rawDiff + ROUTE35_META.fullLoopMinutes;
  }

  // If destination is 1-6 stops counter-clockwise behind, looping clockwise takes ~40-55 min
  const shouldWarnWalk = stopsCount >= 18;

  return {
    fromStop,
    toStop,
    stopsCount,
    passedStops,
    travelMinutes,
    shouldWarnWalk,
  };
}

/**
 * CBD interchange hubs connecting Frankston Line and Route 35 City Circle.
 */
export const CBD_INTERCHANGE_HUBS = [
  {
    stationId: 'flinders-street',
    tramSeq: 16,
    walkMinutes: 2,
    noteEn: 'Best all-round interchange · Served by EVERY Frankston train including Direct Express',
    noteZh: '最稳妥全能换乘点 · 所有 Frankston 列车（含直达快车）均停靠',
  },
  {
    stationId: 'parliament',
    tramSeq: 12,
    walkMinutes: 3,
    noteEn: 'East CBD City Loop interchange · Ideal before heading south/west down Spring & Flinders Street',
    noteZh: 'CBD 东侧 City Loop 换乘点 · 适合顺时针前往 Spring / Flinders Street 沿线',
  },
  {
    stationId: 'melbourne-central',
    tramSeq: 7,
    walkMinutes: 2,
    noteEn: 'North CBD City Loop interchange · Ideal for La Trobe St, State Library & Nicholson St clockwise',
    noteZh: 'CBD 北侧 City Loop 换乘点 · 适合顺时针前往 State Library 与东段地标',
  },
  {
    stationId: 'flagstaff',
    tramSeq: 6,
    walkMinutes: 2,
    noteEn: 'North-West City Loop interchange · Quick connection to La Trobe Street eastbound',
    noteZh: 'CBD 西北侧 City Loop 换乘点 · 衔接 La Trobe Street 向东段',
  },
  {
    stationId: 'southern-cross',
    tramSeq: 20,
    walkMinutes: 4,
    noteEn: 'West CBD hub · Walk to Spencer Street / Flinders Street for Harbour Esplanade & Docklands',
    noteZh: 'CBD 西侧枢纽 · 步行至 Spencer Street 乘 Route 35 顺时针直奔 Docklands',
  },
];

/**
 * Recommend optimal Zone 1 <-> Zone 2 transfer between Frankston Line and Route 35.
 */
export function planZone12Transfer({
  frankstonStationId,
  route35StopSeq,
  toCity = true,
}) {
  const station = STATION_BY_ID.get(frankstonStationId);
  const tramStop = ROUTE35_BY_SEQ.get(Number(route35StopSeq));
  if (!station || !tramStop) return null;

  const options = [];
  for (const hub of CBD_INTERCHANGE_HUBS) {
    const hubStation = STATION_BY_ID.get(hub.stationId);
    const hubTramStop = ROUTE35_BY_SEQ.get(hub.tramSeq);

    const originId = toCity ? station.id : hub.stationId;
    const destId = toCity ? hub.stationId : station.id;

    // Prefer Express patterns first, fall back to all-stations if origin/dest requires local
    let trainQuery = queryFrankstonPatterns({
      originId,
      destId,
      expressOnly: true,
    });
    let usedFallbackLocal = false;
    if (trainQuery.results.length === 0) {
      trainQuery = queryFrankstonPatterns({
        originId,
        destId,
        expressOnly: false,
      });
      usedFallbackLocal = true;
    }

    const bestTrain = trainQuery.results[0];
    if (!bestTrain) continue;

    const tramJourney = toCity
      ? queryRoute35Journey(hub.tramSeq, tramStop.seq)
      : queryRoute35Journey(tramStop.seq, hub.tramSeq);

    const needsTramRide = tramJourney.stopsCount > 0;
    const avgTramWait = needsTramRide ? Math.round(ROUTE35_META.frequencyMinutes / 2) : 0;
    const totalMinutes =
      bestTrain.estimatedMinutes +
      (needsTramRide ? hub.walkMinutes + avgTramWait + tramJourney.travelMinutes : 0);

    options.push({
      hub,
      hubStation,
      hubTramStop,
      bestTrain,
      allMatchingTrains: trainQuery.results,
      usedFallbackLocal,
      tramJourney,
      needsTramRide,
      avgTramWait,
      totalMinutes,
      mykiZone: evaluateMykiZone(
        toCity ? station : hubStation,
        toCity ? hubStation : station
      ),
    });
  }

  options.sort((a, b) => a.totalMinutes - b.totalMinutes);

  return {
    station,
    tramStop,
    toCity,
    bestOption: options[0] || null,
    alternatives: options.slice(1, 3),
  };
}
