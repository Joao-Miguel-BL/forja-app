// ============================================================================
// BIBLIOTECA COMPLETA DE EXERCÍCIOS EM PT-BR (12 GRUPOS MUSCULARES)
// Todos os IDs da v1 foram preservados para manter histórico, PRs e gráficos.
// ============================================================================
export const DEFAULT_EXERCISES = [
  // 1) Peito (8)
  { id: 'supino_reto', name: 'Supino Reto (Barra)', muscle: 'peito' },
  { id: 'supino_inclinado_halter', name: 'Supino Inclinado (Halter)', muscle: 'peito' },
  { id: 'supino_maquina', name: 'Supino Articulado / Máquina', muscle: 'peito' },
  { id: 'peck_deck', name: 'Peck Deck (Voador)', muscle: 'peito' },
  { id: 'crossover_alto', name: 'Cross Over Polia Alta', muscle: 'peito' },
  { id: 'crossover_baixo', name: 'Cross Over Polia Baixa', muscle: 'peito' },
  { id: 'crucifixo_halter', name: 'Crucifixo com Halteres', muscle: 'peito' },
  { id: 'paralelas_peito', name: 'Paralelas (Foco Peito)', muscle: 'peito' },

  // 2) Costas (8)
  { id: 'puxada_frontal', name: 'Puxada Frontal Aberta', muscle: 'costas' },
  { id: 'puxada_triangulo', name: 'Puxada Triângulo (Fechada)', muscle: 'costas' },
  { id: 'remada_curvada', name: 'Remada Curvada (Barra)', muscle: 'costas' },
  { id: 'remada_baixa', name: 'Remada Baixa (Polia)', muscle: 'costas' },
  { id: 'remada_unilateral', name: 'Remada Serrote (Unilateral)', muscle: 'costas' },
  { id: 'remada_cavalinho', name: 'Remada Cavalinho', muscle: 'costas' },
  { id: 'pulldown', name: 'Pulldown na Polia', muscle: 'costas' },
  { id: 'barra_fixa', name: 'Barra Fixa', muscle: 'costas' },

  // 3) Ombros (7)
  { id: 'desenvolvimento_halter', name: 'Desenvolvimento com Halteres', muscle: 'ombros' },
  { id: 'desenvolvimento_maquina', name: 'Desenvolvimento Máquina', muscle: 'ombros' },
  { id: 'elevacao_lateral', name: 'Elevação Lateral (Halter)', muscle: 'ombros' },
  { id: 'elevacao_lateral_polia', name: 'Elevação Lateral na Polia', muscle: 'ombros' },
  { id: 'elevacao_frontal', name: 'Elevação Frontal', muscle: 'ombros' },
  { id: 'face_pull', name: 'Face Pull', muscle: 'ombros' },
  { id: 'crucifixo_inverso', name: 'Crucifixo Inverso (Posterior)', muscle: 'ombros' },

  // 4) Trapézio (5)
  { id: 'encolhimento_halter', name: 'Encolhimento com Halteres', muscle: 'trapezio' },
  { id: 'encolhimento_barra', name: 'Encolhimento com Barra / Smith', muscle: 'trapezio' },
  { id: 'remada_alta', name: 'Remada Alta', muscle: 'trapezio' },
  { id: 'encolhimento_polia', name: 'Encolhimento na Polia', muscle: 'trapezio' },
  { id: 'encolhimento_maquina', name: 'Encolhimento na Máquina / Articulado', muscle: 'trapezio' },

  // 5) Bíceps (6)
  { id: 'rosca_direta', name: 'Rosca Direta (Barra W/Reta)', muscle: 'biceps' },
  { id: 'rosca_martelo', name: 'Rosca Martelo', muscle: 'biceps' },
  { id: 'rosca_scott', name: 'Rosca Scott', muscle: 'biceps' },
  { id: 'rosca_inclinada', name: 'Rosca Inclinada 45°', muscle: 'biceps' },
  { id: 'rosca_polia', name: 'Rosca na Polia Baixa', muscle: 'biceps' },
  { id: 'rosca_concentrada', name: 'Rosca Concentrada', muscle: 'biceps' },

  // 6) Tríceps (6)
  { id: 'triceps_corda', name: 'Tríceps Corda (Polia)', muscle: 'triceps' },
  { id: 'triceps_testa', name: 'Tríceps Testa', muscle: 'triceps' },
  { id: 'triceps_frances', name: 'Tríceps Francês', muscle: 'triceps' },
  { id: 'triceps_barra_v', name: 'Tríceps Pulley Barra V/Reta', muscle: 'triceps' },
  { id: 'triceps_coice', name: 'Tríceps Coice', muscle: 'triceps' },
  { id: 'mergulho_banco', name: 'Mergulho / Paralelas Tríceps', muscle: 'triceps' },

  // 7) Antebraço (6)
  { id: 'rosca_punho_barra', name: 'Rosca Punho (Barra/Halter)', muscle: 'antebraco' },
  { id: 'rosca_punho_inversa', name: 'Rosca Punho Inversa', muscle: 'antebraco' },
  { id: 'rosca_inversa_barra', name: 'Rosca Inversa (Barra W/Reta)', muscle: 'antebraco' },
  { id: 'rosca_zottman', name: 'Rosca Zottman', muscle: 'antebraco' },
  { id: 'farmer_walk', name: 'Farmer Walk (Caminhada do Fazendeiro)', muscle: 'antebraco' },
  { id: 'rosca_punho_polia', name: 'Flexão de Punho na Polia', muscle: 'antebraco' },

  // 8) Quadríceps (7)
  { id: 'agachamento_livre', name: 'Agachamento Livre', muscle: 'quadriceps' },
  { id: 'agachamento_hack', name: 'Agachamento Hack', muscle: 'quadriceps' },
  { id: 'leg_press_45', name: 'Leg Press 45°', muscle: 'quadriceps' },
  { id: 'leg_press_90', name: 'Leg Press 90°', muscle: 'quadriceps' },
  { id: 'cadeira_extensora', name: 'Cadeira Extensora', muscle: 'quadriceps' },
  { id: 'afundo_bulgaro', name: 'Agachamento Búlgaro / Afundo', muscle: 'quadriceps' },
  { id: 'agachamento_smith', name: 'Agachamento no Smith', muscle: 'quadriceps' },

  // 9) Posterior (6)
  { id: 'mesa_flexora', name: 'Mesa Flexora', muscle: 'posterior' },
  { id: 'cadeira_flexora', name: 'Cadeira Flexora', muscle: 'posterior' },
  { id: 'stiff', name: 'Stiff / Terra Romeno', muscle: 'posterior' },
  { id: 'flexora_em_pe', name: 'Flexora em Pé (Unilateral)', muscle: 'posterior' },
  { id: 'terra_romeno_halter', name: 'RDL com Halteres', muscle: 'posterior' },
  { id: 'banco_romano', name: 'Banco Romano / Good Morning', muscle: 'posterior' },

  // 10) Glúteos (7)
  { id: 'elevacao_pelvica', name: 'Elevação Pélvica (Hip Thrust)', muscle: 'gluteos' },
  { id: 'cadeira_abdutora', name: 'Cadeira Abdutora', muscle: 'gluteos' },
  { id: 'gluteo_polia', name: 'Glúteo Coice na Polia', muscle: 'gluteos' },
  { id: 'bulgaro_gluteo', name: 'Búlgaro Foco Glúteo', muscle: 'gluteos' },
  { id: 'passada_avanco', name: 'Passada / Avanço com Halteres', muscle: 'gluteos' },
  { id: 'step_up', name: 'Subida no Banco (Step-Up)', muscle: 'gluteos' },
  { id: 'gluteo_maquina', name: 'Glúteo Máquina', muscle: 'gluteos' },

  // 11) Panturrilha (5)
  { id: 'panturrilha_pe', name: 'Panturrilha em Pé', muscle: 'panturrilha' },
  { id: 'panturrilha_sentado', name: 'Panturrilha Sentado (Gêmeos)', muscle: 'panturrilha' },
  { id: 'panturrilha_leg', name: 'Panturrilha no Leg Press', muscle: 'panturrilha' },
  { id: 'panturrilha_smith', name: 'Panturrilha no Smith', muscle: 'panturrilha' },
  { id: 'panturrilha_unilateral', name: 'Panturrilha Unilateral', muscle: 'panturrilha' },

  // 12) Abdômen (7)
  { id: 'abdominal_supra', name: 'Abdominal Supra (Crunch)', muscle: 'abdomen' },
  { id: 'abdominal_infra', name: 'Abdominal Infra (Elevação de Pernas)', muscle: 'abdomen' },
  { id: 'prancha_isometrica', name: 'Prancha Isométrica', muscle: 'abdomen' },
  { id: 'abdominal_polia', name: 'Abdominal na Polia Alta', muscle: 'abdomen' },
  { id: 'roda_abdominal', name: 'Roda Abdominal', muscle: 'abdomen' },
  { id: 'abdominal_obliquo', name: 'Abdominal Oblíquo / Bicicleta', muscle: 'abdomen' },
  { id: 'abdominal_maquina', name: 'Abdominal Máquina', muscle: 'abdomen' }
];
