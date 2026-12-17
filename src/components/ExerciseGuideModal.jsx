import React, { useEffect, useState } from 'react';
import { ExternalLink, Pause, Play, ShieldAlert, Target, Wrench, X } from 'lucide-react';
import { getExerciseGuideData } from '../data/exerciseGuides';
import { MUSCLE_LABELS } from '../data/muscles';
import { MuscleMiniMap } from './MuscleHeatMap';

function GuideModalBody({ guide, onClose }) {
  const hasTwoPhotos = guide.images.length === 2;
  const [stepIndex, setStepIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(hasTwoPhotos);
  const [failedImages, setFailedImages] = useState({});

  const hasImageFailure =
    guide.images.length === 0 || Boolean(failedImages[0]) || Boolean(failedImages[1]);

  useEffect(() => {
    if (!isPlaying || !hasTwoPhotos || hasImageFailure) return undefined;
    const timer = setInterval(() => {
      setStepIndex((prev) => (prev === 0 ? 1 : 0));
    }, 1400);
    return () => clearInterval(timer);
  }, [isPlaying, hasTwoPhotos, hasImageFailure]);

  const handleSelectStep = (idx) => {
    setIsPlaying(false);
    setStepIndex(idx);
  };

  return (
    <div className="forja-card rounded-t-3xl sm:rounded-3xl w-full max-w-md max-h-[92vh] flex flex-col overflow-hidden shadow-2xl animate-forja-slide">
      {/* Cabeçalho */}
      <div className="p-4 border-b border-white/[0.08] flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex items-center gap-1.5 flex-wrap">
            <span
              className={`text-[9px] font-black uppercase px-1.5 py-0.5 rounded border ${
                guide.meta.tipo === 'composto'
                  ? 'bg-orange-500/15 border-orange-500/35 text-orange-300'
                  : 'bg-cyan-500/10 border-cyan-500/30 text-cyan-300'
              }`}
            >
              {guide.meta.tipo === 'composto' ? 'Composto' : 'Isolado'}
            </span>
            {guide.meta.primarios.map((mId) => (
              <span
                key={mId}
                className="text-[10px] font-bold px-2 py-0.5 rounded bg-[#161920] border border-white/[0.08] text-orange-400"
              >
                {MUSCLE_LABELS[mId] || mId}
              </span>
            ))}
          </div>
          <h3 className="text-base font-black text-white mt-1.5 leading-snug">{guide.name}</h3>
          {guide.meta.secundarios.length > 0 && (
            <p className="text-[11px] text-zinc-500 mt-0.5">
              Auxiliares:{' '}
              {guide.meta.secundarios.map((mId) => MUSCLE_LABELS[mId] || mId).join(', ')}
            </p>
          )}
        </div>

        <button
          type="button"
          onClick={onClose}
          className="p-2 rounded-xl forja-surface text-zinc-400 hover:text-white shrink-0"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Corpo com scroll */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {/* Visualizador Passo a Passo ou Fallback SVG */}
        {!hasImageFailure ? (
          <div className="space-y-2.5">
            <div className="relative aspect-[4/3] w-full rounded-2xl overflow-hidden bg-[#070709] border border-white/[0.08]">
              {guide.images.map((src, idx) => (
                <img
                  key={src}
                  src={src}
                  alt={`${guide.name} - Passo ${idx + 1}`}
                  onError={() =>
                    setFailedImages((prev) => ({
                      ...prev,
                      [idx]: true
                    }))
                  }
                  className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-300 ${
                    stepIndex === idx ? 'opacity-100' : 'opacity-0 pointer-events-none'
                  }`}
                />
              ))}

              <div className="absolute top-2.5 left-2.5 px-2.5 py-1 rounded-lg bg-[#070709]/85 backdrop-blur-sm border border-white/10 text-[11px] font-black text-white">
                {stepIndex === 0 ? 'Passo 1: Início' : 'Passo 2: Execução'}
              </div>
            </div>

            {/* Controles manuais + play/pause */}
            <div className="grid grid-cols-3 gap-1.5">
              <button
                type="button"
                onClick={() => handleSelectStep(0)}
                className={`py-2 rounded-xl text-xs font-bold border transition ${
                  stepIndex === 0
                    ? 'bg-orange-500 text-zinc-950 border-orange-500'
                    : 'forja-surface text-zinc-300 hover:text-white'
                }`}
              >
                Passo 1
              </button>
              <button
                type="button"
                onClick={() => handleSelectStep(1)}
                className={`py-2 rounded-xl text-xs font-bold border transition ${
                  stepIndex === 1
                    ? 'bg-orange-500 text-zinc-950 border-orange-500'
                    : 'forja-surface text-zinc-300 hover:text-white'
                }`}
              >
                Passo 2
              </button>
              <button
                type="button"
                onClick={() => setIsPlaying((v) => !v)}
                className="py-2 rounded-xl forja-surface hover:border-orange-500/45 text-xs font-bold text-zinc-200 flex items-center justify-center gap-1.5 transition"
              >
                {isPlaying ? (
                  <>
                    <Pause className="w-3.5 h-3.5 text-orange-400" />
                    Pausar
                  </>
                ) : (
                  <>
                    <Play className="w-3.5 h-3.5 text-orange-400" />
                    Alternar
                  </>
                )}
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-1.5">
            <MuscleMiniMap
              primarios={guide.meta.primarios}
              secundarios={guide.meta.secundarios}
            />
            <p className="text-[10px] text-center text-zinc-500">
              Diagrama anatômico de ativação (modo offline ou exercício customizado)
            </p>
          </div>
        )}

        {/* Dicas rápidas em PT-BR */}
        <div className="space-y-2">
          <div className="rounded-xl bg-[#070709] border border-white/[0.08] p-3">
            <p className="text-[10px] font-black uppercase tracking-wider text-orange-400 flex items-center gap-1.5 mb-1">
              <Wrench className="w-3 h-3" />
              Posição &amp; Ajuste
            </p>
            <p className="text-xs text-zinc-300 leading-relaxed">{guide.tips.posicao}</p>
          </div>

          <div className="rounded-xl bg-[#070709] border border-white/[0.08] p-3">
            <p className="text-[10px] font-black uppercase tracking-wider text-emerald-400 flex items-center gap-1.5 mb-1">
              <Target className="w-3 h-3" />
              Execução Correta
            </p>
            <p className="text-xs text-zinc-300 leading-relaxed">{guide.tips.execucao}</p>
          </div>

          <div className="rounded-xl bg-[#070709] border border-amber-500/25 p-3">
            <p className="text-[10px] font-black uppercase tracking-wider text-amber-400 flex items-center gap-1.5 mb-1">
              <ShieldAlert className="w-3 h-3" />
              Erro Comum a Evitar
            </p>
            <p className="text-xs text-zinc-300 leading-relaxed">{guide.tips.erroComum}</p>
          </div>
        </div>
      </div>

      {/* Rodapé com atalho de vídeo */}
      <div className="p-4 border-t border-white/[0.08] bg-[#0a0b0e]">
        <a
          href={guide.youtubeUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="w-full py-3 rounded-xl forja-surface hover:border-orange-500/50 text-xs font-bold text-zinc-200 flex items-center justify-center gap-2 transition"
        >
          <ExternalLink className="w-4 h-4 text-orange-400" />
          Ver execução em vídeo (YouTube)
        </a>
      </div>
    </div>
  );
}

export function ExerciseGuideModal({
  exercise,
  allExercises = [],
  onClose,
  zIndexClass = 'z-[80]'
}) {
  if (!exercise) return null;
  const guide = getExerciseGuideData(exercise, allExercises);

  return (
    <div
      className={`fixed inset-0 ${zIndexClass} bg-black/80 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4`}
    >
      <GuideModalBody key={`${guide.id}_${guide.name}`} guide={guide} onClose={onClose} />
    </div>
  );
}
