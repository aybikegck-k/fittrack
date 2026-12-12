import { yerelTarih } from '../utils/calculations';

export const BADGES = [
  {
    id: 'first_activity',
    name: 'İlk Adım',
    description: 'İlk aktiviteni kaydet.',
    icon: 'footsteps-outline',
  },
  {
    id: 'daily_goal',
    name: 'Hedef Avcısı',
    description: 'Günlük hedefe ulaş.',
    icon: 'flag-outline',
  },
  {
    id: 'distance_5km',
    name: 'Kaşif',
    description: 'Toplam 5 km.',
    icon: 'map-outline',
  },
  {
    id: 'streak_3',
    name: 'İstikrar',
    description: '3 gün üst üste.',
    icon: 'calendar-outline',
  },
  {
    id: 'streak_7',
    name: 'Aktif Hafta',
    description: '7 gün üst üste.',
    icon: 'flame-outline',
  },
  {
    id: 'marathon',
    name: 'Maraton Yolcusu',
    description: '42,195 km.',
    icon: 'trophy-outline',
  },
];

function enUzunSeri(activities) {
  const days = [...new Set(activities.map(a => a.date).filter(Boolean))].sort();
  if (days.length === 0) return 0;

  let maxStreak = 1;
  let current = 1;

  for (let i = 1; i < days.length; i++) {
    const prev = new Date(`${days[i - 1]}T12:00:00`);
    const curr = new Date(`${days[i]}T12:00:00`);
    const diffDays = Math.round((curr - prev) / 86400000);
    if (diffDays === 1) {
      current += 1;
      maxStreak = Math.max(maxStreak, current);
    } else if (diffDays > 1) {
      current = 1;
    }
  }
  return maxStreak;
}

export function kazanilabilirRozetler(activities = []) {
  const earned = [];
  if (activities.length >= 1) {
    earned.push(BADGES[0]); // first_activity
  }

  const dailyTotals = {};
  const dailyGoals = {};
  for (const act of activities) {
    const d = act.date || yerelTarih();
    dailyTotals[d] = (dailyTotals[d] || 0) + Number(act.steps || 0);
    dailyGoals[d] = Number(act.goalAtSave || 8000);
  }
  const goalReached = Object.keys(dailyTotals).some(
    d => dailyTotals[d] >= dailyGoals[d]
  );
  if (goalReached) {
    earned.push(BADGES[1]); // daily_goal
  }

  const totalDistance = activities.reduce(
    (sum, a) => sum + Number(a.distance || 0),
    0
  );
  if (totalDistance >= 5) {
    earned.push(BADGES[2]); // distance_5km
  }

  const streak = enUzunSeri(activities);
  if (streak >= 3) {
    earned.push(BADGES[3]); // streak_3
  }
  if (streak >= 7) {
    earned.push(BADGES[4]); // streak_7
  }

  if (totalDistance >= 42.195) {
    earned.push(BADGES[5]); // marathon
  }

  return earned;
}