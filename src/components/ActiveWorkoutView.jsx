import React, { useMemo, useState } from 'react';
import {
  ArrowLeftRight,
  BookmarkCheck,
  Check,
  CheckCheck,
  Clock,
  Crown,
  Dumbbell,
  Edit3,
  HelpCircle,
  Plus,
  StickyNote,
  Sun,
  Trash2,
  TrendingUp,
  Vibrate,
  Volume2,
  VolumeX,
  X
} from 'lucide-react';
import { getExerciseMeta } from '../data/exercises';
import { MUSCLE_LABELS, isLargeMuscle } from '../data/muscles';
import {
  evaluateProgressionAlert,
  formatDuration,
  parseDefaultRepFromRange
} from '../utils/helpers';

export function ActiveWorkoutView({
  workout,
  activeSplit,
  allExercises = [],
  history = [],
  elapsedSeconds,
  prs,
  lastExerciseLog,
  exerciseNotes,
  profile,
  keepScreenAwake = true,
  wakeLockActive = false,
  vibrateOnRestEnd = true,
  soundEnabled = true,
  onToggleKeepAwake,
  onToggleVibrate,
  onToggleSound,
  hasSessionRoutineDiff = false,
  onSaveChangesToRoutine,
  onOpenPicker,
  onReplaceExercise,
  onCompleteExercise,
  onAddSet,
  onUpdateSet,
  onToggleSet,
  onRemoveSet,
  onRemoveExercise,
  onSaveExerciseNote,
  onOpenEvolution,
  onOpenGuide,
  onFinish,
  onCancel
}) {
  const [editingNoteExId, setEditingNoteExId] = useState(null);
  const [noteDraft, setNoteDraft] = useState('');

  const restLargeSec = profile?.restLargeSec ?? 120;
  const restSmallSec = profile?.restSmallSec ?? 60;

  const sessionTotals = useMemo(() => {
    const exercises = workout.exercises || [];
    const totalSets = exercises.reduce((sum, ex) => sum + (ex.sets?.length || 0), 0);
    const doneSets = exercises.reduce(
      (sum, ex) => sum + (ex.sets || []).filter((s) => s.completed).length,
      0
    );
    const doneExercises = exercises.filter(
      (ex) => (ex.sets?.length || 0) > 0 && ex.sets.every((s) => s.completed)
    ).length;
    return { totalSets, doneSets, totalExercises: exercises.length, doneExercises };
  }, [workout.exercises]);

  const muscleProgress = useMemo(() => {
    const map = new Map();

    // Soma planejado e feito por cada músculo PRIMÁRIO dos exercícios na sessão
    (workout.exercises || []).forEach((ex) => {
      const meta = getExerciseMeta(ex, allExercises);
      const exTotalSets = ex.sets?.length || 0;
      const exDoneSets = (ex.sets || []).filter((s) => s.completed).length;

      meta.primarios.forEach((mId) => {
        const entry = map.get(mId) || {
          id: mId,
          name: MUSCLE_LABELS[mId] || mId,
          target: 0,
          done: 0
        };
        entry.target += exTotalSets;
        entry.done += exDoneSets;
        map.set(mId, entry);
      });
    });

    // Se ainda não houver exercícios, exibe resumo da ficha se disponível
    if (map.size === 0 && activeSplit?.muscles?.length) {
      activeSplit.muscles.forEach((m) => {
        map.set(m.id, {
          id: m.id,
          name: MUSCLE_LABELS[m.id] || m.id,
          target: Number(m.target) || 0,
          done: 0
        });
      });
    }

    return [...map.values()].map((m) => {
      const denom = Math.max(1, m.target);
      const pct = Math.min(100, Math.round((m.done / denom) * 100));
      return { ...m, pct, hit: m.target > 0 && m.done >= m.target };
    });
  }, [workout.exercises, activeSplit, allExercises]);

  const startEditingNote = (exerciseId) => {
    setEditingNoteExId(exerciseId);
    setNoteDraft(exerciseNotes[exerciseId] || '');
  };

  const commitNote = (exerciseId) => {
    onSaveExerciseNote(exerciseId, noteDraft);
    setEditingNoteExId(null);
  };

  return (
    <div className="space-y-4 pb-28">
      {/* CABEÇALHO FIXO COM BARRAS DE PROGRESSO */}
      <div className="sticky top-14 z-20 -mx-4 px-4 py-3 bg-[#070709]/95 backdrop-blur-xl border-b border-white/[0.08] shadow-lg">
        <div className="flex items-center justify-between gap-2 mb-2.5">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-orange-500 animate-pulse shrink-0" />
              <h2 className="font-black text-base text-white truncate">{workout.splitName}</h2>
            </div>
            <p className="text-xs text-zinc-400 flex items-center gap-2 mt-0.5 tabular-nums font-semibold">
              <span className="inline-flex items-center gap-1">
                <Clock className="w-3 h-3 text-orange-400" />
                {formatDuration(elapsedSeconds)}
              </span>
              {sessionTotals.totalExercises > 0 && (
                <span className="text-zinc-500">
                  • {sessionTotals.doneSets}/{sessionTotals.totalSets} séries ({sessionTotals.doneExercises}/
                  {sessionTotals.totalExercises} ex.)
                </span>
              )}
            </p>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            {/* Controles rápidos Modo Foco */}
            {onToggleKeepAwake && (
              <button
                type="button"
                onClick={onToggleKeepAwake}
                title={
                  keepScreenAwake
                    ? wakeLockActive
                      ? 'Tela acesa ativa'
                      : 'Manter tela acesa: ON'
                    : 'Manter tela acesa: OFF'
                }
                className={`p-2 rounded-xl border transition ${
                  keepScreenAwake
                    ? 'bg-orange-500/15 border-orange-500/40 text-orange-400'
                    : 'forja-surface text-zinc-500 hover:text-zinc-300'
                }`}
              >
                <Sun className="w-3.5 h-3.5" />
              </button>
            )}
            {onToggleVibrate && (
              <button
                type="button"
                onClick={onToggleVibrate}
                title={vibrateOnRestEnd ? 'Vibrar ao fim do descanso: ON' : 'Vibração: OFF'}
                className={`p-2 rounded-xl border transition ${
                  vibrateOnRestEnd
                    ? 'bg-orange-500/15 border-orange-500/40 text-orange-400'
                    : 'forja-surface text-zinc-500 hover:text-zinc-300'
                }`}
              >
                <Vibrate className="w-3.5 h-3.5" />
              </button>
            )}
            {onToggleSound && (
              <button
                type="button"
                onClick={onToggleSound}
                title={soundEnabled ? 'Bipe ao fim do descanso: ON' : 'Som: OFF'}
                className={`p-2 rounded-xl border transition ${
                  soundEnabled
                    ? 'bg-cyan-500/15 border-cyan-500/40 text-cyan-300'
                    : 'forja-surface text-zinc-500 hover:text-zinc-300'
                }`}
              >
                {soundEnabled ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
              </button>
            )}
            <button
              type="button"
              onClick={onCancel}
              className="px-3 py-2 rounded-xl forja-surface hover:bg-zinc-800 text-xs font-bold text-zinc-400"
            >
              Cancelar
            </button>
            <button
              type="button"
              onClick={onFinish}
              className="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-zinc-950 text-xs font-black shadow-md shadow-emerald-500/20"
            >
              Finalizar
            </button>
          </div>
        </div>

        {muscleProgress.length > 0 && (
          <div className={`grid gap-2 ${muscleProgress.length > 1 ? 'grid-cols-2' : 'grid-cols-1'}`}>
            {muscleProgress.map((mp) => (
              <div
                key={mp.id}
                className={`rounded-2xl p-2.5 border transition ${
                  mp.hit
                    ? 'bg-emerald-950/35 border-emerald-500/50 shadow-sm shadow-emerald-500/15'
                    : 'forja-card'
                }`}
              >
                <div className="flex items-center justify-between text-xs mb-1">
                  <span className="font-bold text-zinc-200 truncate">{mp.name}</span>
                  {mp.hit ? (
                    <span className="text-[10px] font-black text-emerald-400 tracking-wide shrink-0">
                      CONCLUÍDO!
                    </span>
                  ) : (
                    <span className="font-bold text-zinc-400 tabular-nums shrink-0">
                      {mp.done}/{mp.target}
                    </span>
                  )}
                </div>
                <div className="h-2 bg-[#070709] rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${
                      mp.hit ? 'bg-emerald-400' : 'bg-gradient-to-r from-orange-600 to-orange-400'
                    }`}
                    style={{ width: `${mp.pct}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        )}

        {hasSessionRoutineDiff && activeSplit && onSaveChangesToRoutine && (
          <div className="mt-2.5 px-3 py-2 rounded-xl bg-orange-950/35 border border-orange-500/35 flex items-center justify-between gap-2">
            <span className="text-[11px] text-orange-200 font-semibold">
              Alterações feitas apenas nesta sessão.
            </span>
            <button
              type="button"
              onClick={onSaveChangesToRoutine}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-orange-500 hover:bg-orange-400 text-zinc-950 text-[11px] font-black shrink-0 transition"
            >
              <BookmarkCheck className="w-3.5 h-3.5" />
              Salvar mudança na ficha
            </button>
          </div>
        )}
      </div>

      {/* EXERCÍCIOS */}
      {workout.exercises.length === 0 ? (
        <div className="forja-card border-dashed rounded-3xl p-8 text-center">
          <Dumbbell className="w-10 h-10 text-zinc-600 mx-auto mb-3" />
          <h3 className="text-base font-bold text-zinc-200">Nenhum exercício adicionado ainda</h3>
          <p className="text-xs text-zinc-500 mt-1 max-w-xs mx-auto">
            Escolha exercícios dos seus 12 grupos musculares ou acompanhe o cronômetro geral acima.
          </p>
          <button
            type="button"
            onClick={onOpenPicker}
            className="mt-5 inline-flex items-center gap-2 px-5 py-3.5 rounded-2xl forja-ember-btn text-zinc-950 font-black text-sm transition"
          >
            <Plus className="w-4 h-4 stroke-[3]" />
            Adicionar Primeiro Exercício
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {workout.exercises.map((ex) => {
            const meta = getExerciseMeta(ex, allExercises);
            const firstPrimary = meta.primarios[0];
            const isLarge = isLargeMuscle(firstPrimary);
            const restHint = isLarge ? restLargeSec : restSmallSec;
            const pr = prs[ex.exerciseId];
            const last = lastExerciseLog[ex.exerciseId];
            const doneCount = ex.sets.filter((s) => s.completed).length;
            const allDone = ex.sets.length > 0 && doneCount === ex.sets.length;
            const savedNote = exerciseNotes[ex.exerciseId] || '';
            const isEditingNote = editingNoteExId === ex.exerciseId;
            const repFallback =
              last?.reps ? String(last.reps) : parseDefaultRepFromRange(ex.repRange) || '10';
            const weightFallback = last?.weight ? String(last.weight) : '0';
            const progressionAlert = evaluateProgressionAlert(ex, history);

            return (
              <div
                key={ex.uid}
                className={`forja-card rounded-2xl p-4 transition ${
                  allDone ? 'border-emerald-500/45' : ''
                }`}
              >
                <div className="flex items-start justify-between gap-2 mb-2.5">
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      {meta.primarios.map((pId) => (
                        <span
                          key={pId}
                          className="text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-md forja-surface text-orange-400"
                        >
                          {MUSCLE_LABELS[pId] || pId}
                        </span>
                      ))}
                      <span
                        className={`text-[9px] font-black uppercase px-1.5 py-0.5 rounded-md border ${
                          meta.tipo === 'composto'
                            ? 'bg-orange-500/10 border-orange-500/30 text-orange-300'
                            : 'bg-cyan-500/10 border-cyan-500/30 text-cyan-300'
                        }`}
                      >
                        {meta.tipo === 'composto' ? 'Composto' : 'Isolado'}
                      </span>
                      {ex.repRange && (
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-white/[0.04] text-zinc-300 tabular-nums">
                          Alvo: {ex.repRange} reps
                        </span>
                      )}
                      <span className="text-[10px] font-bold text-zinc-500 tabular-nums">
                        {doneCount}/{ex.sets.length} séries • Desc. {restHint}s
                      </span>
                    </div>

                    <h3 className="text-base font-black text-white mt-1.5 leading-snug">{ex.name}</h3>

                    {progressionAlert?.ready && (
                      <div className="mt-1.5 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-amber-500/15 border border-amber-400/45 text-amber-300 text-[11px] font-bold tabular-nums">
                        <TrendingUp className="w-3 h-3 text-amber-400 shrink-0" />
                        <span>
                          Pronto para subir carga ({progressionAlert.incrementLabel})
                        </span>
                      </div>
                    )}

                    {meta.secundarios.length > 0 && (
                      <p className="text-[11px] text-zinc-500 mt-0.5">
                        Auxiliares:{' '}
                        {meta.secundarios.map((sId) => MUSCLE_LABELS[sId] || sId).join(', ')}
                      </p>
                    )}

                    {(pr || last) && (
                      <div className="flex flex-wrap items-center gap-3 mt-1 text-[11px] tabular-nums">
                        {pr && (
                          <span className="text-amber-400 font-bold flex items-center gap-1">
                            <Crown className="w-3 h-3" />
                            PR: {pr.weight}kg × {pr.reps}
                          </span>
                        )}
                        {last && (
                          <span className="text-zinc-400 font-medium">
                            Último: {last.weight > 0 ? `${last.weight}kg` : 'Peso corporal'} × {last.reps}
                          </span>
                        )}
                      </div>
                    )}
                  </div>

                  <div className="flex items-center gap-1 shrink-0">
                    {onOpenGuide && (
                      <button
                        type="button"
                        onClick={() => onOpenGuide(ex)}
                        className="p-2 rounded-xl forja-surface text-zinc-400 hover:text-orange-400 transition"
                        title="Guia visual de execução"
                      >
                        <HelpCircle className="w-4 h-4" />
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => onOpenEvolution(ex.exerciseId, ex.name)}
                      className="p-2 rounded-xl forja-surface text-zinc-400 hover:text-orange-400 transition"
                      title="Ver evolução de carga"
                    >
                      <TrendingUp className="w-4 h-4" />
                    </button>
                    {onReplaceExercise && (
                      <button
                        type="button"
                        onClick={() => onReplaceExercise(ex.uid, firstPrimary)}
                        className="p-2 rounded-xl forja-surface text-zinc-400 hover:text-orange-400 transition"
                        title="Substituir exercício nesta sessão"
                      >
                        <ArrowLeftRight className="w-4 h-4" />
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => onRemoveExercise(ex.uid)}
                      className="p-2 rounded-xl text-zinc-500 hover:text-rose-400 hover:bg-rose-500/10 transition"
                      title="Remover exercício"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* BOTÃO RÁPIDO 1 TOQUE: CONCLUIR EXERCÍCIO */}
                {onCompleteExercise && (
                  <button
                    type="button"
                    onClick={() => onCompleteExercise(ex.uid)}
                    className={`mb-3 w-full py-2.5 px-3 rounded-xl text-xs font-black flex items-center justify-center gap-1.5 border transition active:scale-[0.99] ${
                      allDone
                        ? 'bg-emerald-500/20 border-emerald-500/45 text-emerald-300'
                        : 'bg-orange-500/12 hover:bg-orange-500/20 border-orange-500/35 text-orange-300'
                    }`}
                  >
                    <CheckCheck className="w-4 h-4" />
                    {allDone ? 'Exercício concluído ✓ (toque para desfazer)' : 'Concluir exercício (1 toque)'}
                  </button>
                )}

                {/* OBSERVAÇÃO RÁPIDA POR EXERCÍCIO (BLOCO 8) */}
                <div className="mb-3">
                  {isEditingNote ? (
                    <div className="flex items-center gap-1.5">
                      <input
                        type="text"
                        autoFocus
                        value={noteDraft}
                        onChange={(e) => setNoteDraft(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') commitNote(ex.exerciseId);
                          if (e.key === 'Escape') setEditingNoteExId(null);
                        }}
                        placeholder="Ex: Banco no furo 3, pegada pronada, drop na última..."
                        className="flex-1 px-3 py-2 rounded-xl bg-[#070709] border border-orange-500/50 text-xs text-zinc-100 placeholder:text-zinc-500 focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => commitNote(ex.exerciseId)}
                        className="px-3 py-2 rounded-xl bg-orange-500 text-zinc-950 text-xs font-black shrink-0"
                      >
                        Salvar
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingNoteExId(null)}
                        className="p-2 rounded-xl forja-surface text-zinc-400 hover:text-white shrink-0"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ) : savedNote ? (
                    <button
                      type="button"
                      onClick={() => startEditingNote(ex.exerciseId)}
                      className="w-full px-3 py-2 rounded-xl bg-amber-950/25 border border-amber-500/25 text-left flex items-center justify-between gap-2 group hover:border-amber-500/50 transition"
                    >
                      <span className="flex items-center gap-2 text-xs text-amber-200/90 min-w-0">
                        <StickyNote className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                        <span className="truncate">{savedNote}</span>
                      </span>
                      <Edit3 className="w-3 h-3 text-amber-400/70 group-hover:text-amber-300 shrink-0" />
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => startEditingNote(ex.exerciseId)}
                      className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-zinc-500 hover:text-zinc-300 transition"
                    >
                      <StickyNote className="w-3 h-3" />
                      Adicionar observação rápida (banco, pegada, ajuste...)
                    </button>
                  )}
                </div>

                {/* CABEÇALHO SÉRIES */}
                <div className="grid grid-cols-12 gap-2 text-[11px] font-bold text-zinc-500 px-1 mb-1.5">
                  <div className="col-span-2 text-center">Série</div>
                  <div className="col-span-4 text-center">Carga (kg)</div>
                  <div className="col-span-3 text-center">Reps</div>
                  <div className="col-span-3 text-center">Feito</div>
                </div>

                <div className="space-y-2">
                  {ex.sets.map((s, idx) => (
                    <div
                      key={s.id}
                      className={`grid grid-cols-12 gap-2 items-center p-1.5 rounded-xl border transition ${
                        s.completed
                          ? 'bg-emerald-950/45 border-emerald-500/60 animate-forja-pop'
                          : 'bg-[#161920] border-white/[0.08]'
                      }`}
                    >
                      <div className="col-span-2 flex items-center justify-center gap-1">
                        <span className="text-xs font-extrabold text-zinc-400 tabular-nums">{idx + 1}</span>
                        {ex.sets.length > 1 && (
                          <button
                            type="button"
                            onClick={() => onRemoveSet(ex.uid, s.id)}
                            className="text-zinc-600 hover:text-rose-400 p-0.5"
                          >
                            <X className="w-3 h-3" />
                          </button>
                        )}
                      </div>

                      <div className="col-span-4">
                        <input
                          type="number"
                          inputMode="decimal"
                          placeholder={weightFallback}
                          value={s.weight}
                          onChange={(e) => onUpdateSet(ex.uid, s.id, 'weight', e.target.value)}
                          className="w-full h-12 rounded-xl bg-[#070709] border border-white/10 focus:border-orange-500 focus:outline-none text-center font-black text-base text-white placeholder:text-zinc-600 tabular-nums"
                        />
                      </div>

                      <div className="col-span-3">
                        <input
                          type="number"
                          inputMode="numeric"
                          placeholder={repFallback}
                          value={s.reps}
                          onChange={(e) => onUpdateSet(ex.uid, s.id, 'reps', e.target.value)}
                          className="w-full h-12 rounded-xl bg-[#070709] border border-white/10 focus:border-orange-500 focus:outline-none text-center font-black text-base text-white placeholder:text-zinc-600 tabular-nums"
                        />
                      </div>

                      <div className="col-span-3 flex justify-center">
                        <button
                          type="button"
                          onClick={() => onToggleSet(ex.uid, s.id)}
                          className={`w-full h-12 rounded-xl flex items-center justify-center font-bold transition active:scale-95 ${
                            s.completed
                              ? 'bg-emerald-500 text-zinc-950 shadow-md shadow-emerald-500/30'
                              : 'bg-zinc-800 hover:bg-zinc-700 text-zinc-400'
                          }`}
                        >
                          <Check className="w-5 h-5 stroke-[3]" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={() => onAddSet(ex.uid)}
                  className="mt-3 w-full py-2.5 rounded-xl forja-surface hover:bg-zinc-800 text-xs font-bold text-zinc-200 flex items-center justify-center gap-1.5 transition"
                >
                  <Plus className="w-4 h-4 text-orange-400" />
                  Adicionar Série
                </button>
              </div>
            );
          })}
        </div>
      )}

      <button
        type="button"
        onClick={onOpenPicker}
        className="w-full py-4 rounded-2xl forja-card border-dashed border-orange-500/45 hover:border-orange-500 text-orange-400 font-black text-sm flex items-center justify-center gap-2 transition"
      >
        <Plus className="w-5 h-5" />
        Adicionar Exercício Extra
      </button>
    </div>
  );
}
