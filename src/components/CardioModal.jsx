import React, { useEffect, useState } from 'react';
import { HeartPulse, Pause, Play, RotateCcw, Square, X } from 'lucide-react';
import { CARDIO_INTENSITIES, CARDIO_MODALITIES } from '../data/gamification';
import { formatClock } from '../utils/helpers';

export function CardioModal({ todayCardio, onLog, onClose }) {
  const [mode, setMode] = useState('rapido'); // 'rapido' | 'vivo'
  const [modalityId, setModalityId] = useState('esteira');
  const [intensity, setIntensity] = useState('moderado');
  const [durationMin, setDurationMin] = useState(25);
  const [distanceKm, setDistanceKm] = useState('');

  // Cronômetro ao vivo
  const [liveSeconds, setLiveSeconds] = useState(0);
  const [liveRunning, setLiveRunning] = useState(false);

  useEffect(() => {
    if (!liveRunning) return;
    const t = setInterval(() => setLiveSeconds((s) => s + 1), 1000);
    return () => clearInterval(t);
  }, [liveRunning]);

  const selectedModality = CARDIO_MODALITIES.find((m) => m.id === modalityId) || CARDIO_MODALITIES[0];

  const handleSave = () => {
    const finalMin =
      mode === 'vivo'
        ? Math.max(1, Math.round(liveSeconds / 60))
        : Math.max(1, Number(durationMin) || 20);
    onLog({
      modalityId: selectedModality.id,
      modalityName: selectedModality.name,
      durationMin: finalMin,
      intensity,
      distanceKm
    });
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div className="forja-card rounded-t-3xl sm:rounded-3xl w-full max-w-md max-h-[90vh] overflow-y-auto p-5 shadow-2xl animate-forja-slide">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-rose-500/15 border border-rose-500/30 flex items-center justify-center text-rose-400">
              <HeartPulse className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-black text-white">Cardio Diário</h3>
              <p className="text-xs text-zinc-400 tabular-nums">
                Hoje: {todayCardio.mins} / {todayCardio.goal} min
              </p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 rounded-xl forja-surface text-zinc-400 hover:text-white">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Seletor de modo */}
        <div className="grid grid-cols-2 gap-2 p-1 rounded-2xl bg-[#070709] border border-white/[0.08] mb-4">
          <button
            onClick={() => setMode('rapido')}
            className={`py-2 rounded-xl text-xs font-bold transition ${
              mode === 'rapido' ? 'bg-rose-500 text-zinc-950' : 'text-zinc-400 hover:text-white'
            }`}
          >
            Registro Rápido
          </button>
          <button
            onClick={() => setMode('vivo')}
            className={`py-2 rounded-xl text-xs font-bold transition ${
              mode === 'vivo' ? 'bg-rose-500 text-zinc-950' : 'text-zinc-400 hover:text-white'
            }`}
          >
            Cronômetro ao Vivo
          </button>
        </div>

        {/* Modalidade */}
        <div className="mb-4">
          <label className="text-xs font-bold text-zinc-400 block mb-2">Modalidade</label>
          <div className="grid grid-cols-2 gap-2">
            {CARDIO_MODALITIES.map((m) => (
              <button
                key={m.id}
                onClick={() => setModalityId(m.id)}
                className={`p-2.5 rounded-xl text-xs font-bold border text-left transition ${
                  modalityId === m.id
                    ? 'bg-rose-500/15 border-rose-500/50 text-rose-300'
                    : 'forja-surface text-zinc-300 hover:bg-zinc-800'
                }`}
              >
                {m.name}
              </button>
            ))}
          </div>
        </div>

        {/* Duração: Rápido vs Ao Vivo */}
        {mode === 'rapido' ? (
          <div className="mb-4">
            <label className="text-xs font-bold text-zinc-400 block mb-2">Duração (minutos)</label>
            <div className="flex flex-wrap gap-1.5 mb-2.5">
              {[15, 20, 25, 30, 45].map((min) => (
                <button
                  key={min}
                  onClick={() => setDurationMin(min)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold border tabular-nums transition ${
                    Number(durationMin) === min
                      ? 'bg-rose-500 text-zinc-950 border-rose-500'
                      : 'forja-surface text-zinc-300'
                  }`}
                >
                  {min} min
                </button>
              ))}
            </div>
            <input
              type="number"
              inputMode="numeric"
              min="1"
              max="240"
              value={durationMin}
              onChange={(e) => setDurationMin(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#070709] border border-white/10 text-sm font-bold text-white tabular-nums focus:outline-none focus:border-rose-500"
            />
          </div>
        ) : (
          <div className="mb-4 forja-surface rounded-2xl p-4 text-center">
            <p className="text-4xl font-black tracking-wider text-white tabular-nums">{formatClock(liveSeconds)}</p>
            <div className="flex items-center justify-center gap-2.5 mt-4">
              <button
                onClick={() => setLiveRunning((r) => !r)}
                className={`px-5 py-2.5 rounded-xl font-bold text-xs flex items-center gap-1.5 transition ${
                  liveRunning ? 'bg-amber-500 text-zinc-950' : 'bg-rose-500 text-zinc-950'
                }`}
              >
                {liveRunning ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 fill-current" />}
                {liveRunning ? 'Pausar' : liveSeconds > 0 ? 'Retomar' : 'Iniciar'}
              </button>
              <button
                onClick={() => {
                  setLiveRunning(false);
                  setLiveSeconds(0);
                }}
                className="p-2.5 rounded-xl bg-zinc-800 text-zinc-300 hover:text-white"
                title="Zerar"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* Intensidade + Distância opcional */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-5">
          <div>
            <label className="text-xs font-bold text-zinc-400 block mb-1.5">Intensidade</label>
            <div className="grid grid-cols-3 gap-1">
              {CARDIO_INTENSITIES.map((it) => (
                <button
                  key={it.id}
                  onClick={() => setIntensity(it.id)}
                  className={`py-2 rounded-xl text-[11px] font-bold border transition ${
                    intensity === it.id
                      ? 'bg-orange-500/20 border-orange-500/50 text-orange-300'
                      : 'forja-surface text-zinc-400'
                  }`}
                >
                  {it.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="text-xs font-bold text-zinc-400 block mb-1.5">Distância (km • opcional)</label>
            <input
              type="number"
              inputMode="decimal"
              step="0.1"
              placeholder="Ex: 3.5"
              value={distanceKm}
              onChange={(e) => setDistanceKm(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-[#070709] border border-white/10 text-sm font-bold text-white tabular-nums focus:outline-none focus:border-rose-500"
            />
          </div>
        </div>

        <button
          onClick={handleSave}
          disabled={mode === 'vivo' && liveSeconds < 10}
          className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-rose-500 to-orange-500 hover:from-rose-400 hover:to-orange-400 disabled:opacity-40 text-zinc-950 font-black text-sm flex items-center justify-center gap-2 transition"
        >
          <Square className="w-4 h-4 fill-current" />
          Salvar Sessão de Cardio
        </button>
      </div>
    </div>
  );
}
