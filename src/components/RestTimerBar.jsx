import React from 'react';
import { ChevronDown, ChevronUp, Clock, Pause, Play, SkipForward, Volume2, VolumeX, Zap } from 'lucide-react';

export function RestTimerBar({
  restSeconds,
  restTotal,
  restLabel,
  restRunning,
  restLargeSec = 120,
  restSmallSec = 60,
  autoStartRest,
  soundEnabled,
  expanded,
  onToggleExpand,
  onStartPreset,
  onToggleRun,
  onAdjust,
  onSkip,
  onToggleAuto,
  onToggleSound
}) {
  const mins = Math.floor(restSeconds / 60);
  const secs = restSeconds % 60;
  const formatted = `${mins}:${secs < 10 ? '0' : ''}${secs}`;

  const presets = [...new Set([restSmallSec, 90, restLargeSec])].sort((a, b) => a - b);

  return (
    <div className="fixed bottom-20 md:bottom-4 left-1/2 -translate-x-1/2 z-30 w-[94%] max-w-md">
      <div
        className={`bg-[#101114]/95 backdrop-blur-xl border rounded-2xl shadow-2xl overflow-hidden transition ${
          restRunning ? 'border-orange-500/50 forja-ember-glow' : 'border-white/[0.12]'
        }`}
      >
        <div className="px-3.5 py-2.5 flex items-center justify-between gap-2">
          <button onClick={onToggleExpand} className="flex items-center gap-2.5 text-left min-w-0">
            <div
              className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                restRunning ? 'bg-orange-500/20 text-orange-400 animate-pulse' : 'bg-zinc-800 text-zinc-400'
              }`}
            >
              <Clock className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <p className="text-[10px] uppercase tracking-wider text-zinc-400 font-bold truncate">
                {restLabel || 'Descanso'}
              </p>
              <p
                className={`text-lg font-black leading-none tabular-nums mt-0.5 ${
                  restRunning ? 'text-orange-400' : 'text-white'
                }`}
              >
                {formatted}
              </p>
            </div>
          </button>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              onClick={() => onAdjust(30)}
              className="px-2.5 py-2 rounded-xl forja-surface hover:bg-zinc-800 text-xs font-extrabold text-zinc-200 tabular-nums"
            >
              +30s
            </button>
            <button
              onClick={onToggleRun}
              className={`p-2 rounded-xl font-bold transition ${
                restRunning ? 'bg-amber-500 text-zinc-950' : 'bg-emerald-500 text-zinc-950'
              }`}
              title={restRunning ? 'Pausar' : 'Iniciar'}
            >
              {restRunning ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 fill-current" />}
            </button>
            <button
              onClick={onSkip}
              className="px-2.5 py-2 rounded-xl forja-surface hover:bg-zinc-800 text-xs font-bold text-zinc-300 flex items-center gap-1"
              title="Pular descanso"
            >
              <SkipForward className="w-3.5 h-3.5" />
              Pular
            </button>
            <button onClick={onToggleExpand} className="p-2 rounded-xl forja-surface text-zinc-400 hover:text-white">
              {expanded ? <ChevronDown className="w-4 h-4" /> : <ChevronUp className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {expanded && (
          <div className="px-3.5 pb-3 pt-2 border-t border-white/[0.08] space-y-2.5">
            <div className="grid grid-cols-4 gap-2">
              {presets.map((sec) => (
                <button
                  key={sec}
                  onClick={() => onStartPreset(sec, sec >= restLargeSec ? 'Músculo Grande' : 'Músculo Pequeno')}
                  className={`py-2 rounded-xl text-xs font-bold border tabular-nums transition ${
                    restTotal === sec
                      ? 'bg-orange-500/15 border-orange-500/45 text-orange-400'
                      : 'bg-[#070709] border-white/[0.08] text-zinc-300 hover:bg-zinc-800'
                  }`}
                >
                  {sec}s
                </button>
              ))}
              <button
                onClick={() => onAdjust(-15)}
                className="py-2 rounded-xl text-xs font-bold bg-[#070709] border border-white/[0.08] text-zinc-300 hover:text-white tabular-nums"
              >
                -15s
              </button>
            </div>

            <div className="flex items-center justify-between text-xs">
              <button
                onClick={onToggleAuto}
                className={`flex items-center gap-2 px-2.5 py-1.5 rounded-lg border ${
                  autoStartRest
                    ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
                    : 'bg-[#070709] border-white/[0.08] text-zinc-500'
                }`}
              >
                <Zap className="w-3.5 h-3.5" />
                Auto-iniciar ao concluir série: {autoStartRest ? 'ON' : 'OFF'}
              </button>

              <button
                onClick={onToggleSound}
                className="p-1.5 rounded-lg bg-[#070709] border border-white/[0.08] text-zinc-300"
              >
                {soundEnabled ? (
                  <Volume2 className="w-4 h-4 text-emerald-400" />
                ) : (
                  <VolumeX className="w-4 h-4 text-zinc-500" />
                )}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
