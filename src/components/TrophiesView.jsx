import React from 'react';
import { Crown, Trophy } from 'lucide-react';
import { TIER_STYLES, TROPHY_DEFINITIONS } from '../data/gamification';

export function TrophiesView({ trophyProgress, unlockedTrophies, dynamicTargets = {} }) {
  const pctTotal = Math.round((unlockedTrophies.length / TROPHY_DEFINITIONS.length) * 100);

  return (
    <div className="space-y-4">
      <div className="forja-card rounded-3xl p-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-black text-white">Sala de Troféus</h2>
            <p className="text-xs text-zinc-400">Musculação, Ofensiva Semanal, Cardio e Hidratação</p>
          </div>
          <div className="px-3 py-1.5 rounded-2xl bg-cyan-500/10 border border-cyan-500/30 text-sm font-black text-cyan-300 tabular-nums">
            {unlockedTrophies.length}/{TROPHY_DEFINITIONS.length}
          </div>
        </div>
        <div className="mt-3 h-2 bg-[#070709] rounded-full overflow-hidden border border-white/[0.06]">
          <div
            className="h-full bg-gradient-to-r from-amber-500 via-yellow-400 to-cyan-400 rounded-full transition-all duration-500"
            style={{ width: `${pctTotal}%` }}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {TROPHY_DEFINITIONS.map((t) => {
          const unlocked = unlockedTrophies.includes(t.id);
          const target = dynamicTargets[t.id] ?? t.target;
          const current = trophyProgress[t.id] || 0;
          const pct = Math.min(100, Math.round((current / target) * 100));
          const style = TIER_STYLES[t.tier];

          return (
            <div
              key={t.id}
              className={`rounded-3xl p-4 border transition ${
                unlocked ? `${style.bg} ${style.border}` : 'forja-card opacity-80'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <div
                    className={`w-10 h-10 rounded-2xl flex items-center justify-center border ${
                      unlocked
                        ? `${style.bg} ${style.border} ${style.text}`
                        : 'bg-[#070709] border-white/[0.08] text-zinc-600'
                    }`}
                  >
                    {t.tier === 'platina' ? <Crown className="w-5 h-5" /> : <Trophy className="w-5 h-5" />}
                  </div>
                  <div>
                    <span className={`text-[10px] font-black uppercase tracking-wider ${style.text}`}>
                      {style.label}
                    </span>
                    <h3 className="text-sm font-extrabold text-white leading-tight">{t.name}</h3>
                  </div>
                </div>
                {unlocked && (
                  <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/40">
                    OK
                  </span>
                )}
              </div>

              <p className="text-xs text-zinc-400 mt-2.5">{t.description}</p>

              <div className="mt-3">
                <div className="flex justify-between text-[11px] font-semibold text-zinc-400 mb-1 tabular-nums">
                  <span>Progresso</span>
                  <span>
                    {current.toLocaleString('pt-BR')} / {target.toLocaleString('pt-BR')}
                  </span>
                </div>
                <div className="h-2 bg-[#070709] rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${
                      unlocked ? style.bar : 'bg-zinc-600'
                    }`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
