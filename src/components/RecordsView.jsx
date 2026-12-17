import React, { useMemo, useState } from 'react';
import { Droplets, HeartPulse, Medal, Search, TrendingUp } from 'lucide-react';
import { getExerciseMeta } from '../data/exercises';
import { MUSCLE_GROUPS, MUSCLE_LABELS } from '../data/muscles';

export function RecordsView({ prs, lifetimeStats, allExercises = [], onOpenEvolution }) {
  const [filterMuscle, setFilterMuscle] = useState('todos');
  const [search, setSearch] = useState('');

  const list = useMemo(() => {
    return Object.entries(prs)
      .map(([id, data]) => {
        const meta = getExerciseMeta({ ...data, exerciseId: id }, allExercises);
        return {
          id,
          ...data,
          normMuscle: meta.muscle,
          primarios: meta.primarios
        };
      })
      .filter((item) => {
        if (filterMuscle !== 'todos' && !item.primarios.includes(filterMuscle)) return false;
        if (search && !item.exerciseName.toLowerCase().includes(search.toLowerCase())) return false;
        return true;
      })
      .sort((a, b) => b.weight - a.weight);
  }, [prs, filterMuscle, search, allExercises]);

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-xl font-black text-white">Recordes & Totais</h2>
        <p className="text-xs text-zinc-400">Toque em qualquer recorde para ver o gráfico de evolução</p>
      </div>

      {/* Cards de estatísticas totais */}
      <div className="grid grid-cols-2 gap-3">
        <div className="forja-card border-rose-500/25 rounded-2xl p-4">
          <div className="flex items-center gap-2 text-rose-400 text-xs font-bold">
            <HeartPulse className="w-4 h-4" />
            Total de Cardio
          </div>
          <p className="text-2xl font-black text-white mt-1.5 tabular-nums">
            {lifetimeStats.totalCardioMinutes} <span className="text-xs font-semibold text-zinc-400">min</span>
          </p>
        </div>

        <div className="forja-card border-cyan-500/25 rounded-2xl p-4">
          <div className="flex items-center gap-2 text-cyan-400 text-xs font-bold">
            <Droplets className="w-4 h-4" />
            Total de Água
          </div>
          <p className="text-2xl font-black text-white mt-1.5 tabular-nums">
            {lifetimeStats.totalWaterLiters.toFixed(1)} <span className="text-xs font-semibold text-zinc-400">litros</span>
          </p>
        </div>
      </div>

      {/* Busca e filtro pelos 12 grupos */}
      <div className="space-y-2.5">
        <div className="relative">
          <Search className="w-4 h-4 text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Buscar exercício..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 rounded-2xl forja-card text-sm text-white placeholder:text-zinc-500 focus:outline-none focus:border-orange-500"
          />
        </div>

        <div className="flex gap-1.5 overflow-x-auto pb-1">
          <button
            onClick={() => setFilterMuscle('todos')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold shrink-0 border transition ${
              filterMuscle === 'todos'
                ? 'bg-orange-500/15 border-orange-500/45 text-orange-400'
                : 'forja-card text-zinc-400'
            }`}
          >
            Todos
          </button>
          {MUSCLE_GROUPS.map((m) => (
            <button
              key={m.id}
              onClick={() => setFilterMuscle(m.id)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold shrink-0 border transition ${
                filterMuscle === m.id
                  ? 'bg-orange-500/15 border-orange-500/45 text-orange-400'
                  : 'forja-card text-zinc-400'
              }`}
            >
              {m.name}
            </button>
          ))}
        </div>
      </div>

      {list.length === 0 ? (
        <div className="forja-card rounded-3xl p-10 text-center">
          <Medal className="w-10 h-10 text-zinc-600 mx-auto mb-3" />
          <p className="text-sm font-bold text-zinc-300">Nenhum recorde registrado ainda</p>
          <p className="text-xs text-zinc-500 mt-1">
            Finalize treinos com cargas registradas para desbloquear sua galeria de PRs.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {list.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => onOpenEvolution(item.id, item.exerciseName)}
              className="forja-card hover:border-orange-500/40 rounded-2xl p-4 flex items-center justify-between gap-3 text-left transition"
            >
              <div className="min-w-0">
                <span className="text-[10px] font-black uppercase tracking-wider text-orange-400">
                  {item.primarios.map((m) => MUSCLE_LABELS[m] || m).join(' • ')}
                </span>
                <h3 className="text-sm font-extrabold text-white truncate">{item.exerciseName}</h3>
                <p className="text-[11px] text-zinc-500 mt-0.5 flex items-center gap-1">
                  <span>{new Date(item.date).toLocaleDateString('pt-BR')}</span>
                  <TrendingUp className="w-3 h-3 text-orange-400/70" />
                </p>
              </div>
              <div className="text-right shrink-0 bg-amber-500/10 border border-amber-500/30 rounded-2xl px-3 py-2 tabular-nums">
                <p className="text-lg font-black text-amber-400 leading-none">{item.weight} kg</p>
                <p className="text-[10px] font-semibold text-amber-200/70 mt-0.5">{item.reps} reps</p>
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
