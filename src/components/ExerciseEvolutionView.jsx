import React, { useMemo, useState } from 'react';
import { LineChart, Search, TrendingUp, X } from 'lucide-react';
import { getExerciseEvolution, getRecordedExercises } from '../utils/helpers';

const METRICS = [
  { id: 'maxWeight', label: 'Carga Máx (kg)', unit: 'kg', color: '#f97316' },
  { id: 'estimated1RM', label: '1RM Est. (Epley)', unit: 'kg', color: '#fbbf24' },
  { id: 'totalVolume', label: 'Volume (kg)', unit: 'kg', color: '#34d399' }
];

export function ExerciseEvolutionView({ history, allExercises, prs, initialExerciseId = null }) {
  const recordedExercises = useMemo(
    () => getRecordedExercises(history, allExercises),
    [history, allExercises]
  );

  const [search, setSearch] = useState('');
  const [selectedId, setSelectedId] = useState(
    () => initialExerciseId || recordedExercises[0]?.id || ''
  );
  const [metric, setMetric] = useState('maxWeight');
  const [activePointIdx, setActivePointIdx] = useState(null);

  const filteredList = useMemo(() => {
    if (!search.trim()) return recordedExercises;
    const q = search.toLowerCase();
    return recordedExercises.filter(
      (ex) => ex.name.toLowerCase().includes(q) || ex.muscleLabel.toLowerCase().includes(q)
    );
  }, [recordedExercises, search]);

  const effectiveSelectedId = useMemo(() => {
    if (selectedId && recordedExercises.some((e) => e.id === selectedId)) return selectedId;
    if (initialExerciseId) return initialExerciseId;
    return filteredList[0]?.id || recordedExercises[0]?.id || '';
  }, [selectedId, recordedExercises, initialExerciseId, filteredList]);

  const selectedMeta = recordedExercises.find((e) => e.id === effectiveSelectedId) ||
    allExercises.find((e) => e.id === effectiveSelectedId);

  const { sessions, summary } = useMemo(
    () => getExerciseEvolution(history, effectiveSelectedId, prs),
    [history, effectiveSelectedId, prs]
  );

  const activeMetric = METRICS.find((m) => m.id === metric) || METRICS[0];
  const inspectedIdx =
    activePointIdx !== null && activePointIdx < sessions.length ? activePointIdx : sessions.length - 1;
  const inspectedSession = sessions[inspectedIdx] || null;

  if (recordedExercises.length === 0 && !initialExerciseId) {
    return (
      <div className="forja-card rounded-3xl p-10 text-center">
        <LineChart className="w-10 h-10 text-zinc-600 mx-auto mb-3" />
        <h3 className="text-base font-bold text-white">Sem histórico suficiente ainda</h3>
        <p className="text-xs text-zinc-400 mt-1">
          Conclua treinos registrando cargas e repetições para visualizar seus gráficos de evolução.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Filtro e seletor de exercício */}
      {!initialExerciseId && (
        <div className="forja-card rounded-3xl p-4 space-y-2.5">
          <div className="relative">
            <Search className="w-4 h-4 text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Filtrar exercício registrado..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 rounded-2xl bg-[#070709] border border-white/10 text-sm text-white placeholder:text-zinc-500 focus:outline-none focus:border-orange-500"
            />
          </div>

          <select
            value={effectiveSelectedId}
            onChange={(e) => {
              setSelectedId(e.target.value);
              setActivePointIdx(null);
            }}
            className="w-full px-3.5 py-2.5 rounded-2xl bg-[#070709] border border-white/10 text-sm font-bold text-white focus:outline-none focus:border-orange-500"
          >
            {filteredList.length === 0 ? (
              <option value="">Nenhum exercício corresponde à busca</option>
            ) : (
              filteredList.map((ex) => (
                <option key={ex.id} value={ex.id}>
                  {ex.name} ({ex.muscleLabel} • {ex.sessionsCount}x)
                </option>
              ))
            )}
          </select>
        </div>
      )}

      {/* Resumo rápido */}
      <div className="grid grid-cols-3 gap-2.5">
        <div className="forja-card rounded-2xl p-3.5">
          <p className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">Recorde Atual</p>
          <p className="text-xl font-black text-amber-400 tabular-nums mt-1">
            {summary.currentPR > 0 ? `${summary.currentPR} kg` : '—'}
          </p>
        </div>

        <div className="forja-card rounded-2xl p-3.5">
          <p className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">Evolução</p>
          <p
            className={`text-xl font-black tabular-nums mt-1 ${
              summary.pctChange === null
                ? 'text-zinc-400'
                : summary.pctChange >= 0
                  ? 'text-emerald-400'
                  : 'text-rose-400'
            }`}
          >
            {summary.pctChange === null
              ? '—'
              : `${summary.pctChange >= 0 ? '+' : ''}${summary.pctChange}%`}
          </p>
        </div>

        <div className="forja-card rounded-2xl p-3.5">
          <p className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">Última Carga</p>
          <p className="text-xl font-black text-white tabular-nums mt-1">
            {summary.lastMaxWeight > 0 ? `${summary.lastMaxWeight} kg` : '—'}
          </p>
        </div>
      </div>

      {/* Gráfico */}
      <div className="forja-card rounded-3xl p-4 space-y-3">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <div>
            <h3 className="text-sm font-black text-white">{selectedMeta?.name || 'Exercício'}</h3>
            <p className="text-[11px] text-zinc-400 tabular-nums">
              {sessions.length} sessão(ões) • Melhor 1RM est.: {summary.best1RM > 0 ? `${summary.best1RM} kg` : '—'}
            </p>
          </div>
        </div>

        {/* Seletor de métrica */}
        <div className="grid grid-cols-3 gap-1.5 p-1 rounded-2xl bg-[#070709] border border-white/[0.08]">
          {METRICS.map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => setMetric(m.id)}
              className={`py-2 px-1.5 rounded-xl text-[11px] font-bold transition ${
                metric === m.id ? 'bg-orange-500 text-zinc-950' : 'text-zinc-400 hover:text-white'
              }`}
            >
              {m.label}
            </button>
          ))}
        </div>

        {sessions.length === 0 ? (
          <div className="py-10 text-center text-xs text-zinc-500">
            Este exercício ainda não possui sessões concluídas no histórico.
          </div>
        ) : (
          <>
            <SvgLineChart
              sessions={sessions}
              metricKey={activeMetric.id}
              color={activeMetric.color}
              selectedIndex={inspectedIdx}
              onSelectPoint={setActivePointIdx}
            />

            {inspectedSession && (
              <div className="forja-surface rounded-2xl p-3 grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs tabular-nums">
                <div>
                  <p className="text-[10px] text-zinc-500 font-bold">Data</p>
                  <p className="font-extrabold text-white">{inspectedSession.shortDate}</p>
                </div>
                <div>
                  <p className="text-[10px] text-zinc-500 font-bold">Carga Máx</p>
                  <p className="font-extrabold text-orange-400">
                    {inspectedSession.maxWeight} kg × {inspectedSession.repsAtMax}
                  </p>
                </div>
                <div>
                  <p className="text-[10px] text-zinc-500 font-bold">1RM Epley</p>
                  <p className="font-extrabold text-amber-400">{inspectedSession.estimated1RM} kg</p>
                </div>
                <div>
                  <p className="text-[10px] text-zinc-500 font-bold">Volume Sessão</p>
                  <p className="font-extrabold text-emerald-400">
                    {inspectedSession.totalVolume.toLocaleString('pt-BR')} kg
                  </p>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

function SvgLineChart({ sessions, metricKey, color, selectedIndex, onSelectPoint }) {
  const W = 560;
  const H = 220;
  const padL = 44;
  const padR = 18;
  const padT = 18;
  const padB = 30;
  const innerW = W - padL - padR;
  const innerH = H - padT - padB;

  const values = sessions.map((s) => Number(s[metricKey]) || 0);
  const rawMin = Math.min(...values);
  const rawMax = Math.max(...values);
  const spread = rawMax - rawMin;
  const minV = Math.max(0, rawMin - (spread > 0 ? spread * 0.18 : Math.max(5, rawMax * 0.15)));
  const maxV = rawMax + (spread > 0 ? spread * 0.18 : Math.max(5, rawMax * 0.15));
  const range = Math.max(1, maxV - minV);

  const points = sessions.map((s, idx) => {
    const x =
      sessions.length === 1
        ? padL + innerW / 2
        : padL + (idx / (sessions.length - 1)) * innerW;
    const y = padT + innerH - (((Number(s[metricKey]) || 0) - minV) / range) * innerH;
    return { x, y, val: Number(s[metricKey]) || 0, label: s.shortDate };
  });

  const linePath = points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' ');
  const areaPath =
    points.length > 1
      ? `${linePath} L ${points[points.length - 1].x.toFixed(1)} ${(padT + innerH).toFixed(1)} L ${points[0].x.toFixed(1)} ${(padT + innerH).toFixed(1)} Z`
      : '';

  const gridTicks = [0, 0.5, 1].map((t) => ({
    y: padT + innerH * (1 - t),
    label: Math.round(minV + range * t)
  }));

  return (
    <div className="w-full overflow-hidden">
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-48 sm:h-56 select-none">
        <defs>
          <linearGradient id={`forjaGrad_${metricKey}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={color} stopOpacity="0.32" />
            <stop offset="100%" stopColor={color} stopOpacity="0.0" />
          </linearGradient>
        </defs>

        {gridTicks.map((gt, idx) => (
          <g key={idx}>
            <line
              x1={padL}
              y1={gt.y}
              x2={W - padR}
              y2={gt.y}
              stroke="rgba(255,255,255,0.07)"
              strokeDasharray="4 4"
            />
            <text
              x={padL - 8}
              y={gt.y + 4}
              textAnchor="end"
              fill="#71717a"
              fontSize="11"
              fontWeight="700"
            >
              {gt.label}
            </text>
          </g>
        ))}

        {areaPath && <path d={areaPath} fill={`url(#forjaGrad_${metricKey})`} />}

        {points.length > 1 && (
          <path
            d={linePath}
            fill="none"
            stroke={color}
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        )}

        {points.map((pt, idx) => {
          const isSelected = idx === selectedIndex;
          const showLabel =
            sessions.length <= 6 ||
            idx === 0 ||
            idx === sessions.length - 1 ||
            idx === selectedIndex;

          return (
            <g key={idx} className="cursor-pointer" onClick={() => onSelectPoint(idx)}>
              <circle cx={pt.x} cy={pt.y} r="14" fill="transparent" />
              <circle
                cx={pt.x}
                cy={pt.y}
                r={isSelected ? 6 : 4}
                fill={isSelected ? '#ffffff' : color}
                stroke={color}
                strokeWidth={isSelected ? 3 : 2}
              />
              {showLabel && (
                <text
                  x={pt.x}
                  y={H - 8}
                  textAnchor="middle"
                  fill={isSelected ? '#f4f4f5' : '#71717a'}
                  fontSize="10"
                  fontWeight="700"
                >
                  {pt.label}
                </text>
              )}
            </g>
          );
        })}
      </svg>
    </div>
  );
}

export function ExerciseEvolutionModal({
  exerciseId,
  exerciseName,
  history,
  allExercises,
  prs,
  onClose
}) {
  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div className="forja-card rounded-t-3xl sm:rounded-3xl w-full max-w-lg max-h-[90vh] overflow-y-auto p-5 shadow-2xl space-y-4 animate-forja-slide">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-orange-500/15 border border-orange-500/35 flex items-center justify-center text-orange-400 shrink-0">
              <TrendingUp className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h3 className="text-base font-black text-white truncate">Evolução de Carga</h3>
              {exerciseName && <p className="text-xs text-zinc-400 truncate">{exerciseName}</p>}
            </div>
          </div>
          <button onClick={onClose} className="p-2 rounded-xl forja-surface text-zinc-400 hover:text-white shrink-0">
            <X className="w-5 h-5" />
          </button>
        </div>

        <ExerciseEvolutionView
          history={history}
          allExercises={allExercises}
          prs={prs}
          initialExerciseId={exerciseId}
        />
      </div>
    </div>
  );
}
