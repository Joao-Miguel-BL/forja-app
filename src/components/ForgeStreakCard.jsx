import React, { useEffect, useId, useState } from 'react';
import { Pause, SlidersHorizontal } from 'lucide-react';

export function ForgeFlameIcon({ state = 'lit', className = 'w-5 h-5', ignite = false }) {
  const uid = useId().replace(/:/g, '');
  const isOff = state === 'off';
  const isBonus = state === 'bonus';

  return (
    <svg
      viewBox="0 0 24 24"
      className={`${className} ${ignite ? 'animate-forja-flame-ignite' : ''}`}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={`flame_${uid}`} x1="0%" y1="100%" x2="0%" y2="0%">
          <stop offset="0%" stopColor={isBonus ? '#ea580c' : '#c2410c'} />
          <stop offset="55%" stopColor={isBonus ? '#f97316' : '#f97316'} />
          <stop offset="100%" stopColor={isBonus ? '#fde047' : '#fbbf24'} />
        </linearGradient>
      </defs>

      {isOff ? (
        <path
          d="M12.5 3.2C12.5 3.2 17.6 7.5 17.6 13.1C17.6 17.3 15.1 20.5 12 20.5C8.9 20.5 6.4 17.5 6.4 13.7C6.4 10.6 8.3 8.1 9.8 6.8C9.8 9.2 11.4 10.4 12.6 9.3C13.4 8.5 12.3 5.4 12.5 3.2Z"
          fill="rgba(39, 39, 42, 0.35)"
          stroke="#3f3f46"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
      ) : (
        <>
          <path
            d="M12.5 2.8C12.5 2.8 18 7.3 18 13.2C18 17.6 15.3 20.8 12 20.8C8.7 20.8 6 17.7 6 13.7C6 10.5 8 7.9 9.7 6.5C9.7 9 11.4 10.3 12.7 9.1C13.6 8.2 12.3 5.1 12.5 2.8Z"
            fill={`url(#flame_${uid})`}
            stroke={isBonus ? '#fef08a' : '#fdba74'}
            strokeWidth="0.9"
            strokeLinejoin="round"
          />
          <path
            d="M12.1 11.6C12.1 11.6 14.5 13.5 14.5 15.8C14.5 17.4 13.4 18.6 12 18.6C10.6 18.6 9.5 17.4 9.5 15.8C9.5 14.4 10.5 13.4 11.1 12.8C11.1 13.7 11.7 14.1 12.1 13.7C12.4 13.3 12 12.4 12.1 11.6Z"
            fill={isBonus ? '#fef9c3' : '#fde68a'}
          />
        </>
      )}
    </svg>
  );
}

const SPARK_VECTORS = [
  { sx: '-18px', sy: '-16px', color: '#fde047' },
  { sx: '-10px', sy: '-24px', color: '#fb923c' },
  { sx: '4px', sy: '-26px', color: '#facc15' },
  { sx: '18px', sy: '-18px', color: '#f97316' },
  { sx: '22px', sy: '-6px', color: '#fde047' },
  { sx: '-22px', sy: '-4px', color: '#fb923c' }
];

export function ForgeHammerIgnition({ strikeKey = 0, compact = false, isBonus = false }) {
  const sizeClass = compact ? 'w-12 h-12' : 'w-28 h-24';

  return (
    <div
      key={strikeKey}
      className={`relative inline-flex items-center justify-center select-none ${sizeClass}`}
    >
      {/* Foguinho acendendo ao fundo do impacto */}
      <div
        className={`absolute ${
          compact ? 'top-0.5 right-0.5' : 'top-0 right-3'
        } pointer-events-none`}
      >
        <ForgeFlameIcon
          state={isBonus ? 'bonus' : 'lit'}
          ignite={true}
          className={compact ? 'w-4 h-4' : 'w-9 h-9'}
        />
      </div>

      {/* Faíscas do golpe na bigorna */}
      <div
        className={`absolute ${
          compact ? 'top-5 left-5' : 'top-11 left-12'
        } pointer-events-none`}
      >
        {SPARK_VECTORS.map((sp, idx) => (
          <span
            key={idx}
            className="animate-forja-spark absolute block rounded-full"
            style={{
              width: compact ? '3px' : '5px',
              height: compact ? '3px' : '5px',
              backgroundColor: sp.color,
              boxShadow: `0 0 6px ${sp.color}`,
              '--sx': sp.sx,
              '--sy': sp.sy
            }}
          />
        ))}
      </div>

      {/* Bigorna + Martelo minimalista */}
      <svg viewBox="0 0 64 56" className="w-full h-full overflow-visible" aria-hidden="true">
        {/* Bigorna industrial */}
        <path
          d="M12 37 H44 L48 33 H54 L49 41 H40 L37 47 H43 V51 H17 V47 H23 L20 41 H14 Z"
          fill="#27272a"
          stroke="#52525b"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
        <path d="M18 37 H42" stroke="#71717a" strokeWidth="1.5" strokeLinecap="round" />

        {/* Martelo animado descendo na bigorna */}
        <g className="animate-forja-hammer">
          {/* Cabo */}
          <path
            d="M31 24 L52 40"
            stroke="#a1a1aa"
            strokeWidth="3.2"
            strokeLinecap="round"
          />
          {/* Cabeça metálica do martelo */}
          <rect
            x="22"
            y="14"
            width="16"
            height="10"
            rx="2"
            transform="rotate(-32 30 19)"
            fill="#e4e4e7"
            stroke="#f97316"
            strokeWidth="1.4"
          />
        </g>
      </svg>
    </div>
  );
}

export function ForgeIgnitionOverlay({ event, onClose }) {
  useEffect(() => {
    if (!event) return undefined;
    const timer = setTimeout(() => {
      onClose?.();
    }, 2400);
    return () => clearTimeout(timer);
  }, [event, onClose]);

  if (!event) return null;

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-[70] bg-black/65 backdrop-blur-sm flex items-center justify-center p-4 cursor-pointer"
    >
      <div className="forja-grid-plate border border-orange-500/45 rounded-3xl px-7 py-6 max-w-xs w-full text-center shadow-2xl forja-ember-glow animate-forja-slide space-y-3">
        <div className="flex justify-center">
          <ForgeHammerIgnition strikeKey={event.id} compact={false} isBonus={event.isBonus} />
        </div>

        <div className="space-y-1">
          <p className="text-[10px] font-black uppercase tracking-[0.2em] text-orange-400">
            {event.isBonus ? 'DIA BÔNUS FORJADO' : 'CHAMA DA SEMANA ACESA'}
          </p>
          <p className="text-3xl font-black text-white tabular-nums leading-none">
            {event.streakCount} {event.streakCount === 1 ? 'DIA' : 'DIAS'}
          </p>
          <p className="text-xs text-zinc-400 tabular-nums pt-0.5">
            Semana: {event.thisWeekCount}/{event.displayGoal}
            {event.isBonus ? ' • Além da meta' : ''}
          </p>
        </div>
      </div>
    </div>
  );
}

export function ForgeStreakCard({ streakInfo, onOpenStreakSettings }) {
  const [replayKey, setReplayKey] = useState(0);
  const {
    currentStreak,
    bestStreak,
    displayGoal,
    protectionGoal,
    hasMidWeekProtection,
    thisWeekCount,
    thisWeekRegularCount,
    thisWeekBonusCount,
    isProtectedThisWeek,
    hitDisplayGoalThisWeek,
    remainingToProtect,
    remainingToDisplayGoal,
    isPaused
  } = streakInfo;

  let statusLine = '';
  if (isPaused) {
    statusLine = `Modo Pausa ativo • Sequência protegida (${thisWeekCount}/${displayGoal} nesta semana)`;
  } else if (thisWeekBonusCount > 0) {
    statusLine = `${thisWeekCount}/${displayGoal} da semana • +${thisWeekBonusCount} dia${
      thisWeekBonusCount > 1 ? 's' : ''
    } bônus forjado${thisWeekBonusCount > 1 ? 's' : ''}`;
  } else if (hitDisplayGoalThisWeek) {
    statusLine = `${thisWeekCount}/${displayGoal} da semana • Meta batida! Próximo treino vale bônus`;
  } else if (hasMidWeekProtection && isProtectedThisWeek) {
    statusLine = `${thisWeekCount}/${displayGoal} visual • Chama protegida (${protectionGoal}d), falta${
      remainingToDisplayGoal === 1 ? '' : 'm'
    } ${remainingToDisplayGoal} para nova meta`;
  } else if (hasMidWeekProtection) {
    statusLine = `${thisWeekCount}/${displayGoal} da semana • Faltam ${remainingToProtect} para proteger (${protectionGoal}d nesta sem.)`;
  } else {
    statusLine = `${thisWeekCount}/${displayGoal} da semana • ${
      remainingToProtect === 1
        ? 'Falta 1 para proteger a chama'
        : `Faltam ${remainingToProtect} para proteger a chama`
    }`;
  }

  return (
    <section
      className={`forja-grid-plate rounded-2xl px-4 py-3 border transition ${
        isPaused
          ? 'border-cyan-500/35'
          : isProtectedThisWeek && thisWeekCount > 0
            ? 'border-orange-500/45 shadow-[0_0_24px_-10px_rgba(249,115,22,0.5)]'
            : 'border-white/[0.08]'
      }`}
    >
      <div className="flex items-center justify-between gap-3">
        {/* Esquerda: Emblema clicável + Contagem da Ofensiva */}
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={() => setReplayKey((k) => k + 1)}
            title="Toque para acender a forja"
            className="w-11 h-11 rounded-xl bg-[#09090b] border border-orange-500/30 flex items-center justify-center shrink-0 hover:border-orange-400/60 transition active:scale-95"
          >
            {replayKey > 0 ? (
              <ForgeHammerIgnition
                strikeKey={replayKey}
                compact={true}
                isBonus={thisWeekBonusCount > 0}
              />
            ) : (
              <ForgeFlameIcon
                state={isPaused ? 'off' : currentStreak > 0 ? (thisWeekBonusCount > 0 ? 'bonus' : 'lit') : 'off'}
                className="w-6 h-6"
              />
            )}
          </button>

          <div className="min-w-0">
            <div className="flex items-baseline gap-2 flex-wrap">
              <span className="text-xl font-black text-white tabular-nums leading-none">
                {currentStreak}
              </span>
              <span className="text-[11px] font-black uppercase tracking-wider text-orange-400">
                {currentStreak === 1 ? 'dia de ofensiva' : 'dias de ofensiva'}
              </span>
              <span className="text-[11px] font-semibold text-zinc-500 tabular-nums">
                • Melhor: {bestStreak}
              </span>
            </div>

            <p className="text-[11px] text-zinc-400 mt-1 truncate">{statusLine}</p>
          </div>
        </div>

        {/* Direita: Atalho para configurar meta semanal */}
        <button
          type="button"
          onClick={onOpenStreakSettings}
          title="Editar meta semanal e Modo Pausa"
          className="px-2.5 py-1.5 rounded-xl forja-surface hover:border-orange-500/45 text-[11px] font-bold text-zinc-300 flex items-center gap-1 shrink-0 transition"
        >
          {isPaused ? (
            <Pause className="w-3.5 h-3.5 text-cyan-400" />
          ) : (
            <SlidersHorizontal className="w-3.5 h-3.5 text-orange-400" />
          )}
          <span className="hidden sm:inline">{displayGoal}d/sem</span>
        </button>
      </div>

      {/* Linha compacta de foguinhos da semana + bônus */}
      <div className="mt-2.5 pt-2 border-t border-white/[0.06] flex items-center justify-between gap-2 flex-wrap">
        <div className="flex items-center gap-1 flex-wrap">
          {Array.from({ length: displayGoal }, (_, idx) => {
            const lit = idx < thisWeekRegularCount;
            return (
              <div
                key={`reg_${idx}`}
                className={`w-6 h-6 rounded-lg flex items-center justify-center border transition ${
                  lit
                    ? 'bg-orange-500/15 border-orange-500/45'
                    : 'bg-[#09090b] border-white/[0.07]'
                }`}
              >
                <ForgeFlameIcon state={lit ? 'lit' : 'off'} className="w-4 h-4" />
              </div>
            );
          })}

          {thisWeekBonusCount > 0 && (
            <>
              {Array.from({ length: Math.min(3, thisWeekBonusCount) }, (_, idx) => (
                <div
                  key={`bon_${idx}`}
                  className="w-6 h-6 rounded-lg flex items-center justify-center border bg-amber-500/20 border-amber-400/60 shadow-[0_0_10px_-2px_rgba(250,204,21,0.65)]"
                >
                  <ForgeFlameIcon state="bonus" className="w-4 h-4" />
                </div>
              ))}
              <span className="ml-1 text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-md bg-amber-500/15 border border-amber-400/45 text-amber-300 tabular-nums">
                +{thisWeekBonusCount} BÔNUS
              </span>
            </>
          )}
        </div>

        <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-500 tabular-nums">
          Seg–Dom • {thisWeekCount}/{displayGoal}
        </span>
      </div>
    </section>
  );
}
