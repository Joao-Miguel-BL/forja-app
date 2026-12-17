import React, { useMemo, useState } from 'react';
import {
  Check,
  ChevronRight,
  Droplets,
  Flame,
  HeartPulse,
  ShieldCheck,
  Sliders,
  Sparkles,
  User
} from 'lucide-react';
import {
  buildTemplateRoutine,
  calculateSplitMuscleSummary,
  createLegacyV1Routine,
  generateRecommendedRoutine
} from '../data/routines';

const GOALS = [
  { id: 'massa', label: 'Ganhar Massa', desc: 'Hipertrofia e força progressiva', cardio: 20 },
  { id: 'emagrecer', label: 'Perder Peso / Definição', desc: 'Alto gasto calórico e cardio reforçado', cardio: 35 },
  { id: 'saude', label: 'Saúde / Condicionamento', desc: 'Equilíbrio muscular e disposição', cardio: 25 }
];

export function OnboardingModal({
  mode = 'new', // 'new' | 'v1-migration'
  initialProfile,
  legacyTargets,
  onComplete
}) {
  const [step, setStep] = useState(1);
  const [sex, setSex] = useState(initialProfile?.sex || 'masculino');
  const [goal, setGoal] = useState(initialProfile?.goal || 'massa');
  const [weightKg, setWeightKg] = useState(initialProfile?.weightKg || 80);
  const [heightCm, setHeightCm] = useState(initialProfile?.heightCm || 170);
  const [frequency, setFrequency] = useState(
    Math.min(7, Math.max(1, Number(initialProfile?.weeklyGoal) || 4))
  );

  const recommended = useMemo(
    () => generateRecommendedRoutine({ sex, goal, frequency }),
    [sex, goal, frequency]
  );

  const baseWater = Math.round((Number(weightKg) || 80) * 35);
  const activeWater = Math.round((Number(weightKg) || 80) * 40);
  const previewWaterGoal =
    mode === 'v1-migration' && initialProfile?.waterGoalMl
      ? initialProfile.waterGoalMl
      : goal === 'emagrecer' || frequency >= 4
        ? activeWater
        : baseWater;

  const finalize = ({ routine, openBuilder = false, keepExistingCardio = false }) => {
    const nextProfile = {
      ...initialProfile,
      sex,
      goal,
      weightKg: Number(weightKg) || 80,
      heightCm: Number(heightCm) || 170,
      waterGoalMl: previewWaterGoal,
      cardioGoalMin: keepExistingCardio
        ? initialProfile?.cardioGoalMin || recommended.cardioGoalMin
        : recommended.cardioGoalMin,
      weeklyGoal: frequency,
      restLargeSec: initialProfile?.restLargeSec ?? 120,
      restSmallSec: initialProfile?.restSmallSec ?? 60,
      profileV2Completed: true
    };
    onComplete({ profile: nextProfile, routine, openBuilder });
  };

  if (mode === 'v1-migration') {
    return (
      <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4">
        <div className="forja-card rounded-3xl w-full max-w-lg max-h-[92vh] overflow-y-auto p-6 shadow-2xl space-y-5 animate-forja-slide">
          <div className="flex items-start gap-3">
            <div className="w-12 h-12 rounded-2xl bg-[#16181d] border border-orange-500/40 p-1.5 shrink-0 forja-ember-glow">
              <img src="/icon-192.png" alt="FORJA" className="w-full h-full object-contain rounded-xl" />
            </div>
            <div>
              <span className="inline-flex items-center gap-1 text-[10px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-orange-500/15 border border-orange-500/30 text-orange-400">
                <Sparkles className="w-3 h-3" />
                Atualização V2
              </span>
              <h2 className="text-xl font-black text-white mt-1">Atualização v2 — Complete seu perfil</h2>
              <p className="text-xs text-zinc-400 mt-0.5">
                Seus treinos, histórico, PRs, XP, troféus e água foram 100% preservados.
              </p>
            </div>
          </div>

          <div className="p-3 rounded-2xl bg-emerald-950/25 border border-emerald-500/30 flex items-center gap-2.5 text-xs text-emerald-200">
            <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>Nenhuma informação da versão anterior será apagada ou sobrescrita.</span>
          </div>

          <ProfileFieldsForm
            sex={sex}
            setSex={setSex}
            goal={goal}
            setGoal={setGoal}
            weightKg={weightKg}
            setWeightKg={setWeightKg}
            heightCm={heightCm}
            setHeightCm={setHeightCm}
            frequency={frequency}
            setFrequency={setFrequency}
            baseWater={baseWater}
            activeWater={activeWater}
          />

          <div className="space-y-2.5 pt-2 border-t border-white/[0.08]">
            <p className="text-xs font-bold text-zinc-300">Como deseja seguir com sua ficha?</p>
            <button
              onClick={() =>
                finalize({
                  routine: createLegacyV1Routine(legacyTargets),
                  openBuilder: false,
                  keepExistingCardio: true
                })
              }
              className="w-full py-3.5 px-4 rounded-2xl forja-ember-btn text-zinc-950 font-black text-sm flex items-center justify-center gap-2 transition active:scale-[0.99]"
            >
              <Check className="w-4 h-4 stroke-[3]" />
              Manter minha ficha ABCD atual (editável)
            </button>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <button
                onClick={() => finalize({ routine: recommended.routine, openBuilder: false })}
                className="py-3 px-3 rounded-xl forja-surface hover:bg-zinc-800 text-xs font-bold text-zinc-200 transition"
              >
                Gerar ficha recomendada ({frequency}x)
              </button>
              <button
                onClick={() => finalize({ routine: buildTemplateRoutine('ZERO'), openBuilder: true })}
                className="py-3 px-3 rounded-xl forja-surface hover:bg-zinc-800 text-xs font-bold text-zinc-300 transition flex items-center justify-center gap-1.5"
              >
                <Sliders className="w-3.5 h-3.5 text-orange-400" />
                Montar nova do zero
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#070709] text-zinc-100 flex items-center justify-center p-4">
      <div className="forja-card rounded-3xl w-full max-w-lg p-6 shadow-2xl space-y-6 animate-forja-slide">
        {/* Cabeçalho com progresso de 2 etapas */}
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-[#16181d] border border-orange-500/40 p-1.5 shrink-0">
              <img src="/icon-192.png" alt="FORJA" className="w-full h-full object-contain rounded-xl" />
            </div>
            <div>
              <p className="text-[11px] font-black uppercase tracking-wider text-orange-400">
                Passo {step} de 2
              </p>
              <h1 className="text-lg font-black text-white">
                {step === 1 ? 'Configure seu Perfil' : 'Sua Ficha Recomendada'}
              </h1>
            </div>
          </div>
          <div className="flex gap-1.5">
            <span className={`h-1.5 w-8 rounded-full ${step >= 1 ? 'bg-orange-500' : 'bg-zinc-800'}`} />
            <span className={`h-1.5 w-8 rounded-full ${step >= 2 ? 'bg-orange-500' : 'bg-zinc-800'}`} />
          </div>
        </div>

        {step === 1 ? (
          <>
            <ProfileFieldsForm
              sex={sex}
              setSex={setSex}
              goal={goal}
              setGoal={setGoal}
              weightKg={weightKg}
              setWeightKg={setWeightKg}
              heightCm={heightCm}
              setHeightCm={setHeightCm}
              frequency={frequency}
              setFrequency={setFrequency}
              baseWater={baseWater}
              activeWater={activeWater}
            />

            <button
              onClick={() => setStep(2)}
              className="w-full py-3.5 rounded-2xl forja-ember-btn text-zinc-950 font-black text-sm flex items-center justify-center gap-2 transition active:scale-[0.99]"
            >
              Ver Ficha Recomendada
              <ChevronRight className="w-4 h-4 stroke-[3]" />
            </button>
          </>
        ) : (
          <>
            <div className="space-y-3">
              <div className="forja-surface rounded-2xl p-3.5 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-extrabold text-orange-400 uppercase tracking-wider">
                    Recomendação FORJA ({frequency} treinos)
                  </span>
                  <span className="text-[11px] font-bold text-zinc-400 capitalize">{sex}</span>
                </div>
                <p className="text-xs text-zinc-300 leading-relaxed">{recommended.summaryText}</p>
                <div className="flex flex-wrap gap-2 pt-1">
                  <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-1 rounded-xl bg-rose-500/10 border border-rose-500/25 text-rose-300">
                    <HeartPulse className="w-3.5 h-3.5" />
                    Cardio: {recommended.cardioGoalMin} min/dia
                  </span>
                  <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-1 rounded-xl bg-cyan-500/10 border border-cyan-500/25 text-cyan-300">
                    <Droplets className="w-3.5 h-3.5" />
                    Água: {previewWaterGoal.toLocaleString('pt-BR')} ml
                  </span>
                  <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-1 rounded-xl bg-orange-500/10 border border-orange-500/25 text-orange-300">
                    <Flame className="w-3.5 h-3.5" />
                    Meta: {frequency}x/sem
                  </span>
                </div>
              </div>

              <div className="max-h-64 overflow-y-auto space-y-2 pr-1">
                {recommended.routine.splits.map((sp) => {
                  const summary = calculateSplitMuscleSummary(sp.exercises || []);
                  return (
                    <div key={sp.id} className="forja-surface rounded-2xl p-3 space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-sm font-extrabold text-white">
                          <span className="text-orange-400 mr-1.5">{sp.code}</span>
                          {sp.name}
                        </p>
                        <span className="text-[11px] font-bold text-zinc-400 tabular-nums shrink-0">
                          {summary.totalExercises} ex. • {summary.totalPhysicalSets} séries
                        </span>
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {summary.musclesList.map((m) => (
                          <span
                            key={m.id}
                            className="text-[11px] px-2 py-0.5 rounded-lg bg-[#070709] border border-white/[0.08] text-zinc-300"
                          >
                            {m.name} • <span className="text-orange-400 font-bold">{m.sets}s</span>
                          </span>
                        ))}
                      </div>
                      {(sp.exercises || []).length > 0 && (
                        <div className="pt-1.5 border-t border-white/[0.06] space-y-1">
                          {sp.exercises.map((ex, i) => (
                            <div
                              key={ex.uid || i}
                              className="flex items-center justify-between text-[11px] text-zinc-400"
                            >
                              <span className="truncate pr-2">
                                {i + 1}. {ex.name}
                              </span>
                              <span className="font-bold text-zinc-300 tabular-nums shrink-0">
                                {ex.sets}× {ex.repRange || '8-12'}
                              </span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="space-y-2">
              <button
                onClick={() => finalize({ routine: recommended.routine, openBuilder: false })}
                className="w-full py-3.5 rounded-2xl forja-ember-btn text-zinc-950 font-black text-sm flex items-center justify-center gap-2 transition active:scale-[0.99]"
              >
                <Check className="w-4 h-4 stroke-[3]" />
                Usar Ficha Recomendada
              </button>

              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => finalize({ routine: recommended.routine, openBuilder: true })}
                  className="py-3 rounded-xl forja-surface hover:bg-zinc-800 text-xs font-bold text-zinc-200 transition"
                >
                  Usar e personalizar
                </button>
                <button
                  onClick={() => finalize({ routine: buildTemplateRoutine('ZERO'), openBuilder: true })}
                  className="py-3 rounded-xl forja-surface hover:bg-zinc-800 text-xs font-bold text-zinc-300 transition"
                >
                  Montar do zero
                </button>
              </div>

              <button
                onClick={() => setStep(1)}
                className="w-full py-2 text-xs font-semibold text-zinc-500 hover:text-zinc-300 transition"
              >
                ← Voltar e ajustar perfil
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

function ProfileFieldsForm({
  sex,
  setSex,
  goal,
  setGoal,
  weightKg,
  setWeightKg,
  heightCm,
  setHeightCm,
  frequency,
  setFrequency,
  baseWater,
  activeWater
}) {
  return (
    <div className="space-y-4">
      {/* Sexo / Foco */}
      <div>
        <label className="text-xs font-bold text-zinc-400 block mb-1.5 flex items-center gap-1.5">
          <User className="w-3.5 h-3.5 text-orange-400" />
          Sexo / Foco da Ficha
        </label>
        <div className="grid grid-cols-2 gap-2">
          {[
            { id: 'masculino', label: 'Masculino' },
            { id: 'feminino', label: 'Feminino' }
          ].map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => setSex(opt.id)}
              className={`py-2.5 rounded-xl text-sm font-bold border transition ${
                sex === opt.id
                  ? 'bg-orange-500/15 border-orange-500/60 text-orange-300'
                  : 'forja-surface text-zinc-400 hover:text-white'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* Objetivo */}
      <div>
        <label className="text-xs font-bold text-zinc-400 block mb-1.5">Objetivo Principal</label>
        <div className="space-y-1.5">
          {GOALS.map((g) => (
            <button
              key={g.id}
              type="button"
              onClick={() => setGoal(g.id)}
              className={`w-full p-2.5 rounded-xl border text-left flex items-center justify-between transition ${
                goal === g.id
                  ? 'bg-orange-500/15 border-orange-500/60'
                  : 'forja-surface hover:border-white/15'
              }`}
            >
              <div>
                <p className={`text-xs font-extrabold ${goal === g.id ? 'text-orange-300' : 'text-white'}`}>
                  {g.label}
                </p>
                <p className="text-[11px] text-zinc-400">{g.desc}</p>
              </div>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-rose-500/15 text-rose-300 border border-rose-500/25 shrink-0">
                Cardio {g.cardio}m
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Peso e Altura + Prévia Água */}
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="text-xs font-bold text-zinc-400 block mb-1">Peso (kg)</label>
          <input
            type="number"
            inputMode="decimal"
            value={weightKg}
            onChange={(e) => setWeightKg(e.target.value)}
            className="w-full px-3 py-2.5 rounded-xl bg-[#070709] border border-white/10 focus:border-orange-500 focus:outline-none text-sm font-bold text-white tabular-nums"
          />
        </div>
        <div>
          <label className="text-xs font-bold text-zinc-400 block mb-1">Altura (cm)</label>
          <input
            type="number"
            inputMode="numeric"
            value={heightCm}
            onChange={(e) => setHeightCm(e.target.value)}
            className="w-full px-3 py-2.5 rounded-xl bg-[#070709] border border-white/10 focus:border-orange-500 focus:outline-none text-sm font-bold text-white tabular-nums"
          />
        </div>
      </div>

      <div className="rounded-2xl bg-cyan-950/25 border border-cyan-500/30 p-3 flex items-center justify-between gap-2 text-xs">
        <div className="flex items-center gap-2 text-cyan-200">
          <Droplets className="w-4 h-4 text-cyan-400 shrink-0" />
          <span>Prévia de água para {Number(weightKg) || 80} kg:</span>
        </div>
        <span className="font-black text-cyan-300 tabular-nums">
          {baseWater.toLocaleString('pt-BR')}–{activeWater.toLocaleString('pt-BR')} ml
        </span>
      </div>

      {/* Frequência Semanal (Ofensiva) */}
      <div>
        <div className="flex items-center justify-between mb-1.5">
          <label className="text-xs font-bold text-zinc-400">Meta de Dias / Semana (Ofensiva)</label>
          <span className="text-xs font-black text-orange-400 tabular-nums">
            {frequency} {frequency === 1 ? 'dia/semana' : 'dias/semana'}
          </span>
        </div>
        <div className="grid grid-cols-7 gap-1.5">
          {[1, 2, 3, 4, 5, 6, 7].map((d) => (
            <button
              key={d}
              type="button"
              onClick={() => setFrequency(d)}
              className={`py-2.5 rounded-xl text-xs font-black border tabular-nums transition ${
                frequency === d
                  ? 'bg-orange-500 text-zinc-950 border-orange-500'
                  : 'forja-surface text-zinc-300 hover:text-white'
              }`}
            >
              {d}x
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
