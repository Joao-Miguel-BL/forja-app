import { normalizeMuscleId } from './muscles.js';

// ============================================================================
// BIBLIOTECA COMPLETA DE EXERCÍCIOS EM PT-BR (12 GRUPOS MUSCULARES)
// Todos os IDs da v1 foram preservados para manter histórico, PRs e gráficos.
// Cada exercício possui `primarios` (crédito de série), `secundarios` (auxiliares)
// e `tipo` ('composto' | 'isolado').
// ============================================================================
export const DEFAULT_EXERCISES = [
  // 1) Peito (8)
  {
    id: 'supino_reto',
    name: 'Supino Reto (Barra)',
    muscle: 'peito',
    primarios: ['peito'],
    secundarios: ['triceps', 'ombros'],
    tipo: 'composto'
  },
  {
    id: 'supino_inclinado_halter',
    name: 'Supino Inclinado (Halter)',
    muscle: 'peito',
    primarios: ['peito'],
    secundarios: ['triceps', 'ombros'],
    tipo: 'composto'
  },
  {
    id: 'supino_maquina',
    name: 'Supino Articulado / Máquina',
    muscle: 'peito',
    primarios: ['peito'],
    secundarios: ['triceps', 'ombros'],
    tipo: 'composto'
  },
  {
    id: 'peck_deck',
    name: 'Peck Deck (Voador)',
    muscle: 'peito',
    primarios: ['peito'],
    secundarios: ['ombros'],
    tipo: 'isolado'
  },
  {
    id: 'crossover_alto',
    name: 'Cross Over Polia Alta',
    muscle: 'peito',
    primarios: ['peito'],
    secundarios: ['ombros'],
    tipo: 'isolado'
  },
  {
    id: 'crossover_baixo',
    name: 'Cross Over Polia Baixa',
    muscle: 'peito',
    primarios: ['peito'],
    secundarios: ['ombros'],
    tipo: 'isolado'
  },
  {
    id: 'crucifixo_halter',
    name: 'Crucifixo com Halteres',
    muscle: 'peito',
    primarios: ['peito'],
    secundarios: ['ombros'],
    tipo: 'isolado'
  },
  {
    id: 'paralelas_peito',
    name: 'Paralelas (Foco Peito)',
    muscle: 'peito',
    primarios: ['peito'],
    secundarios: ['triceps', 'ombros'],
    tipo: 'composto'
  },

  // 2) Costas (8)
  {
    id: 'puxada_frontal',
    name: 'Puxada Frontal Aberta',
    muscle: 'costas',
    primarios: ['costas'],
    secundarios: ['biceps', 'antebraco'],
    tipo: 'composto'
  },
  {
    id: 'puxada_triangulo',
    name: 'Puxada Triângulo (Fechada)',
    muscle: 'costas',
    primarios: ['costas'],
    secundarios: ['biceps', 'antebraco'],
    tipo: 'composto'
  },
  {
    id: 'remada_curvada',
    name: 'Remada Curvada (Barra)',
    muscle: 'costas',
    primarios: ['costas'],
    secundarios: ['biceps', 'trapezio', 'antebraco'],
    tipo: 'composto'
  },
  {
    id: 'remada_baixa',
    name: 'Remada Baixa (Polia)',
    muscle: 'costas',
    primarios: ['costas'],
    secundarios: ['biceps', 'trapezio', 'antebraco'],
    tipo: 'composto'
  },
  {
    id: 'remada_unilateral',
    name: 'Remada Serrote (Unilateral)',
    muscle: 'costas',
    primarios: ['costas'],
    secundarios: ['biceps', 'trapezio', 'antebraco'],
    tipo: 'composto'
  },
  {
    id: 'remada_cavalinho',
    name: 'Remada Cavalinho',
    muscle: 'costas',
    primarios: ['costas'],
    secundarios: ['biceps', 'trapezio', 'antebraco'],
    tipo: 'composto'
  },
  {
    id: 'pulldown',
    name: 'Pulldown na Polia',
    muscle: 'costas',
    primarios: ['costas'],
    secundarios: ['triceps', 'abdomen'],
    tipo: 'isolado'
  },
  {
    id: 'barra_fixa',
    name: 'Barra Fixa',
    muscle: 'costas',
    primarios: ['costas'],
    secundarios: ['biceps', 'antebraco'],
    tipo: 'composto'
  },

  // 3) Ombros (7)
  {
    id: 'desenvolvimento_halter',
    name: 'Desenvolvimento com Halteres',
    muscle: 'ombros',
    primarios: ['ombros'],
    secundarios: ['triceps'],
    tipo: 'composto'
  },
  {
    id: 'desenvolvimento_maquina',
    name: 'Desenvolvimento Máquina',
    muscle: 'ombros',
    primarios: ['ombros'],
    secundarios: ['triceps'],
    tipo: 'composto'
  },
  {
    id: 'elevacao_lateral',
    name: 'Elevação Lateral (Halter)',
    muscle: 'ombros',
    primarios: ['ombros'],
    secundarios: ['trapezio'],
    tipo: 'isolado'
  },
  {
    id: 'elevacao_lateral_polia',
    name: 'Elevação Lateral na Polia',
    muscle: 'ombros',
    primarios: ['ombros'],
    secundarios: ['trapezio'],
    tipo: 'isolado'
  },
  {
    id: 'elevacao_frontal',
    name: 'Elevação Frontal',
    muscle: 'ombros',
    primarios: ['ombros'],
    secundarios: [],
    tipo: 'isolado'
  },
  {
    id: 'face_pull',
    name: 'Face Pull',
    muscle: 'ombros',
    primarios: ['ombros'],
    secundarios: ['trapezio', 'costas'],
    tipo: 'composto'
  },
  {
    id: 'crucifixo_inverso',
    name: 'Crucifixo Inverso (Posterior)',
    muscle: 'ombros',
    primarios: ['ombros'],
    secundarios: ['trapezio', 'costas'],
    tipo: 'isolado'
  },

  // 4) Trapézio (5)
  {
    id: 'encolhimento_halter',
    name: 'Encolhimento com Halteres',
    muscle: 'trapezio',
    primarios: ['trapezio'],
    secundarios: ['antebraco'],
    tipo: 'isolado'
  },
  {
    id: 'encolhimento_barra',
    name: 'Encolhimento com Barra / Smith',
    muscle: 'trapezio',
    primarios: ['trapezio'],
    secundarios: ['antebraco'],
    tipo: 'isolado'
  },
  {
    id: 'remada_alta',
    name: 'Remada Alta',
    muscle: 'trapezio',
    primarios: ['trapezio'],
    secundarios: ['ombros', 'biceps'],
    tipo: 'composto'
  },
  {
    id: 'encolhimento_polia',
    name: 'Encolhimento na Polia',
    muscle: 'trapezio',
    primarios: ['trapezio'],
    secundarios: ['antebraco'],
    tipo: 'isolado'
  },
  {
    id: 'encolhimento_maquina',
    name: 'Encolhimento na Máquina / Articulado',
    muscle: 'trapezio',
    primarios: ['trapezio'],
    secundarios: [],
    tipo: 'isolado'
  },

  // 5) Bíceps (6)
  {
    id: 'rosca_direta',
    name: 'Rosca Direta (Barra W/Reta)',
    muscle: 'biceps',
    primarios: ['biceps'],
    secundarios: ['antebraco'],
    tipo: 'isolado'
  },
  {
    id: 'rosca_martelo',
    name: 'Rosca Martelo',
    muscle: 'biceps',
    primarios: ['biceps'],
    secundarios: ['antebraco'],
    tipo: 'isolado'
  },
  {
    id: 'rosca_scott',
    name: 'Rosca Scott',
    muscle: 'biceps',
    primarios: ['biceps'],
    secundarios: ['antebraco'],
    tipo: 'isolado'
  },
  {
    id: 'rosca_inclinada',
    name: 'Rosca Inclinada 45°',
    muscle: 'biceps',
    primarios: ['biceps'],
    secundarios: ['antebraco'],
    tipo: 'isolado'
  },
  {
    id: 'rosca_polia',
    name: 'Rosca na Polia Baixa',
    muscle: 'biceps',
    primarios: ['biceps'],
    secundarios: ['antebraco'],
    tipo: 'isolado'
  },
  {
    id: 'rosca_concentrada',
    name: 'Rosca Concentrada',
    muscle: 'biceps',
    primarios: ['biceps'],
    secundarios: ['antebraco'],
    tipo: 'isolado'
  },

  // 6) Tríceps (6)
  {
    id: 'triceps_corda',
    name: 'Tríceps Corda (Polia)',
    muscle: 'triceps',
    primarios: ['triceps'],
    secundarios: [],
    tipo: 'isolado'
  },
  {
    id: 'triceps_testa',
    name: 'Tríceps Testa',
    muscle: 'triceps',
    primarios: ['triceps'],
    secundarios: [],
    tipo: 'isolado'
  },
  {
    id: 'triceps_frances',
    name: 'Tríceps Francês',
    muscle: 'triceps',
    primarios: ['triceps'],
    secundarios: [],
    tipo: 'isolado'
  },
  {
    id: 'triceps_barra_v',
    name: 'Tríceps Pulley Barra V/Reta',
    muscle: 'triceps',
    primarios: ['triceps'],
    secundarios: [],
    tipo: 'isolado'
  },
  {
    id: 'triceps_coice',
    name: 'Tríceps Coice',
    muscle: 'triceps',
    primarios: ['triceps'],
    secundarios: [],
    tipo: 'isolado'
  },
  {
    id: 'mergulho_banco',
    name: 'Mergulho / Paralelas Tríceps',
    muscle: 'triceps',
    primarios: ['triceps'],
    secundarios: ['peito', 'ombros'],
    tipo: 'composto'
  },

  // 7) Antebraço (6)
  {
    id: 'rosca_punho_barra',
    name: 'Rosca Punho (Barra/Halter)',
    muscle: 'antebraco',
    primarios: ['antebraco'],
    secundarios: [],
    tipo: 'isolado'
  },
  {
    id: 'rosca_punho_inversa',
    name: 'Rosca Punho Inversa',
    muscle: 'antebraco',
    primarios: ['antebraco'],
    secundarios: [],
    tipo: 'isolado'
  },
  {
    id: 'rosca_inversa_barra',
    name: 'Rosca Inversa (Barra W/Reta)',
    muscle: 'antebraco',
    primarios: ['antebraco'],
    secundarios: ['biceps'],
    tipo: 'isolado'
  },
  {
    id: 'rosca_zottman',
    name: 'Rosca Zottman',
    muscle: 'antebraco',
    primarios: ['antebraco'],
    secundarios: ['biceps'],
    tipo: 'isolado'
  },
  {
    id: 'farmer_walk',
    name: 'Farmer Walk (Caminhada do Fazendeiro)',
    muscle: 'antebraco',
    primarios: ['antebraco'],
    secundarios: ['trapezio', 'abdomen'],
    tipo: 'composto'
  },
  {
    id: 'rosca_punho_polia',
    name: 'Flexão de Punho na Polia',
    muscle: 'antebraco',
    primarios: ['antebraco'],
    secundarios: [],
    tipo: 'isolado'
  },

  // 8) Quadríceps (7)
  {
    id: 'agachamento_livre',
    name: 'Agachamento Livre',
    muscle: 'quadriceps',
    primarios: ['quadriceps', 'gluteos'],
    secundarios: ['posterior', 'abdomen'],
    tipo: 'composto'
  },
  {
    id: 'agachamento_hack',
    name: 'Agachamento Hack',
    muscle: 'quadriceps',
    primarios: ['quadriceps', 'gluteos'],
    secundarios: ['posterior'],
    tipo: 'composto'
  },
  {
    id: 'leg_press_45',
    name: 'Leg Press 45°',
    muscle: 'quadriceps',
    primarios: ['quadriceps', 'gluteos'],
    secundarios: ['posterior'],
    tipo: 'composto'
  },
  {
    id: 'leg_press_90',
    name: 'Leg Press 90°',
    muscle: 'quadriceps',
    primarios: ['quadriceps', 'gluteos'],
    secundarios: ['posterior'],
    tipo: 'composto'
  },
  {
    id: 'cadeira_extensora',
    name: 'Cadeira Extensora',
    muscle: 'quadriceps',
    primarios: ['quadriceps'],
    secundarios: [],
    tipo: 'isolado'
  },
  {
    id: 'afundo_bulgaro',
    name: 'Agachamento Búlgaro / Afundo',
    muscle: 'quadriceps',
    primarios: ['quadriceps', 'gluteos'],
    secundarios: ['posterior', 'abdomen'],
    tipo: 'composto'
  },
  {
    id: 'agachamento_smith',
    name: 'Agachamento no Smith',
    muscle: 'quadriceps',
    primarios: ['quadriceps', 'gluteos'],
    secundarios: ['posterior'],
    tipo: 'composto'
  },

  // 9) Posterior (7)
  {
    id: 'mesa_flexora',
    name: 'Mesa Flexora',
    muscle: 'posterior',
    primarios: ['posterior'],
    secundarios: ['panturrilha'],
    tipo: 'isolado'
  },
  {
    id: 'cadeira_flexora',
    name: 'Cadeira Flexora',
    muscle: 'posterior',
    primarios: ['posterior'],
    secundarios: ['panturrilha'],
    tipo: 'isolado'
  },
  {
    id: 'stiff',
    name: 'Stiff / Terra Romeno',
    muscle: 'posterior',
    primarios: ['posterior', 'gluteos'],
    secundarios: ['costas', 'antebraco'],
    tipo: 'composto'
  },
  {
    id: 'flexora_em_pe',
    name: 'Flexora em Pé (Unilateral)',
    muscle: 'posterior',
    primarios: ['posterior'],
    secundarios: ['panturrilha'],
    tipo: 'isolado'
  },
  {
    id: 'terra_romeno_halter',
    name: 'RDL com Halteres',
    muscle: 'posterior',
    primarios: ['posterior', 'gluteos'],
    secundarios: ['costas', 'antebraco'],
    tipo: 'composto'
  },
  {
    id: 'banco_romano',
    name: 'Banco Romano / Good Morning',
    muscle: 'posterior',
    primarios: ['posterior', 'gluteos'],
    secundarios: ['costas'],
    tipo: 'composto'
  },
  {
    id: 'levantamento_terra',
    name: 'Levantamento Terra Convencional',
    muscle: 'posterior',
    primarios: ['posterior', 'gluteos', 'costas'],
    secundarios: ['quadriceps', 'trapezio', 'antebraco', 'abdomen'],
    tipo: 'composto'
  },

  // 10) Glúteos (7)
  {
    id: 'elevacao_pelvica',
    name: 'Elevação Pélvica (Hip Thrust)',
    muscle: 'gluteos',
    primarios: ['gluteos'],
    secundarios: ['posterior', 'quadriceps'],
    tipo: 'isolado'
  },
  {
    id: 'cadeira_abdutora',
    name: 'Cadeira Abdutora',
    muscle: 'gluteos',
    primarios: ['gluteos'],
    secundarios: [],
    tipo: 'isolado'
  },
  {
    id: 'gluteo_polia',
    name: 'Glúteo Coice na Polia',
    muscle: 'gluteos',
    primarios: ['gluteos'],
    secundarios: ['posterior'],
    tipo: 'isolado'
  },
  {
    id: 'bulgaro_gluteo',
    name: 'Búlgaro Foco Glúteo',
    muscle: 'gluteos',
    primarios: ['gluteos', 'quadriceps'],
    secundarios: ['posterior'],
    tipo: 'composto'
  },
  {
    id: 'passada_avanco',
    name: 'Passada / Avanço com Halteres',
    muscle: 'gluteos',
    primarios: ['gluteos', 'quadriceps'],
    secundarios: ['posterior'],
    tipo: 'composto'
  },
  {
    id: 'step_up',
    name: 'Subida no Banco (Step-Up)',
    muscle: 'gluteos',
    primarios: ['gluteos', 'quadriceps'],
    secundarios: ['posterior'],
    tipo: 'composto'
  },
  {
    id: 'gluteo_maquina',
    name: 'Glúteo Máquina',
    muscle: 'gluteos',
    primarios: ['gluteos'],
    secundarios: ['posterior'],
    tipo: 'isolado'
  },

  // 11) Panturrilha (5)
  {
    id: 'panturrilha_pe',
    name: 'Panturrilha em Pé',
    muscle: 'panturrilha',
    primarios: ['panturrilha'],
    secundarios: [],
    tipo: 'isolado'
  },
  {
    id: 'panturrilha_sentado',
    name: 'Panturrilha Sentado (Gêmeos)',
    muscle: 'panturrilha',
    primarios: ['panturrilha'],
    secundarios: [],
    tipo: 'isolado'
  },
  {
    id: 'panturrilha_leg',
    name: 'Panturrilha no Leg Press',
    muscle: 'panturrilha',
    primarios: ['panturrilha'],
    secundarios: [],
    tipo: 'isolado'
  },
  {
    id: 'panturrilha_smith',
    name: 'Panturrilha no Smith',
    muscle: 'panturrilha',
    primarios: ['panturrilha'],
    secundarios: [],
    tipo: 'isolado'
  },
  {
    id: 'panturrilha_unilateral',
    name: 'Panturrilha Unilateral',
    muscle: 'panturrilha',
    primarios: ['panturrilha'],
    secundarios: [],
    tipo: 'isolado'
  },

  // 12) Abdômen (7)
  {
    id: 'abdominal_supra',
    name: 'Abdominal Supra (Crunch)',
    muscle: 'abdomen',
    primarios: ['abdomen'],
    secundarios: [],
    tipo: 'isolado'
  },
  {
    id: 'abdominal_infra',
    name: 'Abdominal Infra (Elevação de Pernas)',
    muscle: 'abdomen',
    primarios: ['abdomen'],
    secundarios: [],
    tipo: 'isolado'
  },
  {
    id: 'prancha_isometrica',
    name: 'Prancha Isométrica',
    muscle: 'abdomen',
    primarios: ['abdomen'],
    secundarios: ['ombros'],
    tipo: 'isolado'
  },
  {
    id: 'abdominal_polia',
    name: 'Abdominal na Polia Alta',
    muscle: 'abdomen',
    primarios: ['abdomen'],
    secundarios: [],
    tipo: 'isolado'
  },
  {
    id: 'roda_abdominal',
    name: 'Roda Abdominal',
    muscle: 'abdomen',
    primarios: ['abdomen'],
    secundarios: ['costas', 'ombros'],
    tipo: 'composto'
  },
  {
    id: 'abdominal_obliquo',
    name: 'Abdominal Oblíquo / Bicicleta',
    muscle: 'abdomen',
    primarios: ['abdomen'],
    secundarios: [],
    tipo: 'isolado'
  },
  {
    id: 'abdominal_maquina',
    name: 'Abdominal Máquina',
    muscle: 'abdomen',
    primarios: ['abdomen'],
    secundarios: [],
    tipo: 'isolado'
  }
];

export const DEFAULT_EXERCISE_MAP = Object.fromEntries(DEFAULT_EXERCISES.map((ex) => [ex.id, ex]));

function dedupeMuscles(list = []) {
  const seen = new Set();
  const out = [];
  list.forEach((m) => {
    const norm = normalizeMuscleId(m);
    if (norm && !seen.has(norm)) {
      seen.add(norm);
      out.push(norm);
    }
  });
  return out;
}

export function normalizeExercise(ex, allExercises = DEFAULT_EXERCISES) {
  if (!ex || typeof ex !== 'object') {
    return {
      id: 'custom_fallback',
      name: 'Exercício',
      muscle: 'peito',
      primarios: ['peito'],
      secundarios: [],
      tipo: 'isolado'
    };
  }
  const ref = DEFAULT_EXERCISE_MAP[ex.exerciseId || ex.id] || allExercises.find((item) => item.id === (ex.exerciseId || ex.id));
  const rawPrimarios =
    Array.isArray(ex.primarios) && ex.primarios.length > 0
      ? ex.primarios
      : Array.isArray(ref?.primarios) && ref.primarios.length > 0
        ? ref.primarios
        : [ex.muscle || ref?.muscle || 'peito'];

  const primarios = dedupeMuscles(rawPrimarios);
  const primarySet = new Set(primarios);

  const rawSecundarios =
    Array.isArray(ex.secundarios)
      ? ex.secundarios
      : Array.isArray(ref?.secundarios)
        ? ref.secundarios
        : [];
  const secundarios = dedupeMuscles(rawSecundarios).filter((m) => !primarySet.has(m));

  const tipo =
    ex.tipo === 'composto' || ex.tipo === 'isolado'
      ? ex.tipo
      : ref?.tipo || (primarios.length > 1 || secundarios.length > 0 ? 'composto' : 'isolado');

  return {
    ...ex,
    primarios,
    secundarios,
    tipo,
    muscle: primarios[0]
  };
}

export function getExerciseMeta(exOrId, allExercises = DEFAULT_EXERCISES) {
  if (!exOrId) {
    return { primarios: ['peito'], secundarios: [], tipo: 'isolado', muscle: 'peito' };
  }

  if (typeof exOrId === 'string') {
    const found = allExercises.find((e) => e.id === exOrId) || DEFAULT_EXERCISE_MAP[exOrId];
    if (found) {
      const norm = normalizeExercise(found, allExercises);
      return {
        primarios: norm.primarios,
        secundarios: norm.secundarios,
        tipo: norm.tipo,
        muscle: norm.muscle
      };
    }
    return { primarios: ['peito'], secundarios: [], tipo: 'isolado', muscle: 'peito' };
  }

  const norm = normalizeExercise(exOrId, allExercises);
  return {
    primarios: norm.primarios,
    secundarios: norm.secundarios,
    tipo: norm.tipo,
    muscle: norm.muscle
  };
}
