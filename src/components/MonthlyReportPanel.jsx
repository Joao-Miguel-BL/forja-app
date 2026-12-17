import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Download,
  FileBarChart,
  Share2
} from 'lucide-react';
import {
  calculateMonthlyReport,
  getAvailableReportMonths,
  getMonthKeyLocal
} from '../utils/monthlyReport';
import { shareOrDownloadMonthlyReport } from '../utils/shareCardCanvas';

export function MonthlyReportPanel({
  history = [],
  cardioHistory = [],
  waterLogs = {},
  prs = {},
  allExercises = [],
  levelInfo
}) {
  const [defaultMonth] = useState(() => getMonthKeyLocal(new Date()));
  const months = useMemo(
    () => getAvailableReportMonths(history, cardioHistory, waterLogs),
    [history, cardioHistory, waterLogs]
  );

  const [selectedMonth, setSelectedMonth] = useState(defaultMonth);
  const [exporting, setExporting] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');

  const effectiveMonth = months.some((m) => m.key === selectedMonth)
    ? selectedMonth
    : months[0]?.key || defaultMonth;
  const currIdx = months.findIndex((m) => m.key === effectiveMonth);

  const report = useMemo(
    () =>
      calculateMonthlyReport(effectiveMonth, {
        history,
        cardioHistory,
        waterLogs,
        prs,
        allExercises
      }),
    [effectiveMonth, history, cardioHistory, waterLogs, prs, allExercises]
  );

  const handleExport = async () => {
    setExporting(true);
    setStatusMsg('');
    try {
      const res = await shareOrDownloadMonthlyReport(report, levelInfo);
      if (res.method === 'shared') setStatusMsg('Relatório compartilhado!');
      else if (res.method === 'downloaded') setStatusMsg('Relatório PNG salvo no dispositivo!');
    } catch (err) {
      console.error('Erro ao gerar relatório mensal:', err);
      setStatusMsg('Não foi possível gerar a imagem do relatório.');
    } finally {
      setExporting(false);
    }
  };

  return (
    <div className="space-y-4">
      {/* Seletor de Mês */}
      <div className="forja-card rounded-2xl p-3.5 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <div className="w-8 h-8 rounded-xl bg-orange-500/15 border border-orange-500/35 flex items-center justify-center text-orange-400 shrink-0">
            <FileBarChart className="w-4 h-4" />
          </div>
          <span className="text-xs font-black uppercase tracking-wider text-zinc-300 truncate">
            Relatório da Forja
          </span>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            disabled={currIdx >= months.length - 1}
            onClick={() => currIdx < months.length - 1 && setSelectedMonth(months[currIdx + 1].key)}
            className="p-1.5 rounded-lg forja-surface text-zinc-300 hover:text-white disabled:opacity-30"
            title="Mês anterior"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>

          <select
            value={effectiveMonth}
            onChange={(e) => {
              setSelectedMonth(e.target.value);
              setStatusMsg('');
            }}
            className="px-2.5 py-1.5 rounded-xl bg-[#070709] border border-white/10 text-xs font-bold text-white focus:outline-none focus:border-orange-500"
          >
            {months.map((m) => (
              <option key={m.key} value={m.key}>
                {m.label}
              </option>
            ))}
          </select>

          <button
            type="button"
            disabled={currIdx <= 0}
            onClick={() => currIdx > 0 && setSelectedMonth(months[currIdx - 1].key)}
            className="p-1.5 rounded-lg forja-surface text-zinc-300 hover:text-white disabled:opacity-30"
            title="Próximo mês"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Card Visual Premium Estilo Stories */}
      <div className="relative rounded-3xl bg-[#070709] border border-white/10 p-5 overflow-hidden shadow-2xl">
        <div className="absolute top-0 inset-x-12 h-0.5 bg-gradient-to-r from-transparent via-orange-500 to-transparent" />

        <div className="space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-xl bg-[#161920] border border-orange-500/40 p-1 shrink-0">
                <img src="/icon-192.png" alt="FORJA" className="w-full h-full object-contain rounded-lg" />
              </div>
              <div>
                <p className="text-sm font-black tracking-[0.16em] text-white leading-none">FORJA</p>
                <p className="text-[10px] font-bold text-orange-400 mt-1">RELATÓRIO MENSAL</p>
              </div>
            </div>

            <span className="px-2.5 py-1 rounded-full bg-orange-500/15 border border-orange-500/40 text-[10px] font-black text-orange-300 tabular-nums">
              NV. {levelInfo?.level || 1} • {levelInfo?.rank?.title || 'Ferro I'}
            </span>
          </div>

          <div>
            <p className="text-[10px] font-bold uppercase tracking-wider text-zinc-500">Resumo do mês</p>
            <h3 className="text-xl font-black text-white uppercase tracking-tight mt-0.5">
              {report.monthLabel}
            </h3>
          </div>

          {/* Tonelagem em destaque */}
          <div className="forja-grid-plate rounded-2xl border border-orange-500/35 p-4">
            <p className="text-[10px] font-black uppercase tracking-wider text-orange-400">
              Tonelagem Total Levantada
            </p>
            <p className="text-3xl font-black text-white tabular-nums mt-1">
              {report.formattedTonnage}
            </p>
          </div>

          {/* Grid 2x3 de destaques do mês */}
          <div className="grid grid-cols-2 gap-2.5 tabular-nums">
            <div className="rounded-2xl bg-[#0f1115] border border-white/[0.08] p-3">
              <p className="text-[10px] font-bold text-zinc-400">TREINOS &amp; HORAS</p>
              <p className="text-base font-black text-white mt-0.5">
                {report.totalWorkouts}x • {report.formattedHours}
              </p>
            </div>
            <div className="rounded-2xl bg-[#0f1115] border border-white/[0.08] p-3">
              <p className="text-[10px] font-bold text-zinc-400">DIAS ATIVOS / SEQ.</p>
              <p className="text-base font-black text-orange-400 mt-0.5">
                {report.activeDaysCount}d • {report.bestStreakInMonth}d seq
              </p>
            </div>
            <div className="rounded-2xl bg-[#0f1115] border border-white/[0.08] p-3">
              <p className="text-[10px] font-bold text-zinc-400">MÚSCULO TOP</p>
              <p className="text-sm font-black text-orange-300 truncate mt-0.5">
                {report.topMuscle ? `${report.topMuscle.name} (${report.topMuscle.sets}s)` : '—'}
              </p>
            </div>
            <div className="rounded-2xl bg-[#0f1115] border border-white/[0.08] p-3">
              <p className="text-[10px] font-bold text-zinc-400">PRs NO MÊS</p>
              <p className="text-base font-black text-amber-400 mt-0.5">
                {report.prsCount} recordes
              </p>
            </div>
            <div className="rounded-2xl bg-[#0f1115] border border-white/[0.08] p-3">
              <p className="text-[10px] font-bold text-zinc-400">ÁGUA REGISTRADA</p>
              <p className="text-base font-black text-cyan-300 mt-0.5">
                {report.totalWaterLiters.toLocaleString('pt-BR')} L
              </p>
            </div>
            <div className="rounded-2xl bg-[#0f1115] border border-white/[0.08] p-3">
              <p className="text-[10px] font-bold text-zinc-400">CARDIO TOTAL</p>
              <p className="text-base font-black text-rose-400 mt-0.5">
                {report.totalCardioMin} min
              </p>
            </div>
          </div>

          <div className="pt-2 border-t border-white/[0.08] flex items-center justify-between text-[10px] font-black tracking-wider">
            <span className="text-zinc-500">FORJADO NO FERRO</span>
            <span className="text-orange-400">FORJA APP</span>
          </div>
        </div>
      </div>

      {statusMsg && (
        <p className="text-xs font-bold text-emerald-400 flex items-center justify-center gap-1.5">
          <CheckCircle2 className="w-4 h-4" />
          {statusMsg}
        </p>
      )}

      <button
        type="button"
        onClick={handleExport}
        disabled={exporting}
        className="w-full py-3.5 rounded-2xl forja-ember-btn text-zinc-950 font-black text-sm flex items-center justify-center gap-2 disabled:opacity-60 transition active:scale-[0.98]"
      >
        {typeof navigator !== 'undefined' && navigator.share ? (
          <Share2 className="w-4 h-4" />
        ) : (
          <Download className="w-4 h-4" />
        )}
        {exporting ? 'Gerando PNG...' : 'Salvar / Compartilhar Relatório'}
      </button>
    </div>
  );
}
