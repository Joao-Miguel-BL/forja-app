import React, { useMemo, useState } from 'react';
import { Activity, Flame } from 'lucide-react';
import { DEFAULT_TARGETS, MUSCLE_MAP } from '../data/muscles';
import {
  calculateWeeklyMuscleVolume,
  getRecentExercisesForMuscle
} from '../utils/helpers';

function getHeatStyle(sets, target, goalsEnabled) {
  const n = Number(sets) || 0;
  if (n <= 0) {
    return {
      fill: '#171b24',
      stroke: '#2a313f',
      glow: false,
      label: '0 séries',
      tagClass: 'bg-zinc-900 border-white/10 text-zinc-400'
    };
  }

  const refTarget = goalsEnabled ? Math.max(1, Number(target) || 12) : Math.max(1, Number(target) || 12);
  const ratio = n / refTarget;

  if (ratio >= 1) {
    return {
      fill: '#f97316',
      stroke: '#facc15',
      glow: true,
      label: goalsEnabled ? 'Meta atingida' : 'Alta ativação',
      tagClass: 'bg-amber-500/20 border-amber-400/50 text-amber-300'
    };
  }
  if (ratio >= 0.5) {
    return {
      fill: '#ea580c',
      stroke: '#fb923c',
      glow: false,
      label: 'Carga média',
      tagClass: 'bg-orange-500/20 border-orange-500/45 text-orange-300'
    };
  }
  return {
    fill: '#7c2d12',
    stroke: '#c2410c',
    glow: false,
    label: 'Estímulo inicial',
    tagClass: 'bg-orange-950/60 border-orange-700/50 text-orange-200'
  };
}

function FrontBodySvg({ getStyle, selectedId, onSelect, interactive = true }) {
  const regionProps = (id) => {
    const st = getStyle(id);
    const isSel = selectedId === id;
    return {
      fill: st.fill,
      stroke: isSel ? '#ffffff' : st.stroke,
      strokeWidth: isSel ? 2 : 1.15,
      onClick: interactive ? () => onSelect?.(id) : undefined,
      className: interactive
        ? 'cursor-pointer transition-opacity hover:opacity-90'
        : 'transition-all',
      style: st.glow ? { filter: 'drop-shadow(0 0 6px rgba(249,115,22,0.55))' } : undefined
    };
  };

  return (
    <svg viewBox="0 0 180 340" className="w-full h-full max-h-64 select-none" aria-label="Mapa frontal">
      {/* Silhueta estrutural base */}
      <g fill="#0c0e13" stroke="#222733" strokeWidth="1.2">
        <circle cx="90" cy="24" r="14" />
        <path d="M81 37 H99 L102 47 H78 Z" />
        <path d="M62 118 L52 178 L42 182 L46 122 Z" opacity="0.35" />
        <path d="M118 118 L128 178 L138 182 L134 122 Z" opacity="0.35" />
        <path d="M60 250 L62 325 L79 325 L82 250 Z" />
        <path d="M98 250 L101 325 L118 325 L120 250 Z" />
      </g>

      {/* Trapézio (topo clavicular sutil) */}
      <path d="M77 45 L60 54 L73 56 Z" {...regionProps('trapezio')} />
      <path d="M103 45 L120 54 L107 56 Z" {...regionProps('trapezio')} />

      {/* Ombros */}
      <path d="M60 54 L46 66 L48 86 L61 78 Z" {...regionProps('ombros')} />
      <path d="M120 54 L134 66 L132 86 L119 78 Z" {...regionProps('ombros')} />

      {/* Peito */}
      <path d="M63 58 L89 60 L89 88 L63 85 L59 71 Z" {...regionProps('peito')} />
      <path d="M117 58 L91 60 L91 88 L117 85 L121 71 Z" {...regionProps('peito')} />

      {/* Bíceps */}
      <path d="M47 88 L59 86 L55 123 L42 121 Z" {...regionProps('biceps')} />
      <path d="M133 88 L121 86 L125 123 L138 121 Z" {...regionProps('biceps')} />

      {/* Antebraço */}
      <path d="M42 125 L54 126 L46 168 L35 165 Z" {...regionProps('antebraco')} />
      <path d="M138 125 L126 126 L134 168 L145 165 Z" {...regionProps('antebraco')} />

      {/* Abdômen (blocos segmentados) */}
      <g {...regionProps('abdomen')}>
        <rect x="74" y="92" width="15" height="14" rx="2.5" />
        <rect x="91" y="92" width="15" height="14" rx="2.5" />
        <rect x="74" y="109" width="15" height="14" rx="2.5" />
        <rect x="91" y="109" width="15" height="14" rx="2.5" />
        <rect x="75" y="126" width="14" height="16" rx="2.5" />
        <rect x="91" y="126" width="14" height="16" rx="2.5" />
      </g>

      {/* Quadríceps */}
      <path d="M62 156 L87 162 L83 242 L59 240 L55 198 Z" {...regionProps('quadriceps')} />
      <path d="M118 156 L93 162 L97 242 L121 240 L125 198 Z" {...regionProps('quadriceps')} />

      {/* Panturrilha frontal lateral */}
      <path d="M60 256 L66 260 L64 300 L58 294 Z" {...regionProps('panturrilha')} />
      <path d="M120 256 L114 260 L116 300 L122 294 Z" {...regionProps('panturrilha')} />
    </svg>
  );
}

function BackBodySvg({ getStyle, selectedId, onSelect, interactive = true }) {
  const regionProps = (id) => {
    const st = getStyle(id);
    const isSel = selectedId === id;
    return {
      fill: st.fill,
      stroke: isSel ? '#ffffff' : st.stroke,
      strokeWidth: isSel ? 2 : 1.15,
      onClick: interactive ? () => onSelect?.(id) : undefined,
      className: interactive
        ? 'cursor-pointer transition-opacity hover:opacity-90'
        : 'transition-all',
      style: st.glow ? { filter: 'drop-shadow(0 0 6px rgba(249,115,22,0.55))' } : undefined
    };
  };

  return (
    <svg viewBox="0 0 180 340" className="w-full h-full max-h-64 select-none" aria-label="Mapa posterior">
      {/* Silhueta estrutural base */}
      <g fill="#0c0e13" stroke="#222733" strokeWidth="1.2">
        <circle cx="90" cy="24" r="14" />
        <path d="M81 37 H99 L102 47 H78 Z" />
        <path d="M62 298 L78 298 L76 327 L63 327 Z" />
        <path d="M102 298 L118 298 L117 327 L104 327 Z" />
      </g>

      {/* Trapézio */}
      <path d="M90 43 L62 56 L77 84 L90 92 L103 84 L118 56 Z" {...regionProps('trapezio')} />

      {/* Ombros (posterior) */}
      <path d="M60 56 L46 66 L48 86 L61 78 Z" {...regionProps('ombros')} />
      <path d="M120 56 L134 66 L132 86 L119 78 Z" {...regionProps('ombros')} />

      {/* Costas (Dorsal) */}
      <path d="M62 78 L88 94 L88 142 L68 138 L58 102 Z" {...regionProps('costas')} />
      <path d="M118 78 L92 94 L92 142 L112 138 L122 102 Z" {...regionProps('costas')} />

      {/* Tríceps */}
      <path d="M47 88 L58 86 L55 123 L42 121 Z" {...regionProps('triceps')} />
      <path d="M133 88 L122 86 L125 123 L138 121 Z" {...regionProps('triceps')} />

      {/* Antebraço */}
      <path d="M42 125 L54 126 L46 168 L35 165 Z" {...regionProps('antebraco')} />
      <path d="M138 125 L126 126 L134 168 L145 165 Z" {...regionProps('antebraco')} />

      {/* Glúteos */}
      <path d="M62 144 L89 146 L88 184 L57 180 L58 156 Z" {...regionProps('gluteos')} />
      <path d="M118 144 L91 146 L92 184 L123 180 L122 156 Z" {...regionProps('gluteos')} />

      {/* Posterior (Isquiotibiais) */}
      <path d="M59 186 L87 188 L83 242 L60 240 Z" {...regionProps('posterior')} />
      <path d="M121 186 L93 188 L97 242 L120 240 Z" {...regionProps('posterior')} />

      {/* Panturrilha */}
      <path d="M60 248 L82 248 L79 294 L62 294 L57 268 Z" {...regionProps('panturrilha')} />
      <path d="M120 248 L98 248 L101 294 L118 294 L123 268 Z" {...regionProps('panturrilha')} />
    </svg>
  );
}

export function MuscleMiniMap({ primarios = [], secundarios = [] }) {
  const primSet = new Set(primarios);
  const secSet = new Set(secundarios);

  const getMiniStyle = (id) => {
    if (primSet.has(id)) {
      return { fill: '#f97316', stroke: '#facc15', glow: true };
    }
    if (secSet.has(id)) {
      return { fill: '#0c4a6e', stroke: '#38bdf8', glow: false };
    }
    return { fill: '#171b24', stroke: '#2a313f', glow: false };
  };

  return (
    <div className="w-full py-2 px-3 rounded-2xl bg-[#070709] border border-white/[0.08]">
      <div className="grid grid-cols-2 gap-3 items-center max-w-xs mx-auto">
        <div className="text-center">
          <div className="h-40 flex items-center justify-center">
            <FrontBodySvg getStyle={getMiniStyle} interactive={false} />
          </div>
          <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-500">
            Frente
          </span>
        </div>
        <div className="text-center">
          <div className="h-40 flex items-center justify-center">
            <BackBodySvg getStyle={getMiniStyle} interactive={false} />
          </div>
          <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-500">
            Costas
          </span>
        </div>
      </div>

      <div className="mt-2 pt-2 border-t border-white/[0.06] flex items-center justify-center gap-4 text-[10px] font-bold">
        <span className="inline-flex items-center gap-1.5 text-orange-300">
          <span className="w-2.5 h-2.5 rounded-sm bg-orange-500 border border-yellow-400 inline-block" />
          Primário
        </span>
        {secundarios.length > 0 && (
          <span className="inline-flex items-center gap-1.5 text-sky-300">
            <span className="w-2.5 h-2.5 rounded-sm bg-sky-900 border border-sky-400 inline-block" />
            Auxiliar
          </span>
        )}
      </div>
    </div>
  );
}

export function MuscleHeatMap({
  history = [],
  allExercises = [],
  muscleTargets = DEFAULT_TARGETS,
  goalsEnabled = true
}) {
  const [viewMode, setViewMode] = useState('ambos'); // 'ambos' | 'frente' | 'costas'
  const weekly = useMemo(
    () => calculateWeeklyMuscleVolume(history, allExercises),
    [history, allExercises]
  );

  const byMuscleMap = useMemo(
    () => new Map(weekly.byMuscle.map((m) => [m.id, m])),
    [weekly.byMuscle]
  );

  const defaultMuscle = useMemo(() => {
    const mostTrained = [...weekly.byMuscle].sort((a, b) => b.total - a.total)[0];
    return mostTrained && mostTrained.total > 0 ? mostTrained.id : 'peito';
  }, [weekly.byMuscle]);

  const [selectedMuscleId, setSelectedMuscleId] = useState(null);
  const activeMuscleId = selectedMuscleId || defaultMuscle;

  const getRegionStyle = (id) => {
    const entry = byMuscleMap.get(id);
    const target = Number(muscleTargets?.[id]) || entry?.defaultTarget || 12;
    return getHeatStyle(entry?.total || 0, target, goalsEnabled);
  };

  const activeEntry = byMuscleMap.get(activeMuscleId);
  const activeMeta = MUSCLE_MAP[activeMuscleId];
  const activeTarget = Number(muscleTargets?.[activeMuscleId]) || activeMeta?.defaultTarget || 12;
  const activeHeat = getHeatStyle(activeEntry?.total || 0, activeTarget, goalsEnabled);

  const recentFallback = useMemo(
    () => getRecentExercisesForMuscle(history, activeMuscleId, allExercises, 4),
    [history, activeMuscleId, allExercises]
  );

  const displayedExercises =
    activeEntry?.exercises?.length > 0 ? activeEntry.exercises.slice(0, 4) : recentFallback;

  const activeMusclesCount = weekly.byMuscle.filter((m) => m.total > 0).length;

  return (
    <section className="forja-grid-plate rounded-2xl p-4 border border-white/[0.08] space-y-3.5">
      {/* Cabeçalho */}
      <div className="flex items-start justify-between gap-2 flex-wrap">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-orange-500/15 border border-orange-500/35 flex items-center justify-center text-orange-400 shrink-0">
            <Flame className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-sm font-black text-white leading-tight">
              Mapa de Calor Muscular
            </h3>
            <p className="text-[11px] text-zinc-400 tabular-nums">
              Semana atual: {activeMusclesCount}/12 músculos ativados • Toque em uma região
            </p>
          </div>
        </div>

        <div className="flex gap-1 bg-[#070709] p-0.5 rounded-xl border border-white/[0.08]">
          {[
            { id: 'ambos', label: 'Ambos' },
            { id: 'frente', label: 'Frente' },
            { id: 'costas', label: 'Costas' }
          ].map((v) => (
            <button
              key={v.id}
              type="button"
              onClick={() => setViewMode(v.id)}
              className={`px-2.5 py-1 rounded-lg text-[10px] font-bold transition ${
                viewMode === v.id ? 'bg-orange-500 text-zinc-950' : 'text-zinc-400 hover:text-white'
              }`}
            >
              {v.label}
            </button>
          ))}
        </div>
      </div>

      {/* Silhuetas SVG */}
      <div
        className={`grid gap-3 items-center py-1 ${
          viewMode === 'ambos' ? 'grid-cols-2' : 'grid-cols-1 max-w-[220px] mx-auto'
        }`}
      >
        {(viewMode === 'ambos' || viewMode === 'frente') && (
          <div className="rounded-2xl bg-[#070709]/80 border border-white/[0.06] p-3 text-center">
            <div className="h-56 sm:h-64 flex items-center justify-center">
              <FrontBodySvg
                getStyle={getRegionStyle}
                selectedId={activeMuscleId}
                onSelect={setSelectedMuscleId}
              />
            </div>
            <span className="text-[10px] font-black uppercase tracking-[0.16em] text-zinc-500">
              Vista Frontal
            </span>
          </div>
        )}

        {(viewMode === 'ambos' || viewMode === 'costas') && (
          <div className="rounded-2xl bg-[#070709]/80 border border-white/[0.06] p-3 text-center">
            <div className="h-56 sm:h-64 flex items-center justify-center">
              <BackBodySvg
                getStyle={getRegionStyle}
                selectedId={activeMuscleId}
                onSelect={setSelectedMuscleId}
              />
            </div>
            <span className="text-[10px] font-black uppercase tracking-[0.16em] text-zinc-500">
              Vista Posterior
            </span>
          </div>
        )}
      </div>

      {/* Legenda de calor */}
      <div className="flex items-center justify-center gap-3 flex-wrap text-[10px] font-bold text-zinc-400">
        <span className="inline-flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-sm bg-[#171b24] border border-[#2a313f] inline-block" />
          0s
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-sm bg-[#7c2d12] border border-[#c2410c] inline-block" />
          Baixa
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-sm bg-[#ea580c] border border-[#fb923c] inline-block" />
          Média
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-sm bg-[#f97316] border border-[#facc15] inline-block" />
          Meta atingida
        </span>
      </div>

      {/* Detalhe compacto do músculo selecionado */}
      <div className="rounded-2xl bg-[#070709] border border-white/[0.08] p-3.5 space-y-2.5">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <div className="flex items-center gap-2">
            <Activity className="w-4 h-4 text-orange-400 shrink-0" />
            <h4 className="text-sm font-black text-white">
              {activeMeta?.name || activeMuscleId}
            </h4>
            <span
              className={`text-[10px] font-black uppercase px-2 py-0.5 rounded-md border ${activeHeat.tagClass}`}
            >
              {activeHeat.label}
            </span>
          </div>

          <span className="text-xs font-black text-white tabular-nums">
            {activeEntry?.total || 0}
            {goalsEnabled ? (
              <span className="text-zinc-500 font-semibold"> / {activeTarget} séries</span>
            ) : (
              <span className="text-zinc-500 font-semibold"> séries na semana</span>
            )}
          </span>
        </div>

        <p className="text-[11px] text-zinc-400 tabular-nums">
          Ativação na semana: <strong className="text-zinc-200">{activeEntry?.composto || 0}</strong>{' '}
          composto • <strong className="text-zinc-200">{activeEntry?.isolado || 0}</strong> isolado
        </p>

        {displayedExercises.length > 0 ? (
          <div className="pt-2 border-t border-white/[0.06]">
            <p className="text-[10px] font-bold uppercase tracking-wider text-zinc-500 mb-1.5">
              {activeEntry?.exercises?.length > 0
                ? 'Exercícios desta semana'
                : 'Últimos exercícios registrados'}
            </p>
            <div className="flex flex-wrap gap-1.5">
              {displayedExercises.map((ex) => (
                <span
                  key={ex.id}
                  className="text-[11px] font-semibold px-2.5 py-1 rounded-lg bg-[#161920] border border-white/[0.08] text-zinc-200 tabular-nums"
                >
                  {ex.name} • <span className="text-orange-400 font-bold">{ex.sets}s</span>
                </span>
              ))}
            </div>
          </div>
        ) : (
          <p className="text-[11px] text-zinc-500 italic pt-1 border-t border-white/[0.06]">
            Nenhum exercício registrado para este grupo ainda.
          </p>
        )}
      </div>
    </section>
  );
}
