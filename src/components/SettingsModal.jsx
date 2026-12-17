import React, { useState } from 'react';
import {
  Clock,
  Droplets,
  Flame,
  HeartPulse,
  Layers,
  LogOut,
  Minus,
  Plus,
  RefreshCw,
  User,
  Volume2,
  X,
  Zap
} from 'lucide-react';
import { DEFAULT_PROFILE } from '../data/gamification';
import { generateRecommendedRoutine, normalizeRoutine } from '../data/routines';
import { RoutineBuilder } from './RoutineBuilder';

export function SettingsModal({
  initialTab = 'ficha',
  routine,
  profile,
  autoStartRest,
  soundEnabled,
  user,
  onToggleAutoRest,
  onToggleSound,
  onSave,
  onSignOut,
  onClose
}) {
  const [tab, setTab] = useState(initialTab);
  const [draftRoutine, setDraftRoutine] = useState(() => normalizeRoutine(routine));
  const [draftProfile, setDraftProfile] = useState({ ...DEFAULT_PROFILE, ...profile });

  const baseWater = Math.round((Number(draftProfile.weightKg) || 80) * 35);
  const activeWater = Math.round((Number(draftProfile.weightKg) || 80) * 40);

  const handleRegenerateRecommendation = () => {
    const rec = generateRecommendedRoutine({
      sex: draftProfile.sex || 'masculino',
      goal: draftProfile.goal || 'massa',
      frequency: Math.min(6, Math.max(2, Number(draftProfile.weeklyGoal) || 4))
    });
    setDraftRoutine(rec.routine);
    setDraftProfile((p) => ({ ...p, cardioGoalMin: rec.cardioGoalMin }));
    setTab('ficha');
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div className="forja-card rounded-t-3xl sm:rounded-3xl w-full max-w-xl max-h-[92vh] flex flex-col overflow-hidden shadow-2xl animate-forja-slide">
        {/* Cabeçalho */}
        <div className="p-4 sm:p-5 border-b border-white/[0.08] flex items-center justify-between">
          <div>
            <h3 className="text-lg font-black text-white">Configurações & Ficha</h3>
            <p className="text-xs text-zinc-400">Personalize sua ficha, metas, descanso e conta</p>
          </div>
          <button onClick={onClose} className="p-2 rounded-xl forja-surface text-zinc-400 hover:text-white">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Abas */}
        <div className="px-4 sm:px-5 pt-3">
          <div className="grid grid-cols-3 gap-1.5 p-1 rounded-2xl bg-[#070709] border border-white/[0.08]">
            {[
              { id: 'ficha', label: 'Minha Ficha', icon: Layers },
              { id: 'perfil', label: 'Meu Perfil', icon: User },
              { id: 'descanso', label: 'Descanso', icon: Clock }
            ].map((t) => {
              const Icon = t.icon;
              const active = tab === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setTab(t.id)}
                  className={`py-2 px-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition ${
                    active ? 'bg-orange-500 text-zinc-950' : 'text-zinc-400 hover:text-white'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  {t.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Conteúdo */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-5">
          {tab === 'ficha' && <RoutineBuilder routine={draftRoutine} onChange={setDraftRoutine} />}

          {tab === 'perfil' && (
            <div className="space-y-5">
              {/* Sexo e Objetivo */}
              <div className="space-y-3">
                <h4 className="text-xs font-black uppercase tracking-wider text-orange-400">
                  Perfil de Treino
                </h4>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    { id: 'masculino', label: 'Masculino' },
                    { id: 'feminino', label: 'Feminino' }
                  ].map((s) => (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => setDraftProfile((p) => ({ ...p, sex: s.id }))}
                      className={`py-2.5 rounded-xl text-xs font-bold border transition ${
                        draftProfile.sex === s.id
                          ? 'bg-orange-500/15 border-orange-500/50 text-orange-300'
                          : 'forja-surface text-zinc-400 hover:text-white'
                      }`}
                    >
                      {s.label}
                    </button>
                  ))}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  {[
                    { id: 'massa', label: 'Ganhar Massa' },
                    { id: 'emagrecer', label: 'Perder Peso' },
                    { id: 'saude', label: 'Saúde' }
                  ].map((g) => (
                    <button
                      key={g.id}
                      type="button"
                      onClick={() => setDraftProfile((p) => ({ ...p, goal: g.id }))}
                      className={`py-2.5 px-2 rounded-xl text-xs font-bold border transition ${
                        draftProfile.goal === g.id
                          ? 'bg-orange-500/15 border-orange-500/50 text-orange-300'
                          : 'forja-surface text-zinc-400 hover:text-white'
                      }`}
                    >
                      {g.label}
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={handleRegenerateRecommendation}
                  className="w-full py-2.5 px-3 rounded-xl bg-orange-500/10 hover:bg-orange-500/20 border border-orange-500/35 text-orange-300 text-xs font-bold flex items-center justify-center gap-1.5 transition"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  Refazer recomendação de ficha
                </button>
              </div>

              {/* Meta Semanal para Ofensiva */}
              <div className="space-y-2">
                <h4 className="text-xs font-black uppercase tracking-wider text-orange-400 flex items-center gap-1.5">
                  <Flame className="w-3.5 h-3.5" />
                  Meta Semanal (Ofensiva)
                </h4>
                <div className="grid grid-cols-6 gap-1.5">
                  {[2, 3, 4, 5, 6, 7].map((d) => (
                    <button
                      key={d}
                      type="button"
                      onClick={() => setDraftProfile((p) => ({ ...p, weeklyGoal: d }))}
                      className={`py-2.5 rounded-xl text-xs font-black border tabular-nums transition ${
                        (draftProfile.weeklyGoal || 4) === d
                          ? 'bg-orange-500 text-zinc-950 border-orange-500'
                          : 'forja-surface text-zinc-300 hover:text-white'
                      }`}
                    >
                      {d}x
                    </button>
                  ))}
                </div>
              </div>

              {/* Peso, Altura e Água */}
              <div className="space-y-3">
                <h4 className="text-xs font-black uppercase tracking-wider text-cyan-400 flex items-center gap-1.5">
                  <Droplets className="w-3.5 h-3.5" />
                  Corpo & Meta de Água
                </h4>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs text-zinc-400 font-semibold block mb-1">Peso (kg)</label>
                    <input
                      type="number"
                      value={draftProfile.weightKg}
                      onChange={(e) => setDraftProfile((p) => ({ ...p, weightKg: Number(e.target.value) }))}
                      className="w-full px-3 py-2 rounded-xl bg-[#070709] border border-white/10 text-sm font-bold text-white tabular-nums"
                    />
                  </div>
                  <div>
                    <label className="text-xs text-zinc-400 font-semibold block mb-1">Altura (cm)</label>
                    <input
                      type="number"
                      value={draftProfile.heightCm}
                      onChange={(e) => setDraftProfile((p) => ({ ...p, heightCm: Number(e.target.value) }))}
                      className="w-full px-3 py-2 rounded-xl bg-[#070709] border border-white/10 text-sm font-bold text-white tabular-nums"
                    />
                  </div>
                </div>

                <div className="bg-cyan-950/25 border border-cyan-500/30 rounded-2xl p-3 space-y-2">
                  <p className="text-[11px] text-cyan-200">
                    Cálculo para <strong>{draftProfile.weightKg || 80} kg</strong>:
                  </p>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setDraftProfile((p) => ({ ...p, waterGoalMl: baseWater }))}
                      className="p-2 rounded-xl forja-surface hover:bg-zinc-800 text-left"
                    >
                      <p className="text-[10px] text-zinc-400">Base (35 ml/kg)</p>
                      <p className="text-xs font-black text-cyan-300 tabular-nums">
                        {baseWater.toLocaleString('pt-BR')} ml
                      </p>
                    </button>
                    <button
                      type="button"
                      onClick={() => setDraftProfile((p) => ({ ...p, waterGoalMl: activeWater }))}
                      className="p-2 rounded-xl forja-surface hover:bg-zinc-800 text-left"
                    >
                      <p className="text-[10px] text-zinc-400">Treino/Cardio (40 ml/kg)</p>
                      <p className="text-xs font-black text-emerald-400 tabular-nums">
                        {activeWater.toLocaleString('pt-BR')} ml
                      </p>
                    </button>
                  </div>
                  <div>
                    <label className="text-[11px] text-zinc-400 font-semibold block mb-1">
                      Meta diária ativa (ml)
                    </label>
                    <input
                      type="number"
                      step="100"
                      value={draftProfile.waterGoalMl}
                      onChange={(e) => setDraftProfile((p) => ({ ...p, waterGoalMl: Number(e.target.value) }))}
                      className="w-full px-3 py-2 rounded-xl bg-[#070709] border border-white/10 text-sm font-bold text-cyan-300 tabular-nums"
                    />
                  </div>
                </div>
              </div>

              {/* Meta de Cardio */}
              <div className="space-y-2">
                <h4 className="text-xs font-black uppercase tracking-wider text-rose-400 flex items-center gap-1.5">
                  <HeartPulse className="w-3.5 h-3.5" />
                  Meta de Cardio Diário
                </h4>
                <div className="flex items-center justify-between p-3 rounded-2xl forja-surface">
                  <span className="text-sm font-bold text-zinc-200">Minutos por dia</span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        setDraftProfile((p) => ({ ...p, cardioGoalMin: Math.max(15, (p.cardioGoalMin || 25) - 5) }))
                      }
                      className="w-8 h-8 rounded-lg bg-zinc-800 hover:bg-zinc-700 font-bold text-white flex items-center justify-center"
                    >
                      <Minus className="w-4 h-4" />
                    </button>
                    <span className="w-12 text-center font-black text-rose-400 tabular-nums">
                      {draftProfile.cardioGoalMin}m
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setDraftProfile((p) => ({ ...p, cardioGoalMin: Math.min(90, (p.cardioGoalMin || 25) + 5) }))
                      }
                      className="w-8 h-8 rounded-lg bg-zinc-800 hover:bg-zinc-700 font-bold text-white flex items-center justify-center"
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>

              {/* Conta */}
              <div className="pt-4 border-t border-white/[0.08] space-y-3">
                <h4 className="text-xs font-black uppercase tracking-wider text-zinc-400">Conta</h4>
                <div className="flex items-center gap-3 p-3 rounded-2xl forja-surface">
                  {user?.photoURL ? (
                    <img
                      src={user.photoURL}
                      alt={user.displayName || 'Usuário'}
                      className="w-10 h-10 rounded-full border border-white/15 object-cover shrink-0"
                      referrerPolicy="no-referrer"
                    />
                  ) : (
                    <div className="w-10 h-10 rounded-full bg-orange-500/15 border border-orange-500/30 flex items-center justify-center text-orange-400 font-black text-sm shrink-0">
                      {(user?.displayName || user?.email || 'F').charAt(0).toUpperCase()}
                    </div>
                  )}
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-bold text-white truncate">{user?.displayName || 'Conta Google'}</p>
                    {user?.email && <p className="text-xs text-zinc-400 truncate">{user.email}</p>}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={onSignOut}
                  className="w-full py-3 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/30 text-rose-400 font-bold text-sm flex items-center justify-center gap-2 transition"
                >
                  <LogOut className="w-4 h-4" />
                  Sair da conta
                </button>
              </div>
            </div>
          )}

          {tab === 'descanso' && (
            <div className="space-y-4">
              <div>
                <h4 className="text-xs font-black uppercase tracking-wider text-orange-400 mb-1">
                  Tempos Padrão de Descanso Automático
                </h4>
                <p className="text-xs text-zinc-400">
                  Ao concluir uma série, o cronômetro inicia com o tempo correspondente ao grupo muscular do exercício.
                </p>
              </div>

              <div className="forja-surface rounded-2xl p-4 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <p className="text-sm font-extrabold text-white">Músculos Grandes</p>
                    <p className="text-[11px] text-zinc-400">Peito, Costas, Quadríceps, Posterior, Glúteos</p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() =>
                        setDraftProfile((p) => ({
                          ...p,
                          restLargeSec: Math.max(30, (p.restLargeSec ?? 120) - 15)
                        }))
                      }
                      className="w-8 h-8 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-white flex items-center justify-center"
                    >
                      <Minus className="w-4 h-4" />
                    </button>
                    <span className="w-14 text-center font-black text-orange-400 tabular-nums">
                      {draftProfile.restLargeSec ?? 120}s
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setDraftProfile((p) => ({
                          ...p,
                          restLargeSec: Math.min(300, (p.restLargeSec ?? 120) + 15)
                        }))
                      }
                      className="w-8 h-8 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-white flex items-center justify-center"
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>

              <div className="forja-surface rounded-2xl p-4 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <p className="text-sm font-extrabold text-white">Músculos Pequenos</p>
                    <p className="text-[11px] text-zinc-400">
                      Ombros, Trapézio, Bíceps, Tríceps, Antebraço, Panturrilha, Abdômen
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() =>
                        setDraftProfile((p) => ({
                          ...p,
                          restSmallSec: Math.max(15, (p.restSmallSec ?? 60) - 15)
                        }))
                      }
                      className="w-8 h-8 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-white flex items-center justify-center"
                    >
                      <Minus className="w-4 h-4" />
                    </button>
                    <span className="w-14 text-center font-black text-cyan-400 tabular-nums">
                      {draftProfile.restSmallSec ?? 60}s
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setDraftProfile((p) => ({
                          ...p,
                          restSmallSec: Math.min(240, (p.restSmallSec ?? 60) + 15)
                        }))
                      }
                      className="w-8 h-8 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-white flex items-center justify-center"
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>

              <div className="space-y-2 pt-2">
                <button
                  type="button"
                  onClick={onToggleAutoRest}
                  className="w-full p-3.5 rounded-2xl forja-surface flex items-center justify-between"
                >
                  <span className="flex items-center gap-2 text-xs font-bold text-zinc-200">
                    <Zap className="w-4 h-4 text-orange-400" />
                    Auto-iniciar descanso ao concluir série
                  </span>
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[11px] font-black ${
                      autoStartRest ? 'bg-emerald-500/20 text-emerald-300' : 'bg-zinc-800 text-zinc-500'
                    }`}
                  >
                    {autoStartRest ? 'ATIVO' : 'OFF'}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={onToggleSound}
                  className="w-full p-3.5 rounded-2xl forja-surface flex items-center justify-between"
                >
                  <span className="flex items-center gap-2 text-xs font-bold text-zinc-200">
                    <Volume2 className="w-4 h-4 text-cyan-400" />
                    Alerta sonoro ao finalizar descanso
                  </span>
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[11px] font-black ${
                      soundEnabled ? 'bg-emerald-500/20 text-emerald-300' : 'bg-zinc-800 text-zinc-500'
                    }`}
                  >
                    {soundEnabled ? 'ATIVO' : 'OFF'}
                  </span>
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Rodapé */}
        <div className="p-4 sm:p-5 border-t border-white/[0.08] flex gap-3 bg-[#0a0b0e]">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-3 rounded-xl forja-surface text-xs font-bold text-zinc-400 hover:text-white"
          >
            Cancelar
          </button>
          <button
            type="button"
            onClick={() => onSave({ routine: draftRoutine, profile: draftProfile })}
            className="flex-1 py-3 rounded-xl forja-ember-btn text-zinc-950 font-black text-sm transition active:scale-[0.99]"
          >
            Salvar Configurações
          </button>
        </div>
      </div>
    </div>
  );
}
