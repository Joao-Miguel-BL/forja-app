import React, { useState } from 'react';
import { Award, CheckCircle2, Download, Share2, Sparkles, TrendingUp } from 'lucide-react';
import { buildCardPayload, shareOrDownloadCard } from '../utils/shareCardCanvas';
import { ForgeBadge } from './ForgeBadge';
import { WorkoutStoryCard } from './ShareCardModal';

export function PostWorkoutModal({ summary, levelInfo, onClose }) {
  const { record, xpBreakdown, newPrsSession, newlyUnlockedTrophies, prevLevel, newLevel } = summary;
  const leveledUp = newLevel > prevLevel;
  const [exporting, setExporting] = useState(false);
  const [shareMsg, setShareMsg] = useState('');

  const cardData = buildCardPayload(record, levelInfo, newPrsSession.length);

  const handleShare = async () => {
    setExporting(true);
    setShareMsg('');
    try {
      const res = await shareOrDownloadCard(cardData);
      if (res.method === 'shared') setShareMsg('Card compartilhado!');
      else if (res.method === 'downloaded') setShareMsg('Card PNG baixado com sucesso!');
    } catch (err) {
      console.error('Erro ao compartilhar card:', err);
      setShareMsg('Não foi possível exportar o card.');
    } finally {
      setExporting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4">
      <div className="forja-card border-orange-500/40 rounded-3xl w-full max-w-md p-5 sm:p-6 shadow-2xl max-h-[92vh] overflow-y-auto space-y-4 animate-forja-slide">
        <div className="text-center">
          <div
            className={`w-14 h-14 rounded-2xl forja-ember-btn flex items-center justify-center mx-auto ${
              leveledUp ? 'animate-forja-glow' : ''
            }`}
          >
            <Award className="w-8 h-8 text-zinc-950" />
          </div>
          <h2 className="text-2xl font-black text-white mt-3">TREINO FORJADO!</h2>
          <p className="text-xs text-zinc-400 mt-0.5">{record.splitName}</p>

          {leveledUp && (
            <div className="mt-3 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/20 border border-amber-500/45 text-amber-300 text-xs font-black animate-forja-pop">
              <Sparkles className="w-3.5 h-3.5" />
              LEVEL UP! Nível {prevLevel} → Nível {newLevel}
            </div>
          )}
        </div>

        {/* Card Stories pronto para print / compartilhar */}
        <WorkoutStoryCard cardData={cardData} />

        {/* Detalhamento de XP */}
        <div className="forja-surface rounded-2xl p-3.5 space-y-1.5 text-xs tabular-nums">
          <div className="flex justify-between text-zinc-300">
            <span>Séries concluídas ({record.totalSets} × 10)</span>
            <span className="font-bold text-orange-400">+{xpBreakdown.xpSets} XP</span>
          </div>
          <div className="flex justify-between text-zinc-300">
            <span>Metas batidas ({record.goalsHit.length})</span>
            <span className="font-bold text-emerald-400">+{xpBreakdown.xpGoals} XP</span>
          </div>
          <div className="flex justify-between text-zinc-300">
            <span>Novos PRs ({newPrsSession.length})</span>
            <span className="font-bold text-amber-400">+{xpBreakdown.xpPrs} XP</span>
          </div>
          <div className="flex justify-between text-zinc-300">
            <span>Conclusão de treino</span>
            <span className="font-bold text-cyan-400">+{xpBreakdown.xpCompletion} XP</span>
          </div>
          {(xpBreakdown.xpAchievements || 0) > 0 && (
            <div className="flex justify-between text-zinc-300">
              <span>Conquistas forjadas</span>
              <span className="font-bold text-orange-300">+{xpBreakdown.xpAchievements} XP</span>
            </div>
          )}
        </div>

        {newPrsSession.length > 0 && (
          <div>
            <p className="text-xs font-bold text-amber-400 mb-2 flex items-center gap-1.5">
              <TrendingUp className="w-4 h-4" />
              Novos Recordes Pessoais
            </p>
            <div className="space-y-1.5">
              {newPrsSession.map((pr, i) => (
                <div
                  key={i}
                  className="flex justify-between items-center text-xs px-3 py-2 rounded-xl bg-amber-950/30 border border-amber-500/30 tabular-nums"
                >
                  <span className="font-semibold text-amber-100">{pr.exerciseName}</span>
                  <span className="font-black text-amber-400">{pr.weight} kg</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {newlyUnlockedTrophies.length > 0 && (
          <div>
            <p className="text-xs font-bold text-orange-400 mb-2 flex items-center gap-1.5 uppercase tracking-wider">
              <Award className="w-4 h-4" />
              Marcos Forjados
            </p>
            <div className="space-y-1.5">
              {newlyUnlockedTrophies.map((t) => (
                <div
                  key={t.id}
                  className="px-3 py-2 rounded-xl bg-[#09090b] border border-orange-500/35 flex items-center justify-between gap-2.5"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <ForgeBadge shape={t.shape} icon={t.icon} level={t.level} size="xs" />
                    <div className="min-w-0">
                      <p className="text-xs font-black text-white truncate">{t.name}</p>
                      <p className="text-[10px] font-bold text-orange-400">{t.tierName}</p>
                    </div>
                  </div>
                  <span className="text-[11px] font-black text-emerald-400 tabular-nums shrink-0">
                    +{t.xpGained} XP
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {shareMsg && (
          <p className="text-xs font-bold text-emerald-400 flex items-center justify-center gap-1.5">
            <CheckCircle2 className="w-4 h-4" />
            {shareMsg}
          </p>
        )}

        <div className="space-y-2.5 pt-1">
          <button
            onClick={handleShare}
            disabled={exporting}
            className="w-full py-3.5 rounded-2xl forja-ember-btn text-zinc-950 font-black text-sm flex items-center justify-center gap-2 disabled:opacity-60 transition"
          >
            {typeof navigator !== 'undefined' && navigator.share ? (
              <Share2 className="w-4 h-4" />
            ) : (
              <Download className="w-4 h-4" />
            )}
            {exporting ? 'Gerando PNG...' : 'Salvar / Compartilhar Card'}
          </button>

          <button
            onClick={onClose}
            className="w-full py-3.5 rounded-2xl bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-black text-sm transition"
          >
            Continuar
          </button>
        </div>
      </div>
    </div>
  );
}
