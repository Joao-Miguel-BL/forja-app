import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  CheckCheck,
  CheckCircle2,
  Clock,
  Droplets,
  Dumbbell,
  HeartPulse,
  History,
  Medal,
  Settings,
  Sparkles,
  Trophy,
  WifiOff
} from 'lucide-react';
import { doc, onSnapshot, setDoc } from 'firebase/firestore';
import {
  GoogleAuthProvider,
  appId,
  auth,
  db,
  onAuthStateChanged,
  signInWithPopup,
  signOut
} from './firebase';
import { DEFAULT_EXERCISES, getExerciseMeta, normalizeExercise } from './data/exercises';
import { DEFAULT_PROFILE } from './data/gamification';
import { DEFAULT_TARGETS, MUSCLE_LABELS, isLargeMuscle } from './data/muscles';
import { calculateSplitMuscleSummary, createLegacyV1Routine, normalizeRoutine } from './data/routines';
import { evaluateAllAchievements, getAchievementXpDelta } from './data/achievements';
import {
  calculateWaterStreak,
  calculateWeeklyMuscleVolume,
  getDateKeyFromIso,
  getLevelInfo,
  getTodayKey,
  parseDefaultRepFromRange,
  playTimerBeep,
  triggerRestVibration
} from './utils/helpers';
import { decodeRoutineFromShare } from './utils/routineShare';
import { applyWeeklyGoalUpdate, calculateForgeStreak } from './utils/streak';
import { ActiveWorkoutView } from './components/ActiveWorkoutView';
import { CardioModal } from './components/CardioModal';
import { DashboardView } from './components/DashboardView';
import { ExerciseEvolutionModal } from './components/ExerciseEvolutionView';
import { ExerciseGuideModal } from './components/ExerciseGuideModal';
import { ExercisePickerModal } from './components/ExercisePickerModal';
import { ForgeBadge } from './components/ForgeBadge';
import { ForgeIgnitionOverlay } from './components/ForgeStreakCard';
import { HistoryView } from './components/HistoryView';
import { LoginScreen } from './components/LoginScreen';
import { OnboardingModal } from './components/OnboardingModal';
import { PostWorkoutModal } from './components/PostWorkoutModal';
import { RecordsView } from './components/RecordsView';
import { RestTimerBar } from './components/RestTimerBar';
import { RoutineShareModal } from './components/RoutineShareModal';
import { SettingsModal } from './components/SettingsModal';
import { ShareCardModal } from './components/ShareCardModal';
import { TrophiesView } from './components/TrophiesView';

export default function App() {
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [signingIn, setSigningIn] = useState(false);
  const [authError, setAuthError] = useState('');
  const [isOnline, setIsOnline] = useState(
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );
  const [syncStatus, setSyncStatus] = useState('synced');
  const [remoteLoaded, setRemoteLoaded] = useState(false);
  const isRemoteLoadingRef = useRef(false);

  // Estado principal persistido
  const [xp, setXp] = useState(0);
  const [history, setHistory] = useState([]);
  const [cardioHistory, setCardioHistory] = useState([]);
  const [waterLogs, setWaterLogs] = useState({});
  const [bodyLogs, setBodyLogs] = useState([]);
  const [activeWorkout, setActiveWorkout] = useState(null);
  const [customExercises, setCustomExercises] = useState([]);
  const [muscleTargets, setMuscleTargets] = useState(DEFAULT_TARGETS);
  const [profile, setProfile] = useState(DEFAULT_PROFILE);
  const [routine, setRoutine] = useState(() => createLegacyV1Routine(DEFAULT_TARGETS));
  const [exerciseNotes, setExerciseNotes] = useState({});
  const [prs, setPrs] = useState({});
  const [prBreakCount, setPrBreakCount] = useState(0);
  const [unlockedTrophies, setUnlockedTrophies] = useState([]);
  const [achievementLevels, setAchievementLevels] = useState({});
  const [ignitionOverlay, setIgnitionOverlay] = useState(null);

  // Onboarding / Migração v1 -> v2
  const [onboardingMode, setOnboardingMode] = useState(null); // null | 'new' | 'v1-migration'

  // Navegação e Modais
  const [activeTab, setActiveTab] = useState('treinar'); // 'treinar' | 'historico' | 'trofeus' | 'recordes'
  const [historySection, setHistorySection] = useState('registros'); // 'registros' | 'evolucao'
  const [evolutionSubTab, setEvolutionSubTab] = useState('musculos'); // 'musculos' | 'cargas' | 'corpo' | 'mensal'
  const [pickerState, setPickerState] = useState(null); // null | { mode: 'add' | 'replace', targetUid?, initialMuscle? }
  const [guideExercise, setGuideExercise] = useState(null);
  const [routineShareModal, setRoutineShareModal] = useState(null); // null | { mode, routine?, initialImportData? }
  const [finishChoiceModal, setFinishChoiceModal] = useState(null);
  const [showSettingsModal, setShowSettingsModal] = useState(false);
  const [settingsInitialTab, setSettingsInitialTab] = useState('ficha');
  const [showCardioModal, setShowCardioModal] = useState(false);
  const [postWorkoutSummary, setPostWorkoutSummary] = useState(null);
  const [shareWorkoutRecord, setShareWorkoutRecord] = useState(null);
  const [evolutionModalTarget, setEvolutionModalTarget] = useState(null);
  const [confirmModal, setConfirmModal] = useState(null);
  const [toasts, setToasts] = useState([]);

  // Cronômetro de descanso (musculação)
  const [restSeconds, setRestSeconds] = useState(0);
  const [restTotal, setRestTotal] = useState(120);
  const [restLabel, setRestLabel] = useState('Descanso');
  const [restRunning, setRestRunning] = useState(false);
  const [autoStartRest, setAutoStartRest] = useState(true);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [showTimerExpanded, setShowTimerExpanded] = useState(false);

  // Duração do treino ativo & Wake Lock
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [wakeLockActive, setWakeLockActive] = useState(false);
  const wakeLockRef = useRef(null);
  const pendingImportHandledRef = useRef(false);

  const todayKey = getTodayKey();

  const pushToast = useCallback((title, subtitle, tone = 'emerald', badge = null) => {
    const id = `${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev.slice(-2), { id, title, subtitle, tone, badge }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3800);
  }, []);

  // ============================================================================
  // CONECTIVIDADE OFFLINE / ONLINE
  // ============================================================================
  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  // ============================================================================
  // FIREBASE: AUTH + SNAPSHOT (COM PERSISTÊNCIA OFFLINE)
  // ============================================================================
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (u) => {
      setUser(u);
      setAuthLoading(false);
      if (!u) {
        setRemoteLoaded(false);
        setOnboardingMode(null);
        setXp(0);
        setHistory([]);
        setCardioHistory([]);
        setWaterLogs({});
        setBodyLogs([]);
        setActiveWorkout(null);
        setCustomExercises([]);
        setMuscleTargets(DEFAULT_TARGETS);
        setProfile(DEFAULT_PROFILE);
        setRoutine(createLegacyV1Routine(DEFAULT_TARGETS));
        setExerciseNotes({});
        setPrs({});
        setPrBreakCount(0);
        setUnlockedTrophies([]);
        setAchievementLevels({});
        setIgnitionOverlay(null);
        setShowSettingsModal(false);
        setSyncStatus('local');
      }
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (!user || !db) return;
    const docRef = doc(db, 'artifacts', appId, 'users', user.uid, 'forja_state', 'profile');
    const unsubscribe = onSnapshot(
      docRef,
      { includeMetadataChanges: true },
      (snap) => {
        if (snap.exists()) {
          const data = snap.data();
          isRemoteLoadingRef.current = true;

          if (typeof data.xp === 'number') setXp(data.xp);
          if (Array.isArray(data.history)) setHistory(data.history);
          if (Array.isArray(data.cardioHistory)) setCardioHistory(data.cardioHistory);
          if (data.waterLogs) setWaterLogs(data.waterLogs);
          if (Array.isArray(data.bodyLogs)) setBodyLogs(data.bodyLogs);
          if (data.activeWorkout !== undefined) setActiveWorkout(data.activeWorkout);
          if (Array.isArray(data.customExercises)) setCustomExercises(data.customExercises);
          if (data.muscleTargets) setMuscleTargets({ ...DEFAULT_TARGETS, ...data.muscleTargets });
          if (data.exerciseNotes) setExerciseNotes(data.exerciseNotes);
          if (data.prs) setPrs(data.prs);
          if (typeof data.prBreakCount === 'number') setPrBreakCount(data.prBreakCount);
          if (Array.isArray(data.unlockedTrophies)) setUnlockedTrophies(data.unlockedTrophies);

          const resolvedHistory = Array.isArray(data.history) ? data.history : [];
          const resolvedCardio = Array.isArray(data.cardioHistory) ? data.cardioHistory : [];
          const resolvedWater = data.waterLogs || {};
          const resolvedNotes = data.exerciseNotes || {};
          const resolvedPrs = data.prs || {};
          const resolvedPrBreak = typeof data.prBreakCount === 'number' ? data.prBreakCount : 0;

          const mergedProfileRaw = { ...DEFAULT_PROFILE, ...(data.profile || {}) };
          const combinedExercises = [
            ...DEFAULT_EXERCISES,
            ...(Array.isArray(data.customExercises) ? data.customExercises : []).map((e) =>
              normalizeExercise(e)
            )
          ];
          const resolvedRoutine = data.routine
            ? normalizeRoutine(data.routine, data.muscleTargets, combinedExercises)
            : createLegacyV1Routine(data.muscleTargets);

          const retroStreak = calculateForgeStreak(resolvedHistory, resolvedCardio, mergedProfileRaw);
          const mergedProfile = {
            ...mergedProfileRaw,
            currentStreak: retroStreak.currentStreak,
            bestStreak: retroStreak.bestStreak
          };
          setProfile(mergedProfile);
          setSoundEnabled(mergedProfile.soundEnabled ?? true);
          setRoutine(resolvedRoutine);

          if (data.achievementLevels && typeof data.achievementLevels === 'object') {
            setAchievementLevels(data.achievementLevels);
          } else {
            const retroAch = evaluateAllAchievements({
              history: resolvedHistory,
              cardioHistory: resolvedCardio,
              waterLogs: resolvedWater,
              prs: resolvedPrs,
              prBreakCount: resolvedPrBreak,
              exerciseNotes: resolvedNotes,
              profile: mergedProfile,
              routine: resolvedRoutine,
              allExercises: combinedExercises,
              streakInfo: retroStreak
            });
            setAchievementLevels(retroAch.levelsMap);
          }

          if (!mergedProfile.profileV2Completed) {
            const hasExistingV1Data =
              (Array.isArray(data.history) && data.history.length > 0) ||
              (Array.isArray(data.cardioHistory) && data.cardioHistory.length > 0) ||
              (typeof data.xp === 'number' && data.xp > 0) ||
              Object.keys(data.waterLogs || {}).length > 0 ||
              Object.keys(data.prs || {}).length > 0 ||
              Boolean(data.profile);
            setOnboardingMode(hasExistingV1Data ? 'v1-migration' : 'new');
          } else {
            setOnboardingMode(null);
          }

          setRemoteLoaded(true);
          setTimeout(() => {
            isRemoteLoadingRef.current = false;
          }, 120);
        } else {
          // Aguarda resposta do servidor quando online para não acionar onboarding antes da busca remota
          if (snap.metadata.fromCache && typeof navigator !== 'undefined' && navigator.onLine) {
            return;
          }
          setOnboardingMode('new');
          setRemoteLoaded(true);
        }

        if (snap.metadata.hasPendingWrites) {
          setSyncStatus(navigator.onLine ? 'syncing' : 'offline');
        } else {
          setSyncStatus('synced');
        }
      },
      (err) => {
        console.warn('Erro ao sincronizar Firestore:', err);
        setRemoteLoaded(true);
        setSyncStatus('local');
      }
    );
    return () => unsubscribe();
  }, [user]);

  const persistState = useCallback(
    async (patch = {}) => {
      if (!user || !db || isRemoteLoadingRef.current) return;
      const docRef = doc(db, 'artifacts', appId, 'users', user.uid, 'forja_state', 'profile');
      if (typeof navigator !== 'undefined' && !navigator.onLine) {
        setSyncStatus('offline');
      } else {
        setSyncStatus('syncing');
      }

      try {
        await setDoc(
          docRef,
          {
            xp,
            history,
            cardioHistory,
            waterLogs,
            bodyLogs,
            activeWorkout,
            customExercises,
            muscleTargets,
            profile,
            routine,
            exerciseNotes,
            prs,
            prBreakCount,
            unlockedTrophies,
            achievementLevels,
            updatedAt: new Date().toISOString(),
            ...patch
          },
          { merge: true }
        );
        setSyncStatus(typeof navigator !== 'undefined' && !navigator.onLine ? 'offline' : 'synced');
      } catch (err) {
        console.warn('Erro ao salvar no Firestore (mantido em cache local se disponível):', err);
        setSyncStatus(typeof navigator !== 'undefined' && !navigator.onLine ? 'offline' : 'local');
      }
    },
    [
      user,
      xp,
      history,
      cardioHistory,
      waterLogs,
      bodyLogs,
      activeWorkout,
      customExercises,
      muscleTargets,
      profile,
      routine,
      exerciseNotes,
      prs,
      prBreakCount,
      unlockedTrophies,
      achievementLevels
    ]
  );

  // ============================================================================
  // TIMERS (Treino ativo + Descanso)
  // ============================================================================
  useEffect(() => {
    if (!activeWorkout?.startedAt) return;
    const update = () => {
      const diff = Math.max(0, Math.floor((Date.now() - new Date(activeWorkout.startedAt).getTime()) / 1000));
      setElapsedSeconds(diff);
    };
    update();
    const interval = setInterval(update, 1000);
    return () => clearInterval(interval);
  }, [activeWorkout?.startedAt]);

  useEffect(() => {
    if (!restRunning) return;
    if (restSeconds <= 0) {
      const finishTimer = setTimeout(() => {
        setRestRunning(false);
        if (soundEnabled) playTimerBeep();
        if (profile.vibrateOnRestEnd ?? true) triggerRestVibration();
        pushToast('Descanso finalizado!', 'Bora pra próxima série!', 'orange');
      }, 0);
      return () => clearTimeout(finishTimer);
    }
    const t = setTimeout(() => setRestSeconds((s) => Math.max(0, s - 1)), 1000);
    return () => clearTimeout(t);
  }, [restRunning, restSeconds, soundEnabled, profile.vibrateOnRestEnd, pushToast]);

  // Wake Lock API — mantém a tela acesa durante o treino ativo
  useEffect(() => {
    const shouldKeepAwake = Boolean(activeWorkout) && (profile.keepScreenAwake ?? true);
    let cancelled = false;

    const releaseWakeLock = async () => {
      const current = wakeLockRef.current;
      wakeLockRef.current = null;
      if (current) {
        try {
          await current.release();
        } catch {
          // ignore
        }
      }
      if (!cancelled) setWakeLockActive(false);
    };

    const requestWakeLock = async () => {
      if (
        !shouldKeepAwake ||
        typeof navigator === 'undefined' ||
        !navigator.wakeLock?.request ||
        (typeof document !== 'undefined' && document.visibilityState !== 'visible')
      ) {
        return;
      }
      try {
        const sentinel = await navigator.wakeLock.request('screen');
        if (cancelled) {
          await sentinel.release();
          return;
        }
        wakeLockRef.current = sentinel;
        setWakeLockActive(true);
        sentinel.addEventListener('release', () => {
          if (!cancelled) setWakeLockActive(false);
        });
      } catch {
        if (!cancelled) setWakeLockActive(false);
      }
    };

    if (!shouldKeepAwake) {
      releaseWakeLock();
      return () => {
        cancelled = true;
      };
    }

    requestWakeLock();

    const handleVisibility = () => {
      if (document.visibilityState === 'visible') {
        requestWakeLock();
      }
    };
    document.addEventListener('visibilitychange', handleVisibility);

    return () => {
      cancelled = true;
      document.removeEventListener('visibilitychange', handleVisibility);
      releaseWakeLock();
    };
  }, [activeWorkout, profile.keepScreenAwake]);

  const startRestTimer = useCallback((seconds, label = 'Descanso') => {
    setRestTotal(seconds);
    setRestSeconds(seconds);
    setRestLabel(label);
    setRestRunning(true);
  }, []);

  // ============================================================================
  // DADOS DERIVADOS (Nível, Troféus, Ciclo, Água, Cardio, Streak)
  // ============================================================================
  const allExercises = useMemo(
    () => [...DEFAULT_EXERCISES, ...customExercises.map((e) => normalizeExercise(e))],
    [customExercises]
  );

  // Detectar ?importFicha=... na URL após login e carregamento remoto
  useEffect(() => {
    if (!user || !remoteLoaded || pendingImportHandledRef.current) return;
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    const code = params.get('importFicha');
    if (!code) return;

    pendingImportHandledRef.current = true;
    const timer = setTimeout(() => {
      const decoded = decodeRoutineFromShare(code, allExercises);
      window.history.replaceState({}, '', window.location.pathname);
      if (decoded.ok) {
        setRoutineShareModal({ mode: 'import-preview', initialImportData: decoded });
      } else {
        pushToast('Link inválido', decoded.error || 'Não foi possível ler a ficha.', 'rose');
      }
    }, 60);

    return () => clearTimeout(timer);
  }, [user, remoteLoaded, allExercises, pushToast]);
  const levelInfo = useMemo(() => getLevelInfo(xp), [xp]);
  const activeSplits = useMemo(() => routine?.splits || [], [routine]);

  const streakInfo = useMemo(
    () => calculateForgeStreak(history, cardioHistory, profile),
    [history, cardioHistory, profile]
  );

  const weeklyMuscleSummary = useMemo(
    () => calculateWeeklyMuscleVolume(history, allExercises),
    [history, allExercises]
  );

  const achievementsState = useMemo(
    () =>
      evaluateAllAchievements({
        history,
        cardioHistory,
        waterLogs,
        prs,
        prBreakCount,
        exerciseNotes,
        profile,
        routine,
        allExercises,
        streakInfo
      }),
    [
      history,
      cardioHistory,
      waterLogs,
      prs,
      prBreakCount,
      exerciseNotes,
      profile,
      routine,
      allExercises,
      streakInfo
    ]
  );

  // Água de hoje + streak de hidratação
  const todayWater = useMemo(() => {
    const entry = waterLogs[todayKey] || { ml: 0, goal: profile.waterGoalMl, bonusAwarded: false };
    const goal = profile.waterGoalMl || 3000;
    const pct = Math.min(100, Math.round((entry.ml / goal) * 100));

    const streak = calculateWaterStreak(waterLogs, goal);
    return { ml: entry.ml || 0, goal, pct, hit: (entry.ml || 0) >= goal, bonusAwarded: !!entry.bonusAwarded, streak };
  }, [waterLogs, todayKey, profile.waterGoalMl]);

  // Cardio de hoje
  const todayCardio = useMemo(() => {
    const mins = cardioHistory
      .filter((c) => (c.dateKey || getDateKeyFromIso(c.finishedAt)) === todayKey)
      .reduce((sum, c) => sum + (c.durationMin || 0), 0);
    const goal = profile.cardioGoalMin || 25;
    const pct = Math.min(100, Math.round((mins / goal) * 100));
    return { mins, goal, pct, hit: mins >= goal };
  }, [cardioHistory, todayKey, profile.cardioGoalMin]);

  // Estatísticas derivadas removidas: streakInfo substitui weeklyStats antigo

  // Ciclo e sugestão de treino baseada na ficha atual
  const splitInsights = useMemo(() => {
    const lastBySplit = {};
    history.forEach((w) => {
      if (!lastBySplit[w.splitId] || new Date(w.finishedAt) > new Date(lastBySplit[w.splitId].finishedAt)) {
        lastBySplit[w.splitId] = w;
      }
    });

    const cycleCompleted = new Set();
    const sortedDesc = [...history].sort((a, b) => new Date(b.finishedAt) - new Date(a.finishedAt));
    const totalSplits = Math.max(1, activeSplits.length);
    for (const w of sortedDesc) {
      if (cycleCompleted.size === totalSplits) break;
      if (cycleCompleted.has(w.splitId)) break;
      if (activeSplits.some((s) => s.id === w.splitId)) {
        cycleCompleted.add(w.splitId);
      }
    }

    let suggestedId = activeSplits[0]?.id || null;
    if (activeSplits.length > 0) {
      const neverDone = activeSplits.find((s) => !lastBySplit[s.id]);
      if (neverDone) {
        suggestedId = neverDone.id;
      } else {
        const candidates = activeSplits.filter((s) => !cycleCompleted.has(s.id));
        const pool = [...(candidates.length > 0 ? candidates : activeSplits)];
        pool.sort(
          (a, b) =>
            new Date(lastBySplit[a.id].finishedAt).getTime() -
            new Date(lastBySplit[b.id].finishedAt).getTime()
        );
        suggestedId = pool[0].id;
      }
    }

    return { lastBySplit, cycleCompleted, suggestedId };
  }, [history, activeSplits]);

  const lastExerciseLog = useMemo(() => {
    const map = {};
    const sortedAsc = [...history].sort((a, b) => new Date(a.finishedAt) - new Date(b.finishedAt));
    sortedAsc.forEach((w) => {
      (w.exercises || []).forEach((ex) => {
        const doneSets = (ex.sets || []).filter((s) => s.completed);
        if (doneSets.length > 0) {
          const best = doneSets.reduce((acc, s) => ((s.weight || 0) >= (acc.weight || 0) ? s : acc), doneSets[0]);
          map[ex.exerciseId] = { weight: best.weight, reps: best.reps, date: w.finishedAt };
        }
      });
    });
    return map;
  }, [history]);

  const lifetimeStats = useMemo(() => {
    const totalCardioMinutes = cardioHistory.reduce((sum, c) => sum + (c.durationMin || 0), 0);
    const totalWaterLiters =
      Object.values(waterLogs).reduce((sum, entry) => sum + (entry?.ml || 0), 0) / 1000;
    return { totalCardioMinutes, totalWaterLiters };
  }, [cardioHistory, waterLogs]);

  // ============================================================================
  // HELPER DE OFENSIVA & CONQUISTAS PROGRESSIVAS INFINITAS
  // ============================================================================
  const processAchievementsAndStreak = ({
    nextHistory = history,
    nextCardioHistory = cardioHistory,
    nextWaterLogs = waterLogs,
    nextPrs = prs,
    nextPrBreakCount = prBreakCount,
    nextNotes = exerciseNotes,
    nextProfile = profile,
    nextRoutine = routine
  } = {}) => {
    const nextStreak = calculateForgeStreak(nextHistory, nextCardioHistory, nextProfile);
    const syncedProfile = {
      ...nextProfile,
      currentStreak: nextStreak.currentStreak,
      bestStreak: nextStreak.bestStreak
    };
    const nextAch = evaluateAllAchievements({
      history: nextHistory,
      cardioHistory: nextCardioHistory,
      waterLogs: nextWaterLogs,
      prs: nextPrs,
      prBreakCount: nextPrBreakCount,
      exerciseNotes: nextNotes,
      profile: syncedProfile,
      routine: nextRoutine,
      allExercises,
      streakInfo: nextStreak
    });

    const newlyForged = [];
    let xpAchievements = 0;
    const nextAchievementLevels = { ...achievementLevels };

    nextAch.all.forEach((item) => {
      const prevLevel = Number(achievementLevels[item.id]) || 0;
      nextAchievementLevels[item.id] = Math.max(prevLevel, item.level);
      if (item.level > prevLevel) {
        const gained = getAchievementXpDelta(prevLevel, item.level);
        xpAchievements += gained;
        newlyForged.push({
          id: item.id,
          name: item.name,
          shape: item.shape,
          icon: item.icon,
          level: item.level,
          tierName: item.tierMeta.name,
          xpGained: gained
        });
      }
    });

    return {
      nextStreak,
      syncedProfile,
      nextAch,
      newlyForged,
      xpAchievements,
      nextAchievementLevels
    };
  };

  // ============================================================================
  // AÇÕES DE HIDRATAÇÃO E CARDIO
  // ============================================================================
  const adjustWater = (deltaMl) => {
    const prevEntry = waterLogs[todayKey] || {
      ml: 0,
      goal: profile.waterGoalMl,
      bonusAwarded: false
    };
    const nextMl = Math.max(0, (prevEntry.ml || 0) + deltaMl);
    const goal = profile.waterGoalMl || 3000;
    let nextXp = xp;
    let bonusAwarded = !!prevEntry.bonusAwarded;

    if (nextMl >= goal && !bonusAwarded) {
      bonusAwarded = true;
      nextXp += 50;
      pushToast('META DE ÁGUA BATIDA!', `${nextMl} ml hoje (+50 XP)`, 'cyan');
    }

    const nextWaterLogs = {
      ...waterLogs,
      [todayKey]: { ml: nextMl, goal, bonusAwarded }
    };

    const { newlyForged, xpAchievements, nextAchievementLevels } =
      processAchievementsAndStreak({ nextWaterLogs });
    nextXp += xpAchievements;

    setWaterLogs(nextWaterLogs);
    setXp(nextXp);
    setAchievementLevels(nextAchievementLevels);
    persistState({
      waterLogs: nextWaterLogs,
      xp: nextXp,
      achievementLevels: nextAchievementLevels
    });

    newlyForged.forEach((f) => {
      pushToast(
        `Conquista Forjada: ${f.name}`,
        `${f.tierName} (+${f.xpGained} XP)`,
        'orange',
        { shape: f.shape, icon: f.icon, level: f.level }
      );
    });
  };

  const logCardioSession = ({ modalityId, modalityName, durationMin, intensity, distanceKm }) => {
    const mins = Math.max(1, Math.round(durationMin));
    const prevTodayMins = todayCardio.mins;
    const wasTodayActive = streakInfo.todayIsActive;
    const goal = profile.cardioGoalMin || 25;
    const justHitGoal = prevTodayMins < goal && prevTodayMins + mins >= goal;

    const xpBase = mins * 3;
    const xpBonus = justHitGoal ? 40 : 0;
    const totalXp = xpBase + xpBonus;

    const newSession = {
      id: `cardio_${Date.now()}`,
      type: 'cardio',
      modalityId,
      modalityName,
      durationMin: mins,
      intensity,
      distanceKm: distanceKm ? parseFloat(distanceKm) : null,
      xpGained: totalXp,
      dateKey: todayKey,
      finishedAt: new Date().toISOString()
    };

    const nextCardioHistory = [newSession, ...cardioHistory];
    const {
      nextStreak,
      syncedProfile,
      newlyForged,
      xpAchievements,
      nextAchievementLevels
    } = processAchievementsAndStreak({ nextCardioHistory });

    const nextXp = xp + totalXp + xpAchievements;

    setCardioHistory(nextCardioHistory);
    setProfile(syncedProfile);
    setXp(nextXp);
    setAchievementLevels(nextAchievementLevels);
    setShowCardioModal(false);

    persistState({
      cardioHistory: nextCardioHistory,
      profile: syncedProfile,
      xp: nextXp,
      achievementLevels: nextAchievementLevels
    });

    if (!wasTodayActive && nextStreak.todayIsActive) {
      setIgnitionOverlay({
        id: Date.now(),
        streakCount: nextStreak.currentStreak,
        isBonus: nextStreak.thisWeekBonusCount > 0,
        thisWeekCount: nextStreak.thisWeekCount,
        displayGoal: nextStreak.displayGoal
      });
    }

    pushToast(
      justHitGoal ? 'META DE CARDIO BATIDA!' : 'Cardio Registrado!',
      `${modalityName} • ${mins} min (+${totalXp} XP)`,
      justHitGoal ? 'emerald' : 'rose'
    );

    newlyForged.forEach((f) => {
      pushToast(
        `Conquista Forjada: ${f.name}`,
        `${f.tierName} (+${f.xpGained} XP)`,
        'orange',
        { shape: f.shape, icon: f.icon, level: f.level }
      );
    });
  };

  const deleteCardioItem = (id) => {
    setConfirmModal({
      title: 'Excluir sessão de cardio?',
      message: 'Este registro será removido do seu histórico.',
      confirmLabel: 'Excluir',
      danger: true,
      onConfirm: () => {
        const nextCardio = cardioHistory.filter((c) => c.id !== id);
        setCardioHistory(nextCardio);
        persistState({ cardioHistory: nextCardio });
        setConfirmModal(null);
      }
    });
  };

  // ============================================================================
  // AÇÕES DO TREINO DE MUSCULAÇÃO
  // ============================================================================
  const startWorkout = (splitId, templateExercises = null, fallbackSplitName = null) => {
    const split = activeSplits.find((s) => s.id === splitId);
    const resolvedSplitName = split?.name || fallbackSplitName || 'Treino Livre';
    const resolvedSplitId = split?.id || splitId || 'livre';
    const nowTs = Date.now();

    let initialExercises = [];
    if (Array.isArray(templateExercises) && templateExercises.length > 0) {
      initialExercises = templateExercises.map((ex, idx) => {
        const meta = getExerciseMeta(ex, allExercises);
        return {
          uid: `ex_${nowTs}_${idx}`,
          exerciseId: ex.exerciseId,
          name: ex.name,
          muscle: meta.muscle,
          primarios: meta.primarios,
          secundarios: meta.secundarios,
          tipo: meta.tipo,
          repRange: ex.repRange || '',
          sets: (ex.sets || [{ weight: '', reps: '' }]).map((s, sIdx) => ({
            id: `set_${nowTs}_${idx}_${sIdx}`,
            weight: s.weight ?? '',
            reps: s.reps ?? '',
            completed: false
          }))
        };
      });
    } else if (split && Array.isArray(split.exercises) && split.exercises.length > 0) {
      initialExercises = split.exercises.map((planEx, idx) => {
        const meta = getExerciseMeta(planEx, allExercises);
        const plannedCount = Math.min(10, Math.max(1, Number(planEx.sets) || 3));
        return {
          uid: `ex_${nowTs}_${idx}`,
          exerciseId: planEx.exerciseId,
          name: planEx.name,
          muscle: meta.muscle,
          primarios: meta.primarios,
          secundarios: meta.secundarios,
          tipo: meta.tipo,
          repRange: planEx.repRange || '',
          sets: Array.from({ length: plannedCount }, (_, sIdx) => ({
            id: `set_${nowTs}_${idx}_${sIdx}`,
            weight: '',
            reps: '',
            completed: false
          }))
        };
      });
    }

    const newWorkout = {
      id: `wk_${nowTs}`,
      splitId: resolvedSplitId,
      splitName: resolvedSplitName,
      startedAt: new Date().toISOString(),
      goalsNotified: {},
      exercises: initialExercises
    };
    setActiveWorkout(newWorkout);
    setActiveTab('treinar');
    persistState({ activeWorkout: newWorkout });
  };

  const saveCustomExercise = ({ name, primarios, secundarios = [], tipo }) => {
    const trimmed = (name || '').trim();
    if (!trimmed) return null;
    const newEx = normalizeExercise({
      id: `custom_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`,
      name: trimmed,
      primarios: Array.isArray(primarios) && primarios.length > 0 ? primarios : ['peito'],
      secundarios: Array.isArray(secundarios) ? secundarios : [],
      tipo
    });
    const nextCustom = [...customExercises, newEx];
    setCustomExercises(nextCustom);
    persistState({ customExercises: nextCustom });
    return newEx;
  };

  const addExerciseToWorkout = (exercise) => {
    if (!activeWorkout) return;
    const meta = getExerciseMeta(exercise, allExercises);
    const last = lastExerciseLog[exercise.id];
    const nowTs = Date.now();
    const newEx = {
      uid: `ex_${nowTs}_${Math.random().toString(36).slice(2, 6)}`,
      exerciseId: exercise.id,
      name: exercise.name,
      muscle: meta.muscle,
      primarios: meta.primarios,
      secundarios: meta.secundarios,
      tipo: meta.tipo,
      repRange: '8-12',
      sets: [
        {
          id: `set_${nowTs}_1`,
          weight: last?.weight ? String(last.weight) : '',
          reps: last?.reps ? String(last.reps) : '10',
          completed: false
        }
      ]
    };
    const updated = { ...activeWorkout, exercises: [...activeWorkout.exercises, newEx] };
    setActiveWorkout(updated);
    setPickerState(null);
    persistState({ activeWorkout: updated });
  };

  const replaceExerciseInWorkout = (targetUid, exercise) => {
    if (!activeWorkout) return;
    const meta = getExerciseMeta(exercise, allExercises);
    const nowTs = Date.now();
    const updated = {
      ...activeWorkout,
      exercises: activeWorkout.exercises.map((ex, idx) => {
        if (ex.uid !== targetUid) return ex;
        const count = Math.max(1, ex.sets?.length || 3);
        return {
          ...ex,
          exerciseId: exercise.id,
          name: exercise.name,
          muscle: meta.muscle,
          primarios: meta.primarios,
          secundarios: meta.secundarios,
          tipo: meta.tipo,
          sets: Array.from({ length: count }, (_, sIdx) => ({
            id: `set_${nowTs}_${idx}_${sIdx}`,
            weight: '',
            reps: '',
            completed: false
          }))
        };
      })
    };
    setActiveWorkout(updated);
    setPickerState(null);
    persistState({ activeWorkout: updated });
  };

  const saveExerciseNote = (exerciseId, noteText) => {
    const trimmed = (noteText || '').trim();
    const nextNotes = { ...exerciseNotes };
    if (trimmed) {
      nextNotes[exerciseId] = trimmed;
    } else {
      delete nextNotes[exerciseId];
    }
    const { newlyForged, xpAchievements, nextAchievementLevels } =
      processAchievementsAndStreak({ nextNotes });
    const nextXp = xp + xpAchievements;

    setExerciseNotes(nextNotes);
    setXp(nextXp);
    setAchievementLevels(nextAchievementLevels);
    persistState({
      exerciseNotes: nextNotes,
      xp: nextXp,
      achievementLevels: nextAchievementLevels
    });

    newlyForged.forEach((f) => {
      pushToast(
        `Conquista Forjada: ${f.name}`,
        `${f.tierName} (+${f.xpGained} XP)`,
        'orange',
        { shape: f.shape, icon: f.icon, level: f.level }
      );
    });
  };

  const addSetToExercise = (exUid) => {
    if (!activeWorkout) return;
    const updated = {
      ...activeWorkout,
      exercises: activeWorkout.exercises.map((ex) => {
        if (ex.uid !== exUid) return ex;
        const prevSet = ex.sets[ex.sets.length - 1];
        return {
          ...ex,
          sets: [
            ...ex.sets,
            {
              id: `set_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`,
              weight: prevSet?.weight ?? '',
              reps: prevSet?.reps ?? '',
              completed: false
            }
          ]
        };
      })
    };
    setActiveWorkout(updated);
    persistState({ activeWorkout: updated });
  };

  const updateSetField = (exUid, setId, field, value) => {
    if (!activeWorkout) return;
    const updated = {
      ...activeWorkout,
      exercises: activeWorkout.exercises.map((ex) =>
        ex.uid !== exUid
          ? ex
          : { ...ex, sets: ex.sets.map((s) => (s.id === setId ? { ...s, [field]: value } : s)) }
      )
    };
    setActiveWorkout(updated);
    persistState({ activeWorkout: updated });
  };

  const removeSet = (exUid, setId) => {
    if (!activeWorkout) return;
    const updated = {
      ...activeWorkout,
      exercises: activeWorkout.exercises.map((ex) =>
        ex.uid !== exUid ? ex : { ...ex, sets: ex.sets.filter((s) => s.id !== setId) }
      )
    };
    setActiveWorkout(updated);
    persistState({ activeWorkout: updated });
  };

  const removeExerciseFromWorkout = (exUid) => {
    if (!activeWorkout) return;
    const updated = {
      ...activeWorkout,
      exercises: activeWorkout.exercises.filter((ex) => ex.uid !== exUid)
    };
    setActiveWorkout(updated);
    persistState({ activeWorkout: updated });
  };

  const getPlannedMuscleTotals = (exercisesList) => {
    const plannedByMuscle = {};
    (exercisesList || []).forEach((ex) => {
      const meta = getExerciseMeta(ex, allExercises);
      const count = ex.sets?.length || 0;
      meta.primarios.forEach((mId) => {
        plannedByMuscle[mId] = (plannedByMuscle[mId] || 0) + count;
      });
    });
    return plannedByMuscle;
  };

  const getDoneMuscleTotals = (exercisesList) => {
    const doneByMuscle = {};
    (exercisesList || []).forEach((ex) => {
      const meta = getExerciseMeta(ex, allExercises);
      const done = (ex.sets || []).filter((s) => s.completed).length;
      if (done === 0) return;
      meta.primarios.forEach((mId) => {
        doneByMuscle[mId] = (doneByMuscle[mId] || 0) + done;
      });
    });
    return doneByMuscle;
  };

  const notifySessionMuscleGoalsAndRest = (nextExercises, targetEx, checkedSets = []) => {
    const goalsNotified = { ...(activeWorkout.goalsNotified || {}) };
    const meta = getExerciseMeta(targetEx, allExercises);
    const plannedByMuscle = getPlannedMuscleTotals(nextExercises);
    const doneByMuscle = getDoneMuscleTotals(nextExercises);

    meta.primarios.forEach((mId) => {
      const goal = plannedByMuscle[mId] || 0;
      const done = doneByMuscle[mId] || 0;
      if (goal > 0 && done >= goal && !goalsNotified[mId]) {
        goalsNotified[mId] = true;
        pushToast(
          `MÚSCULO CONCLUÍDO: ${MUSCLE_LABELS[mId] || mId}!`,
          `${done}/${goal} séries concluídas (+100 XP no final)`,
          'emerald'
        );
      }
    });

    const maxCheckedW = checkedSets.reduce((m, s) => Math.max(m, parseFloat(s?.weight) || 0), 0);
    const prevPr = prs[targetEx.exerciseId]?.weight || 0;
    if (maxCheckedW > 0 && maxCheckedW > prevPr) {
      pushToast(`NOVO RECORDE (PR)!`, `${targetEx.name}: ${maxCheckedW} kg (+50 XP)`, 'orange');
    }

    if (autoStartRest) {
      const primaryMuscle = meta.primarios[0];
      const isLarge = isLargeMuscle(primaryMuscle);
      const restDuration = isLarge ? profile.restLargeSec ?? 120 : profile.restSmallSec ?? 60;
      startRestTimer(restDuration, isLarge ? 'Músculo Grande' : 'Músculo Pequeno');
    }

    return goalsNotified;
  };

  const toggleSetCompleted = (exUid, setId) => {
    if (!activeWorkout) return;
    let toggledToCompleted = false;
    let targetEx = null;
    let toggledSet = null;

    const nextExercises = activeWorkout.exercises.map((ex) => {
      if (ex.uid !== exUid) return ex;
      const last = lastExerciseLog[ex.exerciseId];
      const fallbackRep = last?.reps ? String(last.reps) : parseDefaultRepFromRange(ex.repRange) || '10';
      const fallbackWeight = last?.weight > 0 ? String(last.weight) : '';

      const updatedEx = {
        ...ex,
        sets: ex.sets.map((s) => {
          if (s.id !== setId) return s;
          toggledToCompleted = !s.completed;
          const nextWeight = toggledToCompleted && s.weight === '' ? fallbackWeight : s.weight;
          const nextReps = toggledToCompleted && s.reps === '' ? fallbackRep : s.reps;
          toggledSet = { ...s, weight: nextWeight, reps: nextReps, completed: toggledToCompleted };
          return toggledSet;
        })
      };
      targetEx = updatedEx;
      return updatedEx;
    });

    const goalsNotified =
      toggledToCompleted && targetEx
        ? notifySessionMuscleGoalsAndRest(nextExercises, targetEx, [toggledSet])
        : { ...(activeWorkout.goalsNotified || {}) };

    const updated = { ...activeWorkout, exercises: nextExercises, goalsNotified };
    setActiveWorkout(updated);
    persistState({ activeWorkout: updated });
  };

  const completeExerciseSets = (exUid) => {
    if (!activeWorkout) return;
    let becameDone = false;
    let targetEx = null;
    let completedSets = [];

    const nextExercises = activeWorkout.exercises.map((ex) => {
      if (ex.uid !== exUid) return ex;
      const allDone = ex.sets.length > 0 && ex.sets.every((s) => s.completed);
      becameDone = !allDone;
      const last = lastExerciseLog[ex.exerciseId];
      const fallbackRep = last?.reps ? String(last.reps) : parseDefaultRepFromRange(ex.repRange) || '10';
      const fallbackWeight = last?.weight > 0 ? String(last.weight) : '';

      const nextSets = ex.sets.map((s) => {
        if (!becameDone) return { ...s, completed: false };
        return {
          ...s,
          weight: s.weight === '' ? fallbackWeight : s.weight,
          reps: s.reps === '' ? fallbackRep : s.reps,
          completed: true
        };
      });
      completedSets = becameDone ? nextSets : [];
      targetEx = { ...ex, sets: nextSets };
      return targetEx;
    });

    const goalsNotified =
      becameDone && targetEx
        ? notifySessionMuscleGoalsAndRest(nextExercises, targetEx, completedSets)
        : { ...(activeWorkout.goalsNotified || {}) };

    const updated = { ...activeWorkout, exercises: nextExercises, goalsNotified };
    setActiveWorkout(updated);
    persistState({ activeWorkout: updated });
  };

  const commitFinishWorkout = (exercisesInput, mode = 'complete') => {
    if (!activeWorkout) return;
    const exercisesList = exercisesInput || activeWorkout.exercises || [];
    const muscleSets = {};
    let totalSets = 0;
    let totalVolume = 0;

    const updatedPrs = { ...prs };
    const newPrsSession = [];
    const completedExercises = [];

    exercisesList.forEach((ex) => {
      const meta = getExerciseMeta(ex, allExercises);
      const doneSets = (ex.sets || []).filter((s) => s.completed);
      if (doneSets.length === 0) return;

      totalSets += doneSets.length;
      meta.primarios.forEach((mId) => {
        muscleSets[mId] = (muscleSets[mId] || 0) + doneSets.length;
      });

      let maxWeightThisEx = 0;
      let repsAtMax = 0;
      doneSets.forEach((s) => {
        const w = parseFloat(s.weight) || 0;
        const r = parseInt(s.reps, 10) || 0;
        totalVolume += w * r;
        if (w > maxWeightThisEx) {
          maxWeightThisEx = w;
          repsAtMax = r;
        }
      });

      if (maxWeightThisEx > 0) {
        const prev = updatedPrs[ex.exerciseId];
        if (!prev || maxWeightThisEx > prev.weight) {
          updatedPrs[ex.exerciseId] = {
            weight: maxWeightThisEx,
            reps: repsAtMax,
            date: new Date().toISOString(),
            exerciseName: ex.name,
            muscle: meta.muscle
          };
          newPrsSession.push({
            exerciseName: ex.name,
            weight: maxWeightThisEx,
            prevWeight: prev?.weight || 0
          });
        }
      }

      completedExercises.push({
        ...ex,
        muscle: meta.muscle,
        primarios: meta.primarios,
        secundarios: meta.secundarios,
        tipo: meta.tipo
      });
    });

    if (totalSets === 0 && mode !== 'as_marked') {
      pushToast('Nenhuma série concluída', 'Marque pelo menos 1 série antes de finalizar.', 'orange');
      return;
    }

    const plannedByMuscle = getPlannedMuscleTotals(exercisesList);
    const goalsHit = [];
    if (totalSets > 0) {
      Object.entries(plannedByMuscle).forEach(([mId, target]) => {
        if (target > 0 && (muscleSets[mId] || 0) >= target) {
          goalsHit.push(MUSCLE_LABELS[mId] || mId);
        }
      });
    }
    const plannedKeys = Object.keys(plannedByMuscle);
    const allGoalsMet = totalSets > 0 && plannedKeys.length > 0 && goalsHit.length === plannedKeys.length;

    const xpSets = totalSets * 10;
    const xpGoals = goalsHit.length * 100;
    const xpPrs = newPrsSession.length * 50;
    const xpCompletion = 150;
    const baseWorkoutXp = xpSets + xpGoals + xpPrs + xpCompletion;

    const durationSec = Math.max(
      60,
      Math.floor((Date.now() - new Date(activeWorkout.startedAt).getTime()) / 1000)
    );

    const wasTodayActive = streakInfo.todayIsActive;

    const completedRecordDraft = {
      id: activeWorkout.id,
      type: 'musculacao',
      splitId: activeWorkout.splitId,
      splitName: activeWorkout.splitName,
      startedAt: activeWorkout.startedAt,
      finishedAt: new Date().toISOString(),
      durationSec,
      totalSets,
      totalVolume: Math.round(totalVolume),
      muscleSets,
      goalsHit,
      allGoalsMet,
      newPrsCount: newPrsSession.length,
      xpGained: baseWorkoutXp,
      exercises: completedExercises
    };

    const nextHistoryDraft = [completedRecordDraft, ...history];
    const nextPrBreakCount = prBreakCount + newPrsSession.length;

    const {
      nextStreak,
      syncedProfile,
      newlyForged,
      xpAchievements,
      nextAchievementLevels
    } = processAchievementsAndStreak({
      nextHistory: nextHistoryDraft,
      nextPrs: updatedPrs,
      nextPrBreakCount
    });

    const totalXpGained = baseWorkoutXp + xpAchievements;
    const completedRecord = { ...completedRecordDraft, xpGained: totalXpGained };
    const nextHistory = [completedRecord, ...history];
    const nextXp = xp + totalXpGained;

    setHistory(nextHistory);
    setProfile(syncedProfile);
    setXp(nextXp);
    setPrs(updatedPrs);
    setPrBreakCount(nextPrBreakCount);
    setAchievementLevels(nextAchievementLevels);
    setActiveWorkout(null);
    setFinishChoiceModal(null);
    setRestRunning(false);
    setRestSeconds(0);
    setElapsedSeconds(0);

    persistState({
      history: nextHistory,
      profile: syncedProfile,
      xp: nextXp,
      prs: updatedPrs,
      prBreakCount: nextPrBreakCount,
      achievementLevels: nextAchievementLevels,
      activeWorkout: null
    });

    if (!wasTodayActive && nextStreak.todayIsActive) {
      setIgnitionOverlay({
        id: Date.now(),
        streakCount: nextStreak.currentStreak,
        isBonus: nextStreak.thisWeekBonusCount > 0,
        thisWeekCount: nextStreak.thisWeekCount,
        displayGoal: nextStreak.displayGoal
      });
    }

    setPostWorkoutSummary({
      record: completedRecord,
      xpBreakdown: { xpSets, xpGoals, xpPrs, xpCompletion, xpAchievements, totalXpGained },
      newPrsSession,
      newlyUnlockedTrophies: newlyForged,
      prevLevel: getLevelInfo(xp).level,
      newLevel: getLevelInfo(nextXp).level
    });
  };

  const handleFinishClick = () => {
    if (!activeWorkout) return;
    const exercises = activeWorkout.exercises || [];
    const totalSetsCount = exercises.reduce((sum, ex) => sum + (ex.sets?.length || 0), 0);
    const doneSetsCount = exercises.reduce(
      (sum, ex) => sum + (ex.sets || []).filter((s) => s.completed).length,
      0
    );
    const pendingSetsCount = Math.max(0, totalSetsCount - doneSetsCount);

    if (doneSetsCount > 0 && pendingSetsCount === 0) {
      commitFinishWorkout(exercises, 'complete');
      return;
    }

    setFinishChoiceModal({
      totalSetsCount,
      doneSetsCount,
      pendingSetsCount
    });
  };

  const handleCompleteRemainingAndFinish = () => {
    if (!activeWorkout) return;
    const completedExercises = (activeWorkout.exercises || []).map((ex) => {
      const last = lastExerciseLog[ex.exerciseId];
      const fallbackRep = last?.reps ? String(last.reps) : parseDefaultRepFromRange(ex.repRange) || '10';
      const fallbackWeight = last?.weight > 0 ? String(last.weight) : '';
      return {
        ...ex,
        sets: (ex.sets || []).map((s) =>
          s.completed
            ? s
            : {
                ...s,
                weight: s.weight === '' ? fallbackWeight : s.weight,
                reps: s.reps === '' ? fallbackRep : s.reps,
                completed: true
              }
        )
      };
    });
    commitFinishWorkout(completedExercises, 'complete_all');
  };

  const saveActiveWorkoutChangesToRoutine = () => {
    if (!activeWorkout) return;
    const targetSplit = activeSplits.find((s) => s.id === activeWorkout.splitId);
    if (!targetSplit) return;

    const nextPlanned = (activeWorkout.exercises || []).map((ex, idx) => {
      const meta = getExerciseMeta(ex, allExercises);
      return {
        uid: `plan_${targetSplit.id}_${ex.exerciseId}_${idx}`,
        exerciseId: ex.exerciseId,
        name: ex.name,
        muscle: meta.muscle,
        primarios: meta.primarios,
        secundarios: meta.secundarios,
        tipo: meta.tipo,
        sets: Math.min(10, Math.max(1, ex.sets?.length || 3)),
        repRange: ex.repRange || '8-12'
      };
    });

    const summary = calculateSplitMuscleSummary(nextPlanned, allExercises);
    const updatedRoutine = normalizeRoutine(
      {
        ...routine,
        splits: activeSplits.map((sp) =>
          sp.id === targetSplit.id
            ? {
                ...sp,
                exercises: nextPlanned,
                muscles: summary.musclesList.map((m) => ({ id: m.id, target: m.sets }))
              }
            : sp
        )
      },
      muscleTargets,
      allExercises
    );

    setRoutine(updatedRoutine);
    persistState({ routine: updatedRoutine });
    pushToast('Ficha atualizada!', `${targetSplit.name} salvo com as alterações da sessão.`, 'emerald');
  };

  const cancelActiveWorkout = () => {
    setConfirmModal({
      title: 'Cancelar treino atual?',
      message: 'As séries marcadas nesta sessão serão descartadas.',
      confirmLabel: 'Descartar treino',
      danger: true,
      onConfirm: () => {
        setActiveWorkout(null);
        setRestRunning(false);
        setRestSeconds(0);
        setElapsedSeconds(0);
        persistState({ activeWorkout: null });
        setConfirmModal(null);
      }
    });
  };

  const deleteHistoryItem = (id) => {
    setConfirmModal({
      title: 'Excluir registro?',
      message: 'Este treino será removido permanentemente do seu histórico.',
      confirmLabel: 'Excluir',
      danger: true,
      onConfirm: () => {
        const nextHistory = history.filter((w) => w.id !== id);
        setHistory(nextHistory);
        persistState({ history: nextHistory });
        setConfirmModal(null);
      }
    });
  };

  const saveAllSettings = ({ routine: nextRoutine, profile: nextProfile, muscleTargets: nextTargetsInput }) => {
    const normalizedRoutine = normalizeRoutine(nextRoutine, muscleTargets, allExercises);
    const nextTargets = {
      ...DEFAULT_TARGETS,
      ...muscleTargets,
      ...(nextTargetsInput || {})
    };

    const mergedBase = { ...profile, ...nextProfile, profileV2Completed: true };
    const updatedWithGoalRules = applyWeeklyGoalUpdate(
      profile,
      mergedBase.weeklyGoal,
      mergedBase.streakPauseEnabled
    );
    const mergedProfile = { ...mergedBase, ...updatedWithGoalRules };
    const recalculatedStreak = calculateForgeStreak(history, cardioHistory, mergedProfile);
    const finalProfile = {
      ...mergedProfile,
      currentStreak: recalculatedStreak.currentStreak,
      bestStreak: recalculatedStreak.bestStreak
    };

    setRoutine(normalizedRoutine);
    setMuscleTargets(nextTargets);
    setProfile(finalProfile);
    setShowSettingsModal(false);

    persistState({
      routine: normalizedRoutine,
      muscleTargets: nextTargets,
      profile: finalProfile
    });
    pushToast('Configurações salvas!', 'Sua ficha, metas e preferências foram atualizadas.', 'emerald');
  };

  const handleToggleWeeklyGoals = () => {
    const nextProfile = {
      ...profile,
      weeklyVolumeGoalsEnabled: !(profile.weeklyVolumeGoalsEnabled ?? true)
    };
    setProfile(nextProfile);
    persistState({ profile: nextProfile });
  };

  const toggleSoundEnabled = () => {
    const nextSound = !soundEnabled;
    const nextProfile = { ...profile, soundEnabled: nextSound };
    setSoundEnabled(nextSound);
    setProfile(nextProfile);
    persistState({ profile: nextProfile });
  };

  const toggleKeepAwake = () => {
    const nextProfile = {
      ...profile,
      keepScreenAwake: !(profile.keepScreenAwake ?? true)
    };
    setProfile(nextProfile);
    persistState({ profile: nextProfile });
  };

  const toggleVibrateOnRest = () => {
    const nextProfile = {
      ...profile,
      vibrateOnRestEnd: !(profile.vibrateOnRestEnd ?? true)
    };
    setProfile(nextProfile);
    persistState({ profile: nextProfile });
  };

  const saveBodyLog = (entry) => {
    const exists = bodyLogs.some((item) => item.id === entry.id);
    const nextBodyLogs = (
      exists
        ? bodyLogs.map((item) => (item.id === entry.id ? entry : item))
        : [entry, ...bodyLogs]
    ).sort((a, b) => new Date(`${b.date}T12:00:00`) - new Date(`${a.date}T12:00:00`));

    const latestWeight = Number(nextBodyLogs[0]?.peso) || Number(entry.peso) || profile.weightKg || 80;
    const mlPerKg =
      profile.goal === 'emagrecer' || (profile.weeklyGoal || 4) >= 4 ? 40 : 35;
    const recalibratedWaterGoal = Math.round((latestWeight * mlPerKg) / 50) * 50;

    const nextProfile = {
      ...profile,
      weightKg: latestWeight,
      waterGoalMl: recalibratedWaterGoal
    };

    setBodyLogs(nextBodyLogs);
    setProfile(nextProfile);
    persistState({ bodyLogs: nextBodyLogs, profile: nextProfile });
    pushToast(
      'Peso registrado!',
      `${latestWeight} kg • Meta de água recalibrada para ${recalibratedWaterGoal.toLocaleString('pt-BR')} ml`,
      'cyan'
    );
  };

  const deleteBodyLog = (id) => {
    setConfirmModal({
      title: 'Excluir registro corporal?',
      message: 'Esta medição será removida do seu histórico.',
      confirmLabel: 'Excluir',
      danger: true,
      onConfirm: () => {
        const nextBodyLogs = bodyLogs.filter((b) => b.id !== id);
        setBodyLogs(nextBodyLogs);
        persistState({ bodyLogs: nextBodyLogs });
        setConfirmModal(null);
      }
    });
  };

  const applyImportedRoutine = ({ routine: importedRoutine, customExercises: importedCustom = [] }) => {
    const existingIds = new Set(customExercises.map((e) => e.id));
    const newCustom = importedCustom.filter((e) => e?.id && !existingIds.has(e.id));
    const mergedCustom = [...customExercises, ...newCustom];
    const combinedPool = [...DEFAULT_EXERCISES, ...mergedCustom.map((e) => normalizeExercise(e))];
    const normalizedRoutine = normalizeRoutine(importedRoutine, muscleTargets, combinedPool);

    setCustomExercises(mergedCustom);
    setRoutine(normalizedRoutine);
    setRoutineShareModal(null);
    setShowSettingsModal(false);

    persistState({
      customExercises: mergedCustom,
      routine: normalizedRoutine
    });
    pushToast('Ficha importada!', 'A nova ficha já está pronta para treinar.', 'emerald');
  };

  const handleCompleteOnboarding = ({ profile: nextProfile, routine: nextRoutine, openBuilder }) => {
    const normalizedRoutine = normalizeRoutine(nextRoutine, muscleTargets, allExercises);
    const nextTargets = { ...DEFAULT_TARGETS, ...muscleTargets };

    setProfile(nextProfile);
    setRoutine(normalizedRoutine);
    setMuscleTargets(nextTargets);
    setOnboardingMode(null);

    persistState({
      profile: nextProfile,
      routine: normalizedRoutine,
      muscleTargets: nextTargets
    });

    if (openBuilder) {
      setSettingsInitialTab('ficha');
      setShowSettingsModal(true);
    } else {
      pushToast('Perfil pronto!', 'Bem-vindo à FORJA.', 'orange');
    }
  };

  const handleGoogleSignIn = async () => {
    setAuthError('');
    setSigningIn(true);
    try {
      await signInWithPopup(auth, new GoogleAuthProvider());
    } catch (err) {
      console.error('Erro ao entrar com Google:', err);
      if (err?.code === 'auth/popup-closed-by-user') {
        setAuthError('Login cancelado. Tente novamente quando quiser entrar.');
      } else {
        setAuthError('Não foi possível entrar com o Google. Verifique sua conexão e tente novamente.');
      }
    } finally {
      setSigningIn(false);
    }
  };

  const handleSignOut = async () => {
    try {
      await signOut(auth);
      setShowSettingsModal(false);
    } catch (err) {
      console.error('Erro ao sair da conta:', err);
      pushToast('Erro ao sair', 'Não foi possível encerrar a sessão. Tente novamente.', 'rose');
    }
  };

  // ============================================================================
  // TELAS DE AUTENTICAÇÃO E ONBOARDING
  // ============================================================================
  if (authLoading || !user) {
    return (
      <LoginScreen
        authLoading={authLoading}
        signingIn={signingIn}
        authError={authError}
        onGoogleSignIn={handleGoogleSignIn}
      />
    );
  }

  if (remoteLoaded && onboardingMode === 'new') {
    return (
      <OnboardingModal
        mode="new"
        initialProfile={profile}
        legacyTargets={muscleTargets}
        onComplete={handleCompleteOnboarding}
      />
    );
  }

  const activeSplitObj = activeWorkout
    ? activeSplits.find((s) => s.id === activeWorkout.splitId)
    : null;

  const hasSessionRoutineDiff = (() => {
    if (!activeWorkout || !activeSplitObj || !Array.isArray(activeSplitObj.exercises)) return false;
    const sessionExs = activeWorkout.exercises || [];
    const planExs = activeSplitObj.exercises || [];
    if (sessionExs.length !== planExs.length) return true;
    return sessionExs.some(
      (sEx, idx) =>
        sEx.exerciseId !== planExs[idx].exerciseId ||
        (sEx.sets?.length || 0) !== (Number(planExs[idx].sets) || 3)
    );
  })();

  const openSettingsTab = (tabName = 'ficha') => {
    setSettingsInitialTab(tabName);
    setShowSettingsModal(true);
  };

  // ============================================================================
  // RENDERIZAÇÃO PRINCIPAL
  // ============================================================================
  return (
    <div className="min-h-screen bg-[#070709] text-zinc-100 font-sans antialiased selection:bg-orange-500/30 selection:text-orange-200 pb-28 md:pb-10">
      {/* TOASTS */}
      <div className="fixed top-4 left-1/2 -translate-x-1/2 z-50 w-[92%] max-w-md space-y-2 pointer-events-none">
        {toasts.map((t) => (
          <div
            key={t.id}
            className={`pointer-events-auto flex items-center gap-3 px-4 py-3 rounded-2xl border shadow-2xl backdrop-blur-md transition-all animate-forja-slide ${
              t.tone === 'orange'
                ? 'bg-orange-950/90 border-orange-500/50 text-orange-100'
                : t.tone === 'cyan'
                  ? 'bg-cyan-950/90 border-cyan-400/50 text-cyan-100'
                  : t.tone === 'rose'
                    ? 'bg-rose-950/90 border-rose-500/50 text-rose-100'
                    : 'bg-emerald-950/90 border-emerald-500/50 text-emerald-100'
            }`}
          >
            <div className="shrink-0">
              {t.badge ? (
                <ForgeBadge
                  shape={t.badge.shape}
                  icon={t.badge.icon}
                  level={t.badge.level}
                  size="xs"
                />
              ) : t.tone === 'orange' ? (
                <Sparkles className="w-5 h-5 text-orange-400" />
              ) : t.tone === 'cyan' ? (
                <Droplets className="w-5 h-5 text-cyan-300" />
              ) : t.tone === 'rose' ? (
                <HeartPulse className="w-5 h-5 text-rose-400" />
              ) : (
                <CheckCircle2 className="w-5 h-5 text-emerald-400" />
              )}
            </div>
            <div className="min-w-0">
              <p className="text-sm font-bold leading-tight">{t.title}</p>
              <p className="text-xs opacity-80 truncate">{t.subtitle}</p>
            </div>
          </div>
        ))}
      </div>

      {/* HEADER ENXUTO COM LOGO /icon-192.png */}
      <header className="border-b border-white/[0.08] bg-[#070709]/90 backdrop-blur-xl sticky top-0 z-30">
        <div className="max-w-3xl mx-auto px-4 h-14 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[#16181d] border border-orange-500/35 p-1 flex items-center justify-center shadow-lg shadow-orange-500/15">
              <img src="/icon-192.png" alt="FORJA" className="w-full h-full object-contain rounded-lg" />
            </div>
            <div>
              <span className="font-black tracking-[0.16em] text-base text-white">FORJA</span>
              <span className="hidden sm:inline text-[11px] text-zinc-500 ml-2 font-semibold">
                Treino • Cardio • Água
              </span>
            </div>
          </div>

          {/* Nav Desktop */}
          <nav className="hidden md:flex items-center gap-1">
            {[
              { id: 'treinar', label: 'Treinar', icon: Dumbbell },
              { id: 'historico', label: 'Histórico', icon: History },
              { id: 'trofeus', label: 'Conquistas', icon: Trophy },
              { id: 'recordes', label: 'Recordes', icon: Medal }
            ].map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-sm font-bold transition ${
                    active
                      ? 'bg-orange-500/15 text-orange-400 border border-orange-500/35'
                      : 'text-zinc-400 hover:text-zinc-200 hover:bg-white/[0.05]'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {item.label}
                </button>
              );
            })}
          </nav>

          <div className="flex items-center gap-2">
            <span
              className={`inline-flex items-center gap-1.5 text-[11px] font-bold px-2.5 py-1 rounded-full border ${
                !isOnline || syncStatus === 'offline'
                  ? 'bg-amber-500/10 border-amber-500/30 text-amber-300'
                  : syncStatus === 'synced'
                    ? 'bg-emerald-500/10 border-emerald-500/25 text-emerald-400'
                    : syncStatus === 'syncing'
                      ? 'bg-orange-500/10 border-orange-500/25 text-orange-400'
                      : 'forja-surface text-zinc-400'
              }`}
            >
              <span
                className={`w-1.5 h-1.5 rounded-full ${
                  !isOnline || syncStatus === 'offline'
                    ? 'bg-amber-400'
                    : syncStatus === 'synced'
                      ? 'bg-emerald-400'
                      : syncStatus === 'syncing'
                        ? 'bg-orange-400 animate-pulse'
                        : 'bg-zinc-500'
                }`}
              />
              {!isOnline || syncStatus === 'offline'
                ? 'Offline'
                : syncStatus === 'synced'
                  ? 'Nuvem'
                  : syncStatus === 'syncing'
                    ? 'Salvando'
                    : 'Local'}
            </span>
            <button
              onClick={() => openSettingsTab('ficha')}
              className="p-2 rounded-xl forja-surface hover:border-orange-500/40 text-zinc-300 transition"
              title="Configurações e Ficha"
            >
              <Settings className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* INDICADOR DISCRETO SOMENTE QUANDO OFFLINE */}
        {!isOnline && (
          <div className="bg-amber-950/60 border-t border-amber-500/30 px-4 py-1.5 text-center">
            <p className="text-[11px] font-bold text-amber-200 inline-flex items-center gap-1.5">
              <WifiOff className="w-3.5 h-3.5 text-amber-400" />
              Modo offline — sincroniza ao reconectar
            </p>
          </div>
        )}
      </header>

      {/* CONTEÚDO PRINCIPAL */}
      <main className="max-w-3xl mx-auto px-4 pt-4">
        {activeTab === 'treinar' && !activeWorkout && (
          <DashboardView
            levelInfo={levelInfo}
            xp={xp}
            streakInfo={streakInfo}
            achievementsState={achievementsState}
            weeklyMuscleSummary={weeklyMuscleSummary}
            routine={routine}
            allExercises={allExercises}
            splitInsights={splitInsights}
            todayWater={todayWater}
            todayCardio={todayCardio}
            onAdjustWater={adjustWater}
            onOpenCardio={() => setShowCardioModal(true)}
            onStartWorkout={(splitId) => startWorkout(splitId)}
            onOpenFichaSettings={() => openSettingsTab('ficha')}
            onOpenStreakSettings={() => openSettingsTab('ofensiva')}
            onOpenConquistas={() => setActiveTab('trofeus')}
            onOpenHeatMap={() => {
              setHistorySection('evolucao');
              setEvolutionSubTab('musculos');
              setActiveTab('historico');
            }}
          />
        )}

        {activeTab === 'treinar' && activeWorkout && (
          <ActiveWorkoutView
            workout={activeWorkout}
            activeSplit={activeSplitObj}
            allExercises={allExercises}
            history={history}
            elapsedSeconds={elapsedSeconds}
            prs={prs}
            lastExerciseLog={lastExerciseLog}
            exerciseNotes={exerciseNotes}
            profile={profile}
            keepScreenAwake={profile.keepScreenAwake ?? true}
            wakeLockActive={wakeLockActive}
            vibrateOnRestEnd={profile.vibrateOnRestEnd ?? true}
            soundEnabled={soundEnabled}
            onToggleKeepAwake={toggleKeepAwake}
            onToggleVibrate={toggleVibrateOnRest}
            onToggleSound={toggleSoundEnabled}
            hasSessionRoutineDiff={hasSessionRoutineDiff}
            onSaveChangesToRoutine={saveActiveWorkoutChangesToRoutine}
            onOpenPicker={() => setPickerState({ mode: 'add' })}
            onReplaceExercise={(targetUid, initialMuscle) =>
              setPickerState({ mode: 'replace', targetUid, initialMuscle })
            }
            onCompleteExercise={completeExerciseSets}
            onAddSet={addSetToExercise}
            onUpdateSet={updateSetField}
            onToggleSet={toggleSetCompleted}
            onRemoveSet={removeSet}
            onRemoveExercise={removeExerciseFromWorkout}
            onSaveExerciseNote={saveExerciseNote}
            onOpenEvolution={(exerciseId, exerciseName) =>
              setEvolutionModalTarget({ exerciseId, exerciseName })
            }
            onOpenGuide={(ex) => setGuideExercise(ex)}
            onFinish={handleFinishClick}
            onCancel={cancelActiveWorkout}
          />
        )}

        {activeTab === 'historico' && (
          <HistoryView
            history={history}
            cardioHistory={cardioHistory}
            waterLogs={waterLogs}
            bodyLogs={bodyLogs}
            allExercises={allExercises}
            prs={prs}
            exerciseNotes={exerciseNotes}
            muscleTargets={muscleTargets}
            profile={profile}
            levelInfo={levelInfo}
            weeklyVolumeGoalsEnabled={profile.weeklyVolumeGoalsEnabled ?? true}
            section={historySection}
            onSectionChange={setHistorySection}
            evolutionTab={evolutionSubTab}
            onEvolutionTabChange={setEvolutionSubTab}
            onSaveBodyLog={saveBodyLog}
            onDeleteBodyLog={deleteBodyLog}
            onToggleWeeklyGoals={handleToggleWeeklyGoals}
            onOpenWeeklyTargetsSettings={() => openSettingsTab('metas')}
            onRepeat={(w) => startWorkout(w.splitId, w.exercises, w.splitName)}
            onShareWorkout={(w) => setShareWorkoutRecord(w)}
            onDeleteWorkout={deleteHistoryItem}
            onDeleteCardio={deleteCardioItem}
          />
        )}

        {activeTab === 'trofeus' && (
          <TrophiesView
            achievementsState={achievementsState}
            onOpenFichaSettings={() => openSettingsTab('ficha')}
          />
        )}

        {activeTab === 'recordes' && (
          <RecordsView
            prs={prs}
            lifetimeStats={lifetimeStats}
            allExercises={allExercises}
            onOpenEvolution={(exerciseId, exerciseName) =>
              setEvolutionModalTarget({ exerciseId, exerciseName })
            }
          />
        )}
      </main>

      {/* CRONÔMETRO DE DESCANSO FLUTUANTE */}
      {activeWorkout && activeTab === 'treinar' && (
        <RestTimerBar
          restSeconds={restSeconds}
          restTotal={restTotal}
          restLabel={restLabel}
          restRunning={restRunning}
          restLargeSec={profile.restLargeSec ?? 120}
          restSmallSec={profile.restSmallSec ?? 60}
          autoStartRest={autoStartRest}
          soundEnabled={soundEnabled}
          expanded={showTimerExpanded}
          onToggleExpand={() => setShowTimerExpanded((v) => !v)}
          onStartPreset={(sec, label) => startRestTimer(sec, label)}
          onToggleRun={() => {
            if (restSeconds === 0) startRestTimer(restTotal, restLabel);
            else setRestRunning((r) => !r);
          }}
          onAdjust={(delta) => setRestSeconds((s) => Math.max(0, s + delta))}
          onSkip={() => {
            setRestRunning(false);
            setRestSeconds(0);
          }}
          onToggleAuto={() => setAutoStartRest((v) => !v)}
          onToggleSound={toggleSoundEnabled}
        />
      )}

      {/* NAVEGAÇÃO INFERIOR ESTILO APP NATIVO (DOCK FLUTUANTE MOBILE) */}
      <nav className="md:hidden fixed bottom-3 inset-x-3 z-30 pb-safe">
        <div className="max-w-md mx-auto bg-[#101114]/90 backdrop-blur-xl border border-white/[0.08] rounded-2xl shadow-2xl grid grid-cols-4 h-16 px-1">
          {[
            { id: 'treinar', label: activeWorkout ? 'Em Treino' : 'Treinar', icon: Dumbbell },
            { id: 'historico', label: 'Histórico', icon: History },
            { id: 'trofeus', label: 'Conquistas', icon: Trophy },
            { id: 'recordes', label: 'Recordes', icon: Medal }
          ].map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`flex flex-col items-center justify-center gap-1 transition relative rounded-xl ${
                  active ? 'text-orange-400' : 'text-zinc-500 hover:text-zinc-300'
                }`}
              >
                {active && (
                  <span className="absolute top-1 w-6 h-0.5 rounded-full bg-gradient-to-r from-orange-500 to-amber-400 shadow-[0_0_8px_rgba(249,115,22,0.8)]" />
                )}
                {item.id === 'treinar' && activeWorkout && (
                  <span className="absolute top-2.5 right-6 w-2 h-2 rounded-full bg-orange-400 animate-ping" />
                )}
                <Icon className="w-5 h-5" />
                <span className="text-[11px] font-bold">{item.label}</span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* MODAIS */}
      <ForgeIgnitionOverlay event={ignitionOverlay} onClose={() => setIgnitionOverlay(null)} />

      {remoteLoaded && onboardingMode === 'v1-migration' && (
        <OnboardingModal
          mode="v1-migration"
          initialProfile={profile}
          legacyTargets={muscleTargets}
          onComplete={handleCompleteOnboarding}
        />
      )}

      {pickerState && activeWorkout && (
        <ExercisePickerModal
          title={pickerState.mode === 'replace' ? 'Substituir Exercício' : 'Adicionar Exercício Extra'}
          subtitle="Altera apenas esta sessão (você pode salvar na ficha se quiser)"
          activeSplit={activeSplitObj}
          initialMuscle={pickerState.initialMuscle}
          allExercises={allExercises}
          onSelect={(exercise) => {
            if (pickerState.mode === 'replace' && pickerState.targetUid) {
              replaceExerciseInWorkout(pickerState.targetUid, exercise);
            } else {
              addExerciseToWorkout(exercise);
            }
          }}
          onCreateCustom={saveCustomExercise}
          onOpenGuide={(ex) => setGuideExercise(ex)}
          onClose={() => setPickerState(null)}
        />
      )}

      {finishChoiceModal && activeWorkout && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="forja-card rounded-3xl p-6 w-full max-w-sm shadow-2xl space-y-4 animate-forja-slide">
            <div>
              <h3 className="text-lg font-black text-white">Finalizar Treino</h3>
              <p className="text-xs text-zinc-400 mt-1">
                {finishChoiceModal.pendingSetsCount > 0
                  ? `Você ainda tem ${finishChoiceModal.pendingSetsCount} série(s) sem check nesta sessão (${finishChoiceModal.doneSetsCount}/${finishChoiceModal.totalSetsCount} feitas).`
                  : 'Nenhum exercício marcado na ficha ainda. Deseja registrar o tempo do treino?'}
              </p>
            </div>

            <div className="space-y-2.5">
              {finishChoiceModal.pendingSetsCount > 0 && (
                <button
                  type="button"
                  onClick={handleCompleteRemainingAndFinish}
                  className="w-full py-3.5 px-4 rounded-2xl forja-ember-btn text-zinc-950 font-black text-xs flex items-center justify-center gap-2 transition active:scale-[0.99]"
                >
                  <CheckCheck className="w-4 h-4 shrink-0" />
                  <span>Marcar ficha restante como concluída e finalizar</span>
                </button>
              )}

              <button
                type="button"
                onClick={() => commitFinishWorkout(activeWorkout.exercises, 'as_marked')}
                className="w-full py-3 px-4 rounded-2xl bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/40 text-emerald-300 font-bold text-xs flex items-center justify-center gap-2 transition"
              >
                <Clock className="w-4 h-4 shrink-0" />
                <span>Finalizar só com o que marquei / tempo de treino</span>
              </button>

              <button
                type="button"
                onClick={() => setFinishChoiceModal(null)}
                className="w-full py-2.5 rounded-xl forja-surface hover:bg-zinc-800 text-zinc-300 font-semibold text-xs transition"
              >
                Continuar treinando
              </button>
            </div>
          </div>
        </div>
      )}

      {showCardioModal && (
        <CardioModal
          todayCardio={todayCardio}
          onLog={logCardioSession}
          onClose={() => setShowCardioModal(false)}
        />
      )}

      {showSettingsModal && (
        <SettingsModal
          initialTab={settingsInitialTab}
          routine={routine}
          profile={profile}
          muscleTargets={muscleTargets}
          allExercises={allExercises}
          autoStartRest={autoStartRest}
          soundEnabled={soundEnabled}
          user={user}
          onCreateCustomExercise={saveCustomExercise}
          onOpenGuide={(ex) => setGuideExercise(ex)}
          onOpenShareRoutine={(draftRot) =>
            setRoutineShareModal({ mode: 'export', routine: draftRot || routine })
          }
          onOpenImportRoutine={() => setRoutineShareModal({ mode: 'import-input' })}
          onOpenBodyMetrics={() => {
            setShowSettingsModal(false);
            setHistorySection('evolucao');
            setEvolutionSubTab('corpo');
            setActiveTab('historico');
          }}
          onToggleAutoRest={() => setAutoStartRest((v) => !v)}
          onToggleSound={toggleSoundEnabled}
          onSave={saveAllSettings}
          onSignOut={handleSignOut}
          onClose={() => setShowSettingsModal(false)}
        />
      )}

      {postWorkoutSummary && (
        <PostWorkoutModal
          summary={postWorkoutSummary}
          levelInfo={levelInfo}
          onClose={() => setPostWorkoutSummary(null)}
        />
      )}

      {shareWorkoutRecord && (
        <ShareCardModal
          record={shareWorkoutRecord}
          levelInfo={levelInfo}
          onClose={() => setShareWorkoutRecord(null)}
        />
      )}

      {evolutionModalTarget && (
        <ExerciseEvolutionModal
          exerciseId={evolutionModalTarget.exerciseId}
          exerciseName={evolutionModalTarget.exerciseName}
          history={history}
          allExercises={allExercises}
          prs={prs}
          onClose={() => setEvolutionModalTarget(null)}
        />
      )}

      <ExerciseGuideModal
        exercise={guideExercise}
        allExercises={allExercises}
        onClose={() => setGuideExercise(null)}
      />

      {routineShareModal && (
        <RoutineShareModal
          mode={routineShareModal.mode}
          routine={routineShareModal.routine || routine}
          allExercises={allExercises}
          initialImportData={routineShareModal.initialImportData || null}
          onApplyImportedRoutine={applyImportedRoutine}
          onClose={() => setRoutineShareModal(null)}
        />
      )}

      {confirmModal && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="forja-card rounded-3xl p-6 w-full max-w-sm shadow-2xl animate-forja-slide">
            <h3 className="text-lg font-bold text-white">{confirmModal.title}</h3>
            <p className="text-sm text-zinc-400 mt-2">{confirmModal.message}</p>
            <div className="flex gap-3 mt-6">
              <button
                onClick={() => setConfirmModal(null)}
                className="flex-1 py-3 rounded-xl forja-surface hover:bg-zinc-800 text-zinc-200 font-semibold text-sm transition"
              >
                Voltar
              </button>
              <button
                onClick={confirmModal.onConfirm}
                className={`flex-1 py-3 rounded-xl font-bold text-sm transition ${
                  confirmModal.danger
                    ? 'bg-rose-500/90 hover:bg-rose-500 text-white'
                    : 'bg-emerald-500 hover:bg-emerald-400 text-zinc-950'
                }`}
              >
                {confirmModal.confirmLabel}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
