/**
 * Optional PTV Timetable API v3 client.
 * Credentials are stored strictly in browser localStorage (never committed or hardcoded).
 * Requests are proxied via local server (/api/ptv/proxy) which performs HMAC-SHA1 signing.
 */

const STORAGE_KEY = 'melb_transit_ptv_creds_v1';

export function loadPtvCredentials() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { devId: '', apiKey: '', enabled: false };
    const parsed = JSON.parse(raw);
    return {
      devId: String(parsed.devId || ''),
      apiKey: String(parsed.apiKey || ''),
      enabled: Boolean(parsed.enabled && parsed.devId && parsed.apiKey),
    };
  } catch {
    return { devId: '', apiKey: '', enabled: false };
  }
}

export function savePtvCredentials({ devId, apiKey, enabled }) {
  const payload = {
    devId: String(devId || '').trim(),
    apiKey: String(apiKey || '').trim(),
    enabled: Boolean(enabled && devId && apiKey),
  };
  localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
  return payload;
}

export function clearPtvCredentials() {
  localStorage.removeItem(STORAGE_KEY);
  return { devId: '', apiKey: '', enabled: false };
}

export async function callPtvProxy(endpoint, params, creds) {
  const res = await fetch('/api/ptv/proxy', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-PTV-DevId': creds.devId,
      'X-PTV-ApiKey': creds.apiKey,
    },
    body: JSON.stringify({ endpoint, params }),
  });
  const json = await res.json();
  if (!res.ok) {
    throw new Error(json.error || `HTTP ${res.status}`);
  }
  return json;
}

/**
 * Verify credentials against /v3/routes/6 (Frankston Line).
 */
export async function testPtvConnection(creds) {
  const result = await callPtvProxy('/v3/routes/6', {}, creds);
  return {
    ok: true,
    routeName: result?.data?.route?.route_name || 'Frankston',
    fetchedAt: result.fetchedAt,
  };
}

/**
 * Fetch live departures for a Frankston Line stop via PTV Timetable API v3.
 */
export async function fetchLiveFrankstonDepartures(ptvStopId, creds, maxResults = 6) {
  if (!ptvStopId) throw new Error('Missing PTV stop ID');
  const result = await callPtvProxy(
    `/v3/departures/route_type/0/stop/${ptvStopId}/route/6`,
    { max_results: maxResults, expand: 'run,direction' },
    creds
  );
  return result;
}
