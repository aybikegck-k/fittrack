export function yerelTarih(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function sureFormatla(seconds = 0) {
  const total = Math.max(0, Math.floor(Number(seconds) || 0));
  const hrs = Math.floor(total / 3600);
  const mins = Math.floor((total % 3600) / 60);
  const secs = total % 60;
  return [hrs, mins, secs]
    .map(n => String(n).padStart(2, '0'))
    .join(':');
}

export function adimMesafesi(steps = 0) {
  return Number(((Number(steps) || 0) * 0.0007).toFixed(3));
}

export function hizHesapla(distanceKm = 0, durationSec = 0) {
  const d = Number(distanceKm) || 0;
  const s = Number(durationSec) || 0;
  if (s <= 0 || d <= 0) return 0;
  return d / (s / 3600);
}

export function kaloriHesapla(type = 'Yürüyüş', durationSec = 0) {
  const minutes = Math.max(0, Number(durationSec) || 0) / 60;
  const kcalPerMin =
    type === 'Koşu' ? 9 : type === 'Bisiklet' ? 6 : 4;
  return Math.round(minutes * kcalPerMin);
}

export function toplamHesapla(activities = []) {
  return activities.reduce(
    (acc, item) => ({
      steps: acc.steps + Number(item.steps || 0),
      distance: acc.distance + Number(item.distance || 0),
      duration: acc.duration + Number(item.duration || 0),
      calories: acc.calories + Number(item.calories || 0),
    }),
    { steps: 0, distance: 0, duration: 0, calories: 0 }
  );
}

export function sayiFormatla(value = 0) {
  return Math.round(Number(value) || 0).toLocaleString('tr-TR');
}

export function haversineMesafe(a, b) {
  if (!a || !b) return 0;
  const toRad = value => (value * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(b.latitude - a.latitude);
  const dLon = toRad(b.longitude - a.longitude);

  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(a.latitude)) *
      Math.cos(toRad(b.latitude)) *
      Math.sin(dLon / 2) ** 2;

  return 2 * R * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h));
}