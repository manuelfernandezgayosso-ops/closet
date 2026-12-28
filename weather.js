// Open-Meteo: free, no key, no account. It receives the city's coordinates and nothing else.
export async function findCity(name) {
  const r = await fetch(`https://geocoding-api.open-meteo.com/v1/search?count=5&language=en&name=${encodeURIComponent(name)}`);
  if (!r.ok) throw new Error('search failed');
  return ((await r.json()).results || []).map((c) => ({ name: c.name, region: [c.admin1, c.country].filter(Boolean).join(', '), lat: c.latitude, lon: c.longitude }));
}
export async function forecast(city) {
  const q = new URLSearchParams({ latitude: city.lat, longitude: city.lon, timezone: 'auto', forecast_days: 2, hourly: 'apparent_temperature,precipitation,snowfall,snow_depth' });
  const r = await fetch(`https://api.open-meteo.com/v1/forecast?${q}`);
  if (!r.ok) throw new Error('weather failed');
  return summarise((await r.json()).hourly);
}
// One summary per day from the hours someone is likely to be outdoors, 7:00 to 19:00.
export function summarise(h) {
  const days = {};
  h.time.forEach((t, i) => {
    const [day, hm] = t.split('T'); const hour = +hm.slice(0, 2);
    if (hour < 7 || hour > 19 || h.apparent_temperature[i] == null) return;
    const d = (days[day] ??= { low: Infinity, high: -Infinity, rain: 0, fall: 0, depth: 0 });
    d.low = Math.min(d.low, h.apparent_temperature[i]); d.high = Math.max(d.high, h.apparent_temperature[i]);
    d.rain += Math.max(0, (h.precipitation[i] || 0) - (h.snowfall[i] ? h.precipitation[i] : 0));
    d.fall += h.snowfall[i] || 0; d.depth = Math.max(d.depth, h.snow_depth?.[i] || 0);
  });
  return Object.fromEntries(Object.entries(days).map(([k, d]) => [k, {
    low: d.low, high: d.high, wet: d.rain >= 0.5 || d.fall > 0, snow: d.fall >= 0.5 || d.depth >= 0.03,
  }]));
}
