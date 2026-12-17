// ============================================================================
// CONSTANTES DE GAMIFICAÇÃO, PERFIL PADRÃO, RANKS, CARDIO E TROFÉUS
// ============================================================================
export const DEFAULT_PROFILE = {
  weightKg: 80,
  heightCm: 170,
  waterGoalMl: 3000,
  cardioGoalMin: 25,
  sex: 'masculino',
  goal: 'massa',
  weeklyGoal: 4,
  nextWeekGoal: null,
  effectiveGoalWeekKey: null,
  currentWeekProtectedGoal: null,
  streakPauseEnabled: false,
  streakPausedAt: null,
  streakPausedWeeks: [],
  currentStreak: 0,
  bestStreak: 0,
  restLargeSec: 120,
  restSmallSec: 60,
  keepScreenAwake: true,
  vibrateOnRestEnd: true,
  soundEnabled: true,
  weeklyVolumeGoalsEnabled: true,
  profileV2Completed: false
};

export const CARDIO_MODALITIES = [
  { id: 'esteira', name: 'Esteira (Caminhada/Inclinada)' },
  { id: 'corrida', name: 'Corrida' },
  { id: 'bicicleta', name: 'Bicicleta' },
  { id: 'eliptico', name: 'Elíptico' },
  { id: 'escada', name: 'Escada' },
  { id: 'corda', name: 'Pular Corda' }
];

export const CARDIO_INTENSITIES = [
  { id: 'leve', label: 'Leve' },
  { id: 'moderado', label: 'Moderado' },
  { id: 'intenso', label: 'Intenso' }
];

export const RANKS = [
  { minLevel: 1, title: 'Ferro I', color: 'text-zinc-300', badgeBg: 'bg-zinc-800/80 border-zinc-700', hex: '#d4d4d8' },
  { minLevel: 3, title: 'Bronze', color: 'text-amber-500', badgeBg: 'bg-amber-950/60 border-amber-700/60', hex: '#f59e0b' },
  { minLevel: 6, title: 'Prata', color: 'text-slate-200', badgeBg: 'bg-slate-800/70 border-slate-500/60', hex: '#e2e8f0' },
  { minLevel: 10, title: 'Ouro', color: 'text-yellow-400', badgeBg: 'bg-yellow-950/60 border-yellow-600/60', hex: '#facc15' },
  { minLevel: 15, title: 'Platina', color: 'text-cyan-300', badgeBg: 'bg-cyan-950/60 border-cyan-500/60', hex: '#67e8f9' },
  { minLevel: 20, title: 'Diamante', color: 'text-sky-300', badgeBg: 'bg-sky-950/60 border-sky-400/60', hex: '#7dd3fc' },
  { minLevel: 26, title: 'Mestre', color: 'text-orange-400', badgeBg: 'bg-orange-950/60 border-orange-500/60', hex: '#fb923c' },
  { minLevel: 35, title: 'Lenda', color: 'text-rose-400', badgeBg: 'bg-rose-950/60 border-rose-500/60', hex: '#fb7185' }
];

export const TROPHY_DEFINITIONS = [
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
    id: 'meta_semanal',
    name: 'Semana Forjada',
    description: 'Bata sua meta semanal de treinos pela primeira vez.',
    tier: 'bronze',
    target: 1
  },
  {
    id: 'ciclo_completo',
    name: 'Ciclo Completo',
    description: 'Conclua todos os treinos diferentes da sua ficha atual.',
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
  {
    id: 'ofensiva_ferro',
    name: 'Ofensiva de Ferro',
    description: 'Bata sua meta semanal por 4 semanas seguidas.',
    tier: 'ouro',
    target: 4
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
    description: 'Desbloqueie todos os outros 13 troféus!',
    tier: 'platina',
    target: 13
  }
];

export const TIER_STYLES = {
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
