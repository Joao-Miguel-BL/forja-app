import { DEFAULT_EXERCISES, getExerciseMeta } from '../data/exercises';
import { RANKS, TROPHY_DEFINITIONS } from '../data/gamification';
import { MUSCLE_GROUPS, MUSCLE_LABELS, WEEKDAYS, normalizeMuscleId } from '../data/muscles';

export function playTimerBeep() {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const now = ctx.currentTime;

    const pulses = [
      { delay: 0, freq: 784, dur: 0.12 },
      { delay: 0.15, freq: 988, dur: 0.12 },
      { delay: 0.3, freq: 1175, dur: 0.2 }
    ];

    pulses.forEach(({ delay, freq, dur }) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now + delay);
      gain.gain.setValueAtTime(0.001, now + delay);
      gain.gain.exponentialRampToValueAtTime(0.16, now + delay + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, now + delay + dur);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + delay);
      osc.stop(now + delay + dur + 0.02);
    });

    setTimeout(() => {
      try {
        ctx.close?.();
      } catch {
        // ignore
      }
    }, 800);
  } catch {
    // Silencioso caso o navegador bloqueie áudio sem interação
  }
}

export function triggerRestVibration() {
  try {
    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      navigator.vibrate([150, 80, 150]);
    }
  } catch {
    // Silencioso em dispositivos sem suporte a vibração
  }
}

export function getTodayKey() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getDateKeyFromIso(iso) {
  const dt = new Date(iso);
  const y = dt.getFullYear();
  const m = String(dt.getMonth() + 1).padStart(2, '0');
  const d = String(dt.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getTodayWeekdayId() {
  const jsDay = new Date().getDay();
  return WEEKDAYS.find((w) => w.jsDay === jsDay)?.id || 'seg';
}

export function getLevelInfo(xp) {
  let level = 1;
  let remaining = xp;
  let needed = 500;
  while (remaining >= needed) {
    remaining -= needed;
    level += 1;
    needed = 500 + (level - 1) * 150;
  }
  const rank = [...RANKS].reverse().find((r) => level >= r.minLevel) || RANKS[0];
  return {
    level,
    currentLevelXp: remaining,
    nextLevelXp: needed,
    progressPct: Math.min(100, Math.round((remaining / needed) * 100)),
    rank
  };
}

export function getWeekKey(dateInput) {
  const d = new Date(dateInput);
  const day = d.getDay();
  const diff = d.getDate() - day + (day === 0 ? -6 : 1);
  const monday = new Date(d.getFullYear(), d.getMonth(), diff);
  const y = monday.getFullYear();
  const m = String(monday.getMonth() + 1).padStart(2, '0');
  const dd = String(monday.getDate()).padStart(2, '0');
  return `${y}-${m}-${dd}`;
}

export function daysAgo(isoDate) {
  if (!isoDate) return null;
  const diffMs = Date.now() - new Date(isoDate).getTime();
  return Math.max(0, Math.floor(diffMs / (1000 * 60 * 60 * 24)));
}

export function formatDuration(seconds) {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  if (mins >= 60) {
    const h = Math.floor(mins / 60);
    const m = mins % 60;
    return `${h}h ${m}min`;
  }
  return `${mins}min ${secs < 10 ? '0' : ''}${secs}s`;
}

export function formatClock(seconds) {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins < 10 ? '0' : ''}${mins}:${secs < 10 ? '0' : ''}${secs}`;
}

export function formatDateBR(isoDate) {
  return new Date(isoDate).toLocaleDateString('pt-BR', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
}

export function formatShortDateBR(isoDate) {
  return new Date(isoDate).toLocaleDateString('pt-BR', {
    day: '2-digit',
    month: '2-digit'
  });
}

export function calculateWaterStreak(waterLogs = {}, defaultGoal = 3000) {
  let streak = 0;
  const cursor = new Date();
  for (let i = 0; i < 90; i++) {
    const y = cursor.getFullYear();
    const m = String(cursor.getMonth() + 1).padStart(2, '0');
    const d = String(cursor.getDate()).padStart(2, '0');
    const key = `${y}-${m}-${d}`;
    const log = waterLogs[key];
    if (log && (log.ml || 0) >= (log.goal || defaultGoal)) {
      streak += 1;
    } else if (i > 0) {
      break;
    }
    cursor.setDate(cursor.getDate() - 1);
  }
  return streak;
}

export function calculateWeeklyStats(history = [], weeklyGoalRaw = 4) {
  const weeklyGoal = Math.min(7, Math.max(2, Number(weeklyGoalRaw) || 4));
  const countsByWeek = {};
  history.forEach((w) => {
    const wk = getWeekKey(w.finishedAt);
    countsByWeek[wk] = (countsByWeek[wk] || 0) + 1;
  });

  const currentWk = getWeekKey(new Date());
  const thisWeekCount = countsByWeek[currentWk] || 0;
  const weeklyPct = Math.min(100, Math.round((thisWeekCount / weeklyGoal) * 100));
  const hitThisWeek = thisWeekCount >= weeklyGoal;

  const weeksHitCount = Object.values(countsByWeek).filter((c) => c >= weeklyGoal).length;

  let streakWeeks = 0;
  const cursor = new Date();
  for (let i = 0; i < 52; i++) {
    const wk = getWeekKey(cursor);
    const count = countsByWeek[wk] || 0;
    if (count >= weeklyGoal) {
      streakWeeks += 1;
    } else if (i > 0) {
      break;
    }
    cursor.setDate(cursor.getDate() - 7);
  }

  return {
    thisWeekCount,
    weeklyGoal,
    weeklyPct,
    hitThisWeek,
    weeksHitCount,
    streakWeeks
  };
}

export function evaluateTrophies(
  history,
  cardioHistory,
  waterLogs,
  prCountTotal,
  profile,
  routineSplits = []
) {
  const totalWorkouts = history.length;
  const hasFullGoalWorkout = history.some((w) => w.allGoalsMet);

  const activeSplitIds = new Set((routineSplits || []).map((s) => s.id));
  const cycleTarget = Math.max(1, activeSplitIds.size || 4);
  const completedInRoutine =
    activeSplitIds.size > 0
      ? new Set(history.filter((w) => activeSplitIds.has(w.splitId)).map((w) => w.splitId)).size
      : new Set(history.map((w) => w.splitId)).size;

  const maxVolume = history.reduce((m, w) => Math.max(m, w.totalVolume || 0), 0);
  const weekly = calculateWeeklyStats(history, profile?.weeklyGoal || 4);

  // Cardio stats
  const totalCardioSessions = cardioHistory.length;
  const totalCardioMin = cardioHistory.reduce((sum, c) => sum + (c.durationMin || 0), 0);
  const cardioMinByDay = {};
  cardioHistory.forEach((c) => {
    const dk = c.dateKey || getDateKeyFromIso(c.finishedAt);
    cardioMinByDay[dk] = (cardioMinByDay[dk] || 0) + (c.durationMin || 0);
  });
  const cardioGoalMin = profile?.cardioGoalMin || 25;
  const cardioGoalDays = Object.values(cardioMinByDay).filter((m) => m >= cardioGoalMin).length;

  // Water stats
  const waterGoalDaysList = Object.entries(waterLogs || {})
    .filter(([, entry]) => (entry?.ml || 0) >= (entry?.goal || profile?.waterGoalMl || 3000))
    .map(([dk]) => dk);
  const waterGoalDays = waterGoalDaysList.length;

  // Equilíbrio total: mesmo dia com musculação + cardio meta + água meta
  const workoutDays = new Set(history.map((w) => getDateKeyFromIso(w.finishedAt)));
  const waterGoalDaySet = new Set(waterGoalDaysList);
  let hasEquilibrioTotal = false;
  workoutDays.forEach((dk) => {
    if ((cardioMinByDay[dk] || 0) >= cardioGoalMin && waterGoalDaySet.has(dk)) {
      hasEquilibrioTotal = true;
    }
  });

  const dynamicTargets = {
    ciclo_completo: cycleTarget
  };

  const progressMap = {
    primeiro_passo: Math.min(1, totalWorkouts),
    foco_total: hasFullGoalWorkout ? 1 : 0,
    meta_semanal: Math.min(1, weekly.weeksHitCount),
    ciclo_completo: Math.min(cycleTarget, completedInRoutine),
    quebra_limite: Math.min(5, prCountTotal),
    maquina_toneladas: Math.min(10000, Math.round(maxVolume)),
    ofensiva_ferro: Math.min(4, weekly.streakWeeks),
    primeiro_folego: Math.min(1, totalCardioSessions),
    cardio_em_dia: Math.min(5, cardioGoalDays),
    coracao_de_aco: Math.min(300, Math.round(totalCardioMin)),
    hidratacao_completa: Math.min(1, waterGoalDays),
    fonte_inesgotavel: Math.min(7, waterGoalDays),
    equilibrio_total: hasEquilibrioTotal ? 1 : 0
  };

  const unlocked = [];
  TROPHY_DEFINITIONS.forEach((t) => {
    if (t.id === 'platina_forja') return;
    const target = dynamicTargets[t.id] ?? t.target;
    if ((progressMap[t.id] || 0) >= target) {
      unlocked.push(t.id);
    }
  });

  const nonPlatinumTotal = TROPHY_DEFINITIONS.length - 1;
  dynamicTargets.platina_forja = nonPlatinumTotal;
  progressMap.platina_forja = unlocked.length;
  if (unlocked.length >= nonPlatinumTotal) {
    unlocked.push('platina_forja');
  }

  return { progressMap, unlocked, dynamicTargets };
}

export function calculateEpley1RM(weight, reps) {
  const w = Number(weight) || 0;
  const r = Number(reps) || 0;
  if (w <= 0) return 0;
  if (r <= 1) return Math.round(w * 10) / 10;
  return Math.round(w * (1 + r / 30) * 10) / 10;
}

export function parseDefaultRepFromRange(repRange) {
  if (!repRange || typeof repRange !== 'string') return '';
  const matches = repRange.match(/\d+/g);
  if (!matches || matches.length === 0) return '';
  return String(parseInt(matches[0], 10));
}

export function calculateWeeklyMuscleVolume(
  history = [],
  allExercises = DEFAULT_EXERCISES,
  referenceDate = new Date()
) {
  const targetWeekKey = getWeekKey(referenceDate);
  const byMuscleMap = new Map(
    MUSCLE_GROUPS.map((m) => [
      m.id,
      {
        id: m.id,
        name: m.name,
        shortName: m.shortName,
        size: m.size,
        region: m.region,
        defaultTarget: m.defaultTarget,
        total: 0,
        composto: 0,
        isolado: 0,
        exerciseMap: new Map()
      }
    ])
  );

  let workoutsCount = 0;
  let totalPhysicalSets = 0;

  (history || []).forEach((w) => {
    if (!w?.finishedAt || getWeekKey(w.finishedAt) !== targetWeekKey) return;
    workoutsCount += 1;

    if (Array.isArray(w.exercises) && w.exercises.length > 0) {
      w.exercises.forEach((ex) => {
        const doneSets = (ex.sets || []).filter((s) => s.completed).length;
        if (doneSets === 0) return;
        totalPhysicalSets += doneSets;
        const meta = getExerciseMeta(ex, allExercises);
        meta.primarios.forEach((mId) => {
          const entry = byMuscleMap.get(mId);
          if (!entry) return;
          entry.total += doneSets;
          if (meta.tipo === 'composto') {
            entry.composto += doneSets;
          } else {
            entry.isolado += doneSets;
          }
          const exKey = ex.exerciseId || ex.name;
          const prevEx = entry.exerciseMap.get(exKey) || {
            id: exKey,
            name: ex.name || 'Exercício',
            sets: 0
          };
          prevEx.sets += doneSets;
          entry.exerciseMap.set(exKey, prevEx);
        });
      });
    } else if (w.muscleSets && typeof w.muscleSets === 'object') {
      // Fallback para registros legados sem array detalhado de exercícios
      Object.entries(w.muscleSets).forEach(([rawMId, count]) => {
        const mId = normalizeMuscleId(rawMId);
        const entry = byMuscleMap.get(mId);
        const n = Number(count) || 0;
        if (entry && n > 0) {
          entry.total += n;
          entry.isolado += n;
          totalPhysicalSets += n;
        }
      });
    }
  });

  const byMuscle = [...byMuscleMap.values()].map((entry) => {
    const exercises = [...entry.exerciseMap.values()].sort((a, b) => b.sets - a.sets);
    return {
      id: entry.id,
      name: entry.name,
      shortName: entry.shortName,
      size: entry.size,
      region: entry.region,
      defaultTarget: entry.defaultTarget,
      total: entry.total,
      composto: entry.composto,
      isolado: entry.isolado,
      exercises
    };
  });

  return {
    weekKey: targetWeekKey,
    workoutsCount,
    totalPhysicalSets,
    byMuscle
  };
}

export function getRecentExercisesForMuscle(
  history = [],
  muscleId,
  allExercises = DEFAULT_EXERCISES,
  limit = 4
) {
  if (!muscleId) return [];
  const normTarget = normalizeMuscleId(muscleId);
  const sortedDesc = [...(history || [])].sort(
    (a, b) => new Date(b.finishedAt) - new Date(a.finishedAt)
  );
  const seen = new Map();

  for (const w of sortedDesc) {
    for (const ex of w.exercises || []) {
      const doneSets = (ex.sets || []).filter((s) => s.completed).length;
      if (doneSets === 0) continue;
      const meta = getExerciseMeta(ex, allExercises);
      if (!meta.primarios.includes(normTarget)) continue;
      const key = ex.exerciseId || ex.name;
      if (!seen.has(key)) {
        seen.set(key, {
          id: key,
          name: ex.name,
          sets: doneSets,
          date: w.finishedAt
        });
      }
      if (seen.size >= limit) {
        return [...seen.values()];
      }
    }
  }
  return [...seen.values()];
}

export function getRecordedExercises(history = [], allExercises = []) {
  const map = new Map();
  const libMap = new Map(allExercises.map((e) => [e.id, e]));

  [...history]
    .sort((a, b) => new Date(a.finishedAt) - new Date(b.finishedAt))
    .forEach((w) => {
      (w.exercises || []).forEach((ex) => {
        const doneSets = (ex.sets || []).filter((s) => s.completed);
        if (doneSets.length === 0) return;
        const lib = libMap.get(ex.exerciseId);
        const meta = getExerciseMeta(lib || ex, allExercises);
        const muscle = meta.muscle;
        const maxW = doneSets.reduce((m, s) => Math.max(m, parseFloat(s.weight) || 0), 0);
        const prev = map.get(ex.exerciseId);
        map.set(ex.exerciseId, {
          id: ex.exerciseId,
          name: lib?.name || ex.name,
          muscle,
          primarios: meta.primarios,
          muscleLabel: meta.primarios.map((id) => MUSCLE_LABELS[id] || id).join(' + '),
          sessionsCount: (prev?.sessionsCount || 0) + 1,
          bestWeight: Math.max(prev?.bestWeight || 0, maxW)
        });
      });
    });

  return [...map.values()].sort((a, b) => b.sessionsCount - a.sessionsCount);
}

export function getExerciseEvolution(history = [], exerciseId, prs = {}) {
  if (!exerciseId) {
    return {
      sessions: [],
      summary: {
        currentPR: 0,
        best1RM: 0,
        firstMaxWeight: 0,
        lastMaxWeight: 0,
        pctChange: null,
        sessionsCount: 0
      }
    };
  }

  const sessions = [];
  const sortedAsc = [...history].sort((a, b) => new Date(a.finishedAt) - new Date(b.finishedAt));

  sortedAsc.forEach((w) => {
    const matchingExercises = (w.exercises || []).filter((ex) => ex.exerciseId === exerciseId);
    if (matchingExercises.length === 0) return;

    let maxWeight = 0;
    let repsAtMax = 0;
    let best1RM = 0;
    let totalVolume = 0;
    let setsCount = 0;

    matchingExercises.forEach((ex) => {
      const doneSets = (ex.sets || []).filter((s) => s.completed);
      doneSets.forEach((s) => {
        const weight = parseFloat(s.weight) || 0;
        const reps = parseInt(s.reps, 10) || 0;
        setsCount += 1;
        totalVolume += weight * reps;
        const est = calculateEpley1RM(weight, reps);
        if (est > best1RM) best1RM = est;
        if (weight > maxWeight || (weight === maxWeight && reps > repsAtMax)) {
          maxWeight = weight;
          repsAtMax = reps;
        }
      });
    });

    if (setsCount > 0) {
      sessions.push({
        workoutId: w.id,
        date: w.finishedAt,
        shortDate: formatShortDateBR(w.finishedAt),
        maxWeight: Math.round(maxWeight * 10) / 10,
        repsAtMax,
        estimated1RM: Math.round(best1RM * 10) / 10,
        totalVolume: Math.round(totalVolume),
        setsCount
      });
    }
  });

  const firstMaxWeight = sessions.length > 0 ? sessions[0].maxWeight : 0;
  const lastMaxWeight = sessions.length > 0 ? sessions[sessions.length - 1].maxWeight : 0;
  const maxHistoricalWeight = sessions.reduce((m, s) => Math.max(m, s.maxWeight), 0);
  const currentPR = Math.max(prs[exerciseId]?.weight || 0, maxHistoricalWeight);
  const best1RM = sessions.reduce((m, s) => Math.max(m, s.estimated1RM), 0);
  const pctChange =
    sessions.length >= 2 && firstMaxWeight > 0
      ? Math.round(((lastMaxWeight - firstMaxWeight) / firstMaxWeight) * 1000) / 10
      : null;

  return {
    sessions,
    summary: {
      currentPR,
      best1RM,
      firstMaxWeight,
      lastMaxWeight,
      pctChange,
      sessionsCount: sessions.length
    }
  };
}

export function parseRepRangeCeiling(repRange) {
  if (!repRange || typeof repRange !== 'string') return null;
  if (/s\b|seg/i.test(repRange)) return null;
  const nums = repRange.match(/\d+/g);
  if (!nums || nums.length === 0) return null;
  const parsed = nums.map((n) => parseInt(n, 10)).filter((n) => n > 0 && n <= 100);
  if (parsed.length === 0) return null;
  return Math.max(...parsed);
}

export function suggestWeightIncrement(lastWeight) {
  const w = Number(lastWeight) || 0;
  const increment = w < 15 ? 1 : w < 50 ? 2 : 2.5;
  const formatted = Number.isInteger(increment)
    ? String(increment)
    : increment.toFixed(1).replace('.', ',');
  return {
    increment,
    incrementLabel: `+${formatted}kg`
  };
}

export function evaluateProgressionAlert(exercise, history = []) {
  if (!exercise?.exerciseId || !Array.isArray(history) || history.length === 0) {
    return null;
  }

  const sortedDesc = [...history].sort(
    (a, b) => new Date(b.finishedAt) - new Date(a.finishedAt)
  );

  const sessions = [];
  for (const w of sortedDesc) {
    const matches = (w.exercises || []).filter((e) => e.exerciseId === exercise.exerciseId);
    if (matches.length === 0) continue;
    const doneSets = matches.flatMap((m) =>
      (m.sets || [])
        .filter((s) => s.completed)
        .map((s) => ({
          weight: parseFloat(s.weight) || 0,
          reps: parseInt(s.reps, 10) || 0
        }))
        .filter((s) => s.reps > 0)
    );
    if (doneSets.length > 0) {
      sessions.push(doneSets);
    }
    if (sessions.length >= 2) break;
  }

  if (sessions.length === 0) return null;

  const ceil = parseRepRangeCeiling(exercise.repRange);
  const latest = sessions[0];
  const latestMinW = Math.min(...latest.map((s) => s.weight));
  const latestMaxW = Math.max(...latest.map((s) => s.weight));

  if (latestMinW <= 0) return null;

  if (ceil !== null) {
    const plannedCount = Math.max(1, exercise.sets?.length || 1);
    const hitCount = latest.length >= plannedCount;
    const hitCeilingAll = latest.every((s) => s.reps >= ceil);
    const heldOrIncreasedInside = latest.every((s) => s.weight >= latest[0].weight);
    const heldOrIncreasedVsPrev =
      sessions.length < 2 ||
      latestMaxW >= Math.max(...sessions[1].map((s) => s.weight));

    if (hitCount && hitCeilingAll && heldOrIncreasedInside && heldOrIncreasedVsPrev) {
      const { increment, incrementLabel } = suggestWeightIncrement(latestMaxW);
      return {
        ready: true,
        lastWeight: latestMaxW,
        increment,
        incrementLabel
      };
    }
    return null;
  }

  // Sem faixa definida: >= 12 reps em todas as séries válidas nas últimas 2 sessões seguidas com a mesma carga
  if (sessions.length < 2) return null;
  const prev = sessions[1];
  const prevMinW = Math.min(...prev.map((s) => s.weight));
  const prevMaxW = Math.max(...prev.map((s) => s.weight));
  const latestAll12 = latest.every((s) => s.reps >= 12 && s.weight > 0);
  const prevAll12 = prev.every((s) => s.reps >= 12 && s.weight > 0);
  const sameLoad =
    prevMinW > 0 &&
    Math.abs(latestMaxW - prevMaxW) <= 0.5 &&
    Math.abs(latestMinW - prevMinW) <= 0.5;

  if (latestAll12 && prevAll12 && sameLoad) {
    const { increment, incrementLabel } = suggestWeightIncrement(latestMaxW);
    return {
      ready: true,
      lastWeight: latestMaxW,
      increment,
      incrementLabel
    };
  }

  return null;
}
