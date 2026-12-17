import React, { useState } from 'react';
import {
  Activity,
  Award,
  Calendar,
  ChevronRight,
  Droplets,
  Flame,
  HeartPulse,
  Play,
  Sliders,
  Zap
} from 'lucide-react';
import { WEEKDAYS } from '../data/muscles';
import { calculateSplitMuscleSummary } from '../data/routines';
import { daysAgo, getTodayWeekdayId } from '../utils/helpers';
import { ForgeStreakCard } from './ForgeStreakCard';

export function DashboardView({
  levelInfo,
  xp,
  streakInfo,
  achievementsState,
  weeklyMuscleSummary,
  routine,
  allExercises = [],
  splitInsights,
  todayWater,
  todayCardio,
  onAdjustWater,
  onOpenCardio,
  onStartWorkout,
  onOpenFichaSettings,
  onOpenStreakSettings,
  onOpenConquistas,
  onOpenHeatMap
}) {
  const [customWaterOpen, setCustomWaterOpen] = useState(false);
  const [customWaterVal, setCustomWaterVal] = useState('250');

  const splits = routine?.splits || [];
  const scheduleMode = routine?.scheduleMode === 'weekdays' ? 'weekdays' : 'cycle';
  const todayWd = getTodayWeekdayId();
  const todayScheduledSplits = splits.filter((s) => (s.weekdays || []).includes(todayWd));
  const activeMusclesThisWeek = (weeklyMuscleSummary?.byMuscle || []).filter((m) => m.total > 0).length;

  return (
    <div className="space-y-4">
      {/* CARD COMPACTO DE OFENSIVA SEMANAL + CHAMA DA FORJA */}
      {streakInfo && (
        <ForgeStreakCard
          streakInfo={streakInfo}
          onOpenStreakSettings={onOpenStreakSettings}
        />
      )}

      {/* CARD DE PERFIL GAMIFICADO */}
      <section className="forja-card rounded-2xl p-4 sm:p-5 relative overflow-hidden">
        <div className="flex items-start justify-between gap-3">
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <span
                className={`text-xs font-extrabold px-2.5 py-0.5 rounded-full border ${levelInfo.rank.badgeBg} ${levelInfo.rank.color}`}
              >
                {levelInfo.rank.title}
              </span>
              <span className="text-xs text-zinc-400 font-semibold tabular-nums">
                {xp.toLocaleString('pt-BR')} XP
              </span>
            </div>
            <h1 className="text-2xl font-black text-white mt-1.5 tracking-tight tabular-nums">
              Nível {levelInfo.level}
            </h1>
          </div>

          <button
            type="button"
            onClick={onOpenConquistas}
            className="forja-surface hover:border-orange-500/45 rounded-2xl px-3.5 py-2 text-right transition"
          >
            <div className="flex items-center justify-end gap-1.5 text-orange-400 font-black text-sm tabular-nums">
              <Award className="w-4 h-4" />
              Nv. {achievementsState?.totalMasteryLevel ?? 0}
            </div>
            <p className="text-[10px] text-zinc-400 uppercase tracking-wider mt-0.5 font-bold tabular-nums">
              {achievementsState?.forgedCount ?? 0} marcos
            </p>
          </button>
        </div>

        {/* BARRA DE XP */}
        <div className="mt-4">
          <div className="flex justify-between text-xs text-zinc-400 mb-1.5">
            <span>Progresso para Nível {levelInfo.level + 1}</span>
            <span className="font-bold text-orange-400 tabular-nums">
              {levelInfo.currentLevelXp} / {levelInfo.nextLevelXp} XP
            </span>
          </div>
          <div className="h-2.5 bg-[#070709] rounded-full overflow-hidden border border-white/[0.08]">
            <div
              className="h-full bg-gradient-to-r from-orange-600 via-orange-500 to-amber-400 rounded-full transition-all duration-700 shadow-[0_0_12px_rgba(249,115,22,0.65)]"
              style={{ width: `${levelInfo.progressPct}%` }}
            />
          </div>
        </div>

        {/* CICLO OU AGENDA SEMANAL */}
        <div className="mt-4 pt-3.5 border-t border-white/[0.08] flex items-center justify-between gap-2 flex-wrap">
          {scheduleMode === 'cycle' ? (
            <>
              <span className="text-xs font-bold text-zinc-400">
                Ciclo Rotativo ({splits.length} {splits.length === 1 ? 'treino' : 'treinos'})
              </span>
              <div className="flex items-center gap-1.5 flex-wrap">
                {splits.map((s) => {
                  const done = splitInsights.cycleCompleted.has(s.id);
                  return (
                    <span
                      key={s.id}
                      title={s.name}
                      className={`px-2 py-0.5 rounded-lg text-[10px] font-extrabold border transition ${
                        done
                          ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300'
                          : 'bg-[#070709] border-white/[0.08] text-zinc-400'
                      }`}
                    >
                      {done ? '✓ ' : ''}
                      {s.code}
                    </span>
                  );
                })}
              </div>
            </>
          ) : (
            <div className="w-full space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-zinc-400 flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5 text-orange-400" />
                  Agenda da Semana
                </span>
                <span className="text-[11px] font-bold text-orange-400">
                  {todayScheduledSplits.length > 0
                    ? `Hoje: ${todayScheduledSplits.map((s) => `Treino ${s.code}`).join(' / ')}`
                    : 'Hoje: Descanso programado'}
                </span>
              </div>
              <div className="grid grid-cols-7 gap-1">
                {WEEKDAYS.map((wd) => {
                  const daySplits = splits.filter((s) => (s.weekdays || []).includes(wd.id));
                  const isToday = wd.id === todayWd;
                  return (
                    <div
                      key={wd.id}
                      className={`rounded-xl py-1.5 px-1 text-center border ${
                        isToday
                          ? 'bg-orange-500/15 border-orange-500/50 text-orange-300'
                          : 'bg-[#070709] border-white/[0.06] text-zinc-500'
                      }`}
                    >
                      <p className="text-[10px] font-bold">{wd.short}</p>
                      <p className="text-[11px] font-black text-white mt-0.5 truncate">
                        {daySplits.length > 0 ? daySplits.map((s) => s.code).join('+') : '—'}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* METAS DIÁRIAS: HIDRATAÇÃO + CARDIO */}
      <section className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
        {/* CARD HIDRATAÇÃO DIÁRIA */}
        <div
          className={`forja-card rounded-2xl p-4 relative overflow-hidden transition ${
            todayWater.hit ? 'border-emerald-500/50' : 'border-cyan-500/25'
          }`}
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-cyan-500/15 border border-cyan-500/30 flex items-center justify-center text-cyan-400">
                <Droplets className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-sm font-extrabold text-white leading-tight">Hidratação</h3>
                <p className="text-[11px] text-zinc-400">
                  {todayWater.streak > 0 ? (
                    <span className="inline-flex items-center gap-1 tabular-nums">
                      <Flame className="w-3 h-3 text-cyan-400" />
                      {todayWater.streak}d seguidos
                    </span>
                  ) : (
                    'Meta diária (+50 XP)'
                  )}
                </p>
              </div>
            </div>
            {todayWater.hit ? (
              <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/40">
                META BATIDA!
              </span>
            ) : (
              <span className="text-xs font-black text-cyan-400 tabular-nums">{todayWater.pct}%</span>
            )}
          </div>

          <div className="mt-3">
            <div className="flex justify-between items-baseline mb-1.5">
              <span className="text-2xl font-black text-white tabular-nums">
                {todayWater.ml.toLocaleString('pt-BR')}{' '}
                <span className="text-xs font-semibold text-zinc-400">ml</span>
              </span>
              <span className="text-xs font-semibold text-zinc-500 tabular-nums">
                / {todayWater.goal.toLocaleString('pt-BR')} ml
              </span>
            </div>
            <div className="h-2.5 bg-[#070709] rounded-full overflow-hidden border border-white/[0.08]">
              <div
                className={`h-full rounded-full transition-all duration-500 ${
                  todayWater.hit
                    ? 'bg-gradient-to-r from-cyan-400 to-emerald-400'
                    : 'bg-gradient-to-r from-sky-500 to-cyan-400'
                }`}
                style={{ width: `${todayWater.pct}%` }}
              />
            </div>
          </div>

          <div className="grid grid-cols-4 gap-1.5 mt-3">
            {[
              { ml: 200, label: '+200' },
              { ml: 350, label: '+350' },
              { ml: 500, label: '+500' }
            ].map((btn) => (
              <button
                key={btn.ml}
                onClick={() => onAdjustWater(btn.ml)}
                className="py-2.5 rounded-xl bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-500/30 text-cyan-300 text-xs font-extrabold tabular-nums transition active:scale-95"
              >
                {btn.label}
              </button>
            ))}
            <button
              onClick={() => setCustomWaterOpen((v) => !v)}
              className="py-2.5 rounded-xl forja-surface hover:bg-zinc-800 text-zinc-300 text-xs font-bold transition"
            >
              Outro
            </button>
          </div>

          {customWaterOpen && (
            <div className="flex items-center gap-1.5 mt-2">
              <input
                type="number"
                inputMode="numeric"
                value={customWaterVal}
                onChange={(e) => setCustomWaterVal(e.target.value)}
                className="w-full px-2.5 py-2 rounded-xl bg-[#070709] border border-white/10 text-xs font-bold text-white tabular-nums focus:outline-none focus:border-cyan-400"
                placeholder="ml"
              />
              <button
                onClick={() => {
                  const val = parseInt(customWaterVal, 10);
                  if (val > 0) onAdjustWater(val);
                  setCustomWaterOpen(false);
                }}
                className="px-3 py-2 rounded-xl bg-cyan-500 text-zinc-950 text-xs font-black shrink-0"
              >
                Add
              </button>
              <button
                onClick={() => onAdjustWater(-200)}
                className="px-2.5 py-2 rounded-xl bg-zinc-800 text-zinc-300 text-xs font-bold tabular-nums shrink-0"
                title="Desfazer 200 ml"
              >
                -200
              </button>
            </div>
          )}
        </div>

        {/* CARD CARDIO DIÁRIO */}
        <div
          className={`forja-card rounded-2xl p-4 relative overflow-hidden flex flex-col justify-between transition ${
            todayCardio.hit ? 'border-emerald-500/50' : 'border-rose-500/25'
          }`}
        >
          <div>
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-rose-500/15 border border-rose-500/30 flex items-center justify-center text-rose-400">
                  <HeartPulse className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-extrabold text-white leading-tight">Cardio Diário</h3>
                  <p className="text-[11px] text-zinc-400">3 XP/min + 40 XP meta</p>
                </div>
              </div>
              {todayCardio.hit ? (
                <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/40">
                  META BATIDA!
                </span>
              ) : (
                <span className="text-xs font-black text-rose-400 tabular-nums">{todayCardio.pct}%</span>
              )}
            </div>

            <div className="mt-3">
              <div className="flex justify-between items-baseline mb-1.5">
                <span className="text-2xl font-black text-white tabular-nums">
                  {todayCardio.mins} <span className="text-xs font-semibold text-zinc-400">min</span>
                </span>
                <span className="text-xs font-semibold text-zinc-500 tabular-nums">/ {todayCardio.goal} min</span>
              </div>
              <div className="h-2.5 bg-[#070709] rounded-full overflow-hidden border border-white/[0.08]">
                <div
                  className={`h-full rounded-full transition-all duration-500 ${
                    todayCardio.hit
                      ? 'bg-gradient-to-r from-rose-500 to-emerald-400'
                      : 'bg-gradient-to-r from-rose-500 to-orange-400'
                  }`}
                  style={{ width: `${todayCardio.pct}%` }}
                />
              </div>
            </div>
          </div>

          <button
            onClick={onOpenCardio}
            className="mt-3 w-full py-3 rounded-xl bg-gradient-to-r from-rose-500 to-orange-500 hover:from-rose-400 hover:to-orange-400 text-zinc-950 font-black text-xs flex items-center justify-center gap-1.5 transition active:scale-[0.98]"
          >
            <Activity className="w-4 h-4" />
            Registrar / Iniciar Cardio
          </button>
        </div>
      </section>

      {/* ATALHO COMPACTO PARA O MAPA DE CALOR MUSCULAR */}
      {onOpenHeatMap && (
        <button
          type="button"
          onClick={onOpenHeatMap}
          className="w-full forja-grid-plate hover:border-orange-500/45 rounded-2xl px-4 py-3 flex items-center justify-between gap-3 text-left transition"
        >
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-8 h-8 rounded-xl bg-orange-500/15 border border-orange-500/35 flex items-center justify-center text-orange-400 shrink-0">
              <Activity className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <p className="text-xs font-black text-white">Mapa de Calor Muscular da Semana</p>
              <p className="text-[11px] text-zinc-400 tabular-nums truncate">
                {activeMusclesThisWeek}/12 músculos ativados •{' '}
                {weeklyMuscleSummary?.totalPhysicalSets || 0} séries concluídas
              </p>
            </div>
          </div>
          <span className="inline-flex items-center gap-1 text-[11px] font-black text-orange-400 shrink-0">
            Ver mapa
            <ChevronRight className="w-3.5 h-3.5" />
          </span>
        </button>
      )}

      {/* CABEÇALHO MUSCULAÇÃO */}
      <div className="flex items-center justify-between pt-1">
        <div>
          <h2 className="text-lg font-black text-white">Sua Ficha de Treino</h2>
          <p className="text-xs text-zinc-400">
            {scheduleMode === 'weekdays'
              ? 'Agenda semanal ativa • Clique em qualquer treino para iniciar'
              : 'Ciclo rotativo • Foco em bater as metas de séries'}
          </p>
        </div>
        <button
          onClick={onOpenFichaSettings}
          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl forja-surface hover:border-orange-500/40 text-xs font-bold text-zinc-200 transition"
        >
          <Sliders className="w-3.5 h-3.5 text-orange-400" />
          Editar Ficha
        </button>
      </div>

      {/* CARDS DOS TREINOS DA FICHA */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
        {splits.map((split) => {
          const isTodayWeekday = scheduleMode === 'weekdays' && (split.weekdays || []).includes(todayWd);
          const isCycleSuggested = scheduleMode === 'cycle' && splitInsights.suggestedId === split.id;
          const isHighlighted = isTodayWeekday || isCycleSuggested;

          const last = splitInsights.lastBySplit[split.id];
          const days = last ? daysAgo(last.finishedAt) : null;
          const plannedExercises = split.exercises || [];
          const summary = calculateSplitMuscleSummary(plannedExercises, allExercises);
          const totalTargetSeries =
            summary.totalPhysicalSets > 0
              ? summary.totalPhysicalSets
              : (split.muscles || []).reduce((sum, m) => sum + (Number(m.target) || 0), 0);

          return (
            <div
              key={split.id}
              className={`forja-card rounded-3xl p-4 transition relative flex flex-col justify-between ${
                isHighlighted ? 'border-orange-500/60 forja-ember-glow' : 'hover:border-white/15'
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-2">
                  {isTodayWeekday ? (
                    <span className="inline-flex items-center gap-1 text-[11px] font-black px-2.5 py-0.5 rounded-full bg-orange-500/15 text-orange-400 border border-orange-500/35">
                      <Zap className="w-3 h-3 fill-orange-400" />
                      Treino de Hoje
                    </span>
                  ) : isCycleSuggested ? (
                    <span className="inline-flex items-center gap-1 text-[11px] font-black px-2.5 py-0.5 rounded-full bg-orange-500/15 text-orange-400 border border-orange-500/35">
                      <Zap className="w-3 h-3 fill-orange-400" />
                      Sugestão de Hoje
                    </span>
                  ) : (
                    <span className="text-[11px] font-extrabold text-zinc-400">Treino {split.code}</span>
                  )}

                  <span className="text-[11px] text-zinc-400 font-medium">
                    {days === null
                      ? 'Nunca feito'
                      : days === 0
                        ? 'Feito hoje'
                        : days === 1
                          ? 'Há 1 dia'
                          : `Há ${days} dias`}
                  </span>
                </div>

                <div className="flex items-baseline justify-between gap-2">
                  <h3 className="text-lg font-black text-white leading-snug">{split.name}</h3>
                  {(plannedExercises.length > 0 || totalTargetSeries > 0) && (
                    <span className="text-[11px] font-bold text-zinc-500 tabular-nums shrink-0">
                      {plannedExercises.length > 0 ? `${plannedExercises.length} ex. • ` : ''}
                      {totalTargetSeries} séries
                    </span>
                  )}
                </div>

                {scheduleMode === 'weekdays' && split.weekdays?.length > 0 && (
                  <div className="flex flex-wrap gap-1 mt-1.5">
                    {split.weekdays.map((wdId) => {
                      const wd = WEEKDAYS.find((w) => w.id === wdId);
                      if (!wd) return null;
                      return (
                        <span
                          key={wdId}
                          className={`text-[10px] font-bold px-2 py-0.5 rounded-md ${
                            wdId === todayWd
                              ? 'bg-orange-500/20 text-orange-300 border border-orange-500/40'
                              : 'bg-[#070709] text-zinc-400 border border-white/[0.06]'
                          }`}
                        >
                          {wd.short}
                        </span>
                      );
                    })}
                  </div>
                )}

                <div className="flex flex-wrap gap-1.5 mt-3">
                  {summary.musclesList.length === 0 ? (
                    <span className="text-xs text-zinc-500 italic">Nenhum exercício planejado (treino livre)</span>
                  ) : (
                    summary.musclesList.map((m) => (
                      <span
                        key={m.id}
                        className="text-xs font-semibold px-2.5 py-1 rounded-xl forja-surface text-zinc-200 tabular-nums"
                      >
                        {m.name}:{' '}
                        <span className="text-orange-400 font-bold">{m.sets}s</span>
                      </span>
                    ))
                  )}
                </div>

                {plannedExercises.length > 0 && (
                  <p className="text-[11px] text-zinc-400 mt-2.5 line-clamp-2 leading-relaxed">
                    {plannedExercises
                      .slice(0, 3)
                      .map((ex) => ex.name)
                      .join(' • ')}
                    {plannedExercises.length > 3 ? ` +${plannedExercises.length - 3}` : ''}
                  </p>
                )}
              </div>

              <button
                onClick={() => onStartWorkout(split.id)}
                className={`mt-4 w-full py-3.5 rounded-2xl font-black text-sm flex items-center justify-center gap-2 transition active:scale-[0.98] ${
                  isHighlighted
                    ? 'forja-ember-btn text-zinc-950'
                    : 'forja-surface hover:bg-zinc-800 text-white'
                }`}
              >
                <Play className="w-4 h-4 fill-current" />
                Iniciar Treino
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
