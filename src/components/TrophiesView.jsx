import React, { useState } from 'react';
import { ForgeBadge } from './ForgeBadge';

const TABS = [
  { id: 'trilha', label: 'Sua Trilha' },
  { id: 'constancia', label: 'Constância' },
  { id: 'ficha', label: 'Músculos da Ficha' }
];

function formatUnitValue(val, unit) {
  const num = Number(val) || 0;
  if (unit === 'kg') return `${num.toLocaleString('pt-BR')} kg`;
  if (unit === 'h') return `${num.toLocaleString('pt-BR')}h`;
  if (unit === 'L') return `${num.toLocaleString('pt-BR')} L`;
  return `${num.toLocaleString('pt-BR')} ${unit}`;
}

export function TrophiesView({ achievementsState, onOpenFichaSettings }) {
  const [activeSubTab, setActiveSubTab] = useState('trilha');

  const {
    goalLabel,
    sections,
    totalMasteryLevel,
    forgedCount,
    totalCategories,
    nextMilestoneHero
  } = achievementsState;

  const currentItems = sections?.[activeSubTab] || [];
  const heroFilledSegments = nextMilestoneHero
    ? Math.min(10, Math.max(0, Math.round((nextMilestoneHero.pct / 100) * 10)))
    : 0;

  return (
    <div className="space-y-5 pb-6">
      {/* Cabeçalho de Resumo Industrial */}
      <header className="forja-card rounded-2xl p-4 border-white/[0.08]">
        <div className="flex items-start justify-between gap-3 flex-wrap">
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-[10px] font-black uppercase tracking-[0.18em] px-2 py-0.5 rounded bg-orange-500/15 border border-orange-500/35 text-orange-400">
                Trilha: {goalLabel}
              </span>
              <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-500">
                Maestria Infinita
              </span>
            </div>
            <h2 className="text-xl font-black text-white mt-1.5 tracking-tight">
              Conquistas &amp; Marcos
            </h2>
          </div>

          <div className="flex items-center gap-2">
            <div className="px-3 py-2 rounded-xl bg-[#09090b] border border-white/[0.08] text-right tabular-nums">
              <p className="text-[10px] font-bold uppercase tracking-wider text-zinc-500">
                Forjadas
              </p>
              <p className="text-sm font-black text-white">
                {forgedCount}
                <span className="text-zinc-500 font-semibold">/{totalCategories}</span>
              </p>
            </div>
            <div className="px-3 py-2 rounded-xl bg-[#09090b] border border-orange-500/30 text-right tabular-nums">
              <p className="text-[10px] font-bold uppercase tracking-wider text-orange-400">
                Maestria Geral
              </p>
              <p className="text-sm font-black text-orange-300">Nv. {totalMasteryLevel}</p>
            </div>
          </div>
        </div>
      </header>

      {/* Hero Card: Próximo Marco */}
      {nextMilestoneHero && (
        <section className="forja-grid-plate rounded-2xl p-4 sm:p-5 border border-white/[0.1] relative overflow-hidden">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-3.5 min-w-0">
              <ForgeBadge
                shape={nextMilestoneHero.shape}
                icon={nextMilestoneHero.icon}
                level={nextMilestoneHero.level}
                size="lg"
              />
              <div className="min-w-0">
                <p className="text-[10px] font-black uppercase tracking-[0.18em] text-orange-400">
                  Próximo Marco • {nextMilestoneHero.tierMeta.name} →{' '}
                  {nextMilestoneHero.level + 1 >= 6
                    ? `Prestígio ${nextMilestoneHero.level - 4}`
                    : `Tier ${nextMilestoneHero.level + 1}`}
                </p>
                <h3 className="text-base sm:text-lg font-black text-white truncate mt-0.5">
                  {nextMilestoneHero.name}
                </h3>
                <p className="text-xs text-zinc-400 truncate">
                  {nextMilestoneHero.description}
                </p>
              </div>
            </div>

            <div className="text-right shrink-0 tabular-nums">
              <p className="text-[10px] font-bold uppercase tracking-wider text-zinc-500">
                Faltam
              </p>
              <p className="text-2xl font-black text-white leading-tight">
                {nextMilestoneHero.remaining.toLocaleString('pt-BR')}
              </p>
              <p className="text-[10px] font-bold text-orange-400">
                {nextMilestoneHero.unit} (+{nextMilestoneHero.nextXp} XP)
              </p>
            </div>
          </div>

          {/* Barra segmentada (10 blocos) */}
          <div className="mt-4 space-y-1.5">
            <div className="grid grid-cols-10 gap-1">
              {Array.from({ length: 10 }, (_, idx) => {
                const filled = idx < heroFilledSegments;
                return (
                  <div
                    key={idx}
                    className={`h-2 rounded-sm transition-all duration-300 ${
                      filled
                        ? 'bg-gradient-to-r from-orange-600 to-amber-400 shadow-[0_0_8px_rgba(249,115,22,0.5)]'
                        : 'bg-[#09090b] border border-white/[0.07]'
                    }`}
                  />
                );
              })}
            </div>
            <div className="flex items-center justify-between text-[11px] font-bold text-zinc-400 tabular-nums">
              <span>
                Atual: {formatUnitValue(nextMilestoneHero.value, nextMilestoneHero.unit)}
              </span>
              <span>
                Alvo: {formatUnitValue(nextMilestoneHero.nextTarget, nextMilestoneHero.unit)} (
                {nextMilestoneHero.pct}%)
              </span>
            </div>
          </div>
        </section>
      )}

      {/* Navegação interna com abas finas (underline minimalista) */}
      <div className="border-b border-white/[0.08] flex items-center gap-6 overflow-x-auto">
        {TABS.map((t) => {
          const active = activeSubTab === t.id;
          const count = sections?.[t.id]?.length || 0;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setActiveSubTab(t.id)}
              className={`pb-2.5 text-xs font-black uppercase tracking-wider whitespace-nowrap border-b-2 transition flex items-center gap-1.5 ${
                active
                  ? 'border-orange-500 text-white'
                  : 'border-transparent text-zinc-500 hover:text-zinc-300'
              }`}
            >
              <span>{t.label}</span>
              <span
                className={`text-[10px] px-1.5 py-0.5 rounded tabular-nums ${
                  active ? 'bg-orange-500/20 text-orange-300' : 'bg-zinc-900 text-zinc-500'
                }`}
              >
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Lista de Conquistas */}
      {currentItems.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-zinc-800 p-8 text-center space-y-2">
          <p className="text-sm font-bold text-zinc-300">
            Nenhum músculo vinculado na sua ficha atual
          </p>
          <p className="text-xs text-zinc-500">
            Adicione exercícios na sua ficha para gerar conquistas de maestria muscular personalizadas.
          </p>
          {onOpenFichaSettings && (
            <button
              type="button"
              onClick={onOpenFichaSettings}
              className="mt-2 px-4 py-2 rounded-xl forja-surface hover:border-orange-500/45 text-xs font-bold text-orange-400 transition"
            >
              Configurar Minha Ficha
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {currentItems.map((item) => {
            const isWireframe = item.level === 0;
            const filledBars = Math.min(5, item.level);

            return (
              <article
                key={item.id}
                className={`rounded-2xl p-4 transition flex flex-col justify-between ${
                  isWireframe
                    ? 'bg-[#09090b]/70 border border-dashed border-zinc-800 opacity-75'
                    : item.isPrestige
                      ? 'forja-grid-plate border border-orange-500/50 shadow-[0_0_24px_-10px_rgba(249,115,22,0.5)]'
                      : 'forja-card border-white/[0.1]'
                }`}
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <ForgeBadge
                        shape={item.shape}
                        icon={item.icon}
                        level={item.level}
                        size="md"
                      />
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span
                            className={`text-[10px] font-black uppercase tracking-wider ${item.tierMeta.textClass}`}
                          >
                            {item.tierMeta.name}
                          </span>
                          {item.isPrestige && (
                            <span className="text-[9px] font-black uppercase tracking-wider px-1.5 py-0.5 rounded bg-orange-500/20 border border-orange-500/45 text-orange-300 tabular-nums">
                              PRESTÍGIO NV. {item.prestigeLevel}
                            </span>
                          )}
                        </div>
                        <h3 className="text-sm font-black text-white leading-snug truncate mt-0.5">
                          {item.name}
                        </h3>
                      </div>
                    </div>

                    <span className="text-[10px] font-bold text-zinc-500 tabular-nums shrink-0">
                      +{item.nextXp} XP
                    </span>
                  </div>

                  <p className="text-xs text-zinc-400 mt-2.5 leading-relaxed">
                    {item.description}
                  </p>
                </div>

                <div className="mt-3.5 space-y-2">
                  {/* 5 barras finas de maestria metálica */}
                  <div className="grid grid-cols-5 gap-1">
                    {Array.from({ length: 5 }, (_, idx) => {
                      const active = idx < filledBars;
                      return (
                        <div
                          key={idx}
                          className={`h-1 rounded-full transition-all ${
                            active ? item.tierMeta.barClass : 'bg-zinc-800/80'
                          }`}
                        />
                      );
                    })}
                  </div>

                  {/* Progresso para próximo marco */}
                  <div className="space-y-1">
                    <div className="flex items-center justify-between text-[11px] font-bold tabular-nums">
                      <span className={isWireframe ? 'text-zinc-500' : 'text-zinc-300'}>
                        {formatUnitValue(item.value, item.unit)}
                      </span>
                      <span className="text-zinc-500">
                        Próx: {formatUnitValue(item.nextTarget, item.unit)}
                      </span>
                    </div>
                    <div className="h-1.5 bg-[#070709] rounded-full overflow-hidden border border-white/[0.06]">
                      <div
                        className={`h-full rounded-full transition-all duration-500 ${
                          isWireframe ? 'bg-zinc-600' : item.tierMeta.barClass
                        }`}
                        style={{ width: `${item.pct}%` }}
                      />
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
