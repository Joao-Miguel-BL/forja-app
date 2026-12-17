import React, { useMemo, useState } from 'react';
import { Plus, Search, X } from 'lucide-react';
import { MUSCLE_GROUPS, MUSCLE_LABELS, normalizeMuscleId } from '../data/muscles';

export function ExercisePickerModal({ activeSplit, allExercises, onSelect, onCreateCustom, onClose }) {
  const splitMuscles = useMemo(
    () => (activeSplit?.muscles || []).map((m) => normalizeMuscleId(m.id)),
    [activeSplit]
  );

  const orderedMuscles = useMemo(() => {
    const rest = MUSCLE_GROUPS.map((m) => m.id).filter((id) => !splitMuscles.includes(id));
    return [...splitMuscles, ...rest];
  }, [splitMuscles]);

  const [selectedMuscle, setSelectedMuscle] = useState(splitMuscles[0] || 'todos');
  const [search, setSearch] = useState('');
  const [customName, setCustomName] = useState('');
  const [customMuscle, setCustomMuscle] = useState(splitMuscles[0] || 'peito');

  const filtered = useMemo(() => {
    return allExercises.filter((ex) => {
      const m = normalizeMuscleId(ex.muscle);
      if (selectedMuscle !== 'todos' && m !== selectedMuscle) return false;
      if (search && !ex.name.toLowerCase().includes(search.toLowerCase())) return false;
      return true;
    });
  }, [allExercises, selectedMuscle, search]);

  const handleSelectMuscleTab = (m) => {
    setSelectedMuscle(m);
    if (m !== 'todos') setCustomMuscle(m);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div className="forja-card rounded-t-3xl sm:rounded-3xl w-full max-w-lg max-h-[88vh] flex flex-col overflow-hidden shadow-2xl animate-forja-slide">
        <div className="p-4 border-b border-white/[0.08] flex items-center justify-between">
          <div>
            <h3 className="text-base font-black text-white">Adicionar Exercício</h3>
            <p className="text-xs text-zinc-400">12 grupos musculares ou crie um exercício próprio</p>
          </div>
          <button onClick={onClose} className="p-2 rounded-xl forja-surface text-zinc-400 hover:text-white">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-4 space-y-3 border-b border-white/[0.08]">
          <div className="relative">
            <Search className="w-4 h-4 text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Buscar exercício..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 rounded-2xl bg-[#070709] border border-white/10 text-sm text-white placeholder:text-zinc-500 focus:outline-none focus:border-orange-500"
            />
          </div>

          <div className="flex gap-1.5 overflow-x-auto pb-1">
            <button
              onClick={() => handleSelectMuscleTab('todos')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold shrink-0 border transition ${
                selectedMuscle === 'todos'
                  ? 'bg-orange-500 text-zinc-950 border-orange-500'
                  : 'forja-surface text-zinc-400 hover:text-white'
              }`}
            >
              Todos
            </button>
            {orderedMuscles.map((m) => {
              const inSplit = splitMuscles.includes(m);
              return (
                <button
                  key={m}
                  onClick={() => handleSelectMuscleTab(m)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold shrink-0 border transition ${
                    selectedMuscle === m
                      ? 'bg-orange-500 text-zinc-950 border-orange-500'
                      : inSplit
                        ? 'bg-orange-500/10 border-orange-500/30 text-orange-300'
                        : 'forja-surface text-zinc-300'
                  }`}
                >
                  {MUSCLE_LABELS[m] || m}
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-2">
          {filtered.length === 0 ? (
            <p className="text-center text-xs text-zinc-500 py-8">
              Nenhum exercício encontrado com esse filtro. Crie abaixo se desejar!
            </p>
          ) : (
            filtered.map((ex) => {
              const norm = normalizeMuscleId(ex.muscle);
              return (
                <button
                  key={ex.id}
                  onClick={() => onSelect({ ...ex, muscle: norm })}
                  className="w-full p-3.5 rounded-2xl forja-surface hover:border-orange-500/40 flex items-center justify-between text-left transition"
                >
                  <div>
                    <p className="text-sm font-bold text-white">{ex.name}</p>
                    <p className="text-[11px] text-orange-400 font-semibold">{MUSCLE_LABELS[norm] || norm}</p>
                  </div>
                  <Plus className="w-5 h-5 text-orange-400 shrink-0" />
                </button>
              );
            })
          )}
        </div>

        <div className="p-4 border-t border-white/[0.08] bg-[#0a0b0e] space-y-2">
          <p className="text-xs font-bold text-zinc-400">Não encontrou? Crie na hora:</p>
          <div className="flex gap-2">
            <input
              type="text"
              placeholder="Nome do exercício..."
              value={customName}
              onChange={(e) => setCustomName(e.target.value)}
              className="flex-1 px-3 py-2.5 rounded-xl bg-[#070709] border border-white/10 text-sm text-white focus:outline-none focus:border-orange-500"
            />
            <select
              value={customMuscle}
              onChange={(e) => setCustomMuscle(e.target.value)}
              className="px-2.5 py-2.5 rounded-xl bg-[#070709] border border-white/10 text-xs font-bold text-zinc-200 focus:outline-none focus:border-orange-500"
            >
              {MUSCLE_GROUPS.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name}
                </option>
              ))}
            </select>
            <button
              onClick={() => {
                if (!customName.trim()) return;
                onCreateCustom(customName, customMuscle);
                setCustomName('');
              }}
              className="px-4 py-2.5 rounded-xl forja-ember-btn text-zinc-950 font-black text-xs shrink-0"
            >
              Criar
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
