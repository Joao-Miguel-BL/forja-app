import React, { useMemo, useState } from 'react';
import {
  Check,
  Copy,
  Download,
  Share2,
  ShieldCheck,
  X
} from 'lucide-react';
import { calculateSplitMuscleSummary } from '../data/routines';
import {
  buildRoutineShareUrl,
  decodeRoutineFromShare,
  encodeRoutineForShare
} from '../utils/routineShare';

export function RoutineShareModal({
  mode = 'export', // 'export' | 'import-input' | 'import-preview'
  routine,
  allExercises = [],
  initialImportData = null,
  onApplyImportedRoutine,
  onClose
}) {
  const [stepMode, setStepMode] = useState(
    initialImportData ? 'import-preview' : mode
  );
  const [importInput, setImportInput] = useState('');
  const [importError, setImportError] = useState('');
  const [previewPayload, setPreviewPayload] = useState(initialImportData);
  const [copiedField, setCopiedField] = useState('');

  const shareCode = useMemo(
    () => (stepMode === 'export' ? encodeRoutineForShare(routine, allExercises) : ''),
    [stepMode, routine, allExercises]
  );
  const shareUrl = useMemo(
    () => (shareCode ? buildRoutineShareUrl(shareCode) : ''),
    [shareCode]
  );

  const copyText = async (text, fieldKey) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedField(fieldKey);
      setTimeout(() => setCopiedField(''), 2200);
    } catch {
      setCopiedField('');
    }
  };

  const handleNativeShare = async () => {
    if (!shareUrl) return;
    if (typeof navigator !== 'undefined' && navigator.share) {
      try {
        await navigator.share({
          title: 'Minha Ficha FORJA',
          text: 'Bora treinar! Abre esse link para importar minha ficha direto no FORJA:',
          url: shareUrl
        });
        return;
      } catch {
        // Fallback para copiar link
      }
    }
    copyText(shareUrl, 'link');
  };

  const handleParseImport = () => {
    const res = decodeRoutineFromShare(importInput, allExercises);
    if (!res.ok) {
      setImportError(res.error || 'Código inválido.');
      return;
    }
    setImportError('');
    setPreviewPayload(res);
    setStepMode('import-preview');
  };

  return (
    <div className="fixed inset-0 z-[85] bg-black/80 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div className="forja-card rounded-t-3xl sm:rounded-3xl w-full max-w-lg max-h-[90vh] flex flex-col overflow-hidden shadow-2xl animate-forja-slide">
        {/* Cabeçalho */}
        <div className="p-4 border-b border-white/[0.08] flex items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-black text-white">
              {stepMode === 'export'
                ? 'Compartilhar Ficha'
                : stepMode === 'import-preview'
                  ? 'Prévia da Ficha Recebida'
                  : 'Importar Ficha'}
            </h3>
            <p className="text-xs text-zinc-400">
              {stepMode === 'export'
                ? 'Link limpo apenas com treinos, exercícios e séries (sem dados pessoais).'
                : 'Seus históricos, PRs, XP e ofensiva permanecem 100% intactos.'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl forja-surface text-zinc-400 hover:text-white shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {stepMode === 'export' && (
            <>
              <div className="rounded-2xl bg-[#070709] border border-white/[0.08] p-3.5 space-y-2">
                <p className="text-[11px] font-bold uppercase tracking-wider text-orange-400">
                  Link pronto para WhatsApp
                </p>
                <p className="text-xs text-zinc-300 break-all font-mono bg-[#0f1115] p-2.5 rounded-xl border border-white/[0.06] max-h-24 overflow-y-auto">
                  {shareUrl}
                </p>
                <div className="grid grid-cols-2 gap-2 pt-1">
                  <button
                    type="button"
                    onClick={handleNativeShare}
                    className="py-2.5 px-3 rounded-xl forja-ember-btn text-zinc-950 font-black text-xs flex items-center justify-center gap-1.5"
                  >
                    <Share2 className="w-3.5 h-3.5" />
                    Compartilhar
                  </button>
                  <button
                    type="button"
                    onClick={() => copyText(shareUrl, 'link')}
                    className="py-2.5 px-3 rounded-xl forja-surface hover:border-orange-500/45 text-zinc-200 font-bold text-xs flex items-center justify-center gap-1.5"
                  >
                    {copiedField === 'link' ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-400" />
                        Link Copiado!
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5 text-orange-400" />
                        Copiar Link
                      </>
                    )}
                  </button>
                </div>
              </div>

              <div className="rounded-2xl bg-[#070709] border border-white/[0.08] p-3.5 space-y-2">
                <div className="flex items-center justify-between">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-zinc-400">
                    Código de Texto (alternativa)
                  </p>
                  <button
                    type="button"
                    onClick={() => copyText(shareCode, 'code')}
                    className="text-[11px] font-bold text-orange-400 hover:text-orange-300 flex items-center gap-1"
                  >
                    {copiedField === 'code' ? (
                      <>
                        <Check className="w-3 h-3 text-emerald-400" />
                        Copiado!
                      </>
                    ) : (
                      <>
                        <Copy className="w-3 h-3" />
                        Copiar Código
                      </>
                    )}
                  </button>
                </div>
                <p className="text-[11px] text-zinc-400 break-all font-mono bg-[#0f1115] p-2.5 rounded-xl border border-white/[0.06] max-h-20 overflow-y-auto">
                  {shareCode}
                </p>
              </div>
            </>
          )}

          {stepMode === 'import-input' && (
            <div className="space-y-3">
              <div>
                <label className="text-xs font-bold text-zinc-300 block mb-1.5">
                  Cole aqui o link ou código da ficha
                </label>
                <textarea
                  rows={4}
                  value={importInput}
                  onChange={(e) => {
                    setImportInput(e.target.value);
                    setImportError('');
                  }}
                  placeholder="https://.../?importFicha=... ou código direto"
                  className="w-full px-3 py-2.5 rounded-2xl bg-[#070709] border border-white/10 focus:border-orange-500 focus:outline-none text-xs font-mono text-zinc-100 placeholder:text-zinc-600"
                />
              </div>

              {importError && (
                <p className="text-xs font-bold text-rose-400">{importError}</p>
              )}

              <button
                type="button"
                onClick={handleParseImport}
                disabled={!importInput.trim()}
                className="w-full py-3 rounded-xl forja-ember-btn text-zinc-950 font-black text-xs flex items-center justify-center gap-1.5 disabled:opacity-40 transition"
              >
                <Download className="w-4 h-4" />
                Visualizar Ficha
              </button>
            </div>
          )}

          {stepMode === 'import-preview' && previewPayload?.routine && (
            <div className="space-y-3">
              <div className="p-3 rounded-2xl bg-emerald-950/25 border border-emerald-500/30 flex items-center gap-2.5 text-xs text-emerald-200">
                <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>
                  Seu histórico, PRs, XP, conquistas e ofensiva atuais serão mantidos 100% intactos.
                </span>
              </div>

              <div className="space-y-2.5 max-h-72 overflow-y-auto pr-1">
                {previewPayload.routine.splits.map((sp) => {
                  const summary = calculateSplitMuscleSummary(
                    sp.exercises || [],
                    [...allExercises, ...(previewPayload.customExercises || [])]
                  );
                  return (
                    <div
                      key={sp.id}
                      className="rounded-2xl bg-[#070709] border border-white/[0.08] p-3 space-y-2"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-sm font-black text-white">
                          <span className="text-orange-400 mr-1.5">{sp.code}</span>
                          {sp.name}
                        </p>
                        <span className="text-[11px] font-bold text-zinc-400 tabular-nums shrink-0">
                          {summary.totalExercises} ex. • {summary.totalPhysicalSets} séries
                        </span>
                      </div>

                      {(sp.exercises || []).length > 0 && (
                        <div className="space-y-1 pt-1.5 border-t border-white/[0.06]">
                          {sp.exercises.map((ex, i) => (
                            <div
                              key={ex.uid || i}
                              className="flex items-center justify-between text-xs text-zinc-300"
                            >
                              <span className="truncate pr-2">
                                {i + 1}. {ex.name}
                              </span>
                              <span className="text-[11px] font-bold text-orange-400 tabular-nums shrink-0">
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

              <button
                type="button"
                onClick={() => onApplyImportedRoutine?.(previewPayload)}
                className="w-full py-3.5 rounded-2xl forja-ember-btn text-zinc-950 font-black text-sm flex items-center justify-center gap-2 transition active:scale-[0.99]"
              >
                <Check className="w-4 h-4 stroke-[3]" />
                Aplicar esta ficha na minha conta
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
