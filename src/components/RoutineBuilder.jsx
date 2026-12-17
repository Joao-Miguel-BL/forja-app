import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowDown,
  ArrowUp,
  Calendar,
  ChevronDown,
  ChevronUp,
  Minus,
  Plus,
  RefreshCw,
  Sparkles,
  Trash2
} from 'lucide-react';
import { MUSCLE_GROUPS, MUSCLE_MAP, WEEKDAYS } from '../data/muscles';
import {
  ROUTINE_TEMPLATE_OPTIONS,
  buildTemplateRoutine,
  getRoutineWarnings,
  getSynergySuggestions,
  relabelSplits
} from '../data/routines';

export function RoutineBuilder({ routine, onChange }) {
  const splits = useMemo(() => routine?.splits || [], [routine?.splits]);
  const scheduleMode = routine?.scheduleMode === 'weekdays' ? 'weekdays' : 'cycle';
  const [expandedSplitId, setExpandedSplitId] = useState(splits[0]?.id || null);

  const warnings = useMemo(() => getRoutineWarnings(splits, scheduleMode), [splits, scheduleMode]);

  const updateSplits = (nextSplits) => {
    onChange({
      ...routine,
      scheduleMode,
      splits: relabelSplits(nextSplits)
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
        muscles: []
      }
    ]);
    onChange({ ...routine, scheduleMode, splits: next });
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

  const toggleMuscleInSplit = (split, muscleId) => {
    const exists = split.muscles.some((m) => m.id === muscleId);
    const nextMuscles = exists
      ? split.muscles.filter((m) => m.id !== muscleId)
      : [...split.muscles, { id: muscleId, target: MUSCLE_MAP[muscleId]?.defaultTarget || 12 }];
    updateSplitField(split.id, { muscles: nextMuscles });
  };

  const addSynergyMuscle = (split, muscleId) => {
    if (split.muscles.some((m) => m.id === muscleId)) return;
    updateSplitField(split.id, {
      muscles: [...split.muscles, { id: muscleId, target: MUSCLE_MAP[muscleId]?.defaultTarget || 12 }]
    });
  };

  const adjustMuscleTarget = (split, muscleId, delta) => {
    updateSplitField(split.id, {
      muscles: split.muscles.map((m) =>
        m.id === muscleId
          ? { ...m, target: Math.min(30, Math.max(4, (Number(m.target) || 12) + delta)) }
          : m
      )
    });
  };

  const toggleWeekdayInSplit = (split, wdId) => {
    const curr = split.weekdays || [];
    const next = curr.includes(wdId) ? curr.filter((d) => d !== wdId) : [...curr, wdId];
    updateSplitField(split.id, { weekdays: next });
  };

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

      {/* Modelos rápidos de 1 toque */}
      <div className="space-y-1.5">
        <label className="text-xs font-black uppercase tracking-wider text-zinc-400">
          Modelos Rápidos (1 toque)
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
          const selectedIds = split.muscles.map((m) => m.id);
          const totalSeries = split.muscles.reduce((sum, m) => sum + (Number(m.target) || 0), 0);
          const synergy = getSynergySuggestions(selectedIds);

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
                    <p className="text-sm font-extrabold text-white truncate">{split.name || `Treino ${split.code}`}</p>
                    <p className="text-[11px] text-zinc-400 tabular-nums">
                      {split.muscles.length} grupo(s) • {totalSeries} séries
                      {scheduleMode === 'weekdays' && split.weekdays?.length > 0
                        ? ` • ${split.weekdays.map((w) => w.toUpperCase()).join(', ')}`
                        : ''}
                    </p>
                  </div>
                </button>

                <div className="flex items-center gap-1 shrink-0">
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
                    <label className="text-[11px] font-bold text-zinc-400 block mb-1">Nome do Treino {split.code}</label>
                    <input
                      type="text"
                      value={split.name}
                      onChange={(e) => updateSplitField(split.id, { name: e.target.value })}
                      placeholder="Ex: Peito & Tríceps"
                      className="w-full px-3 py-2 rounded-xl bg-[#070709] border border-white/10 focus:border-orange-500 focus:outline-none text-sm font-bold text-white"
                    />
                  </div>

                  {/* Dias da semana (se modo weekdays) */}
                  {scheduleMode === 'weekdays' && (
                    <div>
                      <label className="text-[11px] font-bold text-zinc-400 block mb-1.5">Dias da Semana</label>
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

                  {/* Seleção livre dos 12 músculos */}
                  <div>
                    <label className="text-[11px] font-bold text-zinc-400 block mb-1.5">
                      Grupos Musculares (marque livremente)
                    </label>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
                      {MUSCLE_GROUPS.map((m) => {
                        const selected = selectedIds.includes(m.id);
                        return (
                          <button
                            key={m.id}
                            type="button"
                            onClick={() => toggleMuscleInSplit(split, m.id)}
                            className={`px-2.5 py-2 rounded-xl text-left border transition flex items-center justify-between gap-1 ${
                              selected
                                ? 'bg-orange-500/15 border-orange-500/50 text-orange-300'
                                : 'bg-[#070709] border-white/[0.08] text-zinc-400 hover:text-white'
                            }`}
                          >
                            <span className="text-xs font-bold truncate">{m.name}</span>
                            <span
                              className={`text-[9px] font-black uppercase px-1.5 py-0.5 rounded ${
                                m.size === 'grande'
                                  ? 'bg-orange-500/15 text-orange-300'
                                  : 'bg-zinc-800 text-zinc-400'
                              }`}
                            >
                              {m.size === 'grande' ? 'G' : 'P'}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Assistente de Sinergia */}
                  {(synergy.muscles.length > 0 || synergy.note) && (
                    <div className="rounded-xl bg-[#070709] border border-white/[0.08] p-2.5 space-y-1.5">
                      <p className="text-[11px] font-bold text-orange-400 flex items-center gap-1">
                        <Sparkles className="w-3 h-3" />
                        Combina bem com:
                      </p>
                      {synergy.note && <p className="text-[11px] text-zinc-400">{synergy.note}</p>}
                      {synergy.muscles.length > 0 && (
                        <div className="flex flex-wrap gap-1.5">
                          {synergy.muscles.map((m) => (
                            <button
                              key={m.id}
                              type="button"
                              onClick={() => addSynergyMuscle(split, m.id)}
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

                  {/* Meta individual de séries por músculo */}
                  {split.muscles.length > 0 && (
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between text-[11px] font-bold text-zinc-400">
                        <span>Meta de séries por músculo</span>
                        <span className={`tabular-nums ${totalSeries > 34 ? 'text-amber-400' : 'text-zinc-300'}`}>
                          Total do dia: {totalSeries} séries
                        </span>
                      </div>
                      {split.muscles.map((m) => (
                        <div
                          key={m.id}
                          className="flex items-center justify-between px-3 py-2 rounded-xl bg-[#070709] border border-white/[0.08]"
                        >
                          <span className="text-xs font-bold text-zinc-200">
                            {MUSCLE_MAP[m.id]?.name || m.id}
                          </span>
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => adjustMuscleTarget(split, m.id, -1)}
                              className="w-7 h-7 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-white flex items-center justify-center"
                            >
                              <Minus className="w-3.5 h-3.5" />
                            </button>
                            <span className="w-9 text-center font-black text-sm text-orange-400 tabular-nums">
                              {m.target}
                            </span>
                            <button
                              type="button"
                              onClick={() => adjustMuscleTarget(split, m.id, 1)}
                              className="w-7 h-7 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-white flex items-center justify-center"
                            >
                              <Plus className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
