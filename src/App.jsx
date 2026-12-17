import React, { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import {
  Dumbbell,
  Trophy,
  History,
  Medal,
  Flame,
  Plus,
  Minus,
  Check,
  Clock,
  Play,
  Pause,
  RotateCcw,
  Settings,
  ChevronDown,
  ChevronUp,
  Trash2,
  Sparkles,
  Award,
  Zap,
  Search,
  X,
  Volume2,
  VolumeX,
  RefreshCw,
  Crown,
  CheckCircle2,
  TrendingUp,
  Calendar,
  Droplets,
  HeartPulse,
  Activity,
  Square,
  LogOut
} from 'lucide-react';
import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider, signInWithPopup, signOut, onAuthStateChanged } from 'firebase/auth';
import { getFirestore, doc, setDoc, onSnapshot } from 'firebase/firestore';

// ============================================================================
// CONFIGURAÇÃO DO FIREBASE (Produção)
// ============================================================================
const firebaseConfig = {
  apiKey: "AIzaSyCM2yslpJiigtpqt4e6nUFydwgnVngr4XQ",
  authDomain: "forja-app-3e8bd.firebaseapp.com",
  projectId: "forja-app-3e8bd",
  storageBucket: "forja-app-3e8bd.firebasestorage.app",
  messagingSenderId: "348414488652",
  appId: "1:348414488652:web:c67018410acdb404bf04e9"
};

const appId = "forja-prod";
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

// ============================================================================
// CONSTANTES DE DOMÍNIO: DIVISÃO, EXERCÍCIOS, CARDIO, RANKS E TROFÉUS
// ============================================================================
const DEFAULT_SPLITS = [
  {
    id: 'peito_ombro',
    code: 'A',
    name: 'Peito & Ombro',
    shortName: 'Peito/Ombro',
    muscles: [
      { id: 'peito', name: 'Peito', defaultTarget: 16 },
      { id: 'ombro', name: 'Ombro', defaultTarget: 12 }
    ]
  },
  {
    id: 'costas_trapezio',
    code: 'B',
    name: 'Costas & Trapézio',
    shortName: 'Costas/Trap',
    muscles: [
      { id: 'costas', name: 'Costas', defaultTarget: 16 },
      { id: 'trapezio', name: 'Trapézio', defaultTarget: 12 }
    ]
  },
  {
    id: 'biceps_triceps',
    code: 'C',
    name: 'Bíceps & Tríceps',
    shortName: 'Braços',
    muscles: [
      { id: 'biceps', name: 'Bíceps', defaultTarget: 12 },
      { id: 'triceps', name: 'Tríceps', defaultTarget: 12 }
    ]
  },
  {
    id: 'perna',
    code: 'D',
    name: 'Perna Completo',
    shortName: 'Pernas',
    muscles: [
      { id: 'perna', name: 'Perna', defaultTarget: 16 }
    ]
  }
];

const DEFAULT_TARGETS = {
  peito: 16,
  ombro: 12,
  costas: 16,
  trapezio: 12,
  biceps: 12,
  triceps: 12,
  perna: 16
};

const DEFAULT_PROFILE = {
  weightKg: 80,
  heightCm: 170,
  waterGoalMl: 3000,
  cardioGoalMin: 25
};

const MUSCLE_LABELS = {
  peito: 'Peito',
  ombro: 'Ombro',
  costas: 'Costas',
  trapezio: 'Trapézio',
  biceps: 'Bíceps',
  triceps: 'Tríceps',
  perna: 'Perna'
};

const CARDIO_MODALITIES = [
  { id: 'esteira', name: 'Esteira (Caminhada/Inclinada)' },
  { id: 'corrida', name: 'Corrida' },
  { id: 'bicicleta', name: 'Bicicleta' },
  { id: 'eliptico', name: 'Elíptico' },
  { id: 'escada', name: 'Escada' },
  { id: 'corda', name: 'Pular Corda' }
];

const CARDIO_INTENSITIES = [
  { id: 'leve', label: 'Leve' },
  { id: 'moderado', label: 'Moderado' },
  { id: 'intenso', label: 'Intenso' }
];

const DEFAULT_EXERCISES = [
  // Peito
  { id: 'supino_reto', name: 'Supino Reto (Barra)', muscle: 'peito' },
  { id: 'supino_inclinado_halter', name: 'Supino Inclinado (Halter)', muscle: 'peito' },
  { id: 'supino_maquina', name: 'Supino Articulado / Máquina', muscle: 'peito' },
  { id: 'peck_deck', name: 'Peck Deck (Voador)', muscle: 'peito' },
  { id: 'crossover_alto', name: 'Cross Over Polia Alta', muscle: 'peito' },
  { id: 'crossover_baixo', name: 'Cross Over Polia Baixa', muscle: 'peito' },
  { id: 'crucifixo_halter', name: 'Crucifixo com Halteres', muscle: 'peito' },
  { id: 'paralelas_peito', name: 'Paralelas (Foco Peito)', muscle: 'peito' },
  // Ombro
  { id: 'desenvolvimento_halter', name: 'Desenvolvimento com Halteres', muscle: 'ombro' },
  { id: 'desenvolvimento_maquina', name: 'Desenvolvimento Máquina', muscle: 'ombro' },
  { id: 'elevacao_lateral', name: 'Elevação Lateral (Halter)', muscle: 'ombro' },
  { id: 'elevacao_lateral_polia', name: 'Elevação Lateral na Polia', muscle: 'ombro' },
  { id: 'elevacao_frontal', name: 'Elevação Frontal', muscle: 'ombro' },
  { id: 'face_pull', name: 'Face Pull', muscle: 'ombro' },
  { id: 'crucifixo_inverso', name: 'Crucifixo Inverso (Posterior)', muscle: 'ombro' },
  // Costas
  { id: 'puxada_frontal', name: 'Puxada Frontal Aberta', muscle: 'costas' },
  { id: 'puxada_triangulo', name: 'Puxada Triângulo (Fechada)', muscle: 'costas' },
  { id: 'remada_curvada', name: 'Remada Curvada (Barra)', muscle: 'costas' },
  { id: 'remada_baixa', name: 'Remada Baixa (Polia)', muscle: 'costas' },
  { id: 'remada_unilateral', name: 'Remada Serrote (Unilateral)', muscle: 'costas' },
  { id: 'remada_cavalinho', name: 'Remada Cavalinho', muscle: 'costas' },
  { id: 'pulldown', name: 'Pulldown na Polia', muscle: 'costas' },
  { id: 'barra_fixa', name: 'Barra Fixa', muscle: 'costas' },
  // Trapézio
  { id: 'encolhimento_halter', name: 'Encolhimento com Halteres', muscle: 'trapezio' },
  { id: 'encolhimento_barra', name: 'Encolhimento com Barra / Smith', muscle: 'trapezio' },
  { id: 'remada_alta', name: 'Remada Alta', muscle: 'trapezio' },
  { id: 'encolhimento_polia', name: 'Encolhimento na Polia', muscle: 'trapezio' },
  // Bíceps
  { id: 'rosca_direta', name: 'Rosca Direta (Barra W/Reta)', muscle: 'biceps' },
  { id: 'rosca_martelo', name: 'Rosca Martelo', muscle: 'biceps' },
  { id: 'rosca_scott', name: 'Rosca Scott', muscle: 'biceps' },
  { id: 'rosca_inclinada', name: 'Rosca Inclinada 45°', muscle: 'biceps' },
  { id: 'rosca_polia', name: 'Rosca na Polia Baixa', muscle: 'biceps' },
  { id: 'rosca_concentrada', name: 'Rosca Concentrada', muscle: 'biceps' },
  // Tríceps
  { id: 'triceps_corda', name: 'Tríceps Corda (Polia)', muscle: 'triceps' },
  { id: 'triceps_testa', name: 'Tríceps Testa', muscle: 'triceps' },
  { id: 'triceps_frances', name: 'Tríceps Francês', muscle: 'triceps' },
  { id: 'triceps_barra_v', name: 'Tríceps Pulley Barra V/Reta', muscle: 'triceps' },
  { id: 'triceps_coice', name: 'Tríceps Coice', muscle: 'triceps' },
  { id: 'mergulho_banco', name: 'Mergulho / Paralelas Tríceps', muscle: 'triceps' },
  // Perna
  { id: 'agachamento_livre', name: 'Agachamento Livre', muscle: 'perna' },
  { id: 'agachamento_hack', name: 'Agachamento Hack', muscle: 'perna' },
  { id: 'leg_press_45', name: 'Leg Press 45°', muscle: 'perna' },
  { id: 'leg_press_90', name: 'Leg Press 90°', muscle: 'perna' },
  { id: 'cadeira_extensora', name: 'Cadeira Extensora', muscle: 'perna' },
  { id: 'mesa_flexora', name: 'Mesa Flexora', muscle: 'perna' },
  { id: 'cadeira_flexora', name: 'Cadeira Flexora', muscle: 'perna' },
  { id: 'stiff', name: 'Stiff / Terra Romeno', muscle: 'perna' },
  { id: 'afundo_bulgaro', name: 'Agachamento Búlgaro / Afundo', muscle: 'perna' },
  { id: 'panturrilha_pe', name: 'Panturrilha em Pé', muscle: 'perna' },
  { id: 'panturrilha_sentado', name: 'Panturrilha Sentado', muscle: 'perna' }
];

const RANKS = [
  { minLevel: 1, title: 'Ferro I', color: 'text-zinc-300', badgeBg: 'bg-zinc-800 border-zinc-700' },
  { minLevel: 3, title: 'Bronze', color: 'text-amber-500', badgeBg: 'bg-amber-950/60 border-amber-700/60' },
  { minLevel: 6, title: 'Prata', color: 'text-slate-200', badgeBg: 'bg-slate-800/70 border-slate-500/60' },
  { minLevel: 10, title: 'Ouro', color: 'text-yellow-400', badgeBg: 'bg-yellow-950/60 border-yellow-600/60' },
  { minLevel: 15, title: 'Platina', color: 'text-cyan-300', badgeBg: 'bg-cyan-950/60 border-cyan-500/60' },
  { minLevel: 20, title: 'Diamante', color: 'text-sky-300', badgeBg: 'bg-sky-950/60 border-sky-400/60' },
  { minLevel: 26, title: 'Mestre', color: 'text-orange-400', badgeBg: 'bg-orange-950/60 border-orange-500/60' },
  { minLevel: 35, title: 'Lenda', color: 'text-rose-400', badgeBg: 'bg-rose-950/60 border-rose-500/60' }
];

const TROPHY_DEFINITIONS = [
  // Musculação
  {
    id: 'primeiro_passo',
    name: 'Primeiro Passo',
    description: 'Conclua seu primeiro treino de musculação na Forja.',
    tier: 'bronze',
    target: 1
  },
  {
    id: 'foco_total',
    name: 'Foco Total',
    description: 'Bata a meta de séries de todos os músculos em um treino.',
    tier: 'bronze',
    target: 1
  },
  {
    id: 'ciclo_completo',
    name: 'Ciclo Completo',
    description: 'Conclua os 4 treinos diferentes da divisão (A, B, C e D).',
    tier: 'prata',
    target: 4
  },
  {
    id: 'quebra_limite',
    name: 'Quebra de Limite',
    description: 'Bata 5 Recordes Pessoais (PRs) de carga.',
    tier: 'ouro',
    target: 5
  },
  {
    id: 'maquina_toneladas',
    name: 'Máquina de Toneladas',
    description: 'Levante 10.000 kg de volume total em um único treino.',
    tier: 'ouro',
    target: 10000
  },
  // Cardio
  {
    id: 'primeiro_folego',
    name: 'Primeiro Fôlego',
    description: 'Registre sua primeira sessão de cardio.',
    tier: 'bronze',
    target: 1
  },
  {
    id: 'cardio_em_dia',
    name: 'Cardio em Dia',
    description: 'Bata sua meta diária de cardio em 5 dias diferentes.',
    tier: 'prata',
    target: 5
  },
  {
    id: 'coracao_de_aco',
    name: 'Coração de Aço',
    description: 'Acumule 300 minutos totais de cardio.',
    tier: 'ouro',
    target: 300
  },
  // Hidratação & Combinação
  {
    id: 'hidratacao_completa',
    name: 'Hidratação Completa',
    description: 'Atinja 100% da sua meta diária de água pela primeira vez.',
    tier: 'bronze',
    target: 1
  },
  {
    id: 'fonte_inesgotavel',
    name: 'Fonte Inesgotável',
    description: 'Bata sua meta de água por 7 dias.',
    tier: 'prata',
    target: 7
  },
  {
    id: 'equilibrio_total',
    name: 'Equilíbrio Total',
    description: 'Bata Musculação + Cardio + Água no mesmo dia!',
    tier: 'ouro',
    target: 1
  },
  // Platina
  {
    id: 'platina_forja',
    name: 'Platina da Forja',
    description: 'Desbloqueie todos os outros 11 troféus!',
    tier: 'platina',
    target: 11
  }
];

const TIER_STYLES = {
  bronze: {
    label: 'Bronze',
    border: 'border-amber-700/50',
    bg: 'bg-amber-950/20',
    text: 'text-amber-500',
    bar: 'bg-amber-600'
  },
  prata: {
    label: 'Prata',
    border: 'border-slate-400/40',
    bg: 'bg-slate-800/30',
    text: 'text-slate-300',
    bar: 'bg-slate-300'
  },
  ouro: {
    label: 'Ouro',
    border: 'border-yellow-500/50',
    bg: 'bg-yellow-950/25',
    text: 'text-yellow-400',
    bar: 'bg-yellow-400'
  },
  platina: {
    label: 'Platina',
    border: 'border-cyan-400/60',
    bg: 'bg-cyan-950/30',
    text: 'text-cyan-300',
    bar: 'bg-cyan-400'
  }
};

// ============================================================================
// UTILITÁRIOS (Áudio Web API, Datas, Níveis, Troféus)
// ============================================================================
function playTimerBeep() {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const now = ctx.currentTime;

    [0, 0.22].forEach((delay, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(idx === 0 ? 660 : 880, now + delay);
      gain.gain.setValueAtTime(0.001, now + delay);
      gain.gain.exponentialRampToValueAtTime(0.18, now + delay + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, now + delay + 0.18);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + delay);
      osc.stop(now + delay + 0.2);
    });
  } catch (e) {
    // Silencioso caso o navegador bloqueie áudio sem interação
  }
}

function getTodayKey() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function getDateKeyFromIso(iso) {
  const dt = new Date(iso);
  const y = dt.getFullYear();
  const m = String(dt.getMonth() + 1).padStart(2, '0');
  const d = String(dt.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function getLevelInfo(xp) {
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

function getWeekKey(dateInput) {
  const d = new Date(dateInput);
  const day = d.getDay();
  const diff = d.getDate() - day + (day === 0 ? -6 : 1);
  const monday = new Date(d.setDate(diff));
  monday.setHours(0, 0, 0, 0);
  return monday.toISOString().slice(0, 10);
}

function daysAgo(isoDate) {
  if (!isoDate) return null;
  const diffMs = Date.now() - new Date(isoDate).getTime();
  return Math.max(0, Math.floor(diffMs / (1000 * 60 * 60 * 24)));
}

function formatDuration(seconds) {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  if (mins >= 60) {
    const h = Math.floor(mins / 60);
    const m = mins % 60;
    return `${h}h ${m}min`;
  }
  return `${mins}min ${secs < 10 ? '0' : ''}${secs}s`;
}

function formatClock(seconds) {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins < 10 ? '0' : ''}${mins}:${secs < 10 ? '0' : ''}${secs}`;
}

function formatDateBR(isoDate) {
  return new Date(isoDate).toLocaleDateString('pt-BR', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
}

function evaluateTrophies(history, cardioHistory, waterLogs, prCountTotal, profile) {
  const totalWorkouts = history.length;
  const hasFullGoalWorkout = history.some((w) => w.allGoalsMet);
  const uniqueSplits = new Set(history.map((w) => w.splitId)).size;
  const maxVolume = history.reduce((m, w) => Math.max(m, w.totalVolume || 0), 0);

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

  const progressMap = {
    primeiro_passo: Math.min(1, totalWorkouts),
    foco_total: hasFullGoalWorkout ? 1 : 0,
    ciclo_completo: Math.min(4, uniqueSplits),
    quebra_limite: Math.min(5, prCountTotal),
    maquina_toneladas: Math.min(10000, Math.round(maxVolume)),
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
    if ((progressMap[t.id] || 0) >= t.target) {
      unlocked.push(t.id);
    }
  });

  progressMap.platina_forja = unlocked.length;
  if (unlocked.length >= 11) {
    unlocked.push('platina_forja');
  }

  return { progressMap, unlocked };
}

// ============================================================================
// COMPONENTE PRINCIPAL: APP
// ============================================================================
export default function App() {
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [signingIn, setSigningIn] = useState(false);
  const [authError, setAuthError] = useState('');
  const [syncStatus, setSyncStatus] = useState('local');
  const isRemoteLoadingRef = useRef(false);

  // Estado principal persistido
  const [xp, setXp] = useState(0);
  const [history, setHistory] = useState([]);
  const [cardioHistory, setCardioHistory] = useState([]);
  const [waterLogs, setWaterLogs] = useState({}); // { 'YYYY-MM-DD': { ml, goal, bonusAwarded } }
  const [activeWorkout, setActiveWorkout] = useState(null);
  const [customExercises, setCustomExercises] = useState([]);
  const [muscleTargets, setMuscleTargets] = useState(DEFAULT_TARGETS);
  const [profile, setProfile] = useState(DEFAULT_PROFILE);
  const [prs, setPrs] = useState({});
  const [prBreakCount, setPrBreakCount] = useState(0);
  const [unlockedTrophies, setUnlockedTrophies] = useState([]);

  // Navegação e Modais
  const [activeTab, setActiveTab] = useState('treinar'); // 'treinar' | 'historico' | 'trofeus' | 'recordes'
  const [showExercisePicker, setShowExercisePicker] = useState(false);
  const [showSettingsModal, setShowSettingsModal] = useState(false);
  const [showCardioModal, setShowCardioModal] = useState(false);
  const [postWorkoutSummary, setPostWorkoutSummary] = useState(null);
  const [confirmModal, setConfirmModal] = useState(null);
  const [toasts, setToasts] = useState([]);

  // Cronômetro de descanso (musculação)
  const [restSeconds, setRestSeconds] = useState(0);
  const [restTotal, setRestTotal] = useState(90);
  const [restRunning, setRestRunning] = useState(false);
  const [autoStartRest, setAutoStartRest] = useState(true);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [showTimerExpanded, setShowTimerExpanded] = useState(false);

  // Duração do treino ativo
  const [elapsedSeconds, setElapsedSeconds] = useState(0);

  const todayKey = getTodayKey();

  const pushToast = useCallback((title, subtitle, tone = 'emerald') => {
    const id = `${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev.slice(-2), { id, title, subtitle, tone }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3800);
  }, []);

  // ============================================================================
  // FIREBASE: AUTH + SNAPSHOT + SAVE
  // ============================================================================
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (u) => {
      setUser(u);
      setAuthLoading(false);
      if (!u) {
        setXp(0);
        setHistory([]);
        setCardioHistory([]);
        setWaterLogs({});
        setActiveWorkout(null);
        setCustomExercises([]);
        setMuscleTargets(DEFAULT_TARGETS);
        setProfile(DEFAULT_PROFILE);
        setPrs({});
        setPrBreakCount(0);
        setUnlockedTrophies([]);
        setShowSettingsModal(false);
        setSyncStatus('local');
      }
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (!user || !db) return;
    setSyncStatus('syncing');
    const docRef = doc(db, 'artifacts', appId, 'users', user.uid, 'forja_state', 'profile');
    const unsubscribe = onSnapshot(
      docRef,
      (snap) => {
        if (snap.exists()) {
          const data = snap.data();
          isRemoteLoadingRef.current = true;
          if (typeof data.xp === 'number') setXp(data.xp);
          if (Array.isArray(data.history)) setHistory(data.history);
          if (Array.isArray(data.cardioHistory)) setCardioHistory(data.cardioHistory);
          if (data.waterLogs) setWaterLogs(data.waterLogs);
          if (data.activeWorkout !== undefined) setActiveWorkout(data.activeWorkout);
          if (Array.isArray(data.customExercises)) setCustomExercises(data.customExercises);
          if (data.muscleTargets) setMuscleTargets({ ...DEFAULT_TARGETS, ...data.muscleTargets });
          if (data.profile) setProfile({ ...DEFAULT_PROFILE, ...data.profile });
          if (data.prs) setPrs(data.prs);
          if (typeof data.prBreakCount === 'number') setPrBreakCount(data.prBreakCount);
          if (Array.isArray(data.unlockedTrophies)) setUnlockedTrophies(data.unlockedTrophies);
          setTimeout(() => {
            isRemoteLoadingRef.current = false;
          }, 100);
        }
        setSyncStatus('synced');
      },
      (err) => {
        console.warn('Erro ao sincronizar Firestore:', err);
        setSyncStatus('local');
      }
    );
    return () => unsubscribe();
  }, [user]);

  const persistState = useCallback(
    async (patch = {}) => {
      if (!user || !db || isRemoteLoadingRef.current) return;
      try {
        setSyncStatus('syncing');
        const docRef = doc(db, 'artifacts', appId, 'users', user.uid, 'forja_state', 'profile');
        await setDoc(
          docRef,
          {
            xp,
            history,
            cardioHistory,
            waterLogs,
            activeWorkout,
            customExercises,
            muscleTargets,
            profile,
            prs,
            prBreakCount,
            unlockedTrophies,
            updatedAt: new Date().toISOString(),
            ...patch
          },
          { merge: true }
        );
        setSyncStatus('synced');
      } catch (err) {
        console.warn('Erro ao salvar no Firestore:', err);
        setSyncStatus('local');
      }
    },
    [
      user,
      xp,
      history,
      cardioHistory,
      waterLogs,
      activeWorkout,
      customExercises,
      muscleTargets,
      profile,
      prs,
      prBreakCount,
      unlockedTrophies
    ]
  );

  // ============================================================================
  // TIMERS (Treino ativo + Descanso)
  // ============================================================================
  useEffect(() => {
    if (!activeWorkout?.startedAt) {
      setElapsedSeconds(0);
      return;
    }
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
      setRestRunning(false);
      if (soundEnabled) playTimerBeep();
      pushToast('Descanso finalizado!', 'Bora pra próxima série!', 'orange');
      return;
    }
    const t = setTimeout(() => setRestSeconds((s) => Math.max(0, s - 1)), 1000);
    return () => clearTimeout(t);
  }, [restRunning, restSeconds, soundEnabled, pushToast]);

  const startRestTimer = useCallback((seconds) => {
    setRestTotal(seconds);
    setRestSeconds(seconds);
    setRestRunning(true);
  }, []);

  // ============================================================================
  // DADOS DERIVADOS (Nível, Troféus, Ciclo, Água, Cardio, Streak)
  // ============================================================================
  const allExercises = useMemo(() => [...DEFAULT_EXERCISES, ...customExercises], [customExercises]);
  const levelInfo = useMemo(() => getLevelInfo(xp), [xp]);

  const { progressMap: trophyProgress } = useMemo(
    () => evaluateTrophies(history, cardioHistory, waterLogs, prBreakCount, profile),
    [history, cardioHistory, waterLogs, prBreakCount, profile]
  );

  // Água de hoje + streak de hidratação
  const todayWater = useMemo(() => {
    const entry = waterLogs[todayKey] || { ml: 0, goal: profile.waterGoalMl, bonusAwarded: false };
    const goal = profile.waterGoalMl || 3000;
    const pct = Math.min(100, Math.round((entry.ml / goal) * 100));

    // Calcula streak de dias consecutivos batendo a meta de água
    let streak = 0;
    const cursor = new Date();
    for (let i = 0; i < 90; i++) {
      const y = cursor.getFullYear();
      const m = String(cursor.getMonth() + 1).padStart(2, '0');
      const d = String(cursor.getDate()).padStart(2, '0');
      const key = `${y}-${m}-${d}`;
      const log = waterLogs[key];
      if (log && (log.ml || 0) >= (log.goal || goal)) {
        streak += 1;
      } else if (i > 0) {
        break;
      }
      cursor.setDate(cursor.getDate() - 1);
    }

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

  // Estatísticas semanais
  const weeklyStats = useMemo(() => {
    const currentWk = getWeekKey(new Date());
    const thisWeekCount = history.filter((w) => getWeekKey(w.finishedAt) === currentWk).length;
    const weeksWithWorkouts = new Set(history.map((w) => getWeekKey(w.finishedAt)));
    let streakWeeks = 0;
    const cursor = new Date();
    for (let i = 0; i < 52; i++) {
      const wk = getWeekKey(cursor);
      if (weeksWithWorkouts.has(wk)) {
        streakWeeks += 1;
      } else if (i > 0) {
        break;
      }
      cursor.setDate(cursor.getDate() - 7);
    }
    return { thisWeekCount, streakWeeks };
  }, [history]);

  // Ciclo e sugestão de treino
  const splitInsights = useMemo(() => {
    const lastBySplit = {};
    history.forEach((w) => {
      if (!lastBySplit[w.splitId] || new Date(w.finishedAt) > new Date(lastBySplit[w.splitId].finishedAt)) {
        lastBySplit[w.splitId] = w;
      }
    });

    const cycleCompleted = new Set();
    const sortedDesc = [...history].sort((a, b) => new Date(b.finishedAt) - new Date(a.finishedAt));
    for (const w of sortedDesc) {
      if (cycleCompleted.size === 4) break;
      if (cycleCompleted.has(w.splitId)) break;
      cycleCompleted.add(w.splitId);
    }

    let suggestedId = DEFAULT_SPLITS[0].id;
    const neverDone = DEFAULT_SPLITS.find((s) => !lastBySplit[s.id]);
    if (neverDone) {
      suggestedId = neverDone.id;
    } else {
      const candidates = DEFAULT_SPLITS.filter((s) => !cycleCompleted.has(s.id));
      const pool = candidates.length > 0 ? candidates : DEFAULT_SPLITS;
      pool.sort(
        (a, b) =>
          new Date(lastBySplit[a.id].finishedAt).getTime() -
          new Date(lastBySplit[b.id].finishedAt).getTime()
      );
      suggestedId = pool[0].id;
    }

    return { lastBySplit, cycleCompleted, suggestedId };
  }, [history]);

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

  // Totais gerais para a aba Recordes
  const lifetimeStats = useMemo(() => {
    const totalCardioMinutes = cardioHistory.reduce((sum, c) => sum + (c.durationMin || 0), 0);
    const totalWaterLiters =
      Object.values(waterLogs).reduce((sum, entry) => sum + (entry?.ml || 0), 0) / 1000;
    return { totalCardioMinutes, totalWaterLiters };
  }, [cardioHistory, waterLogs]);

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

    const { unlocked: nextUnlocked } = evaluateTrophies(
      history,
      cardioHistory,
      nextWaterLogs,
      prBreakCount,
      profile
    );
    const newlyUnlocked = TROPHY_DEFINITIONS.filter(
      (t) => nextUnlocked.includes(t.id) && !unlockedTrophies.includes(t.id)
    );

    setWaterLogs(nextWaterLogs);
    setXp(nextXp);
    setUnlockedTrophies(nextUnlocked);
    persistState({ waterLogs: nextWaterLogs, xp: nextXp, unlockedTrophies: nextUnlocked });

    if (newlyUnlocked.length > 0) {
      pushToast('Troféu Desbloqueado!', newlyUnlocked.map((t) => t.name).join(', '), 'cyan');
    }
  };

  const logCardioSession = ({ modalityId, modalityName, durationMin, intensity, distanceKm }) => {
    const mins = Math.max(1, Math.round(durationMin));
    const prevTodayMins = todayCardio.mins;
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
    const nextXp = xp + totalXp;

    const { unlocked: nextUnlocked } = evaluateTrophies(
      history,
      nextCardioHistory,
      waterLogs,
      prBreakCount,
      profile
    );
    const newlyUnlocked = TROPHY_DEFINITIONS.filter(
      (t) => nextUnlocked.includes(t.id) && !unlockedTrophies.includes(t.id)
    );

    setCardioHistory(nextCardioHistory);
    setXp(nextXp);
    setUnlockedTrophies(nextUnlocked);
    setShowCardioModal(false);

    persistState({
      cardioHistory: nextCardioHistory,
      xp: nextXp,
      unlockedTrophies: nextUnlocked
    });

    pushToast(
      justHitGoal ? 'META DE CARDIO BATIDA!' : 'Cardio Registrado!',
      `${modalityName} • ${mins} min (+${totalXp} XP)`,
      justHitGoal ? 'emerald' : 'rose'
    );

    if (newlyUnlocked.length > 0) {
      pushToast('Troféu Desbloqueado!', newlyUnlocked.map((t) => t.name).join(', '), 'cyan');
    }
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
  const startWorkout = (splitId, templateExercises = null) => {
    const split = DEFAULT_SPLITS.find((s) => s.id === splitId);
    if (!split) return;
    const newWorkout = {
      id: `wk_${Date.now()}`,
      splitId: split.id,
      splitName: split.name,
      startedAt: new Date().toISOString(),
      goalsNotified: {},
      exercises: templateExercises
        ? templateExercises.map((ex, idx) => ({
          uid: `ex_${Date.now()}_${idx}`,
          exerciseId: ex.exerciseId,
          name: ex.name,
          muscle: ex.muscle,
          sets: (ex.sets || [{ weight: '', reps: '' }]).map((s, sIdx) => ({
            id: `set_${Date.now()}_${idx}_${sIdx}`,
            weight: s.weight ?? '',
            reps: s.reps ?? '',
            completed: false
          }))
        }))
        : []
    };
    setActiveWorkout(newWorkout);
    setActiveTab('treinar');
    persistState({ activeWorkout: newWorkout });
  };

  const addExerciseToWorkout = (exercise) => {
    if (!activeWorkout) return;
    const last = lastExerciseLog[exercise.id];
    const newEx = {
      uid: `ex_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      exerciseId: exercise.id,
      name: exercise.name,
      muscle: exercise.muscle,
      sets: [
        {
          id: `set_${Date.now()}_1`,
          weight: last?.weight ? String(last.weight) : '',
          reps: last?.reps ? String(last.reps) : '10',
          completed: false
        }
      ]
    };
    const updated = { ...activeWorkout, exercises: [...activeWorkout.exercises, newEx] };
    setActiveWorkout(updated);
    setShowExercisePicker(false);
    persistState({ activeWorkout: updated });
  };

  const createCustomExercise = (name, muscle) => {
    const trimmed = name.trim();
    if (!trimmed) return;
    const newEx = { id: `custom_${Date.now()}`, name: trimmed, muscle };
    const nextCustom = [...customExercises, newEx];
    setCustomExercises(nextCustom);
    persistState({ customExercises: nextCustom });
    addExerciseToWorkout(newEx);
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
              reps: prevSet?.reps ?? '10',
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

  const toggleSetCompleted = (exUid, setId) => {
    if (!activeWorkout) return;
    let toggledToCompleted = false;
    let targetMuscle = null;
    let targetEx = null;
    let toggledSet = null;

    const nextExercises = activeWorkout.exercises.map((ex) => {
      if (ex.uid !== exUid) return ex;
      targetMuscle = ex.muscle;
      targetEx = ex;
      return {
        ...ex,
        sets: ex.sets.map((s) => {
          if (s.id !== setId) return s;
          toggledToCompleted = !s.completed;
          toggledSet = { ...s, completed: !s.completed };
          return toggledSet;
        })
      };
    });

    const goalsNotified = { ...(activeWorkout.goalsNotified || {}) };

    if (toggledToCompleted && targetMuscle) {
      const completedCount = nextExercises
        .filter((e) => e.muscle === targetMuscle)
        .reduce((sum, e) => sum + e.sets.filter((s) => s.completed).length, 0);
      const goal = muscleTargets[targetMuscle] || 12;

      if (completedCount >= goal && !goalsNotified[targetMuscle]) {
        goalsNotified[targetMuscle] = true;
        pushToast(
          `META BATIDA: ${MUSCLE_LABELS[targetMuscle]}!`,
          `${completedCount}/${goal} séries concluídas (+100 XP no final)`,
          'emerald'
        );
      }

      const w = parseFloat(toggledSet?.weight) || 0;
      const prevPr = prs[targetEx.exerciseId]?.weight || 0;
      if (w > 0 && w > prevPr) {
        pushToast(`NOVO RECORDE (PR)!`, `${targetEx.name}: ${w} kg (+50 XP)`, 'orange');
      }

      if (autoStartRest) startRestTimer(restTotal);
    }

    const updated = { ...activeWorkout, exercises: nextExercises, goalsNotified };
    setActiveWorkout(updated);
    persistState({ activeWorkout: updated });
  };

  const finishWorkout = () => {
    if (!activeWorkout) return;
    const split = DEFAULT_SPLITS.find((s) => s.id === activeWorkout.splitId);
    const muscleSets = {};
    let totalSets = 0;
    let totalVolume = 0;

    const updatedPrs = { ...prs };
    const newPrsSession = [];

    activeWorkout.exercises.forEach((ex) => {
      const doneSets = ex.sets.filter((s) => s.completed);
      muscleSets[ex.muscle] = (muscleSets[ex.muscle] || 0) + doneSets.length;
      totalSets += doneSets.length;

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
            muscle: ex.muscle
          };
          newPrsSession.push({
            exerciseName: ex.name,
            weight: maxWeightThisEx,
            prevWeight: prev?.weight || 0
          });
        }
      }
    });

    if (totalSets === 0) {
      pushToast('Nenhuma série concluída', 'Marque pelo menos 1 série antes de finalizar.', 'orange');
      return;
    }

    const goalsHit = [];
    (split?.muscles || []).forEach((m) => {
      const target = muscleTargets[m.id] || m.defaultTarget;
      if ((muscleSets[m.id] || 0) >= target) goalsHit.push(m.name);
    });
    const allGoalsMet = (split?.muscles || []).length > 0 && goalsHit.length === split.muscles.length;

    const xpSets = totalSets * 10;
    const xpGoals = goalsHit.length * 100;
    const xpPrs = newPrsSession.length * 50;
    const xpCompletion = 150;
    const totalXpGained = xpSets + xpGoals + xpPrs + xpCompletion;

    const durationSec = Math.max(
      60,
      Math.floor((Date.now() - new Date(activeWorkout.startedAt).getTime()) / 1000)
    );

    const completedRecord = {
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
      xpGained: totalXpGained,
      exercises: activeWorkout.exercises.filter((ex) => ex.sets.some((s) => s.completed))
    };

    const nextHistory = [completedRecord, ...history];
    const nextXp = xp + totalXpGained;
    const nextPrBreakCount = prBreakCount + newPrsSession.length;

    const { unlocked: nextUnlocked } = evaluateTrophies(
      nextHistory,
      cardioHistory,
      waterLogs,
      nextPrBreakCount,
      profile
    );
    const newlyUnlockedTrophies = TROPHY_DEFINITIONS.filter(
      (t) => nextUnlocked.includes(t.id) && !unlockedTrophies.includes(t.id)
    );

    setHistory(nextHistory);
    setXp(nextXp);
    setPrs(updatedPrs);
    setPrBreakCount(nextPrBreakCount);
    setUnlockedTrophies(nextUnlocked);
    setActiveWorkout(null);
    setRestRunning(false);
    setRestSeconds(0);

    persistState({
      history: nextHistory,
      xp: nextXp,
      prs: updatedPrs,
      prBreakCount: nextPrBreakCount,
      unlockedTrophies: nextUnlocked,
      activeWorkout: null
    });

    setPostWorkoutSummary({
      record: completedRecord,
      xpBreakdown: { xpSets, xpGoals, xpPrs, xpCompletion, totalXpGained },
      newPrsSession,
      newlyUnlockedTrophies,
      prevLevel: getLevelInfo(xp).level,
      newLevel: getLevelInfo(nextXp).level
    });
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

  const saveAllSettings = (newTargets, newProfile) => {
    setMuscleTargets(newTargets);
    setProfile(newProfile);
    setShowSettingsModal(false);
    persistState({ muscleTargets: newTargets, profile: newProfile });
    pushToast('Configurações salvas!', 'Suas metas de treino, água e cardio foram atualizadas.', 'emerald');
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
  // RENDERIZAÇÃO PRINCIPAL
  // ============================================================================
  if (authLoading) {
    return (
      <div className="min-h-screen bg-[#09090B] text-zinc-100 font-sans antialiased flex items-center justify-center p-4">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-orange-500 to-amber-500 flex items-center justify-center shadow-lg shadow-orange-500/25 animate-pulse">
            <Flame className="w-7 h-7 text-zinc-950 fill-zinc-950" />
          </div>
          <p className="text-sm font-semibold text-zinc-400">Carregando sua forja...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-[#09090B] text-zinc-100 font-sans antialiased selection:bg-orange-500/30 selection:text-orange-200 flex items-center justify-center p-4">
        <div className="bg-[#13151A] border border-zinc-800 rounded-3xl p-7 w-full max-w-sm shadow-2xl space-y-6">
          <div className="text-center space-y-3">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-orange-500 to-amber-500 flex items-center justify-center shadow-lg shadow-orange-500/25 mx-auto">
              <Flame className="w-8 h-8 text-zinc-950 fill-zinc-950" />
            </div>
            <div>
              <h1 className="font-black tracking-wider text-2xl text-white">FORJA</h1>
              <p className="text-xs font-semibold text-zinc-400 mt-1">Treino • Cardio • Água</p>
            </div>
            <p className="text-sm text-zinc-400 leading-relaxed">
              Entre com sua conta Google para salvar e sincronizar seus treinos, metas, recordes e troféus na nuvem.
            </p>
          </div>

          <div className="flex items-center justify-center gap-2 flex-wrap">
            <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-orange-500/10 border border-orange-500/25 text-orange-400">
              Musculação
            </span>
            <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-rose-500/10 border border-rose-500/25 text-rose-400">
              Cardio
            </span>
            <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-cyan-500/10 border border-cyan-500/25 text-cyan-400">
              Água
            </span>
          </div>

          {authError && (
            <div className="bg-rose-950/50 border border-rose-500/40 text-rose-200 text-xs rounded-xl px-3.5 py-2.5">
              {authError}
            </div>
          )}

          <button
            onClick={handleGoogleSignIn}
            disabled={signingIn}
            className="w-full py-3.5 px-4 rounded-2xl bg-zinc-100 hover:bg-white disabled:opacity-60 disabled:cursor-not-allowed text-zinc-950 font-extrabold text-sm flex items-center justify-center gap-3 shadow-lg transition cursor-pointer"
          >
            <svg className="w-5 h-5 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
              <path
                fill="#4285F4"
                d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
              />
              <path
                fill="#34A853"
                d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
              />
              <path
                fill="#FBBC05"
                d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
              />
              <path
                fill="#EA4335"
                d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
              />
            </svg>
            <span>{signingIn ? 'Entrando...' : 'Entrar com Google'}</span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#09090B] text-zinc-100 font-sans antialiased selection:bg-orange-500/30 selection:text-orange-200 pb-24 md:pb-10">
      {/* TOASTS */}
      <div className="fixed top-4 left-1/2 -translate-x-1/2 z-50 w-[92%] max-w-md space-y-2 pointer-events-none">
        {toasts.map((t) => (
          <div
            key={t.id}
            className={`pointer-events-auto flex items-center gap-3 px-4 py-3 rounded-2xl border shadow-2xl backdrop-blur-md transition-all ${t.tone === 'orange'
                ? 'bg-orange-950/90 border-orange-500/50 text-orange-100'
                : t.tone === 'cyan'
                  ? 'bg-cyan-950/90 border-cyan-400/50 text-cyan-100'
                  : t.tone === 'rose'
                    ? 'bg-rose-950/90 border-rose-500/50 text-rose-100'
                    : 'bg-emerald-950/90 border-emerald-500/50 text-emerald-100'
              }`}
          >
            <div className="shrink-0">
              {t.tone === 'orange' ? (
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

      {/* HEADER */}
      <header className="border-b border-zinc-800/80 bg-[#09090B]/90 backdrop-blur-md sticky top-0 z-30">
        <div className="max-w-3xl mx-auto px-4 h-14 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-orange-500 to-amber-500 flex items-center justify-center shadow-lg shadow-orange-500/25">
              <Flame className="w-5 h-5 text-zinc-950 fill-zinc-950" />
            </div>
            <div>
              <span className="font-black tracking-wider text-base text-white">FORJA</span>
              <span className="hidden sm:inline text-xs text-zinc-500 ml-2">Treino • Cardio • Água</span>
            </div>
          </div>

          {/* Nav Desktop */}
          <nav className="hidden md:flex items-center gap-1">
            {[
              { id: 'treinar', label: 'Treinar', icon: Dumbbell },
              { id: 'historico', label: 'Histórico', icon: History },
              { id: 'trofeus', label: 'Troféus', icon: Trophy },
              { id: 'recordes', label: 'Recordes', icon: Medal }
            ].map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-sm font-semibold transition ${active
                      ? 'bg-orange-500/15 text-orange-400 border border-orange-500/30'
                      : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900'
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
              className={`inline-flex items-center gap-1.5 text-[11px] font-medium px-2.5 py-1 rounded-full border ${syncStatus === 'synced'
                  ? 'bg-emerald-500/10 border-emerald-500/25 text-emerald-400'
                  : syncStatus === 'syncing'
                    ? 'bg-amber-500/10 border-amber-500/25 text-amber-400'
                    : 'bg-zinc-900 border-zinc-800 text-zinc-400'
                }`}
            >
              <span
                className={`w-1.5 h-1.5 rounded-full ${syncStatus === 'synced'
                    ? 'bg-emerald-400'
                    : syncStatus === 'syncing'
                      ? 'bg-amber-400 animate-pulse'
                      : 'bg-zinc-500'
                  }`}
              />
              {syncStatus === 'synced' ? 'Nuvem' : syncStatus === 'syncing' ? 'Salvando' : 'Local'}
            </span>
            <button
              onClick={() => setShowSettingsModal(true)}
              className="p-2 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-zinc-300 transition"
              title="Configurações e Metas"
            >
              <Settings className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      {/* CONTEÚDO PRINCIPAL */}
      <main className="max-w-3xl mx-auto px-4 pt-4">
        {activeTab === 'treinar' && !activeWorkout && (
          <DashboardView
            levelInfo={levelInfo}
            xp={xp}
            weeklyStats={weeklyStats}
            unlockedCount={unlockedTrophies.length}
            totalTrophies={TROPHY_DEFINITIONS.length}
            splitInsights={splitInsights}
            muscleTargets={muscleTargets}
            todayWater={todayWater}
            todayCardio={todayCardio}
            onAdjustWater={adjustWater}
            onOpenCardio={() => setShowCardioModal(true)}
            onStartWorkout={startWorkout}
            onOpenSettings={() => setShowSettingsModal(true)}
          />
        )}

        {activeTab === 'treinar' && activeWorkout && (
          <ActiveWorkoutView
            workout={activeWorkout}
            elapsedSeconds={elapsedSeconds}
            muscleTargets={muscleTargets}
            prs={prs}
            lastExerciseLog={lastExerciseLog}
            onOpenPicker={() => setShowExercisePicker(true)}
            onAddSet={addSetToExercise}
            onUpdateSet={updateSetField}
            onToggleSet={toggleSetCompleted}
            onRemoveSet={removeSet}
            onRemoveExercise={removeExerciseFromWorkout}
            onFinish={finishWorkout}
            onCancel={cancelActiveWorkout}
          />
        )}

        {activeTab === 'historico' && (
          <HistoryView
            history={history}
            cardioHistory={cardioHistory}
            waterLogs={waterLogs}
            onRepeat={(w) => startWorkout(w.splitId, w.exercises)}
            onDeleteWorkout={deleteHistoryItem}
            onDeleteCardio={deleteCardioItem}
          />
        )}

        {activeTab === 'trofeus' && (
          <TrophiesView
            trophyProgress={trophyProgress}
            unlockedTrophies={unlockedTrophies}
          />
        )}

        {activeTab === 'recordes' && (
          <RecordsView prs={prs} lifetimeStats={lifetimeStats} />
        )}
      </main>

      {/* CRONÔMETRO DE DESCANSO FLUTUANTE */}
      {activeWorkout && activeTab === 'treinar' && (
        <RestTimerBar
          restSeconds={restSeconds}
          restTotal={restTotal}
          restRunning={restRunning}
          autoStartRest={autoStartRest}
          soundEnabled={soundEnabled}
          expanded={showTimerExpanded}
          onToggleExpand={() => setShowTimerExpanded((v) => !v)}
          onStartPreset={startRestTimer}
          onToggleRun={() => {
            if (restSeconds === 0) startRestTimer(restTotal);
            else setRestRunning((r) => !r);
          }}
          onAdjust={(delta) => setRestSeconds((s) => Math.max(0, s + delta))}
          onReset={() => {
            setRestRunning(false);
            setRestSeconds(0);
          }}
          onToggleAuto={() => setAutoStartRest((v) => !v)}
          onToggleSound={() => setSoundEnabled((v) => !v)}
        />
      )}

      {/* NAVEGAÇÃO INFERIOR FIXA (MOBILE) */}
      <nav className="md:hidden fixed bottom-0 inset-x-0 z-30 bg-[#0D0F13]/95 backdrop-blur-lg border-t border-zinc-800/90 px-2 pb-safe">
        <div className="grid grid-cols-4 h-16 max-w-md mx-auto">
          {[
            { id: 'treinar', label: activeWorkout ? 'Em Treino' : 'Treinar', icon: Dumbbell },
            { id: 'historico', label: 'Histórico', icon: History },
            { id: 'trofeus', label: 'Troféus', icon: Trophy },
            { id: 'recordes', label: 'Recordes', icon: Medal }
          ].map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`flex flex-col items-center justify-center gap-1 transition relative ${active ? 'text-orange-400' : 'text-zinc-500 hover:text-zinc-300'
                  }`}
              >
                {item.id === 'treinar' && activeWorkout && (
                  <span className="absolute top-2 right-6 w-2 h-2 rounded-full bg-orange-400 animate-ping" />
                )}
                <Icon className="w-5 h-5" />
                <span className="text-[11px] font-semibold">{item.label}</span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* MODAIS */}
      {showExercisePicker && activeWorkout && (
        <ExercisePickerModal
          splitId={activeWorkout.splitId}
          allExercises={allExercises}
          onSelect={addExerciseToWorkout}
          onCreateCustom={createCustomExercise}
          onClose={() => setShowExercisePicker(false)}
        />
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
          muscleTargets={muscleTargets}
          profile={profile}
          user={user}
          onSave={saveAllSettings}
          onSignOut={handleSignOut}
          onClose={() => setShowSettingsModal(false)}
        />
      )}

      {postWorkoutSummary && (
        <PostWorkoutModal
          summary={postWorkoutSummary}
          onClose={() => setPostWorkoutSummary(null)}
        />
      )}

      {confirmModal && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#13151A] border border-zinc-800 rounded-3xl p-6 w-full max-w-sm shadow-2xl">
            <h3 className="text-lg font-bold text-white">{confirmModal.title}</h3>
            <p className="text-sm text-zinc-400 mt-2">{confirmModal.message}</p>
            <div className="flex gap-3 mt-6">
              <button
                onClick={() => setConfirmModal(null)}
                className="flex-1 py-3 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-200 font-semibold text-sm transition"
              >
                Voltar
              </button>
              <button
                onClick={confirmModal.onConfirm}
                className={`flex-1 py-3 rounded-xl font-semibold text-sm transition ${confirmModal.danger
                    ? 'bg-red-500/90 hover:bg-red-500 text-white'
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

// ============================================================================
// SUBCOMPONENTE: DASHBOARD / INÍCIO
// ============================================================================
function DashboardView({
  levelInfo,
  xp,
  weeklyStats,
  unlockedCount,
  totalTrophies,
  splitInsights,
  muscleTargets,
  todayWater,
  todayCardio,
  onAdjustWater,
  onOpenCardio,
  onStartWorkout,
  onOpenSettings
}) {
  const [customWaterOpen, setCustomWaterOpen] = useState(false);
  const [customWaterVal, setCustomWaterVal] = useState('250');

  return (
    <div className="space-y-5">
      {/* CARD DE PERFIL GAMIFICADO */}
      <section className="bg-[#13151A] border border-zinc-800/90 rounded-3xl p-5 shadow-xl relative overflow-hidden">
        <div className="absolute -right-10 -top-10 w-44 h-44 bg-orange-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="flex items-start justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <span className={`text-xs font-bold px-2.5 py-0.5 rounded-full border ${levelInfo.rank.badgeBg} ${levelInfo.rank.color}`}>
                {levelInfo.rank.title}
              </span>
              <span className="text-xs text-zinc-500 font-medium">{xp} XP total</span>
            </div>
            <h1 className="text-2xl font-black text-white mt-1.5 tracking-tight">
              Nível {levelInfo.level}
            </h1>
          </div>

          <div className="flex items-center gap-2">
            <div className="bg-zinc-900/90 border border-zinc-800 rounded-2xl px-3 py-2 text-center">
              <div className="flex items-center justify-center gap-1 text-orange-400 font-bold text-sm">
                <Flame className="w-4 h-4 fill-orange-400" />
                {weeklyStats.thisWeekCount}/4
              </div>
              <p className="text-[10px] text-zinc-500 uppercase tracking-wider mt-0.5">Semana</p>
            </div>
            <div className="bg-zinc-900/90 border border-zinc-800 rounded-2xl px-3 py-2 text-center">
              <div className="flex items-center justify-center gap-1 text-cyan-400 font-bold text-sm">
                <Trophy className="w-4 h-4" />
                {unlockedCount}/{totalTrophies}
              </div>
              <p className="text-[10px] text-zinc-500 uppercase tracking-wider mt-0.5">Troféus</p>
            </div>
          </div>
        </div>

        {/* BARRA DE XP */}
        <div className="mt-4">
          <div className="flex justify-between text-xs text-zinc-400 mb-1.5">
            <span>Progresso para Nível {levelInfo.level + 1}</span>
            <span className="font-semibold text-orange-400">
              {levelInfo.currentLevelXp} / {levelInfo.nextLevelXp} XP
            </span>
          </div>
          <div className="h-2.5 bg-zinc-900 rounded-full overflow-hidden border border-zinc-800">
            <div
              className="h-full bg-gradient-to-r from-orange-500 via-amber-400 to-emerald-400 rounded-full transition-all duration-700"
              style={{ width: `${levelInfo.progressPct}%` }}
            />
          </div>
        </div>

        {/* CICLO VISUAL DOS 4 TREINOS */}
        <div className="mt-4 pt-4 border-t border-zinc-800/80 flex items-center justify-between gap-2 flex-wrap">
          <span className="text-xs font-semibold text-zinc-400">Ciclo Atual (A–D)</span>
          <div className="flex items-center gap-1.5">
            {DEFAULT_SPLITS.map((s) => {
              const done = splitInsights.cycleCompleted.has(s.id);
              return (
                <span
                  key={s.id}
                  title={s.name}
                  className={`px-2 py-0.5 rounded-lg text-[10px] font-bold border transition ${done
                      ? 'bg-emerald-500/20 border-emerald-500/40 text-emerald-300'
                      : 'bg-zinc-900 border-zinc-800 text-zinc-500'
                    }`}
                >
                  {done ? '✓ ' : `${s.code}: `}
                  {s.shortName}
                </span>
              );
            })}
          </div>
        </div>
      </section>

      {/* METAS DIÁRIAS: HIDRATAÇÃO + CARDIO */}
      <section className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
        {/* CARD HIDRATAÇÃO DIÁRIA */}
        <div
          className={`bg-[#13151A] rounded-3xl p-4 border relative overflow-hidden transition ${todayWater.hit ? 'border-emerald-500/60 shadow-lg shadow-emerald-500/10' : 'border-cyan-500/30'
            }`}
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-cyan-500/15 border border-cyan-500/30 flex items-center justify-center text-cyan-400">
                <Droplets className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-sm font-extrabold text-white leading-tight">Hidratação</h3>
                <p className="text-[11px] text-zinc-400">
                  {todayWater.streak > 0 ? `🔥 ${todayWater.streak}d seguidos` : 'Meta diária (+50 XP)'}
                </p>
              </div>
            </div>
            {todayWater.hit ? (
              <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/40">
                META BATIDA!
              </span>
            ) : (
              <span className="text-xs font-black text-cyan-400">{todayWater.pct}%</span>
            )}
          </div>

          <div className="mt-3">
            <div className="flex justify-between items-baseline mb-1.5">
              <span className="text-xl font-black text-white">
                {todayWater.ml.toLocaleString('pt-BR')} <span className="text-xs font-semibold text-zinc-400">ml</span>
              </span>
              <span className="text-xs font-semibold text-zinc-500">
                / {todayWater.goal.toLocaleString('pt-BR')} ml
              </span>
            </div>
            <div className="h-3 bg-zinc-900 rounded-full overflow-hidden border border-zinc-800">
              <div
                className={`h-full rounded-full transition-all duration-500 ${todayWater.hit
                    ? 'bg-gradient-to-r from-cyan-400 to-emerald-400'
                    : 'bg-gradient-to-r from-sky-500 to-cyan-400'
                  }`}
                style={{ width: `${todayWater.pct}%` }}
              />
            </div>
          </div>

          {/* Botões rápidos de água */}
          <div className="grid grid-cols-4 gap-1.5 mt-3">
            {[
              { ml: 200, label: '+200' },
              { ml: 350, label: '+350' },
              { ml: 500, label: '+500' }
            ].map((btn) => (
              <button
                key={btn.ml}
                onClick={() => onAdjustWater(btn.ml)}
                className="py-2 rounded-xl bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-500/30 text-cyan-300 text-xs font-bold transition active:scale-95"
              >
                {btn.label}
              </button>
            ))}
            <button
              onClick={() => setCustomWaterOpen((v) => !v)}
              className="py-2 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-zinc-300 text-xs font-bold transition"
            >
              Outro
            </button>
          </div>

          {customWaterOpen && (
            <div className="flex items-center gap-1.5 mt-2">
              <input
                type="number"
                inputMode="numeric"
                value={customWaterVal}
                onChange={(e) => setCustomWaterVal(e.target.value)}
                className="w-full px-2.5 py-1.5 rounded-xl bg-[#09090B] border border-zinc-800 text-xs font-bold text-white focus:outline-none focus:border-cyan-400"
                placeholder="ml"
              />
              <button
                onClick={() => {
                  const val = parseInt(customWaterVal, 10);
                  if (val > 0) onAdjustWater(val);
                  setCustomWaterOpen(false);
                }}
                className="px-3 py-1.5 rounded-xl bg-cyan-500 text-zinc-950 text-xs font-black shrink-0"
              >
                Add
              </button>
              <button
                onClick={() => onAdjustWater(-200)}
                className="px-2.5 py-1.5 rounded-xl bg-zinc-800 text-zinc-300 text-xs font-bold shrink-0"
                title="Desfazer 200 ml"
              >
                -200
              </button>
            </div>
          )}
        </div>

        {/* CARD CARDIO DIÁRIO */}
        <div
          className={`bg-[#13151A] rounded-3xl p-4 border relative overflow-hidden flex flex-col justify-between transition ${todayCardio.hit ? 'border-emerald-500/60 shadow-lg shadow-emerald-500/10' : 'border-rose-500/30'
            }`}
        >
          <div>
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-rose-500/15 border border-rose-500/30 flex items-center justify-center text-rose-400">
                  <HeartPulse className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-extrabold text-white leading-tight">Cardio Diário</h3>
                  <p className="text-[11px] text-zinc-400">3 XP/min + 40 XP meta</p>
                </div>
              </div>
              {todayCardio.hit ? (
                <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/40">
                  META BATIDA!
                </span>
              ) : (
                <span className="text-xs font-black text-rose-400">{todayCardio.pct}%</span>
              )}
            </div>

            <div className="mt-3">
              <div className="flex justify-between items-baseline mb-1.5">
                <span className="text-xl font-black text-white">
                  {todayCardio.mins} <span className="text-xs font-semibold text-zinc-400">min</span>
                </span>
                <span className="text-xs font-semibold text-zinc-500">/ {todayCardio.goal} min</span>
              </div>
              <div className="h-3 bg-zinc-900 rounded-full overflow-hidden border border-zinc-800">
                <div
                  className={`h-full rounded-full transition-all duration-500 ${todayCardio.hit
                      ? 'bg-gradient-to-r from-rose-500 to-emerald-400'
                      : 'bg-gradient-to-r from-rose-500 to-orange-400'
                    }`}
                  style={{ width: `${todayCardio.pct}%` }}
                />
              </div>
            </div>
          </div>

          <button
            onClick={onOpenCardio}
            className="mt-3 w-full py-2.5 rounded-xl bg-gradient-to-r from-rose-500 to-orange-500 hover:from-rose-400 hover:to-orange-400 text-zinc-950 font-black text-xs flex items-center justify-center gap-1.5 transition active:scale-[0.98]"
          >
            <Activity className="w-4 h-4" />
            Registrar / Iniciar Cardio
          </button>
        </div>
      </section>

      {/* CABEÇALHO MUSCULAÇÃO */}
      <div className="flex items-center justify-between pt-1">
        <div>
          <h2 className="text-lg font-bold text-white">Musculação • Divisão A–D</h2>
          <p className="text-xs text-zinc-400">Ordem livre • Foco em bater as metas de séries</p>
        </div>
        <button
          onClick={onOpenSettings}
          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#13151A] hover:bg-zinc-800 border border-zinc-800 text-xs font-semibold text-zinc-300 transition"
        >
          <Settings className="w-3.5 h-3.5 text-orange-400" />
          Metas
        </button>
      </div>

      {/* CARDS DOS 4 TREINOS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
        {DEFAULT_SPLITS.map((split) => {
          const isSuggested = splitInsights.suggestedId === split.id;
          const last = splitInsights.lastBySplit[split.id];
          const days = last ? daysAgo(last.finishedAt) : null;

          return (
            <div
              key={split.id}
              className={`bg-[#13151A] rounded-3xl p-4 border transition relative flex flex-col justify-between ${isSuggested
                  ? 'border-orange-500/60 shadow-lg shadow-orange-500/10'
                  : 'border-zinc-800/90 hover:border-zinc-700'
                }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-2">
                  {isSuggested ? (
                    <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-orange-500/15 text-orange-400 border border-orange-500/30">
                      <Zap className="w-3 h-3 fill-orange-400" />
                      Sugestão de Hoje
                    </span>
                  ) : (
                    <span className="text-[11px] font-bold text-zinc-500">Treino {split.code}</span>
                  )}

                  <span className="text-[11px] text-zinc-400">
                    {days === null
                      ? 'Nunca feito'
                      : days === 0
                        ? 'Feito hoje'
                        : days === 1
                          ? 'Há 1 dia'
                          : `Há ${days} dias`}
                  </span>
                </div>

                <h3 className="text-lg font-extrabold text-white">{split.name}</h3>

                <div className="flex flex-wrap gap-2 mt-3">
                  {split.muscles.map((m) => (
                    <span
                      key={m.id}
                      className="text-xs font-semibold px-2.5 py-1 rounded-xl bg-zinc-900 border border-zinc-800 text-zinc-300"
                    >
                      {m.name}:{' '}
                      <span className="text-orange-400">{muscleTargets[m.id] || m.defaultTarget} séries</span>
                    </span>
                  ))}
                </div>
              </div>

              <button
                onClick={() => onStartWorkout(split.id)}
                className={`mt-4 w-full py-3 rounded-2xl font-bold text-sm flex items-center justify-center gap-2 transition active:scale-[0.98] ${isSuggested
                    ? 'bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-400 hover:to-amber-400 text-zinc-950 shadow-md shadow-orange-500/20'
                    : 'bg-zinc-800/90 hover:bg-zinc-700 text-white'
                  }`}
              >
                <Play className="w-4 h-4 fill-current" />
                Iniciar Treino
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ============================================================================
// MODAL: MÓDULO DE CARDIO (CRONÔMETRO AO VIVO + REGISTRO RÁPIDO)
// ============================================================================
function CardioModal({ todayCardio, onLog, onClose }) {
  const [mode, setMode] = useState('rapido'); // 'rapido' | 'vivo'
  const [modalityId, setModalityId] = useState('esteira');
  const [intensity, setIntensity] = useState('moderado');
  const [durationMin, setDurationMin] = useState(25);
  const [distanceKm, setDistanceKm] = useState('');

  // Cronômetro ao vivo
  const [liveSeconds, setLiveSeconds] = useState(0);
  const [liveRunning, setLiveRunning] = useState(false);

  useEffect(() => {
    if (!liveRunning) return;
    const t = setInterval(() => setLiveSeconds((s) => s + 1), 1000);
    return () => clearInterval(t);
  }, [liveRunning]);

  const selectedModality = CARDIO_MODALITIES.find((m) => m.id === modalityId) || CARDIO_MODALITIES[0];

  const handleSave = () => {
    const finalMin = mode === 'vivo' ? Math.max(1, Math.round(liveSeconds / 60)) : Math.max(1, Number(durationMin) || 20);
    onLog({
      modalityId: selectedModality.id,
      modalityName: selectedModality.name,
      durationMin: finalMin,
      intensity,
      distanceKm
    });
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div className="bg-[#13151A] border border-zinc-800 rounded-t-3xl sm:rounded-3xl w-full max-w-md max-h-[90vh] overflow-y-auto p-5 shadow-2xl">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-rose-500/15 border border-rose-500/30 flex items-center justify-center text-rose-400">
              <HeartPulse className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-extrabold text-white">Cardio Diário</h3>
              <p className="text-xs text-zinc-400">
                Hoje: {todayCardio.mins} / {todayCardio.goal} min
              </p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 rounded-xl bg-zinc-900 text-zinc-400 hover:text-white">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Seletor de modo */}
        <div className="grid grid-cols-2 gap-2 p-1 rounded-2xl bg-zinc-900 border border-zinc-800 mb-4">
          <button
            onClick={() => setMode('rapido')}
            className={`py-2 rounded-xl text-xs font-bold transition ${mode === 'rapido' ? 'bg-rose-500 text-zinc-950' : 'text-zinc-400 hover:text-white'
              }`}
          >
            Registro Rápido
          </button>
          <button
            onClick={() => setMode('vivo')}
            className={`py-2 rounded-xl text-xs font-bold transition ${mode === 'vivo' ? 'bg-rose-500 text-zinc-950' : 'text-zinc-400 hover:text-white'
              }`}
          >
            Cronômetro ao Vivo
          </button>
        </div>

        {/* Modalidade */}
        <div className="mb-4">
          <label className="text-xs font-bold text-zinc-400 block mb-2">Modalidade</label>
          <div className="grid grid-cols-2 gap-2">
            {CARDIO_MODALITIES.map((m) => (
              <button
                key={m.id}
                onClick={() => setModalityId(m.id)}
                className={`p-2.5 rounded-xl text-xs font-bold border text-left transition ${modalityId === m.id
                    ? 'bg-rose-500/15 border-rose-500/50 text-rose-300'
                    : 'bg-zinc-900/70 border-zinc-800 text-zinc-300 hover:bg-zinc-800'
                  }`}
              >
                {m.name}
              </button>
            ))}
          </div>
        </div>

        {/* Duração: Rápido vs Ao Vivo */}
        {mode === 'rapido' ? (
          <div className="mb-4">
            <label className="text-xs font-bold text-zinc-400 block mb-2">Duração (minutos)</label>
            <div className="flex flex-wrap gap-1.5 mb-2.5">
              {[15, 20, 25, 30, 45].map((min) => (
                <button
                  key={min}
                  onClick={() => setDurationMin(min)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition ${Number(durationMin) === min
                      ? 'bg-rose-500 text-zinc-950 border-rose-500'
                      : 'bg-zinc-900 border-zinc-800 text-zinc-300'
                    }`}
                >
                  {min} min
                </button>
              ))}
            </div>
            <input
              type="number"
              inputMode="numeric"
              min="1"
              max="240"
              value={durationMin}
              onChange={(e) => setDurationMin(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#09090B] border border-zinc-800 text-sm font-bold text-white focus:outline-none focus:border-rose-500"
            />
          </div>
        ) : (
          <div className="mb-4 bg-zinc-900/80 border border-zinc-800 rounded-2xl p-4 text-center">
            <p className="text-4xl font-black tracking-wider text-white font-mono">
              {formatClock(liveSeconds)}
            </p>
            <div className="flex items-center justify-center gap-2.5 mt-4">
              <button
                onClick={() => setLiveRunning((r) => !r)}
                className={`px-5 py-2.5 rounded-xl font-bold text-xs flex items-center gap-1.5 transition ${liveRunning
                    ? 'bg-amber-500 text-zinc-950'
                    : 'bg-rose-500 text-zinc-950'
                  }`}
              >
                {liveRunning ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 fill-current" />}
                {liveRunning ? 'Pausar' : liveSeconds > 0 ? 'Retomar' : 'Iniciar'}
              </button>
              <button
                onClick={() => {
                  setLiveRunning(false);
                  setLiveSeconds(0);
                }}
                className="p-2.5 rounded-xl bg-zinc-800 text-zinc-300 hover:text-white"
                title="Zerar"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* Intensidade + Distância opcional */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-5">
          <div>
            <label className="text-xs font-bold text-zinc-400 block mb-1.5">Intensidade</label>
            <div className="grid grid-cols-3 gap-1">
              {CARDIO_INTENSITIES.map((it) => (
                <button
                  key={it.id}
                  onClick={() => setIntensity(it.id)}
                  className={`py-2 rounded-xl text-[11px] font-bold border transition ${intensity === it.id
                      ? 'bg-orange-500/20 border-orange-500/50 text-orange-300'
                      : 'bg-zinc-900 border-zinc-800 text-zinc-400'
                    }`}
                >
                  {it.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="text-xs font-bold text-zinc-400 block mb-1.5">Distância (km • opcional)</label>
            <input
              type="number"
              inputMode="decimal"
              step="0.1"
              placeholder="Ex: 3.5"
              value={distanceKm}
              onChange={(e) => setDistanceKm(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-[#09090B] border border-zinc-800 text-sm font-bold text-white focus:outline-none focus:border-rose-500"
            />
          </div>
        </div>

        <button
          onClick={handleSave}
          disabled={mode === 'vivo' && liveSeconds < 10}
          className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-rose-500 to-orange-500 hover:from-rose-400 hover:to-orange-400 disabled:opacity-40 text-zinc-950 font-black text-sm flex items-center justify-center gap-2 transition"
        >
          <Square className="w-4 h-4 fill-current" />
          Salvar Sessão de Cardio
        </button>
      </div>
    </div>
  );
}

// ============================================================================
// SUBCOMPONENTE: MODO TREINO ATIVO (MUSCULAÇÃO)
// ============================================================================
function ActiveWorkoutView({
  workout,
  elapsedSeconds,
  muscleTargets,
  prs,
  lastExerciseLog,
  onOpenPicker,
  onAddSet,
  onUpdateSet,
  onToggleSet,
  onRemoveSet,
  onRemoveExercise,
  onFinish,
  onCancel
}) {
  const split = DEFAULT_SPLITS.find((s) => s.id === workout.splitId);

  const muscleProgress = useMemo(() => {
    return (split?.muscles || []).map((m) => {
      const done = workout.exercises
        .filter((ex) => ex.muscle === m.id)
        .reduce((sum, ex) => sum + ex.sets.filter((s) => s.completed).length, 0);
      const target = muscleTargets[m.id] || m.defaultTarget;
      const pct = Math.min(100, Math.round((done / target) * 100));
      return { ...m, done, target, pct, hit: done >= target };
    });
  }, [workout.exercises, split, muscleTargets]);

  return (
    <div className="space-y-4 pb-24">
      {/* CABEÇALHO FIXO COM BARRAS DE PROGRESSO */}
      <div className="sticky top-14 z-20 -mx-4 px-4 py-3 bg-[#09090B]/95 backdrop-blur-md border-b border-zinc-800/90 shadow-lg">
        <div className="flex items-center justify-between mb-2.5">
          <div>
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-orange-400 animate-pulse" />
              <h2 className="font-extrabold text-base text-white">{workout.splitName}</h2>
            </div>
            <p className="text-xs text-zinc-400 flex items-center gap-1 mt-0.5">
              <Clock className="w-3 h-3" />
              {formatDuration(elapsedSeconds)}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={onCancel}
              className="px-3 py-1.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-xs font-semibold text-zinc-400"
            >
              Cancelar
            </button>
            <button
              onClick={onFinish}
              className="px-3.5 py-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-zinc-950 text-xs font-extrabold shadow-md shadow-emerald-500/20"
            >
              Finalizar
            </button>
          </div>
        </div>

        <div className={`grid gap-2.5 ${muscleProgress.length > 1 ? 'grid-cols-2' : 'grid-cols-1'}`}>
          {muscleProgress.map((mp) => (
            <div
              key={mp.id}
              className={`rounded-2xl p-2.5 border transition ${mp.hit
                  ? 'bg-emerald-950/40 border-emerald-500/60 shadow-sm shadow-emerald-500/20'
                  : 'bg-[#13151A] border-zinc-800'
                }`}
            >
              <div className="flex items-center justify-between text-xs mb-1">
                <span className="font-bold text-zinc-200">{mp.name}</span>
                {mp.hit ? (
                  <span className="text-[10px] font-black text-emerald-400 tracking-wide">META BATIDA!</span>
                ) : (
                  <span className="font-bold text-zinc-400">
                    {mp.done}/{mp.target}
                  </span>
                )}
              </div>
              <div className="h-2 bg-zinc-900 rounded-full overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-500 ${mp.hit ? 'bg-emerald-400' : 'bg-orange-500'
                    }`}
                  style={{ width: `${mp.pct}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* EXERCÍCIOS */}
      {workout.exercises.length === 0 ? (
        <div className="bg-[#13151A] border border-dashed border-zinc-800 rounded-3xl p-8 text-center">
          <Dumbbell className="w-10 h-10 text-zinc-600 mx-auto mb-3" />
          <h3 className="text-base font-bold text-zinc-200">Nenhum exercício adicionado ainda</h3>
          <p className="text-xs text-zinc-500 mt-1 max-w-xs mx-auto">
            Monte seu treino livremente hoje e acompanhe suas séries até bater a meta.
          </p>
          <button
            onClick={onOpenPicker}
            className="mt-5 inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-orange-500 hover:bg-orange-400 text-zinc-950 font-bold text-sm transition"
          >
            <Plus className="w-4 h-4" />
            Adicionar Primeiro Exercício
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {workout.exercises.map((ex) => {
            const pr = prs[ex.exerciseId];
            const last = lastExerciseLog[ex.exerciseId];
            const doneCount = ex.sets.filter((s) => s.completed).length;

            return (
              <div key={ex.uid} className="bg-[#13151A] border border-zinc-800/90 rounded-3xl p-4 shadow-md">
                <div className="flex items-start justify-between gap-2 mb-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md bg-zinc-900 border border-zinc-800 text-orange-400">
                        {MUSCLE_LABELS[ex.muscle]}
                      </span>
                      <span className="text-xs text-zinc-500 font-medium">
                        {doneCount}/{ex.sets.length} séries
                      </span>
                    </div>
                    <h3 className="text-base font-extrabold text-white mt-1">{ex.name}</h3>
                    {(pr || last) && (
                      <div className="flex flex-wrap items-center gap-3 mt-1 text-[11px]">
                        {pr && (
                          <span className="text-amber-400 font-semibold flex items-center gap-1">
                            <Crown className="w-3 h-3" />
                            PR: {pr.weight}kg × {pr.reps}
                          </span>
                        )}
                        {last && (
                          <span className="text-zinc-400">
                            Último: {last.weight}kg × {last.reps}
                          </span>
                        )}
                      </div>
                    )}
                  </div>

                  <button
                    onClick={() => onRemoveExercise(ex.uid)}
                    className="p-2 rounded-xl text-zinc-500 hover:text-red-400 hover:bg-red-500/10 transition"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                <div className="grid grid-cols-12 gap-2 text-[11px] font-semibold text-zinc-500 px-1 mb-1.5">
                  <div className="col-span-2 text-center">Série</div>
                  <div className="col-span-4 text-center">Carga (kg)</div>
                  <div className="col-span-3 text-center">Reps</div>
                  <div className="col-span-3 text-center">Feito</div>
                </div>

                <div className="space-y-2">
                  {ex.sets.map((s, idx) => (
                    <div
                      key={s.id}
                      className={`grid grid-cols-12 gap-2 items-center p-1.5 rounded-2xl border transition ${s.completed
                          ? 'bg-emerald-950/30 border-emerald-500/40'
                          : 'bg-zinc-900/70 border-zinc-800/80'
                        }`}
                    >
                      <div className="col-span-2 flex items-center justify-center gap-1">
                        <span className="text-xs font-bold text-zinc-400">{idx + 1}</span>
                        {ex.sets.length > 1 && (
                          <button
                            onClick={() => onRemoveSet(ex.uid, s.id)}
                            className="text-zinc-600 hover:text-red-400 p-0.5"
                          >
                            <X className="w-3 h-3" />
                          </button>
                        )}
                      </div>

                      <div className="col-span-4">
                        <input
                          type="number"
                          inputMode="decimal"
                          placeholder="0"
                          value={s.weight}
                          onChange={(e) => onUpdateSet(ex.uid, s.id, 'weight', e.target.value)}
                          className="w-full h-11 rounded-xl bg-[#09090B] border border-zinc-800 focus:border-orange-500 focus:outline-none text-center font-bold text-base text-white"
                        />
                      </div>

                      <div className="col-span-3">
                        <input
                          type="number"
                          inputMode="numeric"
                          placeholder="10"
                          value={s.reps}
                          onChange={(e) => onUpdateSet(ex.uid, s.id, 'reps', e.target.value)}
                          className="w-full h-11 rounded-xl bg-[#09090B] border border-zinc-800 focus:border-orange-500 focus:outline-none text-center font-bold text-base text-white"
                        />
                      </div>

                      <div className="col-span-3 flex justify-center">
                        <button
                          onClick={() => onToggleSet(ex.uid, s.id)}
                          className={`w-full h-11 rounded-xl flex items-center justify-center font-bold transition active:scale-95 ${s.completed
                              ? 'bg-emerald-500 text-zinc-950 shadow-md shadow-emerald-500/30'
                              : 'bg-zinc-800 hover:bg-zinc-700 text-zinc-400'
                            }`}
                        >
                          <Check className="w-5 h-5 stroke-[3]" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

                <button
                  onClick={() => onAddSet(ex.uid)}
                  className="mt-3 w-full py-2.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-xs font-bold text-zinc-300 flex items-center justify-center gap-1.5 transition"
                >
                  <Plus className="w-4 h-4 text-orange-400" />
                  Adicionar Série
                </button>
              </div>
            );
          })}
        </div>
      )}

      <button
        onClick={onOpenPicker}
        className="w-full py-4 rounded-2xl bg-[#13151A] hover:bg-zinc-800/90 border border-dashed border-orange-500/50 text-orange-400 font-bold text-sm flex items-center justify-center gap-2 transition"
      >
        <Plus className="w-5 h-5" />
        Adicionar Exercício
      </button>
    </div>
  );
}

// ============================================================================
// SUBCOMPONENTE: CRONÔMETRO DE DESCANSO
// ============================================================================
function RestTimerBar({
  restSeconds,
  restTotal,
  restRunning,
  autoStartRest,
  soundEnabled,
  expanded,
  onToggleExpand,
  onStartPreset,
  onToggleRun,
  onAdjust,
  onReset,
  onToggleAuto,
  onToggleSound
}) {
  const mins = Math.floor(restSeconds / 60);
  const secs = restSeconds % 60;
  const formatted = `${mins}:${secs < 10 ? '0' : ''}${secs}`;

  return (
    <div className="fixed bottom-16 md:bottom-4 left-1/2 -translate-x-1/2 z-30 w-[94%] max-w-md">
      <div className="bg-[#13151A]/95 backdrop-blur-xl border border-zinc-700/80 rounded-2xl shadow-2xl overflow-hidden">
        <div className="px-3.5 py-2.5 flex items-center justify-between gap-2">
          <button onClick={onToggleExpand} className="flex items-center gap-2 text-left">
            <div
              className={`w-8 h-8 rounded-xl flex items-center justify-center ${restRunning ? 'bg-orange-500/20 text-orange-400' : 'bg-zinc-800 text-zinc-400'
                }`}
            >
              <Clock className="w-4 h-4" />
            </div>
            <div>
              <p className="text-[10px] uppercase tracking-wider text-zinc-500 font-bold">Descanso</p>
              <p className={`text-base font-black leading-none ${restRunning ? 'text-orange-400' : 'text-white'}`}>
                {formatted}
              </p>
            </div>
          </button>

          <div className="flex items-center gap-1.5">
            <button onClick={() => onAdjust(-15)} className="px-2 py-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-xs font-bold text-zinc-300">
              -15s
            </button>
            <button onClick={() => onAdjust(15)} className="px-2 py-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-xs font-bold text-zinc-300">
              +15s
            </button>
            <button
              onClick={onToggleRun}
              className={`p-2 rounded-xl font-bold transition ${restRunning ? 'bg-amber-500 text-zinc-950' : 'bg-emerald-500 text-zinc-950'
                }`}
            >
              {restRunning ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 fill-current" />}
            </button>
            <button onClick={onToggleExpand} className="p-2 rounded-xl bg-zinc-800 text-zinc-400 hover:text-white">
              {expanded ? <ChevronDown className="w-4 h-4" /> : <ChevronUp className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {expanded && (
          <div className="px-3.5 pb-3 pt-2 border-t border-zinc-800 space-y-2.5">
            <div className="grid grid-cols-4 gap-2">
              {[60, 90, 120].map((sec) => (
                <button
                  key={sec}
                  onClick={() => onStartPreset(sec)}
                  className={`py-2 rounded-xl text-xs font-bold border transition ${restTotal === sec
                      ? 'bg-orange-500/15 border-orange-500/40 text-orange-400'
                      : 'bg-zinc-900 border-zinc-800 text-zinc-300 hover:bg-zinc-800'
                    }`}
                >
                  {sec}s
                </button>
              ))}
              <button
                onClick={onReset}
                className="py-2 rounded-xl text-xs font-bold bg-zinc-900 border border-zinc-800 text-zinc-400 hover:text-white flex items-center justify-center gap-1"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Zerar
              </button>
            </div>

            <div className="flex items-center justify-between text-xs">
              <button
                onClick={onToggleAuto}
                className={`flex items-center gap-2 px-2.5 py-1.5 rounded-lg border ${autoStartRest
                    ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
                    : 'bg-zinc-900 border-zinc-800 text-zinc-500'
                  }`}
              >
                <Zap className="w-3.5 h-3.5" />
                Auto-iniciar ao marcar série: {autoStartRest ? 'ON' : 'OFF'}
              </button>

              <button onClick={onToggleSound} className="p-1.5 rounded-lg bg-zinc-900 border border-zinc-800 text-zinc-300">
                {soundEnabled ? <Volume2 className="w-4 h-4 text-emerald-400" /> : <VolumeX className="w-4 h-4 text-zinc-500" />}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// ============================================================================
// SUBCOMPONENTE: HISTÓRICO (MUSCULAÇÃO + CARDIO + INDICADOR DE ÁGUA)
// ============================================================================
function HistoryView({ history, cardioHistory, waterLogs, onRepeat, onDeleteWorkout, onDeleteCardio }) {
  const [filter, setFilter] = useState('todos'); // 'todos' | 'musculacao' | 'cardio'
  const [expandedId, setExpandedId] = useState(null);

  const combined = useMemo(() => {
    const wItems = history.map((w) => ({ ...w, itemType: 'musculacao' }));
    const cItems = cardioHistory.map((c) => ({ ...c, itemType: 'cardio' }));
    return [...wItems, ...cItems]
      .filter((item) => (filter === 'todos' ? true : item.itemType === filter))
      .sort((a, b) => new Date(b.finishedAt) - new Date(a.finishedAt));
  }, [history, cardioHistory, filter]);

  const waterDaysHitCount = useMemo(
    () => Object.values(waterLogs || {}).filter((e) => (e?.ml || 0) >= (e?.goal || 3000)).length,
    [waterLogs]
  );

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between flex-wrap gap-2">
        <div>
          <h2 className="text-xl font-black text-white">Histórico</h2>
          <p className="text-xs text-zinc-400">
            💧 Meta de água batida em <span className="text-cyan-400 font-bold">{waterDaysHitCount}</span> dia(s)
          </p>
        </div>

        <div className="flex gap-1 bg-[#13151A] p-1 rounded-2xl border border-zinc-800">
          {[
            { id: 'todos', label: 'Todos' },
            { id: 'musculacao', label: 'Musculação' },
            { id: 'cardio', label: 'Cardio' }
          ].map((f) => (
            <button
              key={f.id}
              onClick={() => setFilter(f.id)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition ${filter === f.id ? 'bg-orange-500 text-zinc-950' : 'text-zinc-400 hover:text-white'
                }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {combined.length === 0 ? (
        <div className="bg-[#13151A] border border-zinc-800 rounded-3xl p-10 text-center">
          <History className="w-10 h-10 text-zinc-600 mx-auto mb-3" />
          <h3 className="text-base font-bold text-white">Nenhum registro encontrado</h3>
          <p className="text-xs text-zinc-400 mt-1">
            Conclua um treino de musculação ou sessão de cardio para começar seu histórico.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {combined.map((item) => {
            const dk = item.dateKey || getDateKeyFromIso(item.finishedAt);
            const waterLog = waterLogs[dk];
            const waterHit = waterLog && (waterLog.ml || 0) >= (waterLog.goal || 3000);

            if (item.itemType === 'cardio') {
              return (
                <div
                  key={item.id}
                  className="bg-[#13151A] border border-rose-500/30 rounded-3xl p-4 flex items-start justify-between gap-3"
                >
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded-full bg-rose-500/15 text-rose-400 border border-rose-500/30">
                        Cardio
                      </span>
                      <h3 className="font-extrabold text-sm text-white">{item.modalityName}</h3>
                      {waterHit && (
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-cyan-500/15 text-cyan-300 border border-cyan-500/30">
                          💧 Água OK
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-zinc-400 mt-1 flex items-center gap-1.5">
                      <Calendar className="w-3 h-3" />
                      {formatDateBR(item.finishedAt)}
                    </p>
                    <div className="flex flex-wrap gap-2 mt-2.5">
                      <span className="text-xs font-bold px-2.5 py-1 rounded-xl bg-zinc-900 border border-zinc-800 text-rose-300">
                        {item.durationMin} min
                      </span>
                      <span className="text-xs font-semibold px-2.5 py-1 rounded-xl bg-zinc-900 border border-zinc-800 text-zinc-300 capitalize">
                        {item.intensity}
                      </span>
                      {item.distanceKm && (
                        <span className="text-xs font-semibold px-2.5 py-1 rounded-xl bg-zinc-900 border border-zinc-800 text-zinc-300">
                          {item.distanceKm} km
                        </span>
                      )}
                      <span className="text-xs font-semibold px-2.5 py-1 rounded-xl bg-amber-500/10 border border-amber-500/25 text-amber-400">
                        +{item.xpGained} XP
                      </span>
                    </div>
                  </div>
                  <button
                    onClick={() => onDeleteCardio(item.id)}
                    className="p-2 rounded-xl text-zinc-500 hover:text-red-400 hover:bg-red-500/10 transition"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              );
            }

            const isOpen = expandedId === item.id;
            return (
              <div key={item.id} className="bg-[#13151A] border border-zinc-800/90 rounded-3xl overflow-hidden">
                <button
                  onClick={() => setExpandedId(isOpen ? null : item.id)}
                  className="w-full p-4 text-left flex items-start justify-between gap-3"
                >
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="font-extrabold text-base text-white">{item.splitName}</h3>
                      {item.allGoalsMet && (
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                          META 100%
                        </span>
                      )}
                      {waterHit && (
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-cyan-500/15 text-cyan-300 border border-cyan-500/30">
                          💧 Água OK
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-zinc-400 mt-0.5 flex items-center gap-1.5">
                      <Calendar className="w-3 h-3" />
                      {formatDateBR(item.finishedAt)} • {formatDuration(item.durationSec || 0)}
                    </p>
                    <div className="flex flex-wrap gap-2 mt-2.5">
                      <span className="text-xs font-semibold px-2.5 py-1 rounded-xl bg-zinc-900 border border-zinc-800 text-zinc-200">
                        {(item.totalVolume || 0).toLocaleString('pt-BR')} kg
                      </span>
                      <span className="text-xs font-semibold px-2.5 py-1 rounded-xl bg-zinc-900 border border-zinc-800 text-orange-400">
                        {item.totalSets} séries
                      </span>
                      <span className="text-xs font-semibold px-2.5 py-1 rounded-xl bg-amber-500/10 border border-amber-500/25 text-amber-400">
                        +{item.xpGained} XP
                      </span>
                    </div>
                  </div>
                  <div className="text-zinc-500 pt-1">
                    {isOpen ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
                  </div>
                </button>

                {isOpen && (
                  <div className="px-4 pb-4 pt-2 border-t border-zinc-800/80 space-y-3">
                    <div className="flex flex-wrap gap-2">
                      {Object.entries(item.muscleSets || {}).map(([m, count]) => (
                        <span
                          key={m}
                          className="text-[11px] font-bold px-2.5 py-1 rounded-lg bg-zinc-900 text-orange-300 border border-zinc-800"
                        >
                          {MUSCLE_LABELS[m] || m}: {count} séries
                        </span>
                      ))}
                    </div>

                    <div className="space-y-2">
                      {(item.exercises || []).map((ex) => (
                        <div key={ex.uid} className="bg-zinc-900/70 rounded-2xl p-3 border border-zinc-800/70">
                          <p className="text-sm font-bold text-white">{ex.name}</p>
                          <div className="flex flex-wrap gap-1.5 mt-1.5">
                            {(ex.sets || [])
                              .filter((s) => s.completed)
                              .map((s, idx) => (
                                <span
                                  key={s.id || idx}
                                  className="text-[11px] px-2 py-0.5 rounded-lg bg-[#09090B] border border-zinc-800 text-zinc-300"
                                >
                                  {s.weight || 0}kg × {s.reps || 0}
                                </span>
                              ))}
                          </div>
                        </div>
                      ))}
                    </div>

                    <div className="flex gap-2 pt-1">
                      <button
                        onClick={() => onRepeat(item)}
                        className="flex-1 py-2.5 rounded-xl bg-orange-500/15 hover:bg-orange-500/25 border border-orange-500/30 text-orange-400 text-xs font-bold flex items-center justify-center gap-1.5 transition"
                      >
                        <RefreshCw className="w-3.5 h-3.5" />
                        Repetir Treino
                      </button>
                      <button
                        onClick={() => onDeleteWorkout(item.id)}
                        className="px-4 py-2.5 rounded-xl bg-red-500/10 hover:bg-red-500/20 border border-red-500/25 text-red-400 text-xs font-bold flex items-center justify-center gap-1.5 transition"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        Excluir
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

// ============================================================================
// SUBCOMPONENTE: SALA DE TROFÉUS
// ============================================================================
function TrophiesView({ trophyProgress, unlockedTrophies }) {
  const pctTotal = Math.round((unlockedTrophies.length / TROPHY_DEFINITIONS.length) * 100);

  return (
    <div className="space-y-4">
      <div className="bg-[#13151A] border border-zinc-800 rounded-3xl p-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-black text-white">Sala de Troféus</h2>
            <p className="text-xs text-zinc-400">Musculação, Cardio e Hidratação rumo à Platina</p>
          </div>
          <div className="px-3 py-1.5 rounded-2xl bg-cyan-500/10 border border-cyan-500/30 text-sm font-black text-cyan-300">
            {unlockedTrophies.length}/{TROPHY_DEFINITIONS.length}
          </div>
        </div>
        <div className="mt-3 h-2 bg-zinc-900 rounded-full overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-amber-500 via-yellow-400 to-cyan-400 rounded-full transition-all duration-500"
            style={{ width: `${pctTotal}%` }}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {TROPHY_DEFINITIONS.map((t) => {
          const unlocked = unlockedTrophies.includes(t.id);
          const current = trophyProgress[t.id] || 0;
          const pct = Math.min(100, Math.round((current / t.target) * 100));
          const style = TIER_STYLES[t.tier];

          return (
            <div
              key={t.id}
              className={`rounded-3xl p-4 border transition ${unlocked ? `${style.bg} ${style.border}` : 'bg-[#13151A] border-zinc-800/80 opacity-80'
                }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <div
                    className={`w-10 h-10 rounded-2xl flex items-center justify-center border ${unlocked ? `${style.bg} ${style.border} ${style.text}` : 'bg-zinc-900 border-zinc-800 text-zinc-600'
                      }`}
                  >
                    {t.tier === 'platina' ? <Crown className="w-5 h-5" /> : <Trophy className="w-5 h-5" />}
                  </div>
                  <div>
                    <span className={`text-[10px] font-black uppercase tracking-wider ${style.text}`}>
                      {style.label}
                    </span>
                    <h3 className="text-sm font-extrabold text-white leading-tight">{t.name}</h3>
                  </div>
                </div>
                {unlocked && (
                  <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/40">
                    OK
                  </span>
                )}
              </div>

              <p className="text-xs text-zinc-400 mt-2.5">{t.description}</p>

              <div className="mt-3">
                <div className="flex justify-between text-[11px] font-semibold text-zinc-400 mb-1">
                  <span>Progresso</span>
                  <span>
                    {current.toLocaleString('pt-BR')} / {t.target.toLocaleString('pt-BR')}
                  </span>
                </div>
                <div className="h-2 bg-zinc-900 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${unlocked ? style.bar : 'bg-zinc-600'}`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ============================================================================
// SUBCOMPONENTE: RECORDES (PRs + TOTAIS DE CARDIO E ÁGUA)
// ============================================================================
function RecordsView({ prs, lifetimeStats }) {
  const [filterMuscle, setFilterMuscle] = useState('todos');
  const [search, setSearch] = useState('');

  const list = useMemo(() => {
    return Object.entries(prs)
      .map(([id, data]) => ({ id, ...data }))
      .filter((item) => {
        if (filterMuscle !== 'todos' && item.muscle !== filterMuscle) return false;
        if (search && !item.exerciseName.toLowerCase().includes(search.toLowerCase())) return false;
        return true;
      })
      .sort((a, b) => b.weight - a.weight);
  }, [prs, filterMuscle, search]);

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-xl font-black text-white">Recordes & Totais</h2>
        <p className="text-xs text-zinc-400">Seus maiores pesos e acumulados de cardio e hidratação</p>
      </div>

      {/* Cards de estatísticas totais */}
      <div className="grid grid-cols-2 gap-3">
        <div className="bg-[#13151A] border border-rose-500/30 rounded-2xl p-4">
          <div className="flex items-center gap-2 text-rose-400 text-xs font-bold">
            <HeartPulse className="w-4 h-4" />
            Total de Cardio
          </div>
          <p className="text-2xl font-black text-white mt-1.5">
            {lifetimeStats.totalCardioMinutes} <span className="text-xs font-semibold text-zinc-400">min</span>
          </p>
        </div>

        <div className="bg-[#13151A] border border-cyan-500/30 rounded-2xl p-4">
          <div className="flex items-center gap-2 text-cyan-400 text-xs font-bold">
            <Droplets className="w-4 h-4" />
            Total de Água
          </div>
          <p className="text-2xl font-black text-white mt-1.5">
            {lifetimeStats.totalWaterLiters.toFixed(1)} <span className="text-xs font-semibold text-zinc-400">litros</span>
          </p>
        </div>
      </div>

      {/* Busca e filtro */}
      <div className="space-y-2.5">
        <div className="relative">
          <Search className="w-4 h-4 text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Buscar exercício..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 rounded-2xl bg-[#13151A] border border-zinc-800 text-sm text-white placeholder:text-zinc-500 focus:outline-none focus:border-orange-500"
          />
        </div>

        <div className="flex gap-1.5 overflow-x-auto pb-1">
          {['todos', ...Object.keys(MUSCLE_LABELS)].map((m) => (
            <button
              key={m}
              onClick={() => setFilterMuscle(m)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold shrink-0 border transition ${filterMuscle === m
                  ? 'bg-orange-500/15 border-orange-500/40 text-orange-400'
                  : 'bg-[#13151A] border-zinc-800 text-zinc-400'
                }`}
            >
              {m === 'todos' ? 'Todos' : MUSCLE_LABELS[m]}
            </button>
          ))}
        </div>
      </div>

      {list.length === 0 ? (
        <div className="bg-[#13151A] border border-zinc-800 rounded-3xl p-10 text-center">
          <Medal className="w-10 h-10 text-zinc-600 mx-auto mb-3" />
          <p className="text-sm font-bold text-zinc-300">Nenhum recorde registrado ainda</p>
          <p className="text-xs text-zinc-500 mt-1">
            Finalize treinos com cargas registradas para desbloquear sua galeria de PRs.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {list.map((item) => (
            <div
              key={item.id}
              className="bg-[#13151A] border border-zinc-800/90 rounded-2xl p-4 flex items-center justify-between gap-3"
            >
              <div className="min-w-0">
                <span className="text-[10px] font-bold uppercase tracking-wider text-orange-400">
                  {MUSCLE_LABELS[item.muscle] || item.muscle}
                </span>
                <h3 className="text-sm font-extrabold text-white truncate">{item.exerciseName}</h3>
                <p className="text-[11px] text-zinc-500 mt-0.5">
                  {new Date(item.date).toLocaleDateString('pt-BR')}
                </p>
              </div>
              <div className="text-right shrink-0 bg-amber-500/10 border border-amber-500/30 rounded-2xl px-3 py-2">
                <p className="text-lg font-black text-amber-400 leading-none">{item.weight} kg</p>
                <p className="text-[10px] font-semibold text-amber-200/70 mt-0.5">{item.reps} reps</p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ============================================================================
// MODAL: SELETOR DE EXERCÍCIOS
// ============================================================================
function ExercisePickerModal({ splitId, allExercises, onSelect, onCreateCustom, onClose }) {
  const split = DEFAULT_SPLITS.find((s) => s.id === splitId);
  const splitMuscles = split?.muscles.map((m) => m.id) || [];

  const [selectedMuscle, setSelectedMuscle] = useState(splitMuscles[0] || 'peito');
  const [search, setSearch] = useState('');
  const [customName, setCustomName] = useState('');

  const filtered = useMemo(() => {
    return allExercises.filter((ex) => {
      if (selectedMuscle !== 'todos' && ex.muscle !== selectedMuscle) return false;
      if (search && !ex.name.toLowerCase().includes(search.toLowerCase())) return false;
      return true;
    });
  }, [allExercises, selectedMuscle, search]);

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div className="bg-[#13151A] border border-zinc-800 rounded-t-3xl sm:rounded-3xl w-full max-w-lg max-h-[88vh] flex flex-col overflow-hidden shadow-2xl">
        <div className="p-4 border-b border-zinc-800 flex items-center justify-between">
          <div>
            <h3 className="text-base font-extrabold text-white">Adicionar Exercício</h3>
            <p className="text-xs text-zinc-400">Escolha da biblioteca ou crie na hora</p>
          </div>
          <button onClick={onClose} className="p-2 rounded-xl bg-zinc-900 text-zinc-400 hover:text-white">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-4 space-y-3 border-b border-zinc-800/80">
          <div className="relative">
            <Search className="w-4 h-4 text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Buscar exercício..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 rounded-2xl bg-[#09090B] border border-zinc-800 text-sm text-white placeholder:text-zinc-500 focus:outline-none focus:border-orange-500"
            />
          </div>

          <div className="flex gap-1.5 overflow-x-auto pb-1">
            {splitMuscles.map((m) => (
              <button
                key={m}
                onClick={() => setSelectedMuscle(m)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold shrink-0 border transition ${selectedMuscle === m
                    ? 'bg-orange-500 text-zinc-950 border-orange-500'
                    : 'bg-zinc-900 border-zinc-800 text-zinc-300'
                  }`}
              >
                {MUSCLE_LABELS[m]}
              </button>
            ))}
            <button
              onClick={() => setSelectedMuscle('todos')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold shrink-0 border transition ${selectedMuscle === 'todos'
                  ? 'bg-orange-500 text-zinc-950 border-orange-500'
                  : 'bg-zinc-900 border-zinc-800 text-zinc-400'
                }`}
            >
              Todos
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-2">
          {filtered.map((ex) => (
            <button
              key={ex.id}
              onClick={() => onSelect(ex)}
              className="w-full p-3.5 rounded-2xl bg-zinc-900/70 hover:bg-zinc-800 border border-zinc-800/80 flex items-center justify-between text-left transition"
            >
              <div>
                <p className="text-sm font-bold text-white">{ex.name}</p>
                <p className="text-[11px] text-orange-400 font-semibold">{MUSCLE_LABELS[ex.muscle]}</p>
              </div>
              <Plus className="w-5 h-5 text-orange-400 shrink-0" />
            </button>
          ))}
        </div>

        <div className="p-4 border-t border-zinc-800 bg-[#0D0F13]">
          <p className="text-xs font-bold text-zinc-400 mb-2">Não encontrou? Crie na hora:</p>
          <div className="flex gap-2">
            <input
              type="text"
              placeholder="Nome do exercício..."
              value={customName}
              onChange={(e) => setCustomName(e.target.value)}
              className="flex-1 px-3 py-2.5 rounded-xl bg-[#09090B] border border-zinc-800 text-sm text-white focus:outline-none focus:border-orange-500"
            />
            <button
              onClick={() => {
                if (!customName.trim()) return;
                onCreateCustom(customName, selectedMuscle === 'todos' ? splitMuscles[0] || 'peito' : selectedMuscle);
                setCustomName('');
              }}
              className="px-4 py-2.5 rounded-xl bg-orange-500 hover:bg-orange-400 text-zinc-950 font-bold text-xs shrink-0"
            >
              Criar
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// MODAL: CONFIGURAÇÕES (PERFIL, ÁGUA, CARDIO E METAS DE SÉRIES)
// ============================================================================
function SettingsModal({ muscleTargets, profile, user, onSave, onSignOut, onClose }) {
  const [draftTargets, setDraftTargets] = useState({ ...muscleTargets });
  const [draftProfile, setDraftProfile] = useState({ ...profile });

  const baseWater = Math.round((Number(draftProfile.weightKg) || 80) * 35);
  const activeWater = Math.round((Number(draftProfile.weightKg) || 80) * 40);

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-[#13151A] border border-zinc-800 rounded-3xl w-full max-w-md max-h-[90vh] flex flex-col overflow-hidden shadow-2xl">
        <div className="p-5 border-b border-zinc-800 flex items-center justify-between">
          <div>
            <h3 className="text-lg font-extrabold text-white">Configurações & Metas</h3>
            <p className="text-xs text-zinc-400">Personalize seu perfil, água, cardio e séries</p>
          </div>
          <button onClick={onClose} className="p-2 rounded-xl bg-zinc-900 text-zinc-400">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-5">
          {/* Perfil + Cálculo de Água */}
          <div className="space-y-3">
            <h4 className="text-xs font-black uppercase tracking-wider text-cyan-400">
              Perfil & Meta de Água
            </h4>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs text-zinc-400 font-semibold block mb-1">Peso (kg)</label>
                <input
                  type="number"
                  value={draftProfile.weightKg}
                  onChange={(e) => setDraftProfile((p) => ({ ...p, weightKg: Number(e.target.value) }))}
                  className="w-full px-3 py-2 rounded-xl bg-[#09090B] border border-zinc-800 text-sm font-bold text-white"
                />
              </div>
              <div>
                <label className="text-xs text-zinc-400 font-semibold block mb-1">Altura (cm)</label>
                <input
                  type="number"
                  value={draftProfile.heightCm}
                  onChange={(e) => setDraftProfile((p) => ({ ...p, heightCm: Number(e.target.value) }))}
                  className="w-full px-3 py-2 rounded-xl bg-[#09090B] border border-zinc-800 text-sm font-bold text-white"
                />
              </div>
            </div>

            <div className="bg-cyan-950/25 border border-cyan-500/30 rounded-2xl p-3 space-y-2">
              <p className="text-[11px] text-cyan-200">
                Cálculo para <strong>{draftProfile.weightKg || 80} kg</strong>:
              </p>
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => setDraftProfile((p) => ({ ...p, waterGoalMl: baseWater }))}
                  className="p-2 rounded-xl bg-zinc-900/90 hover:bg-zinc-800 border border-zinc-800 text-left"
                >
                  <p className="text-[10px] text-zinc-400">Base (35 ml/kg)</p>
                  <p className="text-xs font-black text-cyan-300">{baseWater.toLocaleString('pt-BR')} ml</p>
                </button>
                <button
                  onClick={() => setDraftProfile((p) => ({ ...p, waterGoalMl: activeWater }))}
                  className="p-2 rounded-xl bg-zinc-900/90 hover:bg-zinc-800 border border-zinc-800 text-left"
                >
                  <p className="text-[10px] text-zinc-400">Treino/Cardio (40 ml/kg)</p>
                  <p className="text-xs font-black text-emerald-400">{activeWater.toLocaleString('pt-BR')} ml</p>
                </button>
              </div>
              <div>
                <label className="text-[11px] text-zinc-400 font-semibold block mb-1">
                  Meta diária ativa (ml)
                </label>
                <input
                  type="number"
                  step="100"
                  value={draftProfile.waterGoalMl}
                  onChange={(e) => setDraftProfile((p) => ({ ...p, waterGoalMl: Number(e.target.value) }))}
                  className="w-full px-3 py-2 rounded-xl bg-[#09090B] border border-zinc-800 text-sm font-bold text-cyan-300"
                />
              </div>
            </div>
          </div>

          {/* Meta de Cardio */}
          <div className="space-y-2">
            <h4 className="text-xs font-black uppercase tracking-wider text-rose-400">Meta de Cardio Diário</h4>
            <div className="flex items-center justify-between p-3 rounded-2xl bg-zinc-900/80 border border-zinc-800">
              <span className="text-sm font-bold text-zinc-200">Minutos por dia</span>
              <div className="flex items-center gap-2">
                <button
                  onClick={() =>
                    setDraftProfile((p) => ({ ...p, cardioGoalMin: Math.max(15, (p.cardioGoalMin || 25) - 5) }))
                  }
                  className="w-8 h-8 rounded-lg bg-zinc-800 hover:bg-zinc-700 font-bold text-white flex items-center justify-center"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="w-12 text-center font-black text-rose-400">{draftProfile.cardioGoalMin}m</span>
                <button
                  onClick={() =>
                    setDraftProfile((p) => ({ ...p, cardioGoalMin: Math.min(60, (p.cardioGoalMin || 25) + 5) }))
                  }
                  className="w-8 h-8 rounded-lg bg-zinc-800 hover:bg-zinc-700 font-bold text-white flex items-center justify-center"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          {/* Metas de Séries */}
          <div className="space-y-2">
            <h4 className="text-xs font-black uppercase tracking-wider text-orange-400">
              Metas de Séries (Musculação)
            </h4>
            {Object.keys(MUSCLE_LABELS).map((m) => (
              <div
                key={m}
                className="flex items-center justify-between p-2.5 rounded-2xl bg-zinc-900/80 border border-zinc-800"
              >
                <span className="text-sm font-bold text-zinc-200">{MUSCLE_LABELS[m]}</span>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setDraftTargets((d) => ({ ...d, [m]: Math.max(4, (d[m] || 12) - 1) }))}
                    className="w-8 h-8 rounded-lg bg-zinc-800 hover:bg-zinc-700 font-bold text-white"
                  >
                    -
                  </button>
                  <span className="w-10 text-center font-black text-orange-400">{draftTargets[m]}</span>
                  <button
                    onClick={() => setDraftTargets((d) => ({ ...d, [m]: Math.min(30, (d[m] || 12) + 1) }))}
                    className="w-8 h-8 rounded-lg bg-zinc-800 hover:bg-zinc-700 font-bold text-white"
                  >
                    +
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Conta */}
          <div className="pt-4 border-t border-zinc-800 space-y-3">
            <h4 className="text-xs font-black uppercase tracking-wider text-zinc-400">Conta</h4>
            <div className="flex items-center gap-3 p-3 rounded-2xl bg-zinc-900/80 border border-zinc-800">
              {user?.photoURL ? (
                <img
                  src={user.photoURL}
                  alt={user.displayName || 'Usuário'}
                  className="w-10 h-10 rounded-full border border-zinc-700 object-cover shrink-0"
                  referrerPolicy="no-referrer"
                />
              ) : (
                <div className="w-10 h-10 rounded-full bg-orange-500/15 border border-orange-500/30 flex items-center justify-center text-orange-400 font-black text-sm shrink-0">
                  {(user?.displayName || user?.email || 'F').charAt(0).toUpperCase()}
                </div>
              )}
              <div className="min-w-0 flex-1">
                <p className="text-sm font-bold text-white truncate">{user?.displayName || 'Conta Google'}</p>
                {user?.email && <p className="text-xs text-zinc-400 truncate">{user.email}</p>}
              </div>
            </div>
            <button
              onClick={onSignOut}
              className="w-full py-3 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/30 text-rose-400 font-bold text-sm flex items-center justify-center gap-2 transition"
            >
              <LogOut className="w-4 h-4" />
              Sair da conta
            </button>
          </div>
        </div>

        <div className="p-5 border-t border-zinc-800 flex gap-3">
          <button
            onClick={() => {
              setDraftTargets({ ...DEFAULT_TARGETS });
              setDraftProfile({ ...DEFAULT_PROFILE });
            }}
            className="px-4 py-3 rounded-xl bg-zinc-900 border border-zinc-800 text-xs font-bold text-zinc-400 hover:text-white"
          >
            Padrão
          </button>
          <button
            onClick={() => onSave(draftTargets, draftProfile)}
            className="flex-1 py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-extrabold text-sm"
          >
            Salvar Tudo
          </button>
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// MODAL: RESUMO ÉPICO PÓS-TREINO
// ============================================================================
function PostWorkoutModal({ summary, onClose }) {
  const { record, xpBreakdown, newPrsSession, newlyUnlockedTrophies, prevLevel, newLevel } = summary;
  const leveledUp = newLevel > prevLevel;

  return (
    <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4">
      <div className="bg-[#13151A] border border-orange-500/40 rounded-3xl w-full max-w-md p-6 shadow-2xl max-h-[90vh] overflow-y-auto">
        <div className="text-center">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-orange-500 to-amber-400 flex items-center justify-center mx-auto shadow-lg shadow-orange-500/30">
            <Award className="w-8 h-8 text-zinc-950" />
          </div>
          <h2 className="text-2xl font-black text-white mt-3">TREINO FORJADO!</h2>
          <p className="text-xs text-zinc-400 mt-0.5">{record.splitName}</p>

          {leveledUp && (
            <div className="mt-3 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/20 border border-amber-500/40 text-amber-300 text-xs font-black">
              <Sparkles className="w-3.5 h-3.5" />
              LEVEL UP! Nível {prevLevel} → Nível {newLevel}
            </div>
          )}
        </div>

        <div className="grid grid-cols-3 gap-2.5 mt-5">
          <div className="bg-zinc-900/90 border border-zinc-800 rounded-2xl p-3 text-center">
            <p className="text-lg font-black text-white">{record.totalVolume.toLocaleString('pt-BR')}</p>
            <p className="text-[10px] text-zinc-500 uppercase font-bold">Volume (kg)</p>
          </div>
          <div className="bg-zinc-900/90 border border-zinc-800 rounded-2xl p-3 text-center">
            <p className="text-lg font-black text-orange-400">{record.totalSets}</p>
            <p className="text-[10px] text-zinc-500 uppercase font-bold">Séries</p>
          </div>
          <div className="bg-zinc-900/90 border border-zinc-800 rounded-2xl p-3 text-center">
            <p className="text-lg font-black text-emerald-400">+{xpBreakdown.totalXpGained}</p>
            <p className="text-[10px] text-zinc-500 uppercase font-bold">XP Ganho</p>
          </div>
        </div>

        <div className="mt-4 bg-zinc-900/60 border border-zinc-800/80 rounded-2xl p-3.5 space-y-1.5 text-xs">
          <div className="flex justify-between text-zinc-300">
            <span>Séries concluídas ({record.totalSets} × 10)</span>
            <span className="font-bold text-orange-400">+{xpBreakdown.xpSets} XP</span>
          </div>
          <div className="flex justify-between text-zinc-300">
            <span>Metas batidas ({record.goalsHit.length})</span>
            <span className="font-bold text-emerald-400">+{xpBreakdown.xpGoals} XP</span>
          </div>
          <div className="flex justify-between text-zinc-300">
            <span>Novos PRs ({newPrsSession.length})</span>
            <span className="font-bold text-amber-400">+{xpBreakdown.xpPrs} XP</span>
          </div>
          <div className="flex justify-between text-zinc-300">
            <span>Conclusão de treino</span>
            <span className="font-bold text-cyan-400">+{xpBreakdown.xpCompletion} XP</span>
          </div>
        </div>

        {newPrsSession.length > 0 && (
          <div className="mt-4">
            <p className="text-xs font-bold text-amber-400 mb-2 flex items-center gap-1.5">
              <TrendingUp className="w-4 h-4" />
              Novos Recordes Pessoais
            </p>
            <div className="space-y-1.5">
              {newPrsSession.map((pr, i) => (
                <div
                  key={i}
                  className="flex justify-between items-center text-xs px-3 py-2 rounded-xl bg-amber-950/30 border border-amber-500/30"
                >
                  <span className="font-semibold text-amber-100">{pr.exerciseName}</span>
                  <span className="font-black text-amber-400">{pr.weight} kg</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {newlyUnlockedTrophies.length > 0 && (
          <div className="mt-4">
            <p className="text-xs font-bold text-cyan-300 mb-2 flex items-center gap-1.5">
              <Trophy className="w-4 h-4" />
              Troféus Desbloqueados!
            </p>
            <div className="space-y-1.5">
              {newlyUnlockedTrophies.map((t) => (
                <div
                  key={t.id}
                  className="px-3 py-2 rounded-xl bg-cyan-950/40 border border-cyan-400/40 text-xs font-bold text-cyan-200"
                >
                  🏆 {t.name} — <span className="font-normal text-cyan-300/80">{t.description}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        <button
          onClick={onClose}
          className="mt-6 w-full py-3.5 rounded-2xl bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-black text-sm transition"
        >
          Continuar
        </button>
      </div>
    </div>
  );
}