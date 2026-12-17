import React, { useMemo, useState } from 'react';
import {
  Check,
  Clock,
  Crown,
  Dumbbell,
  Edit3,
  Plus,
  StickyNote,
  Trash2,
  TrendingUp,
  X
} from 'lucide-react';
import { MUSCLE_LABELS, isLargeMuscle, normalizeMuscleId } from '../data/muscles';
import { formatDuration } from '../utils/helpers';

export function ActiveWorkoutView({
  workout,
  activeSplit,
  elapsedSeconds,
  prs,
  lastExerciseLog,
  exerciseNotes,
  profile,
  onOpenPicker,
  onAddSet,
  onUpdateSet,
  onToggleSet,
  onRemoveSet,
  onRemoveExercise,
  onSaveExerciseNote,
  onOpenEvolution,
  onFinish,
  onCancel
}) {
  const [editingNoteExId, setEditingNoteExId] = useState(null);
  const [noteDraft, setNoteDraft] = useState('');

  const restLargeSec = profile?.restLargeSec ?? 120;
  const restSmallSec = profile?.restSmallSec ?? 60;

  const muscleProgress = useMemo(() => {
    const map = new Map();
    (activeSplit?.muscles || []).forEach((m) => {
      const id = normalizeMuscleId(m.id);
      map.set(id, {
        id,
        name: MUSCLE_LABELS[id] || id,
        target: Number(m.target) || 12
      });
    });

    // Inclui também músculos de exercícios adicionados livremente fora da ficha
    (workout.exercises || []).forEach((ex) => {
      const id = normalizeMuscleId(ex.muscle);
      if (!map.has(id)) {
        map.set(id, {
          id,
          name: MUSCLE_LABELS[id] || id,
          target: 12
        });
      }
    });

    return [...map.values()].map((m) => {
      const done = workout.exercises
        .filter((ex) => normalizeMuscleId(ex.muscle) === m.id)
        .reduce((sum, ex) => sum + ex.sets.filter((s) => s.completed).length, 0);
      const pct = Math.min(100, Math.round((done / m.target) * 100));
      return { ...m, done, pct, hit: done >= m.target };
    });
  }, [workout.exercises, activeSplit]);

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
        <div className="flex items-center justify-between mb-2.5">
          <div>
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-orange-500 animate-pulse" />
              <h2 className="font-black text-base text-white">{workout.splitName}</h2>
            </div>
            <p className="text-xs text-zinc-400 flex items-center gap-1 mt-0.5 tabular-nums font-semibold">
              <Clock className="w-3 h-3 text-orange-400" />
              {formatDuration(elapsedSeconds)}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={onCancel}
              className="px-3 py-2 rounded-xl forja-surface hover:bg-zinc-800 text-xs font-bold text-zinc-400"
            >
              Cancelar
            </button>
            <button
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
                      META BATIDA!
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
      </div>

      {/* EXERCÍCIOS */}
      {workout.exercises.length === 0 ? (
        <div className="forja-card border-dashed rounded-3xl p-8 text-center">
          <Dumbbell className="w-10 h-10 text-zinc-600 mx-auto mb-3" />
          <h3 className="text-base font-bold text-zinc-200">Nenhum exercício adicionado ainda</h3>
          <p className="text-xs text-zinc-500 mt-1 max-w-xs mx-auto">
            Escolha exercícios dos seus 12 grupos musculares e acompanhe séries, notas e descanso automático.
          </p>
          <button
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
            const normMuscle = normalizeMuscleId(ex.muscle);
            const isLarge = isLargeMuscle(normMuscle);
            const restHint = isLarge ? restLargeSec : restSmallSec;
            const pr = prs[ex.exerciseId];
            const last = lastExerciseLog[ex.exerciseId];
            const doneCount = ex.sets.filter((s) => s.completed).length;
            const savedNote = exerciseNotes[ex.exerciseId] || '';
            const isEditingNote = editingNoteExId === ex.exerciseId;

            return (
              <div key={ex.uid} className="forja-card rounded-3xl p-4 shadow-md">
                <div className="flex items-start justify-between gap-2 mb-3">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-md forja-surface text-orange-400">
                        {MUSCLE_LABELS[normMuscle] || normMuscle}
                      </span>
                      <span className="text-[10px] font-bold text-zinc-500 tabular-nums">
                        {doneCount}/{ex.sets.length} séries • Desc. {restHint}s
                      </span>
                    </div>
                    <h3 className="text-base font-black text-white mt-1 leading-snug">{ex.name}</h3>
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
                            Último: {last.weight}kg × {last.reps}
                          </span>
                        )}
                      </div>
                    )}
                  </div>

                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => onOpenEvolution(ex.exerciseId, ex.name)}
                      className="p-2 rounded-xl forja-surface text-zinc-400 hover:text-orange-400 transition"
                      title="Ver evolução de carga"
                    >
                      <TrendingUp className="w-4 h-4" />
                    </button>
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
                      className={`grid grid-cols-12 gap-2 items-center p-1.5 rounded-2xl border transition ${
                        s.completed
                          ? 'bg-emerald-950/30 border-emerald-500/40 animate-forja-pop'
                          : 'forja-surface'
                      }`}
                    >
                      <div className="col-span-2 flex items-center justify-center gap-1">
                        <span className="text-xs font-extrabold text-zinc-400 tabular-nums">{idx + 1}</span>
                        {ex.sets.length > 1 && (
                          <button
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
                          placeholder="0"
                          value={s.weight}
                          onChange={(e) => onUpdateSet(ex.uid, s.id, 'weight', e.target.value)}
                          className="w-full h-12 rounded-xl bg-[#070709] border border-white/10 focus:border-orange-500 focus:outline-none text-center font-black text-base text-white tabular-nums"
                        />
                      </div>

                      <div className="col-span-3">
                        <input
                          type="number"
                          inputMode="numeric"
                          placeholder="10"
                          value={s.reps}
                          onChange={(e) => onUpdateSet(ex.uid, s.id, 'reps', e.target.value)}
                          className="w-full h-12 rounded-xl bg-[#070709] border border-white/10 focus:border-orange-500 focus:outline-none text-center font-black text-base text-white tabular-nums"
                        />
                      </div>

                      <div className="col-span-3 flex justify-center">
                        <button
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
        onClick={onOpenPicker}
        className="w-full py-4 rounded-2xl forja-card border-dashed border-orange-500/45 hover:border-orange-500 text-orange-400 font-black text-sm flex items-center justify-center gap-2 transition"
      >
        <Plus className="w-5 h-5" />
        Adicionar Exercício
      </button>
    </div>
  );
}
