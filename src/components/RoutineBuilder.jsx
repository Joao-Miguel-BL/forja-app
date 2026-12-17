import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowDown,
  ArrowLeftRight,
  ArrowUp,
  Calendar,
  ChevronDown,
  ChevronUp,
  Copy,
  Download,
  Dumbbell,
  HelpCircle,
  Minus,
  Plus,
  RefreshCw,
  Share2,
  Sparkles,
  Trash2
} from 'lucide-react';
import { getExerciseMeta } from '../data/exercises';
import { MUSCLE_LABELS, WEEKDAYS } from '../data/muscles';
import {
  ROUTINE_TEMPLATE_OPTIONS,
  buildTemplateRoutine,
  calculateSplitMuscleSummary,
  getRoutineWarnings,
  getSynergySuggestions,
  relabelSplits
} from '../data/routines';
import { ExercisePickerModal } from './ExercisePickerModal';

export function RoutineBuilder({
  routine,
  allExercises = [],
  onChange,
  onCreateCustomExercise,
  onOpenGuide,
  onOpenShareRoutine,
  onOpenImportRoutine
}) {
  const splits = useMemo(() => routine?.splits || [], [routine?.splits]);
  const scheduleMode = routine?.scheduleMode === 'weekdays' ? 'weekdays' : 'cycle';
  const [expandedSplitId, setExpandedSplitId] = useState(splits[0]?.id || null);
  const [pickerContext, setPickerContext] = useState(null); // { mode: 'add' | 'replace', splitId, replaceUid?, initialMuscle? }

  const warnings = useMemo(
    () => getRoutineWarnings(splits, scheduleMode, allExercises),
    [splits, scheduleMode, allExercises]
  );

  const updateSplits = (nextSplits) => {
    const synced = nextSplits.map((sp) => {
      const summary = calculateSplitMuscleSummary(sp.exercises || [], allExercises);
      return {
        ...sp,
        muscles: summary.musclesList.map((m) => ({ id: m.id, target: m.sets }))
      };
    });

    onChange({
      ...routine,
      scheduleMode,
      splits: relabelSplits(synced)
    });
  };

  const applyTemplate = (templateId) => {
    const built = buildTemplateRoutine(templateId, scheduleMode);
    onChange(built);
    setExpandedSplitId(built.splits[0]?.id || null);
  };

  const addSplit = () => {
    if (splits.length >= 7) return;
    const newId = `split_${Date.now()}`;
    const next = relabelSplits([
      ...splits,
      {
        id: newId,
        code: 'A',
        name: `Treino ${splits.length + 1}`,
        weekdays: [],
        exercises: [],
        muscles: []
      }
    ]);
    onChange({ ...routine, scheduleMode, splits: next });
    setExpandedSplitId(newId);
  };

  const duplicateSplit = (splitIndex) => {
    if (splits.length >= 7) return;
    const source = splits[splitIndex];
    if (!source) return;
    const newId = `split_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`;
    const clonedExercises = (source.exercises || []).map((ex, idx) => ({
      ...ex,
      uid: `plan_${newId}_${ex.exerciseId}_${idx}_${Math.random().toString(36).slice(2, 5)}`
    }));
    const copy = {
      ...source,
      id: newId,
      name: `${source.name || `Treino ${source.code}`} (Cópia)`,
      weekdays: [...(source.weekdays || [])],
      exercises: clonedExercises,
      muscles: (source.muscles || []).map((m) => ({ ...m }))
    };
    const next = [...splits];
    next.splice(splitIndex + 1, 0, copy);
    updateSplits(next);
    setExpandedSplitId(newId);
  };

  const removeSplit = (splitId) => {
    if (splits.length <= 1) return;
    const filtered = splits.filter((s) => s.id !== splitId);
    updateSplits(filtered);
    if (expandedSplitId === splitId) {
      setExpandedSplitId(filtered[0]?.id || null);
    }
  };

  const moveSplit = (index, delta) => {
    const target = index + delta;
    if (target < 0 || target >= splits.length) return;
    const copy = [...splits];
    const [moved] = copy.splice(index, 1);
    copy.splice(target, 0, moved);
    updateSplits(copy);
  };

  const updateSplitField = (splitId, patch) => {
    updateSplits(splits.map((s) => (s.id === splitId ? { ...s, ...patch } : s)));
  };

  const toggleWeekdayInSplit = (split, wdId) => {
    const curr = split.weekdays || [];
    const next = curr.includes(wdId) ? curr.filter((d) => d !== wdId) : [...curr, wdId];
    updateSplitField(split.id, { weekdays: next });
  };

  const handleSelectExerciseFromPicker = (exercise) => {
    if (!pickerContext) return;
    const targetSplit = splits.find((s) => s.id === pickerContext.splitId);
    if (!targetSplit) return;

    const meta = getExerciseMeta(exercise, allExercises);
    const currExercises = targetSplit.exercises || [];

    if (pickerContext.mode === 'replace' && pickerContext.replaceUid) {
      const nextExercises = currExercises.map((item) =>
        item.uid === pickerContext.replaceUid
          ? {
              ...item,
              exerciseId: exercise.id,
              name: exercise.name,
              muscle: meta.muscle,
              primarios: meta.primarios,
              secundarios: meta.secundarios,
              tipo: meta.tipo
            }
          : item
      );
      updateSplitField(targetSplit.id, { exercises: nextExercises });
    } else {
      const newEx = {
        uid: `plan_${targetSplit.id}_${exercise.id}_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`,
        exerciseId: exercise.id,
        name: exercise.name,
        muscle: meta.muscle,
        primarios: meta.primarios,
        secundarios: meta.secundarios,
        tipo: meta.tipo,
        sets: 3,
        repRange: '8-12'
      };
      updateSplitField(targetSplit.id, { exercises: [...currExercises, newEx] });
    }

    setPickerContext(null);
  };

  const moveExerciseInSplit = (split, index, delta) => {
    const target = index + delta;
    const list = [...(split.exercises || [])];
    if (target < 0 || target >= list.length) return;
    const [moved] = list.splice(index, 1);
    list.splice(target, 0, moved);
    updateSplitField(split.id, { exercises: list });
  };

  const removeExerciseFromSplit = (split, uid) => {
    updateSplitField(split.id, {
      exercises: (split.exercises || []).filter((ex) => ex.uid !== uid)
    });
  };

  const adjustExerciseSets = (split, uid, delta) => {
    updateSplitField(split.id, {
      exercises: (split.exercises || []).map((ex) =>
        ex.uid === uid
          ? { ...ex, sets: Math.min(10, Math.max(1, (Number(ex.sets) || 3) + delta)) }
          : ex
      )
    });
  };

  const updateExerciseRepRange = (split, uid, repRange) => {
    updateSplitField(split.id, {
      exercises: (split.exercises || []).map((ex) =>
        ex.uid === uid ? { ...ex, repRange } : ex
      )
    });
  };

  const pickerSplit = pickerContext ? splits.find((s) => s.id === pickerContext.splitId) : null;

  return (
    <div className="space-y-4">
      {/* Modo de Agenda */}
      <div className="space-y-1.5">
        <label className="text-xs font-black uppercase tracking-wider text-orange-400">
          Modo de Agenda
        </label>
        <div className="grid grid-cols-2 gap-2 p-1 rounded-2xl bg-[#070709] border border-white/[0.08]">
          <button
            type="button"
            onClick={() => onChange({ ...routine, scheduleMode: 'cycle', splits })}
            className={`py-2 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition ${
              scheduleMode === 'cycle' ? 'bg-orange-500 text-zinc-950' : 'text-zinc-400 hover:text-white'
            }`}
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Ciclo Rotativo
          </button>
          <button
            type="button"
            onClick={() => onChange({ ...routine, scheduleMode: 'weekdays', splits })}
            className={`py-2 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition ${
              scheduleMode === 'weekdays' ? 'bg-orange-500 text-zinc-950' : 'text-zinc-400 hover:text-white'
            }`}
          >
            <Calendar className="w-3.5 h-3.5" />
            Dias da Semana
          </button>
        </div>
        <p className="text-[11px] text-zinc-500">
          {scheduleMode === 'cycle'
            ? 'Segue a sequência A → B → C... independente do dia da semana.'
            : 'Vincula treinos de Segunda a Domingo e destaca o treino do dia atual no Dashboard.'}
        </p>
      </div>

      {/* Compartilhar / Importar Ficha */}
      {(onOpenShareRoutine || onOpenImportRoutine) && (
        <div className="grid grid-cols-2 gap-2">
          {onOpenShareRoutine && (
            <button
              type="button"
              onClick={() => onOpenShareRoutine(routine)}
              className="py-2.5 px-3 rounded-xl forja-surface hover:border-orange-500/45 text-xs font-bold text-zinc-200 flex items-center justify-center gap-1.5 transition"
            >
              <Share2 className="w-3.5 h-3.5 text-orange-400" />
              Compartilhar Ficha
            </button>
          )}
          {onOpenImportRoutine && (
            <button
              type="button"
              onClick={onOpenImportRoutine}
              className="py-2.5 px-3 rounded-xl forja-surface hover:border-orange-500/45 text-xs font-bold text-zinc-200 flex items-center justify-center gap-1.5 transition"
            >
              <Download className="w-3.5 h-3.5 text-cyan-400" />
              Importar Ficha
            </button>
          )}
        </div>
      )}

      {/* Modelos rápidos de 1 toque */}
      <div className="space-y-1.5">
        <label className="text-xs font-black uppercase tracking-wider text-zinc-400">
          Modelos Pré-Montados (1 toque)
        </label>
        <div className="flex flex-wrap gap-1.5">
          {ROUTINE_TEMPLATE_OPTIONS.map((tpl) => (
            <button
              key={tpl.id}
              type="button"
              onClick={() => applyTemplate(tpl.id)}
              className="px-3 py-1.5 rounded-xl forja-surface hover:border-orange-500/50 text-xs font-bold text-zinc-200 transition"
            >
              {tpl.label}
            </button>
          ))}
        </div>
      </div>

      {/* Avisos informativos não bloqueantes */}
      {warnings.length > 0 && (
        <div className="space-y-1.5">
          {warnings.map((w) => (
            <div
              key={w.id}
              className="p-2.5 rounded-xl bg-amber-950/35 border border-amber-500/35 text-amber-200 text-[11px] flex items-start gap-2"
            >
              <AlertTriangle className="w-3.5 h-3.5 text-amber-400 shrink-0 mt-0.5" />
              <span>{w.message}</span>
            </div>
          ))}
        </div>
      )}

      {/* Lista de treinos (1 a 7) */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-between">
          <span className="text-xs font-black uppercase tracking-wider text-zinc-400">
            Treinos da Ficha ({splits.length}/7)
          </span>
          <button
            type="button"
            onClick={addSplit}
            disabled={splits.length >= 7}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-orange-500/15 hover:bg-orange-500/25 border border-orange-500/35 text-orange-300 text-xs font-bold disabled:opacity-40 transition"
          >
            <Plus className="w-3.5 h-3.5" />
            Adicionar Treino
          </button>
        </div>

        {splits.map((split, idx) => {
          const isOpen = expandedSplitId === split.id;
          const exercises = split.exercises || [];
          const summary = calculateSplitMuscleSummary(exercises, allExercises);
          const synergy = getSynergySuggestions(summary.primaryMuscleIds);

          return (
            <div key={split.id} className="forja-surface rounded-2xl overflow-hidden">
              {/* Cabeçalho do treino */}
              <div className="p-3 flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => setExpandedSplitId(isOpen ? null : split.id)}
                  className="flex items-center gap-2.5 text-left min-w-0 flex-1"
                >
                  <span className="w-7 h-7 rounded-lg bg-orange-500/15 border border-orange-500/35 text-orange-400 font-black text-xs flex items-center justify-center shrink-0">
                    {split.code}
                  </span>
                  <div className="min-w-0">
                    <p className="text-sm font-extrabold text-white truncate">
                      {split.name || `Treino ${split.code}`}
                    </p>
                    <p className="text-[11px] text-zinc-400 tabular-nums">
                      {summary.totalExercises} exercício(s) • {summary.totalPhysicalSets} séries
                      {scheduleMode === 'weekdays' && split.weekdays?.length > 0
                        ? ` • ${split.weekdays.map((w) => w.toUpperCase()).join(', ')}`
                        : ''}
                    </p>
                  </div>
                </button>

                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => duplicateSplit(idx)}
                    disabled={splits.length >= 7}
                    className="p-1.5 rounded-lg bg-zinc-900 text-zinc-400 hover:text-orange-400 disabled:opacity-30"
                    title="Duplicar treino"
                  >
                    <Copy className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => moveSplit(idx, -1)}
                    disabled={idx === 0}
                    className="p-1.5 rounded-lg bg-zinc-900 text-zinc-400 hover:text-white disabled:opacity-30"
                    title="Mover para cima"
                  >
                    <ArrowUp className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => moveSplit(idx, 1)}
                    disabled={idx === splits.length - 1}
                    className="p-1.5 rounded-lg bg-zinc-900 text-zinc-400 hover:text-white disabled:opacity-30"
                    title="Mover para baixo"
                  >
                    <ArrowDown className="w-3.5 h-3.5" />
                  </button>
                  {splits.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeSplit(split.id)}
                      className="p-1.5 rounded-lg bg-zinc-900 text-zinc-500 hover:text-rose-400"
                      title="Remover treino"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setExpandedSplitId(isOpen ? null : split.id)}
                    className="p-1.5 rounded-lg text-zinc-400"
                  >
                    {isOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {isOpen && (
                <div className="px-3 pb-3.5 pt-2.5 border-t border-white/[0.06] space-y-3.5">
                  {/* Nome do treino */}
                  <div>
                    <label className="text-[11px] font-bold text-zinc-400 block mb-1">
                      Nome do Treino {split.code}
                    </label>
                    <input
                      type="text"
                      value={split.name}
                      onChange={(e) => updateSplitField(split.id, { name: e.target.value })}
                      placeholder="Ex: Perna Foco Quadríceps"
                      className="w-full px-3 py-2 rounded-xl bg-[#070709] border border-white/10 focus:border-orange-500 focus:outline-none text-sm font-bold text-white"
                    />
                  </div>

                  {/* Dias da semana (se modo weekdays) */}
                  {scheduleMode === 'weekdays' && (
                    <div>
                      <label className="text-[11px] font-bold text-zinc-400 block mb-1.5">
                        Dias da Semana
                      </label>
                      <div className="grid grid-cols-7 gap-1">
                        {WEEKDAYS.map((wd) => {
                          const active = (split.weekdays || []).includes(wd.id);
                          return (
                            <button
                              key={wd.id}
                              type="button"
                              onClick={() => toggleWeekdayInSplit(split, wd.id)}
                              className={`py-1.5 rounded-lg text-[11px] font-bold border transition ${
                                active
                                  ? 'bg-orange-500 text-zinc-950 border-orange-500'
                                  : 'bg-[#070709] border-white/10 text-zinc-400 hover:text-white'
                              }`}
                            >
                              {wd.short}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* Resumo visual automático em tempo real */}
                  <div className="rounded-xl bg-[#070709] border border-white/[0.08] p-2.5 space-y-2">
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="font-bold text-zinc-400">
                        Resumo Automático (músculos primários)
                      </span>
                      <span
                        className={`font-black tabular-nums ${
                          summary.totalPhysicalSets > 34 ? 'text-amber-400' : 'text-orange-400'
                        }`}
                      >
                        {summary.totalPhysicalSets} séries totais
                      </span>
                    </div>

                    {summary.musclesList.length === 0 ? (
                      <p className="text-[11px] text-zinc-500 italic">
                        Adicione exercícios abaixo para calcular automaticamente os músculos ativados.
                      </p>
                    ) : (
                      <div className="flex flex-wrap gap-1.5">
                        {summary.musclesList.map((m) => (
                          <span
                            key={m.id}
                            className="text-[11px] font-bold px-2.5 py-1 rounded-lg bg-orange-500/10 border border-orange-500/25 text-zinc-200 tabular-nums"
                          >
                            {m.name}: <span className="text-orange-400">{m.sets}s</span>
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Assistente de Sinergia não bloqueante */}
                  {(synergy.muscles.length > 0 || synergy.note) && (
                    <div className="rounded-xl bg-[#070709] border border-white/[0.08] p-2.5 space-y-1.5">
                      <p className="text-[11px] font-bold text-orange-400 flex items-center gap-1">
                        <Sparkles className="w-3 h-3" />
                        Combina bem adicionar:
                      </p>
                      {synergy.note && <p className="text-[11px] text-zinc-400">{synergy.note}</p>}
                      {synergy.muscles.length > 0 && (
                        <div className="flex flex-wrap gap-1.5">
                          {synergy.muscles.slice(0, 5).map((m) => (
                            <button
                              key={m.id}
                              type="button"
                              onClick={() =>
                                setPickerContext({
                                  mode: 'add',
                                  splitId: split.id,
                                  initialMuscle: m.id
                                })
                              }
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-orange-500/10 hover:bg-orange-500/20 border border-orange-500/30 text-orange-300 text-[11px] font-bold transition"
                            >
                              <Plus className="w-3 h-3" />
                              {m.name}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  )}

                  {/* Lista ordenada de exercícios planejados */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-bold text-zinc-400">
                        Exercícios Planejados ({exercises.length})
                      </span>
                      <button
                        type="button"
                        onClick={() => duplicateSplit(idx)}
                        disabled={splits.length >= 7}
                        className="inline-flex items-center gap-1 text-[11px] font-bold text-zinc-400 hover:text-orange-400 disabled:opacity-30 transition"
                      >
                        <Copy className="w-3 h-3" />
                        Duplicar Treino
                      </button>
                    </div>

                    {exercises.length === 0 ? (
                      <div className="rounded-xl border border-dashed border-white/10 p-4 text-center">
                        <Dumbbell className="w-6 h-6 text-zinc-600 mx-auto mb-1.5" />
                        <p className="text-xs text-zinc-500">
                          Nenhum exercício planejado neste dia ainda.
                        </p>
                      </div>
                    ) : (
                      <div className="space-y-2">
                        {exercises.map((ex, exIdx) => {
                          const meta = getExerciseMeta(ex, allExercises);
                          return (
                            <div
                              key={ex.uid}
                              className="rounded-2xl bg-[#070709] border border-white/[0.08] p-2.5 space-y-2"
                            >
                              <div className="flex items-start justify-between gap-2">
                                <div className="min-w-0">
                                  <div className="flex items-center gap-1.5 flex-wrap">
                                    <span className="text-[10px] font-black text-zinc-500 tabular-nums">
                                      #{exIdx + 1}
                                    </span>
                                    <span className="text-xs font-extrabold text-white truncate">
                                      {ex.name}
                                    </span>
                                    <span
                                      className={`text-[9px] font-black uppercase px-1.5 py-0.5 rounded border ${
                                        meta.tipo === 'composto'
                                          ? 'bg-orange-500/15 border-orange-500/35 text-orange-300'
                                          : 'bg-cyan-500/10 border-cyan-500/30 text-cyan-300'
                                      }`}
                                    >
                                      {meta.tipo === 'composto' ? 'Composto' : 'Isolado'}
                                    </span>
                                  </div>

                                  <div className="flex flex-wrap items-center gap-1 mt-1">
                                    {meta.primarios.map((pId) => (
                                      <span
                                        key={pId}
                                        className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-orange-500/10 text-orange-300"
                                      >
                                        {MUSCLE_LABELS[pId] || pId}
                                      </span>
                                    ))}
                                  </div>

                                  {meta.secundarios.length > 0 && (
                                    <p className="text-[10px] text-zinc-500 mt-0.5">
                                      Auxiliares:{' '}
                                      {meta.secundarios
                                        .map((sId) => MUSCLE_LABELS[sId] || sId)
                                        .join(', ')}
                                    </p>
                                  )}
                                </div>

                                <div className="flex items-center gap-0.5 shrink-0">
                                  {onOpenGuide && (
                                    <button
                                      type="button"
                                      onClick={() => onOpenGuide(ex)}
                                      className="p-1.5 rounded-lg text-zinc-400 hover:text-orange-400"
                                      title="Guia visual de execução"
                                    >
                                      <HelpCircle className="w-3.5 h-3.5" />
                                    </button>
                                  )}
                                  <button
                                    type="button"
                                    onClick={() => moveExerciseInSplit(split, exIdx, -1)}
                                    disabled={exIdx === 0}
                                    className="p-1.5 rounded-lg text-zinc-400 hover:text-white disabled:opacity-25"
                                    title="Subir"
                                  >
                                    <ArrowUp className="w-3.5 h-3.5" />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => moveExerciseInSplit(split, exIdx, 1)}
                                    disabled={exIdx === exercises.length - 1}
                                    className="p-1.5 rounded-lg text-zinc-400 hover:text-white disabled:opacity-25"
                                    title="Descer"
                                  >
                                    <ArrowDown className="w-3.5 h-3.5" />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      setPickerContext({
                                        mode: 'replace',
                                        splitId: split.id,
                                        replaceUid: ex.uid,
                                        initialMuscle: meta.primarios[0]
                                      })
                                    }
                                    className="p-1.5 rounded-lg text-zinc-400 hover:text-orange-400"
                                    title="Trocar exercício"
                                  >
                                    <ArrowLeftRight className="w-3.5 h-3.5" />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => removeExerciseFromSplit(split, ex.uid)}
                                    className="p-1.5 rounded-lg text-zinc-500 hover:text-rose-400"
                                    title="Remover exercício"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                </div>
                              </div>

                              {/* Séries planejadas + Faixa de reps */}
                              <div className="flex items-center justify-between gap-2 pt-1 border-t border-white/[0.05]">
                                <div className="flex items-center gap-1.5">
                                  <span className="text-[11px] font-semibold text-zinc-400">Séries:</span>
                                  <button
                                    type="button"
                                    onClick={() => adjustExerciseSets(split, ex.uid, -1)}
                                    className="w-7 h-7 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-white flex items-center justify-center"
                                  >
                                    <Minus className="w-3 h-3" />
                                  </button>
                                  <span className="w-6 text-center text-xs font-black text-orange-400 tabular-nums">
                                    {ex.sets}
                                  </span>
                                  <button
                                    type="button"
                                    onClick={() => adjustExerciseSets(split, ex.uid, 1)}
                                    className="w-7 h-7 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-white flex items-center justify-center"
                                  >
                                    <Plus className="w-3 h-3" />
                                  </button>
                                </div>

                                <div className="flex items-center gap-1.5">
                                  <span className="text-[11px] font-semibold text-zinc-400">Reps:</span>
                                  <input
                                    type="text"
                                    value={ex.repRange || ''}
                                    onChange={(e) =>
                                      updateExerciseRepRange(split, ex.uid, e.target.value)
                                    }
                                    placeholder="8-12"
                                    className="w-20 px-2 py-1 rounded-lg bg-[#101114] border border-white/10 focus:border-orange-500 focus:outline-none text-center text-xs font-bold text-zinc-200 tabular-nums"
                                  />
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}

                    <button
                      type="button"
                      onClick={() =>
                        setPickerContext({
                          mode: 'add',
                          splitId: split.id,
                          initialMuscle: summary.primaryMuscleIds[0] || 'todos'
                        })
                      }
                      className="w-full py-2.5 rounded-xl bg-orange-500/15 hover:bg-orange-500/25 border border-orange-500/35 text-orange-300 text-xs font-black flex items-center justify-center gap-1.5 transition"
                    >
                      <Plus className="w-4 h-4" />
                      Adicionar Exercício ao Treino {split.code}
                    </button>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {pickerContext && pickerSplit && (
        <ExercisePickerModal
          title={
            pickerContext.mode === 'replace'
              ? `Trocar Exercício — Treino ${pickerSplit.code}`
              : `Adicionar ao Treino ${pickerSplit.code}`
          }
          subtitle="Escolha da biblioteca ou crie um exercício customizado"
          activeSplit={pickerSplit}
          initialMuscle={pickerContext.initialMuscle}
          allExercises={allExercises}
          onSelect={handleSelectExerciseFromPicker}
          onCreateCustom={onCreateCustomExercise}
          onOpenGuide={onOpenGuide}
          onClose={() => setPickerContext(null)}
          zIndexClass="z-[70]"
        />
      )}
    </div>
  );
}
