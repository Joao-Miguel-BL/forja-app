import React, { useMemo, useState } from 'react';
import { ChevronDown, ChevronUp, HelpCircle, Plus, Search, X } from 'lucide-react';
import { getExerciseMeta } from '../data/exercises';
import { MUSCLE_GROUPS, MUSCLE_LABELS, normalizeMuscleId } from '../data/muscles';

export function ExercisePickerModal({
  title = 'Adicionar Exercício',
  subtitle = '12 grupos musculares ou crie um exercício próprio',
  activeSplit = null,
  highlightMuscles = null,
  initialMuscle = null,
  allExercises = [],
  onSelect,
  onCreateCustom,
  onOpenGuide,
  onClose,
  zIndexClass = 'z-[60]'
}) {
  const splitMuscles = useMemo(() => {
    if (Array.isArray(highlightMuscles) && highlightMuscles.length > 0) {
      return highlightMuscles.map(normalizeMuscleId);
    }
    const fromExercises = (activeSplit?.exercises || []).flatMap(
      (ex) => getExerciseMeta(ex, allExercises).primarios
    );
    if (fromExercises.length > 0) {
      return Array.from(new Set(fromExercises));
    }
    return (activeSplit?.muscles || []).map((m) => normalizeMuscleId(m.id));
  }, [activeSplit, highlightMuscles, allExercises]);

  const orderedMuscles = useMemo(() => {
    const rest = MUSCLE_GROUPS.map((m) => m.id).filter((id) => !splitMuscles.includes(id));
    return [...splitMuscles, ...rest];
  }, [splitMuscles]);

  const defaultTab = initialMuscle || splitMuscles[0] || 'todos';
  const defaultPrimary =
    initialMuscle && initialMuscle !== 'todos'
      ? initialMuscle
      : splitMuscles[0] || 'peito';

  const [selectedMuscle, setSelectedMuscle] = useState(defaultTab);
  const [search, setSearch] = useState('');

  // Criador customizado
  const [customOpen, setCustomOpen] = useState(false);
  const [customName, setCustomName] = useState('');
  const [customPrimarios, setCustomPrimarios] = useState([defaultPrimary]);
  const [customSecundarios, setCustomSecundarios] = useState([]);
  const [customTipo, setCustomTipo] = useState('composto');
  const [showSecundarios, setShowSecundarios] = useState(false);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = allExercises
      .map((ex) => ({
        ...ex,
        meta: getExerciseMeta(ex, allExercises)
      }))
      .filter((ex) => {
        if (selectedMuscle !== 'todos' && !ex.meta.primarios.includes(selectedMuscle)) {
          return false;
        }
        if (q) {
          const primaryNames = ex.meta.primarios
            .map((id) => (MUSCLE_LABELS[id] || id).toLowerCase())
            .join(' ');
          if (!ex.name.toLowerCase().includes(q) && !primaryNames.includes(q)) {
            return false;
          }
        }
        return true;
      });

    if (selectedMuscle !== 'todos') {
      list.sort((a, b) => {
        const aMain = a.meta.primarios[0] === selectedMuscle ? 0 : 1;
        const bMain = b.meta.primarios[0] === selectedMuscle ? 0 : 1;
        return aMain - bMain;
      });
    }

    return list;
  }, [allExercises, selectedMuscle, search]);

  const handleSelectMuscleTab = (m) => {
    setSelectedMuscle(m);
    if (m !== 'todos' && customPrimarios.length <= 1) {
      setCustomPrimarios([m]);
      setCustomSecundarios((prev) => prev.filter((s) => s !== m));
    }
  };

  const toggleCustomPrimary = (mId) => {
    setCustomPrimarios((prev) => {
      let next;
      if (prev.includes(mId)) {
        if (prev.length === 1) return prev; // mínimo 1 músculo principal
        next = prev.filter((id) => id !== mId);
      } else {
        next = [...prev, mId];
      }
      setCustomSecundarios((sec) => sec.filter((id) => !next.includes(id)));
      if (next.length > 1) setCustomTipo('composto');
      return next;
    });
  };

  const toggleCustomSecondary = (mId) => {
    if (customPrimarios.includes(mId)) return;
    setCustomSecundarios((prev) => {
      const next = prev.includes(mId) ? prev.filter((id) => id !== mId) : [...prev, mId];
      if (next.length > 0 && customPrimarios.length === 1) {
        setCustomTipo('composto');
      }
      return next;
    });
  };

  const handleCreate = () => {
    if (!customName.trim() || customPrimarios.length === 0) return;
    const created = onCreateCustom?.({
      name: customName.trim(),
      primarios: customPrimarios,
      secundarios: customSecundarios,
      tipo: customTipo
    });
    if (created) {
      onSelect(created);
    }
    setCustomName('');
    setCustomSecundarios([]);
    setCustomOpen(false);
  };

  return (
    <div className={`fixed inset-0 ${zIndexClass} bg-black/80 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4`}>
      <div className="forja-card rounded-t-3xl sm:rounded-3xl w-full max-w-lg max-h-[90vh] flex flex-col overflow-hidden shadow-2xl animate-forja-slide">
        {/* Cabeçalho */}
        <div className="p-4 border-b border-white/[0.08] flex items-center justify-between">
          <div>
            <h3 className="text-base font-black text-white">{title}</h3>
            <p className="text-xs text-zinc-400">{subtitle}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl forja-surface text-zinc-400 hover:text-white"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Busca e filtro por músculo */}
        <div className="p-4 space-y-3 border-b border-white/[0.08]">
          <div className="relative">
            <Search className="w-4 h-4 text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Buscar exercício ou músculo..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 rounded-2xl bg-[#070709] border border-white/10 text-sm text-white placeholder:text-zinc-500 focus:outline-none focus:border-orange-500"
            />
          </div>

          <div className="flex gap-1.5 overflow-x-auto pb-1">
            <button
              type="button"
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
                  type="button"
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

        {/* Lista de exercícios */}
        <div className="flex-1 overflow-y-auto p-4 space-y-2">
          {filtered.length === 0 ? (
            <p className="text-center text-xs text-zinc-500 py-8">
              Nenhum exercício encontrado com esse filtro. Crie um customizado abaixo!
            </p>
          ) : (
            filtered.map((ex) => {
              const { primarios, secundarios, tipo, muscle } = ex.meta;
              return (
                <div
                  key={ex.id}
                  className="w-full p-3.5 rounded-2xl forja-surface hover:border-orange-500/40 flex items-center justify-between gap-2 transition"
                >
                  <button
                    type="button"
                    onClick={() =>
                      onSelect({
                        ...ex,
                        muscle,
                        primarios,
                        secundarios,
                        tipo
                      })
                    }
                    className="flex-1 flex items-center justify-between gap-3 text-left min-w-0"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <p className="text-sm font-bold text-white leading-snug">{ex.name}</p>
                        <span
                          className={`text-[9px] font-black uppercase px-1.5 py-0.5 rounded-md border ${
                            tipo === 'composto'
                              ? 'bg-orange-500/15 border-orange-500/35 text-orange-300'
                              : 'bg-cyan-500/10 border-cyan-500/30 text-cyan-300'
                          }`}
                        >
                          {tipo === 'composto' ? 'Composto' : 'Isolado'}
                        </span>
                      </div>

                      <div className="flex flex-wrap items-center gap-1 mt-1.5">
                        {primarios.map((pId) => (
                          <span
                            key={pId}
                            className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-orange-500/15 text-orange-300 border border-orange-500/25"
                          >
                            {MUSCLE_LABELS[pId] || pId}
                          </span>
                        ))}
                      </div>

                      {secundarios.length > 0 && (
                        <p className="text-[10px] text-zinc-500 mt-1">
                          Auxiliares: {secundarios.map((sId) => MUSCLE_LABELS[sId] || sId).join(', ')}
                        </p>
                      )}
                    </div>
                    <Plus className="w-5 h-5 text-orange-400 shrink-0" />
                  </button>

                  {onOpenGuide && (
                    <button
                      type="button"
                      onClick={() => onOpenGuide(ex)}
                      className="p-2 rounded-xl bg-[#070709] border border-white/10 text-zinc-400 hover:text-orange-400 shrink-0 transition"
                      title="Ver guia de execução"
                    >
                      <HelpCircle className="w-4 h-4" />
                    </button>
                  )}
                </div>
              );
            })
          )}
        </div>

        {/* Criador de exercício customizado */}
        {onCreateCustom && (
          <div className="p-3.5 border-t border-white/[0.08] bg-[#0a0b0e]">
            <button
              type="button"
              onClick={() => setCustomOpen((v) => !v)}
              className="w-full flex items-center justify-between text-xs font-bold text-zinc-300 hover:text-white"
            >
              <span className="flex items-center gap-1.5">
                <Plus className="w-3.5 h-3.5 text-orange-400" />
                Não encontrou? Criar exercício customizado
              </span>
              {customOpen ? (
                <ChevronUp className="w-4 h-4 text-zinc-400" />
              ) : (
                <ChevronDown className="w-4 h-4 text-zinc-400" />
              )}
            </button>

            {customOpen && (
              <div className="mt-3 space-y-2.5">
                <input
                  type="text"
                  placeholder="Nome do exercício (ex: Agachamento Sumô)..."
                  value={customName}
                  onChange={(e) => setCustomName(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl bg-[#070709] border border-white/10 text-sm text-white focus:outline-none focus:border-orange-500"
                />

                {/* Tipo Composto / Isolado */}
                <div className="grid grid-cols-2 gap-1.5">
                  {[
                    { id: 'composto', label: 'Composto' },
                    { id: 'isolado', label: 'Isolado' }
                  ].map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setCustomTipo(opt.id)}
                      className={`py-1.5 rounded-xl text-xs font-bold border transition ${
                        customTipo === opt.id
                          ? 'bg-orange-500/20 border-orange-500/50 text-orange-300'
                          : 'bg-[#070709] border-white/10 text-zinc-400'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>

                {/* Primários (1 ou mais) */}
                <div>
                  <p className="text-[11px] font-bold text-orange-400 mb-1.5">
                    Músculos Principais — recebem crédito de série ({customPrimarios.length}):
                  </p>
                  <div className="flex flex-wrap gap-1 max-h-24 overflow-y-auto">
                    {MUSCLE_GROUPS.map((m) => {
                      const active = customPrimarios.includes(m.id);
                      return (
                        <button
                          key={m.id}
                          type="button"
                          onClick={() => toggleCustomPrimary(m.id)}
                          className={`px-2 py-1 rounded-lg text-[11px] font-bold border transition ${
                            active
                              ? 'bg-orange-500 text-zinc-950 border-orange-500'
                              : 'bg-[#070709] border-white/10 text-zinc-400 hover:text-white'
                          }`}
                        >
                          {m.name}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Secundários opcionais */}
                <div>
                  <button
                    type="button"
                    onClick={() => setShowSecundarios((v) => !v)}
                    className="text-[11px] font-semibold text-zinc-400 hover:text-zinc-200 flex items-center gap-1"
                  >
                    {showSecundarios ? '▾' : '▸'} Auxiliares / Secundários (opcional
                    {customSecundarios.length > 0 ? `: ${customSecundarios.length}` : ''})
                  </button>
                  {showSecundarios && (
                    <div className="flex flex-wrap gap-1 mt-1.5 max-h-20 overflow-y-auto">
                      {MUSCLE_GROUPS.filter((m) => !customPrimarios.includes(m.id)).map((m) => {
                        const active = customSecundarios.includes(m.id);
                        return (
                          <button
                            key={m.id}
                            type="button"
                            onClick={() => toggleCustomSecondary(m.id)}
                            className={`px-2 py-1 rounded-lg text-[11px] font-bold border transition ${
                              active
                                ? 'bg-cyan-500/20 border-cyan-500/50 text-cyan-300'
                                : 'bg-[#070709] border-white/10 text-zinc-500 hover:text-zinc-200'
                            }`}
                          >
                            {m.name}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>

                <button
                  type="button"
                  onClick={handleCreate}
                  disabled={!customName.trim() || customPrimarios.length === 0}
                  className="w-full py-2.5 rounded-xl forja-ember-btn text-zinc-950 font-black text-xs disabled:opacity-40 transition"
                >
                  Criar e Selecionar
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
