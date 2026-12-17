import {
  DEFAULT_TARGETS,
  MUSCLE_MAP,
  SYNERGY_MAP,
  WEEKDAYS,
  isLargeLowerMuscle,
  isLargeMuscle,
  isLargeUpperMuscle,
  normalizeMuscleId
} from './muscles.js';

const SPLIT_CODES = ['A', 'B', 'C', 'D', 'E', 'F', 'G'];

function makeSplit(code, name, muscles, weekdays = [], customId = null) {
  return {
    id: customId || `split_${code.toLowerCase()}_${Math.random().toString(36).slice(2, 6)}`,
    code,
    name,
    weekdays,
    muscles: muscles.map((m) =>
      typeof m === 'string'
        ? { id: m, target: DEFAULT_TARGETS[m] || 12 }
        : { id: m.id, target: m.target ?? DEFAULT_TARGETS[m.id] ?? 12 }
    )
  };
}

export function relabelSplits(splits) {
  return (splits || []).map((split, idx) => ({
    ...split,
    code: SPLIT_CODES[idx] || String(idx + 1)
  }));
}

// Preserva IDs da v1 para que contas antigas mantenham compatibilidade total
export function createLegacyV1Routine(legacyTargets = {}) {
  const t = (id, fallback) => Number(legacyTargets[id]) || fallback;
  return {
    scheduleMode: 'cycle',
    splits: [
      makeSplit(
        'A',
        'Peito & Ombros',
        [
          { id: 'peito', target: t('peito', 16) },
          { id: 'ombros', target: t('ombro', t('ombros', 12)) }
        ],
        ['seg'],
        'peito_ombro'
      ),
      makeSplit(
        'B',
        'Costas & Trapézio',
        [
          { id: 'costas', target: t('costas', 16) },
          { id: 'trapezio', target: t('trapezio', 12) }
        ],
        ['ter'],
        'costas_trapezio'
      ),
      makeSplit(
        'C',
        'Bíceps & Tríceps',
        [
          { id: 'biceps', target: t('biceps', 12) },
          { id: 'triceps', target: t('triceps', 12) }
        ],
        ['qui'],
        'biceps_triceps'
      ),
      makeSplit(
        'D',
        'Perna Completo',
        [
          { id: 'quadriceps', target: t('quadriceps', Math.round(t('perna', 16) * 0.5)) },
          { id: 'posterior', target: t('posterior', 8) },
          { id: 'gluteos', target: t('gluteos', 8) },
          { id: 'panturrilha', target: t('panturrilha', 8) }
        ],
        ['sex'],
        'perna'
      )
    ]
  };
}

export function normalizeRoutine(routine, legacyTargets = {}) {
  if (!routine || !Array.isArray(routine.splits) || routine.splits.length === 0) {
    return createLegacyV1Routine(legacyTargets);
  }
  return {
    scheduleMode: routine.scheduleMode === 'weekdays' ? 'weekdays' : 'cycle',
    splits: relabelSplits(
      routine.splits.map((s) => ({
        id: s.id || `split_${Math.random().toString(36).slice(2, 8)}`,
        code: s.code || 'A',
        name: s.name || 'Treino',
        weekdays: Array.isArray(s.weekdays) ? s.weekdays : [],
        muscles: Array.isArray(s.muscles)
          ? s.muscles.map((m) => {
              const id = normalizeMuscleId(m.id);
              return {
                id,
                target: Number(m.target) || DEFAULT_TARGETS[id] || 12
              };
            })
          : []
      }))
    )
  };
}

// ============================================================================
// MODELOS RÁPIDOS DE 1 TOQUE
// ============================================================================
export const ROUTINE_TEMPLATE_OPTIONS = [
  { id: 'AB', label: 'AB' },
  { id: 'ABC', label: 'ABC' },
  { id: 'ABCD', label: 'ABCD' },
  { id: 'ABCDE', label: 'ABCDE' },
  { id: 'ABCDEF', label: 'ABCDEF' },
  { id: 'ZERO', label: 'Do Zero' }
];

export function buildTemplateRoutine(templateId, scheduleMode = 'cycle') {
  switch (templateId) {
    case 'AB':
      return {
        scheduleMode,
        splits: relabelSplits([
          makeSplit(
            'A',
            'Superior Completo',
            [
              { id: 'peito', target: 10 },
              { id: 'costas', target: 10 },
              { id: 'ombros', target: 8 },
              { id: 'biceps', target: 6 },
              { id: 'triceps', target: 6 }
            ],
            ['seg', 'qui']
          ),
          makeSplit(
            'B',
            'Inferior & Core',
            [
              { id: 'quadriceps', target: 12 },
              { id: 'posterior', target: 10 },
              { id: 'gluteos', target: 8 },
              { id: 'panturrilha', target: 8 },
              { id: 'abdomen', target: 8 }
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
              { id: 'peito', target: 14 },
              { id: 'ombros', target: 10 },
              { id: 'triceps', target: 10 }
            ],
            ['seg', 'qui']
          ),
          makeSplit(
            'B',
            'Pull (Costas, Trapézio e Bíceps)',
            [
              { id: 'costas', target: 14 },
              { id: 'trapezio', target: 8 },
              { id: 'biceps', target: 10 },
              { id: 'antebraco', target: 6 }
            ],
            ['ter', 'sex']
          ),
          makeSplit(
            'C',
            'Pernas & Abdômen',
            [
              { id: 'quadriceps', target: 12 },
              { id: 'posterior', target: 10 },
              { id: 'gluteos', target: 8 },
              { id: 'panturrilha', target: 8 },
              { id: 'abdomen', target: 8 }
            ],
            ['qua', 'sab']
          )
        ])
      };
    case 'ABCD':
      return {
        scheduleMode,
        splits: relabelSplits([
          makeSplit('A', 'Peito & Tríceps', [{ id: 'peito', target: 16 }, { id: 'triceps', target: 12 }], ['seg']),
          makeSplit(
            'B',
            'Costas, Bíceps & Antebraço',
            [{ id: 'costas', target: 16 }, { id: 'biceps', target: 12 }, { id: 'antebraco', target: 6 }],
            ['ter']
          ),
          makeSplit(
            'C',
            'Pernas Completo',
            [
              { id: 'quadriceps', target: 12 },
              { id: 'posterior', target: 10 },
              { id: 'gluteos', target: 8 },
              { id: 'panturrilha', target: 8 }
            ],
            ['qui']
          ),
          makeSplit(
            'D',
            'Ombros, Trapézio & Abdômen',
            [{ id: 'ombros', target: 14 }, { id: 'trapezio', target: 10 }, { id: 'abdomen', target: 10 }],
            ['sex']
          )
        ])
      };
    case 'ABCDE':
      return {
        scheduleMode,
        splits: relabelSplits([
          makeSplit('A', 'Peito & Abdômen', [{ id: 'peito', target: 16 }, { id: 'abdomen', target: 10 }], ['seg']),
          makeSplit('B', 'Costas & Trapézio', [{ id: 'costas', target: 16 }, { id: 'trapezio', target: 10 }], ['ter']),
          makeSplit(
            'C',
            'Pernas (Quadríceps & Panturrilha)',
            [{ id: 'quadriceps', target: 16 }, { id: 'panturrilha', target: 10 }],
            ['qua']
          ),
          makeSplit('D', 'Ombros & Braços', [{ id: 'ombros', target: 12 }, { id: 'biceps', target: 10 }, { id: 'triceps', target: 10 }], ['qui']),
          makeSplit(
            'E',
            'Posterior, Glúteos & Antebraço',
            [{ id: 'posterior', target: 12 }, { id: 'gluteos', target: 12 }, { id: 'antebraco', target: 8 }],
            ['sex']
          )
        ])
      };
    case 'ABCDEF':
      return {
        scheduleMode,
        splits: relabelSplits([
          makeSplit('A', 'Peito & Abdômen', [{ id: 'peito', target: 16 }, { id: 'abdomen', target: 10 }], ['seg']),
          makeSplit('B', 'Costas & Antebraço', [{ id: 'costas', target: 16 }, { id: 'antebraco', target: 8 }], ['ter']),
          makeSplit('C', 'Quadríceps & Panturrilha', [{ id: 'quadriceps', target: 16 }, { id: 'panturrilha', target: 10 }], ['qua']),
          makeSplit('D', 'Ombros & Trapézio', [{ id: 'ombros', target: 14 }, { id: 'trapezio', target: 10 }], ['qui']),
          makeSplit('E', 'Bíceps & Tríceps', [{ id: 'biceps', target: 12 }, { id: 'triceps', target: 12 }], ['sex']),
          makeSplit('F', 'Posterior & Glúteos', [{ id: 'posterior', target: 14 }, { id: 'gluteos', target: 14 }], ['sab'])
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
// GERADOR DE FICHA RECOMENDADA (ONBOARDING E RECOMENDAÇÃO)
// ============================================================================
export function generateRecommendedRoutine({ sex = 'masculino', goal = 'massa', frequency = 4 }) {
  const freq = Math.min(6, Math.max(2, Number(frequency) || 4));
  const cardioGoalMin = goal === 'massa' ? 20 : goal === 'emagrecer' ? 35 : 25;
  const volMod = goal === 'emagrecer' ? -2 : goal === 'saude' ? -2 : 0;
  const adj = (base) => Math.max(6, base + volMod);

  let splits = [];
  let summaryText = '';

  if (sex === 'feminino') {
    if (freq === 2) {
      splits = [
        makeSplit(
          'A',
          'Inferior Completo (Glúteos & Quad)',
          [
            { id: 'gluteos', target: adj(12) },
            { id: 'quadriceps', target: adj(12) },
            { id: 'posterior', target: adj(10) },
            { id: 'panturrilha', target: 8 }
          ],
          ['seg', 'qui']
        ),
        makeSplit(
          'B',
          'Superior & Core',
          [
            { id: 'costas', target: adj(10) },
            { id: 'peito', target: adj(8) },
            { id: 'ombros', target: adj(10) },
            { id: 'biceps', target: 6 },
            { id: 'triceps', target: 6 },
            { id: 'abdomen', target: 10 }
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
            { id: 'gluteos', target: adj(14) },
            { id: 'posterior', target: adj(12) },
            { id: 'panturrilha', target: 8 }
          ],
          ['seg']
        ),
        makeSplit(
          'B',
          'Superior Completo & Abdômen',
          [
            { id: 'costas', target: adj(12) },
            { id: 'ombros', target: adj(10) },
            { id: 'peito', target: adj(8) },
            { id: 'triceps', target: 8 },
            { id: 'biceps', target: 8 },
            { id: 'abdomen', target: 10 }
          ],
          ['qua']
        ),
        makeSplit(
          'C',
          'Quadríceps & Glúteos',
          [
            { id: 'quadriceps', target: adj(14) },
            { id: 'gluteos', target: adj(10) },
            { id: 'panturrilha', target: 8 }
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
          [{ id: 'quadriceps', target: adj(16) }, { id: 'panturrilha', target: 10 }],
          ['seg']
        ),
        makeSplit(
          'B',
          'Costas, Ombros & Bíceps',
          [{ id: 'costas', target: adj(12) }, { id: 'ombros', target: adj(10) }, { id: 'biceps', target: 8 }],
          ['ter']
        ),
        makeSplit(
          'C',
          'Posterior & Glúteos',
          [{ id: 'posterior', target: adj(14) }, { id: 'gluteos', target: adj(16) }, { id: 'abdomen', target: 10 }],
          ['qui']
        ),
        makeSplit(
          'D',
          'Peito, Tríceps, Ombros & Core',
          [{ id: 'peito', target: adj(10) }, { id: 'ombros', target: adj(10) }, { id: 'triceps', target: 8 }, { id: 'abdomen', target: 8 }],
          ['sex']
        )
      ];
      summaryText = 'ABCD feminino com divisão estratégica entre Quadríceps e Posterior/Glúteos.';
    } else if (freq === 5) {
      splits = [
        makeSplit('A', 'Quadríceps & Panturrilha', [{ id: 'quadriceps', target: adj(16) }, { id: 'panturrilha', target: 10 }], ['seg']),
        makeSplit('B', 'Costas, Trapézio & Bíceps', [{ id: 'costas', target: adj(12) }, { id: 'trapezio', target: 8 }, { id: 'biceps', target: 8 }], ['ter']),
        makeSplit('C', 'Glúteos & Posterior', [{ id: 'gluteos', target: adj(16) }, { id: 'posterior', target: adj(12) }], ['qua']),
        makeSplit('D', 'Peito, Ombros & Tríceps', [{ id: 'peito', target: adj(10) }, { id: 'ombros', target: adj(12) }, { id: 'triceps', target: 8 }], ['qui']),
        makeSplit(
          'E',
          'Inferior Metabólico & Abdômen',
          [{ id: 'gluteos', target: adj(10) }, { id: 'posterior', target: adj(10) }, { id: 'quadriceps', target: adj(8) }, { id: 'abdomen', target: 12 }],
          ['sex']
        )
      ];
      summaryText = 'ABCDE feminino com 3 estímulos de inferiores/glúteos e 2 dias de superiores.';
    } else {
      splits = [
        makeSplit('A', 'Quadríceps & Panturrilha', [{ id: 'quadriceps', target: adj(16) }, { id: 'panturrilha', target: 10 }], ['seg']),
        makeSplit('B', 'Costas & Bíceps', [{ id: 'costas', target: adj(12) }, { id: 'biceps', target: 10 }, { id: 'antebraco', target: 6 }], ['ter']),
        makeSplit('C', 'Posterior & Glúteos', [{ id: 'posterior', target: adj(14) }, { id: 'gluteos', target: adj(14) }], ['qua']),
        makeSplit('D', 'Ombros & Tríceps', [{ id: 'ombros', target: adj(12) }, { id: 'peito', target: adj(8) }, { id: 'triceps', target: 10 }], ['qui']),
        makeSplit('E', 'Glúteos Isolados & Abdômen', [{ id: 'gluteos', target: adj(14) }, { id: 'abdomen', target: 12 }], ['sex']),
        makeSplit('F', 'Costas, Ombros & Panturrilha', [{ id: 'costas', target: adj(10) }, { id: 'ombros', target: adj(10) }, { id: 'panturrilha', target: 10 }], ['sab'])
      ];
      summaryText = 'ABCDEF feminino de alta frequência para glúteos e definição simétrica.';
    }
  } else {
    // Masculino
    if (freq === 2) {
      splits = buildTemplateRoutine('AB', 'cycle').splits;
      summaryText = 'Divisão AB clássica (Superior / Inferior) ideal para 2–4x na semana.';
    } else if (freq === 3) {
      splits = buildTemplateRoutine('ABC', 'cycle').splits;
      summaryText = 'Divisão ABC (Push / Pull / Legs) equilibrada para força e hipertrofia.';
    } else if (freq === 4) {
      splits = buildTemplateRoutine('ABCD', 'cycle').splits;
      summaryText = 'Divisão ABCD clássica separando grandes grupos e braços/ombros.';
    } else if (freq === 5) {
      splits = buildTemplateRoutine('ABCDE', 'cycle').splits;
      summaryText = 'Divisão ABCDE com alto volume específico por grupo muscular.';
    } else {
      splits = buildTemplateRoutine('ABCDEF', 'cycle').splits;
      summaryText = 'Divisão ABCDEF de 6 treinos com foco isolado e recuperação otimizada.';
    }
    if (volMod !== 0) {
      splits = splits.map((sp) => ({
        ...sp,
        muscles: sp.muscles.map((m) => ({ ...m, target: adj(m.target) }))
      }));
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
    return { muscles: [], note: 'Selecione pelo menos 1 músculo para ver combinações recomendadas.' };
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

  // Abdômen combina bem com qualquer dia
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

export function getRoutineWarnings(splits = [], scheduleMode = 'cycle') {
  const warnings = [];
  const hasThreeOrMore = splits.length >= 3;

  splits.forEach((split) => {
    const muscleIds = (split.muscles || []).map((m) => normalizeMuscleId(m.id));
    const totalSeries = (split.muscles || []).reduce((sum, m) => sum + (Number(m.target) || 0), 0);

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

    // 2. Único dia acima de 34 séries totais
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
      const largeIds = (split.muscles || [])
        .map((m) => normalizeMuscleId(m.id))
        .filter(isLargeMuscle);
      (split.weekdays || []).forEach((wdId) => {
        if (dayMuscles[wdId]) {
          largeIds.forEach((mId) => dayMuscles[wdId].add(mId));
        }
      });
    });

    const flaggedPairs = new Set();
    for (let i = 0; i < WEEKDAYS.length; i++) {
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
