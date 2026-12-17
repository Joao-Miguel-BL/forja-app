import React, { useMemo, useState } from 'react';
import { BarChart3, Sliders } from 'lucide-react';
import { DEFAULT_TARGETS } from '../data/muscles';
import { calculateWeeklyMuscleVolume } from '../utils/helpers';

export function WeeklyVolumePanel({
  history = [],
  allExercises = [],
  muscleTargets = DEFAULT_TARGETS,
  goalsEnabled = true,
  onToggleGoalsEnabled,
  onOpenTargetsSettings
}) {
  const [onlyTrained, setOnlyTrained] = useState(false);

  const weekly = useMemo(
    () => calculateWeeklyMuscleVolume(history, allExercises),
    [history, allExercises]
  );

  const maxWeeklySets = useMemo(
    () => Math.max(12, ...weekly.byMuscle.map((m) => m.total)),
    [weekly.byMuscle]
  );

  const displayedMuscles = useMemo(() => {
    const base = onlyTrained ? weekly.byMuscle.filter((m) => m.total > 0) : weekly.byMuscle;
    return base;
  }, [weekly.byMuscle, onlyTrained]);

  return (
    <section className="forja-card rounded-3xl p-4 space-y-3.5">
      {/* Cabeçalho */}
      <div className="flex items-start justify-between gap-2 flex-wrap">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-orange-500/15 border border-orange-500/35 flex items-center justify-center text-orange-400 shrink-0">
            <BarChart3 className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-sm font-black text-white leading-tight">Volume Semanal por Músculo</h3>
            <p className="text-[11px] text-zinc-400 tabular-nums">
              {weekly.totalPhysicalSets} séries nesta semana • {weekly.workoutsCount} treino(s)
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          {onToggleGoalsEnabled && (
            <button
              type="button"
              onClick={onToggleGoalsEnabled}
              className={`px-2.5 py-1 rounded-xl text-[11px] font-black border transition ${
                goalsEnabled
                  ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300'
                  : 'forja-surface text-zinc-400 hover:text-white'
              }`}
              title="Ativar ou desativar metas semanais por músculo"
            >
              Metas: {goalsEnabled ? 'ON' : 'OFF'}
            </button>
          )}
          {onOpenTargetsSettings && (
            <button
              type="button"
              onClick={onOpenTargetsSettings}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl forja-surface hover:border-orange-500/45 text-[11px] font-bold text-zinc-200 transition"
            >
              <Sliders className="w-3 h-3 text-orange-400" />
              Editar Metas
            </button>
          )}
        </div>
      </div>

      {/* Legenda Composto vs Isolado + filtro */}
      <div className="flex items-center justify-between gap-2 flex-wrap pt-1 border-t border-white/[0.06]">
        <div className="flex items-center gap-3 text-[11px] font-semibold text-zinc-400">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-orange-500 inline-block" />
            Composto
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-cyan-400 inline-block" />
            Isolado
          </span>
          <span className="text-[10px] text-zinc-500">(apenas primários)</span>
        </div>

        <div className="flex gap-1 bg-[#070709] p-0.5 rounded-xl border border-white/[0.08]">
          <button
            type="button"
            onClick={() => setOnlyTrained(false)}
            className={`px-2.5 py-1 rounded-lg text-[10px] font-bold transition ${
              !onlyTrained ? 'bg-zinc-100 text-zinc-950' : 'text-zinc-400 hover:text-white'
            }`}
          >
            Todos (12)
          </button>
          <button
            type="button"
            onClick={() => setOnlyTrained(true)}
            className={`px-2.5 py-1 rounded-lg text-[10px] font-bold transition ${
              onlyTrained ? 'bg-zinc-100 text-zinc-950' : 'text-zinc-400 hover:text-white'
            }`}
          >
            Treinados
          </button>
        </div>
      </div>

      {/* Lista por músculo */}
      {displayedMuscles.length === 0 ? (
        <p className="text-center text-xs text-zinc-500 py-6">
          Nenhuma série registrada nesta semana ainda. Conclua séries para preencher o painel.
        </p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {displayedMuscles.map((m) => {
            const target = Number(muscleTargets?.[m.id]) || m.defaultTarget || 12;
            const denom = goalsEnabled ? Math.max(1, target) : Math.max(1, maxWeeklySets);
            const compPct = Math.min(100, Math.round((m.composto / denom) * 100));
            const isoPct = Math.min(100 - compPct, Math.round((m.isolado / denom) * 100));
            const hit = goalsEnabled && m.total >= target;

            return (
              <div
                key={m.id}
                className={`rounded-2xl p-3 border transition ${
                  hit
                    ? 'bg-emerald-950/20 border-emerald-500/40'
                    : 'bg-[#070709] border-white/[0.08]'
                }`}
              >
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <div className="flex items-center gap-1.5 min-w-0">
                    <span className="text-xs font-extrabold text-white truncate">{m.name}</span>
                    <span
                      className={`text-[9px] font-black px-1 py-0.5 rounded ${
                        m.size === 'grande'
                          ? 'bg-orange-500/15 text-orange-300'
                          : 'bg-zinc-800 text-zinc-400'
                      }`}
                    >
                      {m.size === 'grande' ? 'G' : 'P'}
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0 tabular-nums">
                    {hit && (
                      <span className="text-[9px] font-black px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300">
                        META!
                      </span>
                    )}
                    <span className="text-xs font-black text-white">
                      {m.total}
                      {goalsEnabled ? (
                        <span className="text-zinc-500 font-semibold"> / {target}s</span>
                      ) : (
                        <span className="text-zinc-500 font-semibold"> séries</span>
                      )}
                    </span>
                  </div>
                </div>

                {/* Barra empilhada Composto (laranja) + Isolado (ciano) */}
                <div className="h-2 bg-[#16181d] rounded-full overflow-hidden flex border border-white/[0.06]">
                  {compPct > 0 && (
                    <div
                      className="h-full bg-orange-500 transition-all duration-500"
                      style={{ width: `${compPct}%` }}
                    />
                  )}
                  {isoPct > 0 && (
                    <div
                      className="h-full bg-cyan-400 transition-all duration-500"
                      style={{ width: `${isoPct}%` }}
                    />
                  )}
                </div>

                <p className="text-[10px] text-zinc-500 mt-1.5 tabular-nums">
                  {m.composto} composto • {m.isolado} isolado
                </p>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
