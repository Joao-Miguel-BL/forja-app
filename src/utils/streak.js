// ============================================================================
// MOTOR DE OFENSIVA BASEADA EM META SEMANAL (SEGUNDA A DOMINGO)
// - Conta +1 dia ativo por dia calendário (treino de musculação OU cardio >= 15 min).
// - Folgas dentro da semana nunca quebram a ofensiva se bater a meta até domingo 23:59.
// - Dias extras acima da meta somam como bônus na ofensiva sem punir semanas futuras.
// - Aumentar a meta no meio da semana atualiza o visual na hora, mas protege a
//   cobrança da semana atual até a próxima segunda-feira.
// - Modo Pausa congela a ofensiva sem zerar enquanto ativo.
// ============================================================================

export function clampWeeklyGoal(val) {
  return Math.min(7, Math.max(1, Number(val) || 4));
}

export function toLocalDateKey(dateInput) {
  const dt = dateInput instanceof Date ? dateInput : new Date(dateInput);
  const y = dt.getFullYear();
  const m = String(dt.getMonth() + 1).padStart(2, '0');
  const d = String(dt.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function parseDateKeyLocal(dateKey) {
  const [y, m, d] = String(dateKey || '').split('-').map(Number);
  if (!y || !m || !d) return new Date();
  return new Date(y, m - 1, d, 12, 0, 0, 0);
}

export function addDaysToDateKey(dateKey, deltaDays) {
  const dt = parseDateKeyLocal(dateKey);
  dt.setDate(dt.getDate() + deltaDays);
  return toLocalDateKey(dt);
}

export function getWeekKeyFromDateKey(dateKey) {
  const dt = parseDateKeyLocal(dateKey);
  const day = dt.getDay(); // 0=dom, 1=seg...
  const diff = day === 0 ? -6 : 1 - day;
  dt.setDate(dt.getDate() + diff);
  return toLocalDateKey(dt);
}

export function getWeekKeyLocal(dateInput) {
  if (typeof dateInput === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(dateInput)) {
    return getWeekKeyFromDateKey(dateInput);
  }
  return getWeekKeyFromDateKey(toLocalDateKey(dateInput));
}

export function getActiveDaySet(history = [], cardioHistory = []) {
  const activeDays = new Set();

  (history || []).forEach((w) => {
    if (w?.finishedAt) {
      activeDays.add(toLocalDateKey(w.finishedAt));
    }
  });

  const cardioByDay = {};
  (cardioHistory || []).forEach((c) => {
    const dk =
      c?.dateKey && /^\d{4}-\d{2}-\d{2}$/.test(c.dateKey)
        ? c.dateKey
        : c?.finishedAt
          ? toLocalDateKey(c.finishedAt)
          : null;
    if (!dk) return;
    cardioByDay[dk] = (cardioByDay[dk] || 0) + (Number(c.durationMin) || 0);
  });

  Object.entries(cardioByDay).forEach(([dk, mins]) => {
    if (mins >= 15) {
      activeDays.add(dk);
    }
  });

  return activeDays;
}

export function calculateForgeStreak(
  history = [],
  cardioHistory = [],
  profile = {},
  referenceDate = new Date()
) {
  const todayKey = toLocalDateKey(referenceDate);
  const currentWeekKey = getWeekKeyFromDateKey(todayKey);
  const displayGoal = clampWeeklyGoal(profile?.weeklyGoal ?? 4);
  const hasMidWeekProtection =
    profile?.effectiveGoalWeekKey === currentWeekKey &&
    profile?.currentWeekProtectedGoal !== null &&
    profile?.currentWeekProtectedGoal !== undefined &&
    clampWeeklyGoal(profile.currentWeekProtectedGoal) < displayGoal;

  const protectionGoal = hasMidWeekProtection
    ? clampWeeklyGoal(profile.currentWeekProtectedGoal)
    : displayGoal;

  const isPaused = Boolean(profile?.streakPauseEnabled);
  const pausedWeeksSet = new Set(Array.isArray(profile?.streakPausedWeeks) ? profile.streakPausedWeeks : []);
  const pauseStartWeekKey =
    isPaused && profile?.streakPausedAt ? getWeekKeyLocal(profile.streakPausedAt) : null;

  const activeDays = getActiveDaySet(history, cardioHistory);
  const activeDaysByWeek = {};
  let earliestWeekKey = null;

  activeDays.forEach((dk) => {
    const wk = getWeekKeyFromDateKey(dk);
    if (wk > currentWeekKey) return;
    if (!activeDaysByWeek[wk]) activeDaysByWeek[wk] = new Set();
    activeDaysByWeek[wk].add(dk);
    if (!earliestWeekKey || wk < earliestWeekKey) {
      earliestWeekKey = wk;
    }
  });

  let runningStreak = 0;
  let computedBestStreak = 0;
  let totalWeeksHit = 0;
  let totalBonusDays = 0;

  if (earliestWeekKey) {
    let cursorWk = earliestWeekKey;
    let safety = 0;
    while (cursorWk <= currentWeekKey && safety < 520) {
      safety += 1;
      const daysCount = activeDaysByWeek[cursorWk]?.size || 0;
      const reqGoal = cursorWk === currentWeekKey ? protectionGoal : displayGoal;
      const weekIsPaused =
        pausedWeeksSet.has(cursorWk) ||
        Boolean(isPaused && pauseStartWeekKey && cursorWk >= pauseStartWeekKey && cursorWk <= currentWeekKey);

      runningStreak += daysCount;
      if (runningStreak > computedBestStreak) {
        computedBestStreak = runningStreak;
      }

      if (daysCount >= reqGoal) {
        totalWeeksHit += 1;
      }
      if (daysCount > reqGoal) {
        totalBonusDays += daysCount - reqGoal;
      }

      // Avaliação de quebra acontece somente no fechamento da semana (após domingo)
      if (cursorWk < currentWeekKey) {
        if (!weekIsPaused && daysCount < reqGoal) {
          runningStreak = 0;
        }
      }

      cursorWk = addDaysToDateKey(cursorWk, 7);
    }
  }

  const thisWeekCount = activeDaysByWeek[currentWeekKey]?.size || 0;
  const thisWeekRegularCount = Math.min(thisWeekCount, displayGoal);
  const thisWeekBonusCount = Math.max(0, thisWeekCount - displayGoal);
  const isProtectedThisWeek = thisWeekCount >= protectionGoal || isPaused;
  const hitDisplayGoalThisWeek = thisWeekCount >= displayGoal;
  const remainingToProtect = Math.max(0, protectionGoal - thisWeekCount);
  const remainingToDisplayGoal = Math.max(0, displayGoal - thisWeekCount);
  const todayIsActive = activeDays.has(todayKey);

  const bestStreak = Math.max(computedBestStreak, Number(profile?.bestStreak) || 0, runningStreak);

  return {
    currentStreak: runningStreak,
    bestStreak,
    displayGoal,
    protectionGoal,
    hasMidWeekProtection,
    thisWeekCount,
    thisWeekRegularCount,
    thisWeekBonusCount,
    isProtectedThisWeek,
    hitDisplayGoalThisWeek,
    remainingToProtect,
    remainingToDisplayGoal,
    todayIsActive,
    isPaused,
    totalWeeksHit,
    totalBonusDays,
    activeDaysCount: activeDays.size,
    currentWeekKey,
    todayKey
  };
}

export function applyWeeklyGoalUpdate(
  prevProfile = {},
  nextGoalRaw,
  nextPauseEnabled,
  referenceDate = new Date()
) {
  const currentWk = getWeekKeyLocal(referenceDate);
  const newGoal = clampWeeklyGoal(nextGoalRaw);
  const existingProtected =
    prevProfile?.effectiveGoalWeekKey === currentWk &&
    prevProfile?.currentWeekProtectedGoal !== null &&
    prevProfile?.currentWeekProtectedGoal !== undefined
      ? clampWeeklyGoal(prevProfile.currentWeekProtectedGoal)
      : clampWeeklyGoal(prevProfile?.weeklyGoal ?? 4);

  let goalPatch;
  if (newGoal <= existingProtected) {
    // Diminuiu ou manteve: vale imediatamente
    goalPatch = {
      weeklyGoal: newGoal,
      nextWeekGoal: null,
      effectiveGoalWeekKey: null,
      currentWeekProtectedGoal: null
    };
  } else {
    // Aumentou no meio da semana: visual reflete já, cobrança só na próxima segunda
    goalPatch = {
      weeklyGoal: newGoal,
      nextWeekGoal: newGoal,
      effectiveGoalWeekKey: currentWk,
      currentWeekProtectedGoal: existingProtected
    };
  }

  const prevPaused = Boolean(prevProfile?.streakPauseEnabled);
  const nextPaused = Boolean(nextPauseEnabled);
  const pausedWeeks = new Set(
    Array.isArray(prevProfile?.streakPausedWeeks) ? prevProfile.streakPausedWeeks : []
  );

  let streakPausedAt = prevProfile?.streakPausedAt || null;

  if (!prevPaused && nextPaused) {
    streakPausedAt = referenceDate.toISOString();
    pausedWeeks.add(currentWk);
  } else if (prevPaused && !nextPaused) {
    if (streakPausedAt) {
      let wk = getWeekKeyLocal(streakPausedAt);
      let guard = 0;
      while (wk <= currentWk && guard < 104) {
        guard += 1;
        pausedWeeks.add(wk);
        wk = addDaysToDateKey(wk, 7);
      }
    } else {
      pausedWeeks.add(currentWk);
    }
    streakPausedAt = null;
  } else if (nextPaused) {
    pausedWeeks.add(currentWk);
  }

  return {
    ...prevProfile,
    ...goalPatch,
    streakPauseEnabled: nextPaused,
    streakPausedAt,
    streakPausedWeeks: [...pausedWeeks].slice(-52)
  };
}
