import React, { useState } from 'react';
import { Award, CheckCircle2, Download, Share2, X } from 'lucide-react';
import { formatDateBR, formatDuration } from '../utils/helpers';
import { buildCardPayload, shareOrDownloadCard } from '../utils/shareCardCanvas';

export function WorkoutStoryCard({ cardData }) {
  return (
    <div className="relative rounded-3xl bg-[#070709] border border-white/10 p-5 overflow-hidden shadow-2xl">
      {/* Brilhos e textura de fundo */}
      <div className="absolute -top-16 left-1/2 -translate-x-1/2 w-64 h-44 bg-orange-500/20 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-16 left-1/2 -translate-x-1/2 w-56 h-36 bg-orange-600/15 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute top-0 inset-x-12 h-0.5 bg-gradient-to-r from-transparent via-orange-500 to-transparent" />

      <div className="relative z-10 space-y-4">
        {/* Topo com logo e rank */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-[#16181d] border border-orange-500/40 p-1 shrink-0">
              <img src="/icon-192.png" alt="FORJA" className="w-full h-full object-contain rounded-lg" />
            </div>
            <div>
              <p className="text-sm font-black tracking-[0.16em] text-white leading-none">FORJA</p>
              <p className="text-[10px] font-bold text-orange-400 mt-1">TREINO CONCLUÍDO</p>
            </div>
          </div>

          <span className="px-2.5 py-1 rounded-full bg-orange-500/15 border border-orange-500/40 text-[10px] font-black text-orange-300 tabular-nums">
            NV. {cardData.level} • {cardData.rankTitle}
          </span>
        </div>

        {/* Nome e data */}
        <div>
          <p className="text-[11px] font-semibold text-zinc-400">{formatDateBR(cardData.finishedAt)}</p>
          <h3 className="text-xl font-black text-white leading-tight mt-0.5">{cardData.splitName}</h3>
        </div>

        {/* Volume em destaque */}
        <div className="rounded-2xl bg-gradient-to-br from-orange-500/15 to-[#16181d] border border-orange-500/35 p-4">
          <p className="text-[10px] font-black uppercase tracking-wider text-orange-400">
            Volume Total Levantado
          </p>
          <p className="text-3xl font-black text-white tabular-nums mt-1">
            {(cardData.totalVolume || 0).toLocaleString('pt-BR')}{' '}
            <span className="text-base font-bold text-zinc-300">kg</span>
          </p>
        </div>

        {/* Métricas 2x2 */}
        <div className="grid grid-cols-2 gap-2.5">
          <div className="rounded-2xl bg-[#16181d] border border-white/[0.08] p-3">
            <p className="text-[10px] font-bold text-zinc-400">DURAÇÃO</p>
            <p className="text-base font-black text-white tabular-nums mt-0.5">
              {formatDuration(cardData.durationSec || 0)}
            </p>
          </div>
          <div className="rounded-2xl bg-[#16181d] border border-white/[0.08] p-3">
            <p className="text-[10px] font-bold text-zinc-400">SÉRIES</p>
            <p className="text-base font-black text-orange-400 tabular-nums mt-0.5">
              {cardData.totalSets} séries
            </p>
          </div>
          <div className="rounded-2xl bg-[#16181d] border border-white/[0.08] p-3">
            <p className="text-[10px] font-bold text-zinc-400">PRs BATIDOS</p>
            <p className="text-base font-black text-amber-400 tabular-nums mt-0.5">
              {cardData.prsBrokenCount}
            </p>
          </div>
          <div className="rounded-2xl bg-[#16181d] border border-white/[0.08] p-3">
            <p className="text-[10px] font-bold text-zinc-400">XP GANHO</p>
            <p className="text-base font-black text-emerald-400 tabular-nums mt-0.5">
              +{cardData.xpGained} XP
            </p>
          </div>
        </div>

        {/* Grupos trabalhados */}
        {cardData.musclesSummary?.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {cardData.musclesSummary.slice(0, 5).map((m, idx) => (
              <span
                key={idx}
                className="text-[10px] font-bold px-2 py-0.5 rounded-lg bg-white/[0.04] border border-white/[0.08] text-zinc-300"
              >
                {m}
              </span>
            ))}
          </div>
        )}

        <div className="pt-2 border-t border-white/[0.08] flex items-center justify-between text-[10px] font-black tracking-wider">
          <span className="text-zinc-500">FORJADO NO FERRO</span>
          <span className="text-orange-400">FORJA APP</span>
        </div>
      </div>
    </div>
  );
}

export function ShareCardModal({ record, levelInfo, onClose }) {
  const [exporting, setExporting] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');
  const cardData = buildCardPayload(record, levelInfo, record?.newPrsCount || 0);

  const handleExport = async () => {
    setExporting(true);
    setStatusMsg('');
    try {
      const res = await shareOrDownloadCard(cardData);
      if (res.method === 'shared') setStatusMsg('Card compartilhado!');
      else if (res.method === 'downloaded') setStatusMsg('Imagem PNG salva no dispositivo!');
    } catch (err) {
      console.error('Erro ao gerar card:', err);
      setStatusMsg('Não foi possível gerar a imagem.');
    } finally {
      setExporting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4">
      <div className="forja-card rounded-3xl w-full max-w-sm max-h-[92vh] overflow-y-auto p-5 shadow-2xl space-y-4 animate-forja-slide">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Award className="w-5 h-5 text-orange-400" />
            <h3 className="text-base font-black text-white">Card do Treino</h3>
          </div>
          <button onClick={onClose} className="p-2 rounded-xl forja-surface text-zinc-400 hover:text-white">
            <X className="w-5 h-5" />
          </button>
        </div>

        <WorkoutStoryCard cardData={cardData} />

        {statusMsg && (
          <p className="text-xs font-bold text-emerald-400 flex items-center justify-center gap-1.5">
            <CheckCircle2 className="w-4 h-4" />
            {statusMsg}
          </p>
        )}

        <button
          onClick={handleExport}
          disabled={exporting}
          className="w-full py-3.5 rounded-2xl forja-ember-btn text-zinc-950 font-black text-sm flex items-center justify-center gap-2 disabled:opacity-60 transition active:scale-[0.98]"
        >
          {typeof navigator !== 'undefined' && navigator.share ? (
            <Share2 className="w-4 h-4" />
          ) : (
            <Download className="w-4 h-4" />
          )}
          {exporting ? 'Gerando PNG...' : 'Salvar / Compartilhar Card'}
        </button>
      </div>
    </div>
  );
}
