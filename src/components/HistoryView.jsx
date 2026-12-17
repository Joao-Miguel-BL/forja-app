import React, { useMemo, useState } from 'react';
import {
  Calendar,
  ChevronDown,
  ChevronUp,
  Droplets,
  History,
  LineChart,
  RefreshCw,
  Share2,
  StickyNote,
  Trash2
} from 'lucide-react';
import { MUSCLE_LABELS } from '../data/muscles';
import { formatDateBR, formatDuration, getDateKeyFromIso } from '../utils/helpers';
import { BodyMetricsPanel } from './BodyMetricsPanel';
import { ExerciseEvolutionView } from './ExerciseEvolutionView';
import { MonthlyReportPanel } from './MonthlyReportPanel';
import { MuscleHeatMap } from './MuscleHeatMap';
import { WeeklyVolumePanel } from './WeeklyVolumePanel';

const EVOLUTION_SUBTABS = [
  { id: 'musculos', label: 'Músculos' },
  { id: 'cargas', label: 'Cargas' },
  { id: 'corpo', label: 'Corpo' },
  { id: 'mensal', label: 'Mensal' }
];

export function HistoryView({
  history,
  cardioHistory,
  waterLogs,
  bodyLogs = [],
  allExercises,
  prs,
  exerciseNotes,
  muscleTargets,
  profile,
  levelInfo,
  weeklyVolumeGoalsEnabled = true,
  section: controlledSection,
  onSectionChange,
  evolutionTab: controlledEvoTab,
  onEvolutionTabChange,
  onSaveBodyLog,
  onDeleteBodyLog,
  onToggleWeeklyGoals,
  onOpenWeeklyTargetsSettings,
  onRepeat,
  onShareWorkout,
  onDeleteWorkout,
  onDeleteCardio
}) {
  const [internalSection, setInternalSection] = useState('registros'); // 'registros' | 'evolucao'
  const section = controlledSection || internalSection;
  const setSection = (val) => {
    setInternalSection(val);
    onSectionChange?.(val);
  };
  const [internalEvoTab, setInternalEvoTab] = useState('musculos');
  const evolutionTab = controlledEvoTab || internalEvoTab;
  const setEvolutionTab = (val) => {
    setInternalEvoTab(val);
    onEvolutionTabChange?.(val);
  };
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
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h2 className="text-xl font-black text-white">Histórico & Evolução</h2>
          <p className="text-xs text-zinc-400 flex items-center gap-1.5 mt-0.5">
            <Droplets className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
            <span>
              Meta de água batida em{' '}
              <span className="text-cyan-400 font-bold tabular-nums">{waterDaysHitCount}</span> dia(s)
            </span>
          </p>
        </div>

        {/* Alternador Registros / Evolução */}
        <div className="flex gap-1 forja-card p-1 rounded-2xl">
          <button
            onClick={() => setSection('registros')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition ${
              section === 'registros' ? 'bg-orange-500 text-zinc-950' : 'text-zinc-400 hover:text-white'
            }`}
          >
            <History className="w-3.5 h-3.5" />
            Registros
          </button>
          <button
            onClick={() => setSection('evolucao')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition ${
              section === 'evolucao' ? 'bg-orange-500 text-zinc-950' : 'text-zinc-400 hover:text-white'
            }`}
          >
            <LineChart className="w-3.5 h-3.5" />
            Evolução
          </button>
        </div>
      </div>

      {section === 'evolucao' ? (
        <div className="space-y-4">
          <div className="border-b border-white/[0.08] flex items-center gap-5 overflow-x-auto">
            {EVOLUTION_SUBTABS.map((st) => {
              const active = evolutionTab === st.id;
              return (
                <button
                  key={st.id}
                  type="button"
                  onClick={() => setEvolutionTab(st.id)}
                  className={`pb-2.5 text-xs font-black uppercase tracking-wider whitespace-nowrap border-b-2 transition ${
                    active
                      ? 'border-orange-500 text-white'
                      : 'border-transparent text-zinc-500 hover:text-zinc-300'
                  }`}
                >
                  {st.label}
                </button>
              );
            })}
          </div>

          {evolutionTab === 'musculos' && (
            <div className="space-y-4">
              <MuscleHeatMap
                history={history}
                allExercises={allExercises}
                muscleTargets={muscleTargets}
                goalsEnabled={weeklyVolumeGoalsEnabled}
              />
              <WeeklyVolumePanel
                history={history}
                allExercises={allExercises}
                muscleTargets={muscleTargets}
                goalsEnabled={weeklyVolumeGoalsEnabled}
                onToggleGoalsEnabled={onToggleWeeklyGoals}
                onOpenTargetsSettings={onOpenWeeklyTargetsSettings}
              />
            </div>
          )}

          {evolutionTab === 'cargas' && (
            <ExerciseEvolutionView history={history} allExercises={allExercises} prs={prs} />
          )}

          {evolutionTab === 'corpo' && (
            <BodyMetricsPanel
              bodyLogs={bodyLogs}
              currentProfileWeight={profile?.weightKg || 80}
              onSaveBodyLog={onSaveBodyLog}
              onDeleteBodyLog={onDeleteBodyLog}
            />
          )}

          {evolutionTab === 'mensal' && (
            <MonthlyReportPanel
              history={history}
              cardioHistory={cardioHistory}
              waterLogs={waterLogs}
              prs={prs}
              allExercises={allExercises}
              levelInfo={levelInfo}
            />
          )}
        </div>
      ) : (
        <>
          <div className="flex gap-1 forja-card p-1 rounded-2xl w-fit">
            {[
              { id: 'todos', label: 'Todos' },
              { id: 'musculacao', label: 'Musculação' },
              { id: 'cardio', label: 'Cardio' }
            ].map((f) => (
              <button
                key={f.id}
                onClick={() => setFilter(f.id)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition ${
                  filter === f.id ? 'bg-zinc-100 text-zinc-950' : 'text-zinc-400 hover:text-white'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>

          {combined.length === 0 ? (
            <div className="forja-card rounded-3xl p-10 text-center">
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
                      className="forja-card border-rose-500/25 rounded-3xl p-4 flex items-start justify-between gap-3"
                    >
                      <div>
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded-full bg-rose-500/15 text-rose-400 border border-rose-500/30">
                            Cardio
                          </span>
                          <h3 className="font-extrabold text-sm text-white">{item.modalityName}</h3>
                          {waterHit && (
                            <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-cyan-500/15 text-cyan-300 border border-cyan-500/30">
                              <Droplets className="w-3 h-3 text-cyan-400" />
                              Água OK
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-zinc-400 mt-1 flex items-center gap-1.5">
                          <Calendar className="w-3 h-3" />
                          {formatDateBR(item.finishedAt)}
                        </p>
                        <div className="flex flex-wrap gap-2 mt-2.5 tabular-nums">
                          <span className="text-xs font-bold px-2.5 py-1 rounded-xl forja-surface text-rose-300">
                            {item.durationMin} min
                          </span>
                          <span className="text-xs font-semibold px-2.5 py-1 rounded-xl forja-surface text-zinc-300 capitalize">
                            {item.intensity}
                          </span>
                          {item.distanceKm && (
                            <span className="text-xs font-semibold px-2.5 py-1 rounded-xl forja-surface text-zinc-300">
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
                        className="p-2 rounded-xl text-zinc-500 hover:text-rose-400 hover:bg-rose-500/10 transition"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  );
                }

                const isOpen = expandedId === item.id;
                return (
                  <div key={item.id} className="forja-card rounded-3xl overflow-hidden">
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
                          {item.totalSets === 0 && (
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-orange-500/15 text-orange-300 border border-orange-500/30">
                              Modo Cronômetro
                            </span>
                          )}
                          {waterHit && (
                            <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-cyan-500/15 text-cyan-300 border border-cyan-500/30">
                              <Droplets className="w-3 h-3 text-cyan-400" />
                              Água OK
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-zinc-400 mt-0.5 flex items-center gap-1.5">
                          <Calendar className="w-3 h-3" />
                          {formatDateBR(item.finishedAt)} • {formatDuration(item.durationSec || 0)}
                        </p>
                        <div className="flex flex-wrap gap-2 mt-2.5 tabular-nums">
                          <span className="text-xs font-bold px-2.5 py-1 rounded-xl forja-surface text-zinc-200">
                            {(item.totalVolume || 0).toLocaleString('pt-BR')} kg
                          </span>
                          <span className="text-xs font-bold px-2.5 py-1 rounded-xl forja-surface text-orange-400">
                            {item.totalSets} séries
                          </span>
                          <span className="text-xs font-bold px-2.5 py-1 rounded-xl bg-amber-500/10 border border-amber-500/25 text-amber-400">
                            +{item.xpGained} XP
                          </span>
                        </div>
                      </div>
                      <div className="text-zinc-500 pt-1">
                        {isOpen ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
                      </div>
                    </button>

                    {isOpen && (
                      <div className="px-4 pb-4 pt-2 border-t border-white/[0.08] space-y-3">
                        <div className="flex flex-wrap gap-2">
                          {Object.entries(item.muscleSets || {}).map(([m, count]) => (
                            <span
                              key={m}
                              className="text-[11px] font-bold px-2.5 py-1 rounded-lg forja-surface text-orange-300 tabular-nums"
                            >
                              {MUSCLE_LABELS[m] || m}: {count} séries
                            </span>
                          ))}
                        </div>

                        <div className="space-y-2">
                          {(item.exercises || []).map((ex) => {
                            const note = exerciseNotes?.[ex.exerciseId];
                            return (
                              <div key={ex.uid} className="forja-surface rounded-2xl p-3">
                                <p className="text-sm font-bold text-white">{ex.name}</p>
                                {note && (
                                  <p className="text-[11px] text-amber-300/80 flex items-center gap-1 mt-0.5">
                                    <StickyNote className="w-3 h-3 shrink-0" />
                                    {note}
                                  </p>
                                )}
                                <div className="flex flex-wrap gap-1.5 mt-1.5 tabular-nums">
                                  {(ex.sets || [])
                                    .filter((s) => s.completed)
                                    .map((s, idx) => (
                                      <span
                                        key={s.id || idx}
                                        className="text-[11px] px-2 py-0.5 rounded-lg bg-[#070709] border border-white/[0.08] text-zinc-300"
                                      >
                                        {s.weight || 0}kg × {s.reps || 0}
                                      </span>
                                    ))}
                                </div>
                              </div>
                            );
                          })}
                        </div>

                        <div className="grid grid-cols-3 gap-2 pt-1">
                          <button
                            onClick={() => onShareWorkout(item)}
                            className="py-2.5 px-2 rounded-xl forja-ember-btn text-zinc-950 text-xs font-black flex items-center justify-center gap-1.5 transition"
                          >
                            <Share2 className="w-3.5 h-3.5" />
                            Card
                          </button>
                          <button
                            onClick={() => onRepeat(item)}
                            className="py-2.5 px-2 rounded-xl bg-orange-500/15 hover:bg-orange-500/25 border border-orange-500/30 text-orange-400 text-xs font-bold flex items-center justify-center gap-1.5 transition"
                          >
                            <RefreshCw className="w-3.5 h-3.5" />
                            Repetir
                          </button>
                          <button
                            onClick={() => onDeleteWorkout(item.id)}
                            className="py-2.5 px-2 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/25 text-rose-400 text-xs font-bold flex items-center justify-center gap-1.5 transition"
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
        </>
      )}
    </div>
  );
}
