import { DEFAULT_EXERCISES, getExerciseMeta } from './exercises.js';
import { MUSCLE_LABELS } from './muscles.js';
import { calculateSplitMuscleSummary } from './routines.js';
import { toLocalDateKey } from '../utils/streak.js';

// ============================================================================
// SISTEMA DE CONQUISTAS PROGRESSIVAS E INFINITAS (5 TIERS + PRESTÍGIO ∞)
// ============================================================================

export const MASTERY_TIERS = [
  {
    level: 0,
    name: 'Não Forjada',
    shortName: 'Nível 0',
    metalHex: '#3f3f46',
    borderHex: '#27272a',
    innerHex: '#09090b',
    accentHex: '#71717a',
    textClass: 'text-zinc-500',
    barClass: 'bg-zinc-600'
  },
  {
    level: 1,
    name: 'Ferro',
    shortName: 'Ferro',
    metalHex: '#52525b',
    borderHex: '#71717a',
    innerHex: '#18181b',
    accentHex: '#a1a1aa',
    textClass: 'text-zinc-300',
    barClass: 'bg-zinc-400'
  },
  {
    level: 2,
    name: 'Bronze',
    shortName: 'Bronze',
    metalHex: '#b45309',
    borderHex: '#d97706',
    innerHex: '#1c1208',
    accentHex: '#f59e0b',
    textClass: 'text-amber-400',
    barClass: 'bg-amber-600'
  },
  {
    level: 3,
    name: 'Aço',
    shortName: 'Aço',
    metalHex: '#cbd5e1',
    borderHex: '#e2e8f0',
    innerHex: '#18202c',
    accentHex: '#f8fafc',
    textClass: 'text-slate-200',
    barClass: 'bg-slate-300'
  },
  {
    level: 4,
    name: 'Ouro Forjado',
    shortName: 'Ouro Forjado',
    metalHex: '#eab308',
    borderHex: '#facc15',
    innerHex: '#1c1705',
    accentHex: '#fef08a',
    textClass: 'text-yellow-400',
    barClass: 'bg-yellow-400'
  },
  {
    level: 5,
    name: 'Obsidiana & Brasa',
    shortName: 'Obsidiana',
    metalHex: '#f97316',
    borderHex: '#fb923c',
    innerHex: '#09090b',
    accentHex: '#fdba74',
    textClass: 'text-orange-400',
    barClass: 'bg-gradient-to-r from-orange-600 to-amber-400'
  }
];

export function getTierMeta(level) {
  if (level <= 0) return MASTERY_TIERS[0];
  if (level <= 5) return MASTERY_TIERS[level];
  const prestigeRank = level - 5;
  return {
    level,
    name: `Prestígio Nv. ${prestigeRank}`,
    shortName: `Prestígio ${prestigeRank}`,
    metalHex: '#f97316',
    borderHex: '#facc15',
    innerHex: '#09090b',
    accentHex: '#fde047',
    textClass: 'text-orange-300',
    barClass: 'bg-gradient-to-r from-orange-500 via-amber-400 to-yellow-300'
  };
}

export function getMilestoneXp(level) {
  if (level <= 0) return 0;
  if (level === 1) return 50;
  if (level === 2) return 100;
  if (level === 3) return 200;
  if (level === 4) return 350;
  if (level === 5) return 500;
  return 500 + (level - 5) * 100;
}

export function getAchievementXpDelta(prevLevel = 0, nextLevel = 0) {
  if (nextLevel <= prevLevel) return 0;
  let total = 0;
  for (let l = prevLevel + 1; l <= nextLevel; l += 1) {
    total += getMilestoneXp(l);
  }
  return total;
}

export function evaluateProgression(valueRaw, milestones, prestigeStep, roundUnit = 1) {
  const value = Math.max(0, Number(valueRaw) || 0);
  const safeUnit = Math.max(1, Number(roundUnit) || 1);
  let level = 0;
  let currentFloor = 0;
  let nextTarget = milestones[0];

  if (value < milestones[0]) {
    level = 0;
    currentFloor = 0;
    nextTarget = milestones[0];
  } else if (value < milestones[4]) {
    for (let i = 0; i < 4; i += 1) {
      if (value >= milestones[i]) {
        level = i + 1;
        currentFloor = milestones[i];
        nextTarget = milestones[i + 1];
      }
    }
  } else {
    level = 5;
    currentFloor = milestones[4];
    let pLevel = 6;
    let guard = 0;
    while (guard < 500) {
      guard += 1;
      const stepRaw = prestigeStep * (1 + (pLevel - 6) * 0.25);
      const step = Math.max(safeUnit, Math.round(stepRaw / safeUnit) * safeUnit);
      const candidate = currentFloor + step;
      if (value >= candidate) {
        level = pLevel;
        currentFloor = candidate;
        pLevel += 1;
      } else {
        nextTarget = candidate;
        break;
      }
    }
  }

  const remaining = Math.max(0, nextTarget - value);
  const span = Math.max(1, nextTarget - currentFloor);
  const pct = Math.min(100, Math.max(0, Math.round(((value - currentFloor) / span) * 100)));

  return {
    value,
    level,
    isPrestige: level >= 6,
    prestigeLevel: level >= 6 ? level - 5 : 0,
    currentFloor,
    nextTarget,
    remaining,
    pct,
    nextXp: getMilestoneXp(level + 1),
    tierMeta: getTierMeta(level)
  };
}

const GOAL_TRACK_LABELS = {
  massa: 'Ganhar Massa',
  emagrecer: 'Perder Peso',
  saude: 'Saúde'
};

function computeMetricsSnapshot({
  history = [],
  cardioHistory = [],
  waterLogs = {},
  prs = {},
  prBreakCount = 0,
  exerciseNotes = {},
  profile = {},
  allExercises = DEFAULT_EXERCISES,
  streakInfo
}) {
  let totalVolumeKg = 0;
  let totalSetsCompleted = 0;
  let compoundSetsCompleted = 0;
  let totalDurationSec = 0;
  const muscleSetsTotals = {};
  const workoutDays = new Set();

  (history || []).forEach((w) => {
    if (w?.finishedAt) workoutDays.add(toLocalDateKey(w.finishedAt));
    totalVolumeKg += Number(w?.totalVolume) || 0;
    totalDurationSec += Number(w?.durationSec) || 0;

    if (Array.isArray(w?.exercises) && w.exercises.length > 0) {
      w.exercises.forEach((ex) => {
        const done = (ex.sets || []).filter((s) => s.completed).length;
        if (done === 0) return;
        totalSetsCompleted += done;
        const meta = getExerciseMeta(ex, allExercises);
        if (meta.tipo === 'composto') {
          compoundSetsCompleted += done;
        }
        meta.primarios.forEach((mId) => {
          muscleSetsTotals[mId] = (muscleSetsTotals[mId] || 0) + done;
        });
      });
    } else if (w?.muscleSets && typeof w.muscleSets === 'object') {
      totalSetsCompleted += Number(w?.totalSets) || 0;
      Object.entries(w.muscleSets).forEach(([mId, count]) => {
        muscleSetsTotals[mId] = (muscleSetsTotals[mId] || 0) + (Number(count) || 0);
      });
    }
  });

  const totalHoursTrained = Math.floor(totalDurationSec / 3600);
  const totalPrCount = Math.max(Number(prBreakCount) || 0, Object.keys(prs || {}).length);

  // Cardio
  const totalCardioSessions = (cardioHistory || []).length;
  let totalCardioMin = 0;
  const cardioMinByDay = {};
  (cardioHistory || []).forEach((c) => {
    const mins = Number(c?.durationMin) || 0;
    totalCardioMin += mins;
    const dk =
      c?.dateKey && /^\d{4}-\d{2}-\d{2}$/.test(c.dateKey)
        ? c.dateKey
        : c?.finishedAt
          ? toLocalDateKey(c.finishedAt)
          : null;
    if (dk) cardioMinByDay[dk] = (cardioMinByDay[dk] || 0) + mins;
  });
  const cardioGoalMin = Number(profile?.cardioGoalMin) || 25;
  const cardioDaysAny = new Set(Object.keys(cardioMinByDay));

  // Água
  const defaultWaterGoal = Number(profile?.waterGoalMl) || 3000;
  const waterGoalDaySet = new Set();
  let totalWaterMl = 0;
  Object.entries(waterLogs || {}).forEach(([dk, entry]) => {
    const ml = Number(entry?.ml) || 0;
    totalWaterMl += ml;
    if (ml >= (Number(entry?.goal) || defaultWaterGoal)) {
      waterGoalDaySet.add(dk);
    }
  });
  const waterGoalDays = waterGoalDaySet.size;
  const totalWaterLiters = Math.floor(totalWaterMl / 1000);

  // Combinações por dia
  let comboWorkoutAndCardioDays = 0;
  let triadDays = 0;
  workoutDays.forEach((dk) => {
    const hasCardioToday = cardioDaysAny.has(dk) && (cardioMinByDay[dk] || 0) > 0;
    if (hasCardioToday) comboWorkoutAndCardioDays += 1;
    if ((cardioMinByDay[dk] || 0) >= cardioGoalMin && waterGoalDaySet.has(dk)) {
      triadDays += 1;
    }
  });

  const notesCount = Object.values(exerciseNotes || {}).filter((v) => String(v || '').trim().length > 0).length;

  return {
    totalWorkouts: (history || []).length,
    totalVolumeKg: Math.round(totalVolumeKg),
    totalPrCount,
    compoundSetsCompleted,
    totalSetsCompleted,
    totalCardioMin: Math.round(totalCardioMin),
    totalCardioSessions,
    comboWorkoutAndCardioDays,
    waterGoalDays,
    triadDays,
    bestStreak: streakInfo?.bestStreak || 0,
    totalWeeksHit: streakInfo?.totalWeeksHit || 0,
    totalBonusDays: streakInfo?.totalBonusDays || 0,
    totalHoursTrained,
    totalWaterLiters,
    notesCount,
    muscleSetsTotals
  };
}

function buildTrackCatalog(goal, m) {
  if (goal === 'emagrecer') {
    return [
      {
        id: 'trilha_motor_aerobico',
        section: 'trilha',
        name: 'Motor Aeróbico',
        description: 'Minutos acumulados em sessões de cardio.',
        unit: 'min',
        shape: 'hexagon',
        icon: 'pulse',
        value: m.totalCardioMin,
        milestones: [30, 120, 400, 1000, 2500],
        prestigeStep: 750,
        roundUnit: 50
      },
      {
        id: 'trilha_folego_continuo',
        section: 'trilha',
        name: 'Fôlego Contínuo',
        description: 'Total de sessões de cardio registradas.',
        unit: 'sessões',
        shape: 'diamond',
        icon: 'wind',
        value: m.totalCardioSessions,
        milestones: [1, 5, 15, 40, 100],
        prestigeStep: 30,
        roundUnit: 5
      },
      {
        id: 'trilha_combo_completo',
        section: 'trilha',
        name: 'Combo Completo',
        description: 'Dias com Musculação + Cardio no mesmo dia.',
        unit: 'dias',
        shape: 'octagon',
        icon: 'combo',
        value: m.comboWorkoutAndCardioDays,
        milestones: [1, 5, 15, 35, 80],
        prestigeStep: 25,
        roundUnit: 5
      },
      {
        id: 'trilha_hidratacao_precisa',
        section: 'trilha',
        name: 'Hidratação Precisa',
        description: 'Dias batendo 100% da meta diária de água.',
        unit: 'dias',
        shape: 'prism',
        icon: 'droplet',
        value: m.waterGoalDays,
        milestones: [1, 7, 21, 60, 150],
        prestigeStep: 40,
        roundUnit: 5
      }
    ];
  }

  if (goal === 'saude') {
    return [
      {
        id: 'trilha_triade_perfeita',
        section: 'trilha',
        name: 'Tríade Perfeita',
        description: 'Dias com Treino + Cardio + Meta de Água no mesmo dia.',
        unit: 'dias',
        shape: 'octagon',
        icon: 'triad',
        value: m.triadDays,
        milestones: [1, 5, 15, 40, 100],
        prestigeStep: 25,
        roundUnit: 5
      },
      {
        id: 'trilha_ritmo_saudavel',
        section: 'trilha',
        name: 'Ritmo Saudável',
        description: 'Total de treinos de musculação concluídos.',
        unit: 'treinos',
        shape: 'shield',
        icon: 'check',
        value: m.totalWorkouts,
        milestones: [1, 5, 15, 40, 100],
        prestigeStep: 25,
        roundUnit: 5
      },
      {
        id: 'trilha_cardio_em_dia',
        section: 'trilha',
        name: 'Cardio em Dia',
        description: 'Minutos totais de cardio acumulados.',
        unit: 'min',
        shape: 'hexagon',
        icon: 'pulse',
        value: m.totalCardioMin,
        milestones: [30, 120, 360, 900, 2000],
        prestigeStep: 500,
        roundUnit: 50
      },
      {
        id: 'trilha_corpo_hidratado',
        section: 'trilha',
        name: 'Corpo Hidratado',
        description: 'Dias atingindo a meta de hidratação.',
        unit: 'dias',
        shape: 'prism',
        icon: 'droplet',
        value: m.waterGoalDays,
        milestones: [1, 7, 21, 60, 150],
        prestigeStep: 40,
        roundUnit: 5
      }
    ];
  }

  // Padrão: Ganhar Massa
  return [
    {
      id: 'trilha_forca_bruta',
      section: 'trilha',
      name: 'Força Bruta',
      description: 'Tonelagem total levantada na Forja.',
      unit: 'kg',
      shape: 'shield',
      icon: 'anvil',
      value: m.totalVolumeKg,
      milestones: [2000, 10000, 50000, 200000, 500000],
      prestigeStep: 150000,
      roundUnit: 10000
    },
    {
      id: 'trilha_quebra_limites',
      section: 'trilha',
      name: 'Quebra de Limites',
      description: 'Recordes pessoais (PRs) de carga batidos.',
      unit: 'PRs',
      shape: 'diamond',
      icon: 'bolt',
      value: m.totalPrCount,
      milestones: [1, 5, 15, 40, 100],
      prestigeStep: 30,
      roundUnit: 5
    },
    {
      id: 'trilha_base_pesada',
      section: 'trilha',
      name: 'Base Pesada',
      description: 'Séries válidas concluídas em exercícios compostos.',
      unit: 'séries',
      shape: 'hexagon',
      icon: 'barbell',
      value: m.compoundSetsCompleted,
      milestones: [10, 50, 150, 400, 1000],
      prestigeStep: 300,
      roundUnit: 50
    },
    {
      id: 'trilha_volume_ferro',
      section: 'trilha',
      name: 'Volume de Ferro',
      description: 'Total geral de séries concluídas na musculação.',
      unit: 'séries',
      shape: 'octagon',
      icon: 'layers',
      value: m.totalSetsCompleted,
      milestones: [20, 100, 350, 1000, 2500],
      prestigeStep: 600,
      roundUnit: 50
    }
  ];
}

function buildConstancyCatalog(m) {
  return [
    {
      id: 'const_chama_acesa',
      section: 'constancia',
      name: 'Chama Acesa',
      description: 'Maior ofensiva em dias ativos forjados alcançada.',
      unit: 'dias',
      shape: 'shield',
      icon: 'flame',
      value: m.bestStreak,
      milestones: [3, 10, 25, 60, 150],
      prestigeStep: 45,
      roundUnit: 5
    },
    {
      id: 'const_semanas_invictas',
      section: 'constancia',
      name: 'Semanas Invictas',
      description: 'Semanas fechadas batendo 100% da meta semanal.',
      unit: 'semanas',
      shape: 'hexagon',
      icon: 'calendar',
      value: m.totalWeeksHit,
      milestones: [1, 4, 12, 26, 52],
      prestigeStep: 15,
      roundUnit: 5
    },
    {
      id: 'const_alem_combinado',
      section: 'constancia',
      name: 'Além do Combinado',
      description: 'Dias bônus treinados acima da meta da semana.',
      unit: 'dias bônus',
      shape: 'diamond',
      icon: 'spark',
      value: m.totalBonusDays,
      milestones: [1, 3, 10, 25, 60],
      prestigeStep: 20,
      roundUnit: 5
    },
    {
      id: 'const_veterano_forja',
      section: 'constancia',
      name: 'Veterano da Forja',
      description: 'Total de treinos de musculação registrados.',
      unit: 'treinos',
      shape: 'octagon',
      icon: 'hammer',
      value: m.totalWorkouts,
      milestones: [1, 5, 20, 50, 150],
      prestigeStep: 40,
      roundUnit: 5
    },
    {
      id: 'const_tempo_arena',
      section: 'constancia',
      name: 'Tempo de Arena',
      description: 'Horas totais acumuladas em treinos.',
      unit: 'h',
      shape: 'prism',
      icon: 'clock',
      value: m.totalHoursTrained,
      milestones: [1, 5, 20, 60, 150],
      prestigeStep: 40,
      roundUnit: 5
    },
    {
      id: 'const_hidratacao_diaria',
      section: 'constancia',
      name: 'Hidratação Diária',
      description: 'Volume acumulado de água registrado.',
      unit: 'L',
      shape: 'prism',
      icon: 'droplet',
      value: m.totalWaterLiters,
      milestones: [10, 50, 150, 500, 1500],
      prestigeStep: 400,
      roundUnit: 50
    },
    {
      id: 'const_caderno_campo',
      section: 'constancia',
      name: 'Caderno de Campo',
      description: 'Exercícios com ajustes e notas pessoais salvas.',
      unit: 'notas',
      shape: 'diamond',
      icon: 'note',
      value: m.notesCount,
      milestones: [1, 3, 8, 15, 30],
      prestigeStep: 10,
      roundUnit: 5
    }
  ];
}

function buildRoutineMasteryCatalog(routine, allExercises, m) {
  const muscleSet = new Set();
  (routine?.splits || []).forEach((sp) => {
    const summary = calculateSplitMuscleSummary(sp.exercises || [], allExercises);
    summary.primaryMuscleIds.forEach((mId) => muscleSet.add(mId));
    if (summary.primaryMuscleIds.length === 0) {
      (sp.muscles || []).forEach((item) => {
        if (item?.id) muscleSet.add(item.id);
      });
    }
  });

  return [...muscleSet].map((mId) => {
    const label = MUSCLE_LABELS[mId] || mId;
    return {
      id: `maestria_musculo_${mId}`,
      section: 'ficha',
      muscleId: mId,
      name: `Maestria: ${label}`,
      description: `Séries válidas acumuladas com ${label} como primário.`,
      unit: 'séries',
      shape: 'hexagon',
      icon: 'muscle',
      value: m.muscleSetsTotals[mId] || 0,
      milestones: [12, 40, 120, 300, 700],
      prestigeStep: 200,
      roundUnit: 50
    };
  });
}

export function evaluateAllAchievements({
  history = [],
  cardioHistory = [],
  waterLogs = {},
  prs = {},
  prBreakCount = 0,
  exerciseNotes = {},
  profile = {},
  routine = {},
  allExercises = DEFAULT_EXERCISES,
  streakInfo
}) {
  const goal = profile?.goal || 'massa';
  const metrics = computeMetricsSnapshot({
    history,
    cardioHistory,
    waterLogs,
    prs,
    prBreakCount,
    exerciseNotes,
    profile,
    allExercises,
    streakInfo
  });

  const enrich = (item) => ({
    ...item,
    ...evaluateProgression(item.value, item.milestones, item.prestigeStep, item.roundUnit)
  });

  const trilha = buildTrackCatalog(goal, metrics).map(enrich);
  const constancia = buildConstancyCatalog(metrics).map(enrich);
  const ficha = buildRoutineMasteryCatalog(routine, allExercises, metrics).map(enrich);
  const all = [...trilha, ...constancia, ...ficha];

  const levelsMap = {};
  let totalMasteryLevel = 0;
  let forgedCount = 0;

  all.forEach((item) => {
    levelsMap[item.id] = item.level;
    totalMasteryLevel += item.level;
    if (item.level > 0) forgedCount += 1;
  });

  // Hero Card: conquista com maior percentual próximo do próximo tier
  const candidates = all.filter((item) => item.remaining > 0);
  const sortedCandidates = [...candidates].sort((a, b) => {
    if (b.pct !== a.pct) return b.pct - a.pct;
    if (b.level !== a.level) return b.level - a.level;
    return a.remaining - b.remaining;
  });
  const nextMilestoneHero = sortedCandidates[0] || all[0] || null;

  return {
    goal,
    goalLabel: GOAL_TRACK_LABELS[goal] || 'Ganhar Massa',
    sections: { trilha, constancia, ficha },
    all,
    levelsMap,
    totalMasteryLevel,
    forgedCount,
    totalCategories: all.length,
    nextMilestoneHero
  };
}
