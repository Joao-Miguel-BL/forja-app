// ============================================================================
// 12 GRUPOS MUSCULARES, SINERGIAS E DIAS DA SEMANA
// ============================================================================
export const MUSCLE_GROUPS = [
  { id: 'peito', name: 'Peito', shortName: 'Peito', size: 'grande', region: 'superior', defaultTarget: 16 },
  { id: 'costas', name: 'Costas', shortName: 'Costas', size: 'grande', region: 'superior', defaultTarget: 16 },
  { id: 'ombros', name: 'Ombros', shortName: 'Ombros', size: 'pequeno', region: 'superior', defaultTarget: 12 },
  { id: 'trapezio', name: 'Trapézio', shortName: 'Trap', size: 'pequeno', region: 'superior', defaultTarget: 10 },
  { id: 'biceps', name: 'Bíceps', shortName: 'Bíceps', size: 'pequeno', region: 'superior', defaultTarget: 12 },
  { id: 'triceps', name: 'Tríceps', shortName: 'Tríceps', size: 'pequeno', region: 'superior', defaultTarget: 12 },
  { id: 'antebraco', name: 'Antebraço', shortName: 'Antebr.', size: 'pequeno', region: 'superior', defaultTarget: 8 },
  { id: 'quadriceps', name: 'Quadríceps', shortName: 'Quad', size: 'grande', region: 'inferior', defaultTarget: 14 },
  { id: 'posterior', name: 'Posterior', shortName: 'Post.', size: 'grande', region: 'inferior', defaultTarget: 12 },
  { id: 'gluteos', name: 'Glúteos', shortName: 'Glúteos', size: 'grande', region: 'inferior', defaultTarget: 12 },
  { id: 'panturrilha', name: 'Panturrilha', shortName: 'Pant.', size: 'pequeno', region: 'inferior', defaultTarget: 10 },
  { id: 'abdomen', name: 'Abdômen', shortName: 'Abd.', size: 'pequeno', region: 'core', defaultTarget: 10 }
];

export const MUSCLE_MAP = Object.fromEntries(MUSCLE_GROUPS.map((m) => [m.id, m]));

export const MUSCLE_LABELS = {
  ...Object.fromEntries(MUSCLE_GROUPS.map((m) => [m.id, m.name])),
  // Fallbacks para compatibilidade com registros antigos da v1
  ombro: 'Ombros',
  perna: 'Perna'
};

export const DEFAULT_TARGETS = Object.fromEntries(MUSCLE_GROUPS.map((m) => [m.id, m.defaultTarget]));

const MUSCLE_ALIASES = {
  ombro: 'ombros',
  ombros: 'ombros',
  peito: 'peito',
  peitoral: 'peito',
  costas: 'costas',
  dorsal: 'costas',
  trapezio: 'trapezio',
  trap: 'trapezio',
  biceps: 'biceps',
  triceps: 'triceps',
  antebraco: 'antebraco',
  quadriceps: 'quadriceps',
  quad: 'quadriceps',
  posterior: 'posterior',
  posteriores: 'posterior',
  isquiotibiais: 'posterior',
  gluteo: 'gluteos',
  gluteos: 'gluteos',
  panturrilha: 'panturrilha',
  abdomen: 'abdomen',
  abdominal: 'abdomen'
};

export function normalizeMuscleId(id) {
  if (!id || typeof id !== 'string') return id;
  const cleaned = id
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
  return MUSCLE_ALIASES[cleaned] || id;
}

export function isLargeMuscle(id) {
  const norm = normalizeMuscleId(id);
  if (norm === 'perna') return true;
  return MUSCLE_MAP[norm]?.size === 'grande';
}

export function isLargeUpperMuscle(id) {
  const norm = normalizeMuscleId(id);
  return norm === 'peito' || norm === 'costas';
}

export function isLargeLowerMuscle(id) {
  const norm = normalizeMuscleId(id);
  return norm === 'quadriceps' || norm === 'posterior' || norm === 'gluteos' || norm === 'perna';
}

export const SYNERGY_MAP = {
  peito: ['ombros', 'triceps', 'abdomen'],
  costas: ['trapezio', 'biceps', 'antebraco'],
  ombros: ['trapezio', 'triceps', 'peito'],
  trapezio: ['costas', 'ombros'],
  biceps: ['triceps', 'antebraco', 'costas'],
  triceps: ['biceps', 'peito', 'ombros'],
  antebraco: ['biceps', 'costas'],
  quadriceps: ['posterior', 'gluteos', 'panturrilha', 'abdomen'],
  posterior: ['gluteos', 'quadriceps', 'panturrilha'],
  gluteos: ['posterior', 'quadriceps', 'abdomen'],
  panturrilha: ['quadriceps', 'posterior', 'gluteos'],
  abdomen: 'any'
};

export const WEEKDAYS = [
  { id: 'seg', short: 'Seg', label: 'Segunda', jsDay: 1 },
  { id: 'ter', short: 'Ter', label: 'Terça', jsDay: 2 },
  { id: 'qua', short: 'Qua', label: 'Quarta', jsDay: 3 },
  { id: 'qui', short: 'Qui', label: 'Quinta', jsDay: 4 },
  { id: 'sex', short: 'Sex', label: 'Sexta', jsDay: 5 },
  { id: 'sab', short: 'Sáb', label: 'Sábado', jsDay: 6 },
  { id: 'dom', short: 'Dom', label: 'Domingo', jsDay: 0 }
];
