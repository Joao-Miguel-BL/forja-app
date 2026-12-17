import { DEFAULT_EXERCISES, getExerciseMeta } from '../data/exercises.js';
import { MUSCLE_LABELS, normalizeMuscleId } from '../data/muscles.js';
import { addDaysToDateKey, getActiveDaySet, toLocalDateKey } from './streak.js';

const MONTH_NAMES_PT = [
  'Janeiro',
  'Fevereiro',
  'Março',
  'Abril',
  'Maio',
  'Junho',
  'Julho',
  'Agosto',
  'Setembro',
  'Outubro',
  'Novembro',
  'Dezembro'
];

export function getMonthKeyLocal(dateInput) {
  if (typeof dateInput === 'string' && /^\d{4}-\d{2}/.test(dateInput)) {
    return dateInput.slice(0, 7);
  }
  return toLocalDateKey(dateInput).slice(0, 7);
}

export function formatMonthLabelPT(monthKey) {
  const [y, m] = String(monthKey || '').split('-').map(Number);
  if (!y || !m || m < 1 || m > 12) return monthKey;
  return `${MONTH_NAMES_PT[m - 1]} ${y}`;
}

export function getAvailableReportMonths(
  history = [],
  cardioHistory = [],
  waterLogs = {},
  referenceDate = new Date()
) {
  const keys = new Set([getMonthKeyLocal(referenceDate)]);

  (history || []).forEach((w) => {
    if (w?.finishedAt) keys.add(toLocalDateKey(w.finishedAt).slice(0, 7));
  });
  (cardioHistory || []).forEach((c) => {
    const dk = c?.dateKey || (c?.finishedAt ? toLocalDateKey(c.finishedAt) : null);
    if (dk && /^\d{4}-\d{2}/.test(dk)) keys.add(dk.slice(0, 7));
  });
  Object.keys(waterLogs || {}).forEach((dk) => {
    if (/^\d{4}-\d{2}/.test(dk) && (waterLogs[dk]?.ml || 0) > 0) {
      keys.add(dk.slice(0, 7));
    }
  });

  return [...keys]
    .sort((a, b) => b.localeCompare(a))
    .map((key) => ({ key, label: formatMonthLabelPT(key) }));
}

export function formatTonnageLabel(totalKg) {
  const kg = Math.round(Number(totalKg) || 0);
  if (kg >= 1000) {
    return `${(kg / 1000).toFixed(1).replace('.', ',')} t`;
  }
  return `${kg.toLocaleString('pt-BR')} kg`;
}

export function formatHoursLabel(durationSec) {
  const mins = Math.round((Number(durationSec) || 0) / 60);
  if (mins >= 60) {
    const h = Math.floor(mins / 60);
    const m = mins % 60;
    return m > 0 ? `${h}h ${m}m` : `${h}h`;
  }
  return `${mins}min`;
}

export function calculateMonthlyReport(
  monthKey,
  { history = [], cardioHistory = [], waterLogs = {}, prs = {}, allExercises = DEFAULT_EXERCISES }
) {
  const monthWorkouts = (history || []).filter(
    (w) => w?.finishedAt && toLocalDateKey(w.finishedAt).slice(0, 7) === monthKey
  );
  const monthCardio = (cardioHistory || []).filter((c) => {
    const dk = c?.dateKey || (c?.finishedAt ? toLocalDateKey(c.finishedAt) : null);
    return dk && dk.slice(0, 7) === monthKey;
  });

  let totalDurationSec = 0;
  let totalVolumeKg = 0;
  let totalSets = 0;
  let historyPrsSum = 0;
  const muscleTotals = {};

  monthWorkouts.forEach((w) => {
    totalDurationSec += Number(w.durationSec) || 0;
    totalVolumeKg += Number(w.totalVolume) || 0;
    totalSets += Number(w.totalSets) || 0;
    historyPrsSum += Number(w.newPrsCount) || 0;

    if (Array.isArray(w.exercises) && w.exercises.length > 0) {
      w.exercises.forEach((ex) => {
        const done = (ex.sets || []).filter((s) => s.completed).length;
        if (done === 0) return;
        const meta = getExerciseMeta(ex, allExercises);
        meta.primarios.forEach((mId) => {
          muscleTotals[mId] = (muscleTotals[mId] || 0) + done;
        });
      });
    } else if (w.muscleSets && typeof w.muscleSets === 'object') {
      Object.entries(w.muscleSets).forEach(([rawMId, count]) => {
        const mId = normalizeMuscleId(rawMId);
        muscleTotals[mId] = (muscleTotals[mId] || 0) + (Number(count) || 0);
      });
    }
  });

  const sortedMuscles = Object.entries(muscleTotals).sort((a, b) => b[1] - a[1]);
  const topMuscle =
    sortedMuscles.length > 0 && sortedMuscles[0][1] > 0
      ? {
          id: sortedMuscles[0][0],
          name: MUSCLE_LABELS[sortedMuscles[0][0]] || sortedMuscles[0][0],
          sets: sortedMuscles[0][1]
        }
      : null;

  const prsMapCount = Object.values(prs || {}).filter(
    (p) => p?.date && toLocalDateKey(p.date).slice(0, 7) === monthKey
  ).length;
  const prsCount = Math.max(historyPrsSum, prsMapCount);

  const totalCardioMin = monthCardio.reduce((sum, c) => sum + (Number(c.durationMin) || 0), 0);

  let totalWaterMl = 0;
  Object.entries(waterLogs || {}).forEach(([dk, entry]) => {
    if (dk.slice(0, 7) === monthKey) {
      totalWaterMl += Number(entry?.ml) || 0;
    }
  });
  const totalWaterLiters = Math.round(totalWaterMl / 100) / 10;

  const activeSetAll = getActiveDaySet(monthWorkouts, monthCardio);
  const monthActiveDays = [...activeSetAll].filter((dk) => dk.slice(0, 7) === monthKey).sort();

  let bestStreakInMonth = 0;
  let currRun = 0;
  let prevDk = null;
  monthActiveDays.forEach((dk) => {
    if (prevDk && addDaysToDateKey(prevDk, 1) === dk) {
      currRun += 1;
    } else {
      currRun = 1;
    }
    if (currRun > bestStreakInMonth) bestStreakInMonth = currRun;
    prevDk = dk;
  });

  return {
    monthKey,
    monthLabel: formatMonthLabelPT(monthKey),
    totalWorkouts: monthWorkouts.length,
    totalDurationSec,
    formattedHours: formatHoursLabel(totalDurationSec),
    totalSets,
    totalVolumeKg: Math.round(totalVolumeKg),
    formattedTonnage: formatTonnageLabel(totalVolumeKg),
    topMuscle,
    prsCount,
    totalCardioMin: Math.round(totalCardioMin),
    totalWaterLiters,
    activeDaysCount: monthActiveDays.length,
    bestStreakInMonth
  };
}
