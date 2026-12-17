import { DEFAULT_EXERCISES, DEFAULT_EXERCISE_MAP, getExerciseMeta } from './exercises.js';
import {
  DEFAULT_TARGETS,
  MUSCLE_LABELS,
  MUSCLE_MAP,
  SYNERGY_MAP,
  WEEKDAYS,
  isLargeLowerMuscle,
  isLargeMuscle,
  isLargeUpperMuscle,
  normalizeMuscleId
} from './muscles.js';

const SPLIT_CODES = ['A', 'B', 'C', 'D', 'E', 'F', 'G'];

const CURATED_POOL_BY_MUSCLE = {
  peito: ['supino_reto', 'supino_inclinado_halter', 'peck_deck', 'crossover_alto'],
  costas: ['puxada_frontal', 'remada_curvada', 'remada_baixa', 'pulldown'],
  ombros: ['desenvolvimento_halter', 'elevacao_lateral', 'face_pull', 'crucifixo_inverso'],
  trapezio: ['encolhimento_halter', 'remada_alta', 'encolhimento_barra'],
  biceps: ['rosca_direta', 'rosca_martelo', 'rosca_scott', 'rosca_inclinada'],
  triceps: ['triceps_barra_v', 'triceps_testa', 'triceps_corda', 'triceps_frances'],
  antebraco: ['rosca_punho_barra', 'rosca_inversa_barra', 'farmer_walk'],
  quadriceps: ['agachamento_livre', 'leg_press_45', 'cadeira_extensora', 'afundo_bulgaro'],
  posterior: ['stiff', 'mesa_flexora', 'cadeira_flexora', 'flexora_em_pe'],
  gluteos: ['elevacao_pelvica', 'bulgaro_gluteo', 'cadeira_abdutora', 'gluteo_polia'],
  panturrilha: ['panturrilha_pe', 'panturrilha_sentado', 'panturrilha_leg'],
  abdomen: ['abdominal_supra', 'abdominal_infra', 'prancha_isometrica', 'abdominal_polia']
};

export function makePlannedExercise(
  exerciseId,
  sets = 3,
  repRange = '8-12',
  uidPrefix = 'plan',
  idx = 0,
  allExercises = DEFAULT_EXERCISES
) {
  const ref =
    allExercises.find((e) => e.id === exerciseId) ||
    DEFAULT_EXERCISE_MAP[exerciseId] ||
    DEFAULT_EXERCISES[0];
  const meta = getExerciseMeta(ref, allExercises);
  return {
    uid: `${uidPrefix}_${ref.id}_${idx}`,
    exerciseId: ref.id,
    name: ref.name,
    muscle: meta.muscle,
    primarios: meta.primarios,
    secundarios: meta.secundarios,
    tipo: meta.tipo,
    sets: Math.min(10, Math.max(1, Number(sets) || 3)),
    repRange: typeof repRange === 'string' ? repRange.trim() : '8-12'
  };
}

export function normalizePlannedExercise(item, idx = 0, splitId = 'split', allExercises = DEFAULT_EXERCISES) {
  const ref =
    allExercises.find((e) => e.id === item?.exerciseId) ||
    DEFAULT_EXERCISE_MAP[item?.exerciseId];
  const baseObj = ref
    ? { ...ref, ...item, name: item?.name || ref.name }
    : item;
  const meta = getExerciseMeta(baseObj, allExercises);

  return {
    uid: item?.uid || `plan_${splitId}_${item?.exerciseId || 'ex'}_${idx}`,
    exerciseId: item?.exerciseId || ref?.id || `custom_${idx}`,
    name: item?.name || ref?.name || 'Exercício',
    muscle: meta.muscle,
    primarios: meta.primarios,
    secundarios: meta.secundarios,
    tipo: meta.tipo,
    sets: Math.min(10, Math.max(1, Number(item?.sets) || 3)),
    repRange: typeof item?.repRange === 'string' ? item.repRange.trim() : '8-12'
  };
}

export function calculateSplitMuscleSummary(exercises = [], allExercises = DEFAULT_EXERCISES) {
  const muscleMap = new Map();
  let totalPhysicalSets = 0;

  (exercises || []).forEach((ex) => {
    const sets = Math.min(10, Math.max(1, Number(ex?.sets) || 3));
    totalPhysicalSets += sets;
    const meta = getExerciseMeta(ex, allExercises);

    meta.primarios.forEach((mId) => {
      const current = muscleMap.get(mId) || {
        id: mId,
        name: MUSCLE_LABELS[mId] || mId,
        sets: 0,
        composto: 0,
        isolado: 0
      };
      current.sets += sets;
      if (meta.tipo === 'composto') {
        current.composto += sets;
      } else {
        current.isolado += sets;
      }
      muscleMap.set(mId, current);
    });
  });

  const musclesList = [...muscleMap.values()];
  return {
    musclesList,
    muscleMap,
    totalPhysicalSets,
    totalExercises: (exercises || []).length,
    primaryMuscleIds: musclesList.map((m) => m.id)
  };
}

export function generateSuggestedExercisesForMuscles(
  muscles = [],
  splitId = 'split',
  goal = 'massa',
  allExercises = DEFAULT_EXERCISES
) {
  const defaultReps = goal === 'emagrecer' ? '12-15' : goal === 'saude' ? '10-12' : '8-12';
  const accumulated = {};
  const addedExerciseIds = new Set();
  const planned = [];

  (muscles || []).forEach((m) => {
    const mId = normalizeMuscleId(typeof m === 'string' ? m : m?.id);
    if (!mId) return;
    const targetSets = Math.min(20, Math.max(3, Number(typeof m === 'object' ? m.target : 10) || 10));
    const pool = CURATED_POOL_BY_MUSCLE[mId] || [];

    for (let i = 0; i < pool.length; i += 1) {
      if ((accumulated[mId] || 0) >= targetSets) break;
      const exId = pool[i];
      if (addedExerciseIds.has(exId)) continue;

      const remaining = targetSets - (accumulated[mId] || 0);
      const setsForEx = remaining >= 7 ? 4 : remaining >= 3 ? 3 : Math.max(3, remaining);
      const exItem = makePlannedExercise(exId, setsForEx, defaultReps, `plan_${splitId}`, planned.length, allExercises);
      planned.push(exItem);
      addedExerciseIds.add(exId);

      exItem.primarios.forEach((pId) => {
        accumulated[pId] = (accumulated[pId] || 0) + setsForEx;
      });
    }
  });

  return planned;
}

function makeSplit(code, name, exercisesOrMuscles = [], weekdays = [], customId = null, allExercises = DEFAULT_EXERCISES) {
  const id = customId || `split_${code.toLowerCase()}_${Math.random().toString(36).slice(2, 6)}`;
  const isExerciseList =
    Array.isArray(exercisesOrMuscles) &&
    exercisesOrMuscles.length > 0 &&
    typeof exercisesOrMuscles[0] === 'object' &&
    'exerciseId' in exercisesOrMuscles[0];

  let exercises = [];
  if (isExerciseList) {
    exercises = exercisesOrMuscles.map((item, idx) => normalizePlannedExercise(item, idx, id, allExercises));
  } else if (Array.isArray(exercisesOrMuscles) && exercisesOrMuscles.length > 0) {
    exercises = generateSuggestedExercisesForMuscles(exercisesOrMuscles, id, 'massa', allExercises);
  }

  const summary = calculateSplitMuscleSummary(exercises, allExercises);

  return {
    id,
    code,
    name,
    weekdays,
    exercises,
    muscles: summary.musclesList.map((m) => ({ id: m.id, target: m.sets }))
  };
}

export function relabelSplits(splits) {
  return (splits || []).map((split, idx) => ({
    ...split,
    code: SPLIT_CODES[idx] || String(idx + 1)
  }));
}

// Preserva IDs da v1 para que contas antigas mantenham compatibilidade total
export function createLegacyV1Routine(_legacyTargets = {}) {
  const pe = (id, sets, reps = '8-12') => ({ exerciseId: id, sets, repRange: reps });
  return {
    scheduleMode: 'cycle',
    splits: [
      makeSplit(
        'A',
        'Peito & Ombros',
        [
          pe('supino_reto', 4, '8-10'),
          pe('supino_inclinado_halter', 3, '8-12'),
          pe('peck_deck', 3, '12-15'),
          pe('desenvolvimento_halter', 3, '8-12'),
          pe('elevacao_lateral', 4, '12-15')
        ],
        ['seg'],
        'peito_ombro'
      ),
      makeSplit(
        'B',
        'Costas & Trapézio',
        [
          pe('puxada_frontal', 4, '8-12'),
          pe('remada_curvada', 4, '8-10'),
          pe('remada_baixa', 3, '10-12'),
          pe('pulldown', 3, '12-15'),
          pe('encolhimento_halter', 4, '12-15')
        ],
        ['ter'],
        'costas_trapezio'
      ),
      makeSplit(
        'C',
        'Bíceps & Tríceps',
        [
          pe('rosca_direta', 4, '8-12'),
          pe('rosca_martelo', 3, '10-12'),
          pe('rosca_scott', 3, '10-12'),
          pe('triceps_barra_v', 4, '10-12'),
          pe('triceps_testa', 3, '8-12'),
          pe('triceps_corda', 3, '12-15')
        ],
        ['qui'],
        'biceps_triceps'
      ),
      makeSplit(
        'D',
        'Perna Completo',
        [
          pe('agachamento_livre', 4, '8-10'),
          pe('leg_press_45', 3, '10-12'),
          pe('cadeira_extensora', 3, '12-15'),
          pe('mesa_flexora', 4, '10-12'),
          pe('panturrilha_pe', 4, '12-15')
        ],
        ['sex'],
        'perna'
      )
    ]
  };
}

export function normalizeRoutine(routine, legacyTargets = {}, allExercises = DEFAULT_EXERCISES) {
  if (!routine || !Array.isArray(routine.splits) || routine.splits.length === 0) {
    return createLegacyV1Routine(legacyTargets);
  }
  return {
    scheduleMode: routine.scheduleMode === 'weekdays' ? 'weekdays' : 'cycle',
    splits: relabelSplits(
      routine.splits.map((s) => {
        const splitId = s.id || `split_${Math.random().toString(36).slice(2, 8)}`;
        const hasPlannedExercises = Array.isArray(s.exercises);

        let exercises;
        if (hasPlannedExercises) {
          exercises = s.exercises.map((item, idx) =>
            normalizePlannedExercise(item, idx, splitId, allExercises)
          );
        } else {
          // Migração automática v2 -> v2.1 mantendo os dias e preenchendo sugestões coerentes
          const legacyMuscles = Array.isArray(s.muscles)
            ? s.muscles.map((m) => {
                const id = normalizeMuscleId(m.id);
                return {
                  id,
                  target: Number(m.target) || DEFAULT_TARGETS[id] || 10
                };
              })
            : [];
          exercises = generateSuggestedExercisesForMuscles(legacyMuscles, splitId, 'massa', allExercises);
        }

        const summary = calculateSplitMuscleSummary(exercises, allExercises);

        return {
          id: splitId,
          code: s.code || 'A',
          name: s.name || 'Treino',
          weekdays: Array.isArray(s.weekdays) ? s.weekdays : [],
          exercises,
          muscles: summary.musclesList.map((m) => ({ id: m.id, target: m.sets }))
        };
      })
    )
  };
}

// ============================================================================
// MODELOS RÁPIDOS DE 1 TOQUE (COM EXERCÍCIOS REAIS PRÉ-MONTADOS)
// ============================================================================
export const ROUTINE_TEMPLATE_OPTIONS = [
  { id: 'AB', label: 'AB' },
  { id: 'ABC', label: 'ABC' },
  { id: 'ABCD', label: 'ABCD' },
  { id: 'ABCDE', label: 'ABCDE' },
  { id: 'ABCDEF', label: 'ABCDEF' },
  { id: 'ZERO', label: 'Do Zero' }
];

const px = (exerciseId, sets = 3, repRange = '8-12') => ({ exerciseId, sets, repRange });

export function buildTemplateRoutine(templateId, scheduleMode = 'cycle', goal = 'massa') {
  const rep = (base) => (goal === 'emagrecer' ? '12-15' : goal === 'saude' ? '10-12' : base);
  const setAdj = (s) => (goal === 'massa' ? s : Math.max(2, s - 1));

  switch (templateId) {
    case 'AB':
      return {
        scheduleMode,
        splits: relabelSplits([
          makeSplit(
            'A',
            'Superior Completo',
            [
              px('supino_reto', setAdj(4), rep('8-10')),
              px('puxada_frontal', setAdj(4), rep('8-12')),
              px('supino_inclinado_halter', 3, rep('10-12')),
              px('remada_baixa', 3, rep('10-12')),
              px('desenvolvimento_halter', 3, rep('8-12')),
              px('elevacao_lateral', 3, '12-15'),
              px('rosca_direta', 3, '10-12'),
              px('triceps_corda', 3, '10-12')
            ],
            ['seg', 'qui']
          ),
          makeSplit(
            'B',
            'Inferior & Core',
            [
              px('agachamento_livre', setAdj(4), rep('8-10')),
              px('leg_press_45', 3, '10-12'),
              px('stiff', setAdj(4), rep('8-12')),
              px('cadeira_extensora', 3, '12-15'),
              px('mesa_flexora', 3, '10-12'),
              px('panturrilha_pe', 4, '12-15'),
              px('abdominal_infra', 3, '12-15')
            ],
            ['ter', 'sex']
          )
        ])
      };
    case 'ABC':
      return {
        scheduleMode,
        splits: relabelSplits([
          makeSplit(
            'A',
            'Push (Peito, Ombros e Tríceps)',
            [
              px('supino_reto', setAdj(4), rep('6-10')),
              px('supino_inclinado_halter', setAdj(4), rep('8-12')),
              px('peck_deck', 3, '12-15'),
              px('desenvolvimento_halter', 3, rep('8-12')),
              px('elevacao_lateral', 4, '12-15'),
              px('triceps_testa', 3, '8-12'),
              px('triceps_corda', 3, '10-15')
            ],
            ['seg', 'qui']
          ),
          makeSplit(
            'B',
            'Pull (Costas, Trapézio e Bíceps)',
            [
              px('puxada_frontal', setAdj(4), rep('8-12')),
              px('remada_curvada', setAdj(4), rep('8-10')),
              px('remada_baixa', 3, '10-12'),
              px('face_pull', 3, '12-15'),
              px('encolhimento_halter', 3, '12-15'),
              px('rosca_direta', 3, '8-12'),
              px('rosca_martelo', 3, '10-12')
            ],
            ['ter', 'sex']
          ),
          makeSplit(
            'C',
            'Pernas & Abdômen',
            [
              px('agachamento_livre', setAdj(4), rep('8-10')),
              px('leg_press_45', 3, '10-12'),
              px('cadeira_extensora', 3, '12-15'),
              px('stiff', 3, '8-12'),
              px('mesa_flexora', 3, '10-12'),
              px('panturrilha_pe', 4, '12-15'),
              px('abdominal_polia', 3, '12-15')
            ],
            ['qua', 'sab']
          )
        ])
      };
    case 'ABCD':
      return {
        scheduleMode,
        splits: relabelSplits([
          makeSplit(
            'A',
            'Peito & Tríceps',
            [
              px('supino_reto', setAdj(4), rep('6-10')),
              px('supino_inclinado_halter', setAdj(4), rep('8-12')),
              px('peck_deck', 3, '12-15'),
              px('crossover_alto', 3, '12-15'),
              px('triceps_barra_v', 4, '10-12'),
              px('triceps_testa', 3, '8-12'),
              px('triceps_corda', 3, '12-15')
            ],
            ['seg']
          ),
          makeSplit(
            'B',
            'Costas, Bíceps & Antebraço',
            [
              px('puxada_frontal', setAdj(4), rep('8-12')),
              px('remada_curvada', setAdj(4), rep('8-10')),
              px('remada_unilateral', 3, '10-12'),
              px('pulldown', 3, '12-15'),
              px('rosca_direta', 4, '8-12'),
              px('rosca_martelo', 3, '10-12'),
              px('rosca_inversa_barra', 3, '12-15')
            ],
            ['ter']
          ),
          makeSplit(
            'C',
            'Pernas Completo',
            [
              px('agachamento_livre', setAdj(4), rep('8-10')),
              px('leg_press_45', 3, '10-12'),
              px('cadeira_extensora', 3, '12-15'),
              px('stiff', 3, '8-12'),
              px('cadeira_flexora', 3, '10-12'),
              px('panturrilha_pe', 4, '12-15')
            ],
            ['qui']
          ),
          makeSplit(
            'D',
            'Ombros, Trapézio & Abdômen',
            [
              px('desenvolvimento_halter', setAdj(4), rep('8-12')),
              px('elevacao_lateral', 4, '12-15'),
              px('crucifixo_inverso', 3, '12-15'),
              px('encolhimento_halter', 4, '12-15'),
              px('abdominal_supra', 3, '15-20'),
              px('abdominal_infra', 3, '12-15')
            ],
            ['sex']
          )
        ])
      };
    case 'ABCDE':
      return {
        scheduleMode,
        splits: relabelSplits([
          makeSplit(
            'A',
            'Peito & Abdômen',
            [
              px('supino_reto', setAdj(4), rep('6-10')),
              px('supino_inclinado_halter', setAdj(4), rep('8-12')),
              px('supino_maquina', 3, '10-12'),
              px('crossover_alto', 3, '12-15'),
              px('abdominal_polia', 3, '12-15'),
              px('prancha_isometrica', 3, '45-60s')
            ],
            ['seg']
          ),
          makeSplit(
            'B',
            'Costas & Trapézio',
            [
              px('barra_fixa', 4, '6-10'),
              px('remada_curvada', setAdj(4), rep('8-10')),
              px('puxada_triangulo', 3, '10-12'),
              px('remada_baixa', 3, '10-12'),
              px('encolhimento_barra', 4, '12-15')
            ],
            ['ter']
          ),
          makeSplit(
            'C',
            'Quadríceps & Panturrilha',
            [
              px('agachamento_livre', setAdj(4), rep('8-10')),
              px('agachamento_hack', 4, '10-12'),
              px('leg_press_45', 3, '10-12'),
              px('cadeira_extensora', 4, '12-15'),
              px('panturrilha_pe', 4, '12-15'),
              px('panturrilha_sentado', 3, '15-20')
            ],
            ['qua']
          ),
          makeSplit(
            'D',
            'Ombros & Braços',
            [
              px('desenvolvimento_halter', 4, '8-12'),
              px('elevacao_lateral', 4, '12-15'),
              px('crucifixo_inverso', 3, '12-15'),
              px('rosca_direta', 3, '8-12'),
              px('rosca_scott', 3, '10-12'),
              px('triceps_testa', 3, '8-12'),
              px('triceps_corda', 3, '10-15')
            ],
            ['qui']
          ),
          makeSplit(
            'E',
            'Posterior, Glúteos & Antebraço',
            [
              px('stiff', setAdj(4), rep('8-12')),
              px('mesa_flexora', 4, '10-12'),
              px('cadeira_flexora', 3, '12-15'),
              px('elevacao_pelvica', 4, '8-12'),
              px('cadeira_abdutora', 3, '12-15'),
              px('rosca_punho_barra', 3, '12-15')
            ],
            ['sex']
          )
        ])
      };
    case 'ABCDEF':
      return {
        scheduleMode,
        splits: relabelSplits([
          makeSplit(
            'A',
            'Peito & Abdômen',
            [
              px('supino_reto', setAdj(4), rep('6-10')),
              px('supino_inclinado_halter', setAdj(4), rep('8-12')),
              px('peck_deck', 3, '12-15'),
              px('crossover_baixo', 3, '12-15'),
              px('abdominal_supra', 4, '15-20')
            ],
            ['seg']
          ),
          makeSplit(
            'B',
            'Costas & Antebraço',
            [
              px('puxada_frontal', setAdj(4), rep('8-12')),
              px('remada_curvada', setAdj(4), rep('8-10')),
              px('remada_cavalinho', 3, '10-12'),
              px('pulldown', 3, '12-15'),
              px('rosca_inversa_barra', 3, '12-15'),
              px('rosca_punho_barra', 3, '12-15')
            ],
            ['ter']
          ),
          makeSplit(
            'C',
            'Quadríceps & Panturrilha',
            [
              px('agachamento_livre', setAdj(4), rep('8-10')),
              px('agachamento_hack', 4, '10-12'),
              px('leg_press_45', 3, '10-12'),
              px('cadeira_extensora', 4, '12-15'),
              px('panturrilha_pe', 4, '12-15'),
              px('panturrilha_sentado', 3, '15-20')
            ],
            ['qua']
          ),
          makeSplit(
            'D',
            'Ombros & Trapézio',
            [
              px('desenvolvimento_halter', setAdj(4), rep('8-12')),
              px('elevacao_lateral', 4, '12-15'),
              px('elevacao_lateral_polia', 3, '12-15'),
              px('face_pull', 3, '12-15'),
              px('encolhimento_halter', 4, '12-15')
            ],
            ['qui']
          ),
          makeSplit(
            'E',
            'Bíceps & Tríceps',
            [
              px('rosca_direta', 4, '8-12'),
              px('rosca_inclinada', 3, '10-12'),
              px('rosca_martelo', 3, '10-12'),
              px('triceps_barra_v', 4, '10-12'),
              px('triceps_frances', 3, '10-12'),
              px('triceps_corda', 3, '12-15')
            ],
            ['sex']
          ),
          makeSplit(
            'F',
            'Posterior & Glúteos',
            [
              px('stiff', setAdj(4), rep('8-12')),
              px('mesa_flexora', 4, '10-12'),
              px('cadeira_flexora', 3, '12-15'),
              px('elevacao_pelvica', 4, '8-12'),
              px('cadeira_abdutora', 3, '12-15')
            ],
            ['sab']
          )
        ])
      };
    case 'ZERO':
    default:
      return {
        scheduleMode,
        splits: relabelSplits([makeSplit('A', 'Treino A', [], ['seg'])])
      };
  }
}

// ============================================================================
// GERADOR DE FICHA RECOMENDADA (ONBOARDING E RECOMENDAÇÃO COM EXERCÍCIOS REAIS)
// ============================================================================
export function generateRecommendedRoutine({ sex = 'masculino', goal = 'massa', frequency = 4 }) {
  const freq = Math.min(6, Math.max(2, Number(frequency) || 4));
  const cardioGoalMin = goal === 'massa' ? 20 : goal === 'emagrecer' ? 35 : 25;
  const rep = (base) => (goal === 'emagrecer' ? '12-15' : goal === 'saude' ? '10-12' : base);
  const setAdj = (s) => (goal === 'massa' ? s : Math.max(2, s - 1));

  let splits = [];
  let summaryText = '';

  if (sex === 'feminino') {
    if (freq === 2) {
      splits = [
        makeSplit(
          'A',
          'Inferior Completo (Glúteos & Quad)',
          [
            px('elevacao_pelvica', setAdj(4), rep('8-12')),
            px('agachamento_livre', setAdj(4), rep('8-10')),
            px('leg_press_45', 3, '10-12'),
            px('mesa_flexora', 3, '10-12'),
            px('cadeira_abdutora', 3, '12-15'),
            px('panturrilha_pe', 3, '12-15')
          ],
          ['seg', 'qui']
        ),
        makeSplit(
          'B',
          'Superior & Core',
          [
            px('puxada_frontal', setAdj(4), rep('8-12')),
            px('remada_baixa', 3, '10-12'),
            px('supino_inclinado_halter', 3, '10-12'),
            px('desenvolvimento_halter', 3, '10-12'),
            px('elevacao_lateral', 3, '12-15'),
            px('triceps_corda', 3, '12-15'),
            px('abdominal_infra', 3, '12-15')
          ],
          ['ter', 'sex']
        )
      ];
      summaryText = 'Divisão AB com foco equilibrado em inferiores/glúteos e manutenção de superiores.';
    } else if (freq === 3) {
      splits = [
        makeSplit(
          'A',
          'Glúteos & Posterior',
          [
            px('elevacao_pelvica', setAdj(4), rep('8-12')),
            px('stiff', setAdj(4), rep('8-12')),
            px('mesa_flexora', 3, '10-12'),
            px('cadeira_abdutora', 4, '12-15'),
            px('gluteo_polia', 3, '12-15'),
            px('panturrilha_pe', 3, '12-15')
          ],
          ['seg']
        ),
        makeSplit(
          'B',
          'Superior Completo & Abdômen',
          [
            px('puxada_frontal', setAdj(4), rep('8-12')),
            px('remada_baixa', 3, '10-12'),
            px('supino_maquina', 3, '10-12'),
            px('desenvolvimento_halter', 3, '10-12'),
            px('elevacao_lateral', 3, '12-15'),
            px('rosca_direta', 2, '10-12'),
            px('triceps_corda', 2, '10-12'),
            px('abdominal_supra', 3, '15-20')
          ],
          ['qua']
        ),
        makeSplit(
          'C',
          'Quadríceps & Glúteos',
          [
            px('agachamento_livre', setAdj(4), rep('8-10')),
            px('leg_press_45', setAdj(4), rep('10-12')),
            px('bulgaro_gluteo', 3, '10-12'),
            px('cadeira_extensora', 4, '12-15'),
            px('panturrilha_sentado', 3, '15-20')
          ],
          ['sex']
        )
      ];
      summaryText = 'ABC feminino com 2 dias de ênfase em inferiores/glúteos e 1 dia completo de superiores.';
    } else if (freq === 4) {
      splits = [
        makeSplit(
          'A',
          'Quadríceps & Panturrilha',
          [
            px('agachamento_livre', setAdj(4), rep('8-10')),
            px('agachamento_hack', 3, '10-12'),
            px('leg_press_45', 3, '10-12'),
            px('cadeira_extensora', 4, '12-15'),
            px('panturrilha_pe', 4, '12-15')
          ],
          ['seg']
        ),
        makeSplit(
          'B',
          'Costas, Ombros & Bíceps',
          [
            px('puxada_frontal', setAdj(4), rep('8-12')),
            px('remada_baixa', 3, '10-12'),
            px('remada_unilateral', 3, '10-12'),
            px('elevacao_lateral', 4, '12-15'),
            px('rosca_direta', 3, '10-12'),
            px('rosca_martelo', 2, '10-12')
          ],
          ['ter']
        ),
        makeSplit(
          'C',
          'Posterior & Glúteos',
          [
            px('elevacao_pelvica', setAdj(4), rep('8-12')),
            px('stiff', setAdj(4), rep('8-12')),
            px('mesa_flexora', 3, '10-12'),
            px('cadeira_flexora', 3, '12-15'),
            px('cadeira_abdutora', 4, '12-15'),
            px('abdominal_infra', 3, '12-15')
          ],
          ['qui']
        ),
        makeSplit(
          'D',
          'Peito, Ombros, Tríceps & Core',
          [
            px('supino_inclinado_halter', 3, '10-12'),
            px('peck_deck', 3, '12-15'),
            px('desenvolvimento_maquina', 3, '10-12'),
            px('face_pull', 3, '12-15'),
            px('triceps_corda', 3, '10-15'),
            px('prancha_isometrica', 3, '45-60s')
          ],
          ['sex']
        )
      ];
      summaryText = 'ABCD feminino com divisão estratégica entre Quadríceps e Posterior/Glúteos.';
    } else if (freq === 5) {
      splits = [
        makeSplit(
          'A',
          'Quadríceps & Panturrilha',
          [
            px('agachamento_livre', setAdj(4), rep('8-10')),
            px('agachamento_hack', 3, '10-12'),
            px('leg_press_45', 3, '10-12'),
            px('cadeira_extensora', 4, '12-15'),
            px('panturrilha_pe', 4, '12-15')
          ],
          ['seg']
        ),
        makeSplit(
          'B',
          'Costas, Trapézio & Bíceps',
          [
            px('puxada_frontal', setAdj(4), rep('8-12')),
            px('remada_curvada', 3, '8-12'),
            px('remada_baixa', 3, '10-12'),
            px('encolhimento_halter', 3, '12-15'),
            px('rosca_direta', 3, '10-12')
          ],
          ['ter']
        ),
        makeSplit(
          'C',
          'Glúteos & Posterior',
          [
            px('elevacao_pelvica', setAdj(4), rep('8-12')),
            px('stiff', setAdj(4), rep('8-12')),
            px('mesa_flexora', 3, '10-12'),
            px('gluteo_polia', 3, '12-15'),
            px('cadeira_abdutora', 4, '12-15')
          ],
          ['qua']
        ),
        makeSplit(
          'D',
          'Peito, Ombros & Tríceps',
          [
            px('supino_inclinado_halter', 3, '10-12'),
            px('peck_deck', 3, '12-15'),
            px('desenvolvimento_halter', 3, '10-12'),
            px('elevacao_lateral', 4, '12-15'),
            px('triceps_corda', 3, '12-15')
          ],
          ['qui']
        ),
        makeSplit(
          'E',
          'Inferior Metabólico & Abdômen',
          [
            px('bulgaro_gluteo', 3, '10-12'),
            px('passada_avanco', 3, '12'),
            px('cadeira_flexora', 3, '12-15'),
            px('cadeira_extensora', 3, '12-15'),
            px('abdominal_supra', 3, '15-20'),
            px('abdominal_infra', 3, '12-15')
          ],
          ['sex']
        )
      ];
      summaryText = 'ABCDE feminino com 3 estímulos de inferiores/glúteos e 2 dias de superiores.';
    } else {
      splits = [
        makeSplit(
          'A',
          'Quadríceps & Panturrilha',
          [
            px('agachamento_livre', setAdj(4), rep('8-10')),
            px('agachamento_hack', 3, '10-12'),
            px('leg_press_45', 3, '10-12'),
            px('cadeira_extensora', 4, '12-15'),
            px('panturrilha_pe', 4, '12-15')
          ],
          ['seg']
        ),
        makeSplit(
          'B',
          'Costas & Bíceps',
          [
            px('puxada_frontal', setAdj(4), rep('8-12')),
            px('remada_baixa', 3, '10-12'),
            px('pulldown', 3, '12-15'),
            px('rosca_direta', 3, '10-12'),
            px('rosca_martelo', 3, '10-12')
          ],
          ['ter']
        ),
        makeSplit(
          'C',
          'Posterior & Glúteos',
          [
            px('stiff', setAdj(4), rep('8-12')),
            px('mesa_flexora', 4, '10-12'),
            px('cadeira_flexora', 3, '12-15'),
            px('elevacao_pelvica', 4, '8-12')
          ],
          ['qua']
        ),
        makeSplit(
          'D',
          'Ombros, Peito & Tríceps',
          [
            px('desenvolvimento_halter', 3, '10-12'),
            px('elevacao_lateral', 4, '12-15'),
            px('supino_maquina', 3, '10-12'),
            px('triceps_corda', 3, '12-15')
          ],
          ['qui']
        ),
        makeSplit(
          'E',
          'Glúteos Isolados & Abdômen',
          [
            px('elevacao_pelvica', 4, '10-12'),
            px('cadeira_abdutora', 4, '12-15'),
            px('gluteo_polia', 3, '12-15'),
            px('abdominal_supra', 3, '15-20'),
            px('prancha_isometrica', 3, '45-60s')
          ],
          ['sex']
        ),
        makeSplit(
          'F',
          'Costas, Ombros & Panturrilha',
          [
            px('puxada_triangulo', 3, '10-12'),
            px('face_pull', 3, '12-15'),
            px('elevacao_lateral_polia', 3, '12-15'),
            px('panturrilha_sentado', 4, '15-20')
          ],
          ['sab']
        )
      ];
      summaryText = 'ABCDEF feminino de alta frequência para glúteos e definição simétrica.';
    }
  } else {
    // Masculino
    if (freq === 2) {
      splits = buildTemplateRoutine('AB', 'cycle', goal).splits;
      summaryText = 'Divisão AB clássica (Superior / Inferior) ideal para 2–4x na semana.';
    } else if (freq === 3) {
      splits = buildTemplateRoutine('ABC', 'cycle', goal).splits;
      summaryText = 'Divisão ABC (Push / Pull / Legs) equilibrada para força e hipertrofia.';
    } else if (freq === 4) {
      splits = buildTemplateRoutine('ABCD', 'cycle', goal).splits;
      summaryText = 'Divisão ABCD clássica separando grandes grupos e braços/ombros.';
    } else if (freq === 5) {
      splits = buildTemplateRoutine('ABCDE', 'cycle', goal).splits;
      summaryText = 'Divisão ABCDE com alto volume específico por grupo muscular.';
    } else {
      splits = buildTemplateRoutine('ABCDEF', 'cycle', goal).splits;
      summaryText = 'Divisão ABCDEF de 6 treinos com foco isolado e recuperação otimizada.';
    }
  }

  return {
    routine: {
      scheduleMode: 'cycle',
      splits: relabelSplits(splits)
    },
    cardioGoalMin,
    summaryText
  };
}

// ============================================================================
// ASSISTENTE DE SINERGIA & AVISOS NÃO BLOQUEANTES (BLOCO 5)
// ============================================================================
export function getSynergySuggestions(selectedMuscleIds = []) {
  const selectedSet = new Set(selectedMuscleIds.map(normalizeMuscleId));
  if (selectedSet.size === 0) {
    return {
      muscles: [],
      note: 'Adicione um exercício para ver sugestões de músculos sinérgicos.'
    };
  }

  const scoreMap = new Map();
  selectedSet.forEach((mId) => {
    const syner = SYNERGY_MAP[mId];
    if (Array.isArray(syner)) {
      syner.forEach((targetId, index) => {
        if (!selectedSet.has(targetId) && MUSCLE_MAP[targetId]) {
          scoreMap.set(targetId, (scoreMap.get(targetId) || 0) + (10 - index));
        }
      });
    }
  });

  if (!selectedSet.has('abdomen') && MUSCLE_MAP.abdomen) {
    scoreMap.set('abdomen', (scoreMap.get('abdomen') || 0) + 2);
  }

  const sortedIds = [...scoreMap.entries()]
    .sort((a, b) => b[1] - a[1])
    .map(([id]) => id);

  return {
    muscles: sortedIds.map((id) => MUSCLE_MAP[id]).filter(Boolean),
    note: selectedSet.has('abdomen') && selectedSet.size === 1 ? 'Abdômen combina com qualquer treino do seu ciclo.' : ''
  };
}

export function getRoutineWarnings(splits = [], scheduleMode = 'cycle', allExercises = DEFAULT_EXERCISES) {
  const warnings = [];
  const hasThreeOrMore = splits.length >= 3;

  splits.forEach((split) => {
    const hasPlanned = Array.isArray(split.exercises);
    const summary = hasPlanned
      ? calculateSplitMuscleSummary(split.exercises, allExercises)
      : null;

    const muscleIds = summary
      ? summary.primaryMuscleIds
      : (split.muscles || []).map((m) => normalizeMuscleId(m.id));

    const totalSeries = summary
      ? summary.totalPhysicalSets
      : (split.muscles || []).reduce((sum, m) => sum + (Number(m.target) || 0), 0);

    // 1. Ficha 3+ treinos misturando grande de superior e grande de inferior no mesmo dia
    if (hasThreeOrMore) {
      const hasUpper = muscleIds.some(isLargeUpperMuscle);
      const hasLower = muscleIds.some(isLargeLowerMuscle);
      if (hasUpper && hasLower) {
        warnings.push({
          id: `mix_${split.id}`,
          splitId: split.id,
          message: `Treino ${split.code} (${split.name}): mistura músculo grande superior e inferior no mesmo dia em uma ficha com 3+ treinos.`
        });
      }
    }

    // 2. Único dia acima de 34 séries físicas totais
    if (totalSeries > 34) {
      warnings.push({
        id: `vol_${split.id}`,
        splitId: split.id,
        message: `Treino ${split.code} (${split.name}): soma ${totalSeries} séries totais (acima de 34 séries pode gerar fadiga excessiva).`
      });
    }
  });

  // 3. No modo Dias da Semana, mesmo músculo grande em dias seguidos
  if (scheduleMode === 'weekdays') {
    const dayMuscles = {};
    WEEKDAYS.forEach((wd) => {
      dayMuscles[wd.id] = new Set();
    });

    splits.forEach((split) => {
      const summary = Array.isArray(split.exercises)
        ? calculateSplitMuscleSummary(split.exercises, allExercises)
        : null;
      const muscleIds = summary
        ? summary.primaryMuscleIds
        : (split.muscles || []).map((m) => normalizeMuscleId(m.id));
      const largeIds = muscleIds.filter(isLargeMuscle);

      (split.weekdays || []).forEach((wdId) => {
        if (dayMuscles[wdId]) {
          largeIds.forEach((mId) => dayMuscles[wdId].add(mId));
        }
      });
    });

    const flaggedPairs = new Set();
    for (let i = 0; i < WEEKDAYS.length; i += 1) {
      const currDay = WEEKDAYS[i];
      const nextDay = WEEKDAYS[(i + 1) % WEEKDAYS.length];
      dayMuscles[currDay.id].forEach((mId) => {
        if (dayMuscles[nextDay.id].has(mId)) {
          const pairKey = `${mId}_${currDay.id}_${nextDay.id}`;
          if (!flaggedPairs.has(pairKey)) {
            flaggedPairs.add(pairKey);
            const mName = MUSCLE_MAP[mId]?.name || mId;
            warnings.push({
              id: `consec_${pairKey}`,
              message: `Modo Semanal: ${mName} está programado em dias seguidos (${currDay.short} e ${nextDay.short}), o que reduz o tempo de descanso.`
            });
          }
        }
      });
    }
  }

  return warnings;
}
