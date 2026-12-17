import React, { useMemo, useState } from 'react';
import { Edit3, Plus, Ruler, Scale, Trash2, X } from 'lucide-react';
import { formatShortDateBR, getTodayKey } from '../utils/helpers';
import { parseDateKeyLocal } from '../utils/streak';

const MEASURE_FIELDS = [
  { id: 'peito', label: 'Peito (cm)' },
  { id: 'cintura', label: 'Cintura (cm)' },
  { id: 'braco', label: 'Braço (cm)' },
  { id: 'coxa', label: 'Coxa (cm)' },
  { id: 'panturrilha', label: 'Panturrilha (cm)' }
];

function WeightTrendChart({ entries = [], selectedIdx, onSelectPoint }) {
  const W = 560;
  const H = 190;
  const padL = 44;
  const padR = 18;
  const padT = 18;
  const padB = 28;
  const innerW = W - padL - padR;
  const innerH = H - padT - padB;

  const weights = entries.map((e) => Number(e.peso) || 0);
  const rawMin = Math.min(...weights);
  const rawMax = Math.max(...weights);
  const spread = rawMax - rawMin;
  const minV = Math.max(20, rawMin - (spread > 0 ? spread * 0.25 : 2));
  const maxV = rawMax + (spread > 0 ? spread * 0.25 : 2);
  const range = Math.max(1, maxV - minV);

  const points = entries.map((e, idx) => {
    const x =
      entries.length === 1
        ? padL + innerW / 2
        : padL + (idx / (entries.length - 1)) * innerW;
    const y = padT + innerH - (((Number(e.peso) || 0) - minV) / range) * innerH;
    return {
      x,
      y,
      val: Number(e.peso) || 0,
      label: formatShortDateBR(`${e.date}T12:00:00`)
    };
  });

  const linePath = points
    .map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
    .join(' ');
  const areaPath =
    points.length > 1
      ? `${linePath} L ${points[points.length - 1].x.toFixed(1)} ${(padT + innerH).toFixed(1)} L ${points[0].x.toFixed(1)} ${(padT + innerH).toFixed(1)} Z`
      : '';

  const gridTicks = [0, 0.5, 1].map((t) => ({
    y: padT + innerH * (1 - t),
    label: (minV + range * t).toFixed(1).replace('.0', '')
  }));

  return (
    <div className="w-full overflow-hidden">
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-44 select-none">
        <defs>
          <linearGradient id="forjaBodyWeightGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.28" />
            <stop offset="100%" stopColor="#38bdf8" stopOpacity="0" />
          </linearGradient>
        </defs>

        {gridTicks.map((gt, idx) => (
          <g key={idx}>
            <line
              x1={padL}
              y1={gt.y}
              x2={W - padR}
              y2={gt.y}
              stroke="rgba(255,255,255,0.07)"
              strokeDasharray="4 4"
            />
            <text
              x={padL - 8}
              y={gt.y + 4}
              textAnchor="end"
              fill="#71717a"
              fontSize="11"
              fontWeight="700"
            >
              {gt.label}
            </text>
          </g>
        ))}

        {areaPath && <path d={areaPath} fill="url(#forjaBodyWeightGrad)" />}

        {points.length > 1 && (
          <path
            d={linePath}
            fill="none"
            stroke="#38bdf8"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        )}

        {points.map((pt, idx) => {
          const isSelected = idx === selectedIdx;
          const showLabel =
            entries.length <= 6 ||
            idx === 0 ||
            idx === entries.length - 1 ||
            idx === selectedIdx;

          return (
            <g key={idx} className="cursor-pointer" onClick={() => onSelectPoint(idx)}>
              <circle cx={pt.x} cy={pt.y} r="14" fill="transparent" />
              <circle
                cx={pt.x}
                cy={pt.y}
                r={isSelected ? 6 : 4}
                fill={isSelected ? '#ffffff' : '#38bdf8'}
                stroke="#38bdf8"
                strokeWidth={isSelected ? 3 : 2}
              />
              {showLabel && (
                <text
                  x={pt.x}
                  y={H - 8}
                  textAnchor="middle"
                  fill={isSelected ? '#f4f4f5' : '#71717a'}
                  fontSize="10"
                  fontWeight="700"
                >
                  {pt.label}
                </text>
              )}
            </g>
          );
        })}
      </svg>
    </div>
  );
}

function formatSignedDelta(delta) {
  if (delta === null || Number.isNaN(delta)) return '—';
  const rounded = Math.round(delta * 10) / 10;
  const sign = rounded > 0 ? '+' : '';
  return `${sign}${rounded.toFixed(1).replace('.', ',')} kg`;
}

export function BodyMetricsPanel({
  bodyLogs = [],
  currentProfileWeight = 80,
  onSaveBodyLog,
  onDeleteBodyLog
}) {
  const [todayDate] = useState(() => getTodayKey());
  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [dateInput, setDateInput] = useState(() => getTodayKey());
  const [pesoInput, setPesoInput] = useState(String(currentProfileWeight || 80));
  const [measures, setMeasures] = useState({
    peito: '',
    cintura: '',
    braco: '',
    coxa: '',
    panturrilha: ''
  });
  const [selectedPointIdx, setSelectedPointIdx] = useState(null);

  const sortedDesc = useMemo(
    () =>
      [...(bodyLogs || [])].sort(
        (a, b) => new Date(`${b.date}T12:00:00`) - new Date(`${a.date}T12:00:00`)
      ),
    [bodyLogs]
  );

  const sortedAsc = useMemo(() => [...sortedDesc].reverse(), [sortedDesc]);

  const stats = useMemo(() => {
    const latest = sortedDesc[0] || null;
    const oldest = sortedAsc[0] || null;
    const latestWeight = latest ? Number(latest.peso) : Number(currentProfileWeight) || 80;

    const totalDelta =
      sortedAsc.length >= 2 && oldest && latest
        ? Number(latest.peso) - Number(oldest.peso)
        : null;

    let delta30d = null;
    if (sortedAsc.length >= 2 && latest) {
      const latestMs = parseDateKeyLocal(latest.date).getTime();
      const cutoffMs = latestMs - 30 * 24 * 60 * 60 * 1000;
      const ref30 =
        sortedAsc.find((e) => parseDateKeyLocal(e.date).getTime() >= cutoffMs) || oldest;
      if (ref30 && ref30.id !== latest.id) {
        delta30d = Number(latest.peso) - Number(ref30.peso);
      }
    }

    return { latestWeight, totalDelta, delta30d };
  }, [sortedDesc, sortedAsc, currentProfileWeight]);

  const activeIdx =
    selectedPointIdx !== null && selectedPointIdx < sortedAsc.length
      ? selectedPointIdx
      : sortedAsc.length - 1;
  const inspectedEntry = sortedAsc[activeIdx] || null;

  const openNewForm = () => {
    setEditingId(null);
    setDateInput(todayDate);
    setPesoInput(String(stats.latestWeight || currentProfileWeight || 80));
    setMeasures({ peito: '', cintura: '', braco: '', coxa: '', panturrilha: '' });
    setFormOpen(true);
  };

  const openEditForm = (entry) => {
    setEditingId(entry.id);
    setDateInput(entry.date || todayDate);
    setPesoInput(String(entry.peso || ''));
    setMeasures({
      peito: entry.peito ? String(entry.peito) : '',
      cintura: entry.cintura ? String(entry.cintura) : '',
      braco: entry.braco ? String(entry.braco) : '',
      coxa: entry.coxa ? String(entry.coxa) : '',
      panturrilha: entry.panturrilha ? String(entry.panturrilha) : ''
    });
    setFormOpen(true);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const peso = parseFloat(String(pesoInput).replace(',', '.'));
    if (!peso || peso <= 0) return;

    const cleanMeasure = (val) => {
      const n = parseFloat(String(val || '').replace(',', '.'));
      return n > 0 ? Math.round(n * 10) / 10 : null;
    };

    onSaveBodyLog?.({
      id: editingId || `body_${Date.now()}`,
      date: dateInput || todayDate,
      peso: Math.round(peso * 10) / 10,
      peito: cleanMeasure(measures.peito),
      cintura: cleanMeasure(measures.cintura),
      braco: cleanMeasure(measures.braco),
      coxa: cleanMeasure(measures.coxa),
      panturrilha: cleanMeasure(measures.panturrilha)
    });

    setFormOpen(false);
    setEditingId(null);
  };

  return (
    <div className="space-y-4">
      {/* Cabeçalho + CTA */}
      <div className="forja-card rounded-2xl p-4 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-9 h-9 rounded-xl bg-cyan-500/15 border border-cyan-500/35 flex items-center justify-center text-cyan-400 shrink-0">
            <Scale className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <h3 className="text-sm font-black text-white leading-tight">Corpo &amp; Medidas</h3>
            <p className="text-[11px] text-zinc-400">
              Ao registrar peso, a meta diária de água é recalibrada automaticamente.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => (formOpen ? setFormOpen(false) : openNewForm())}
          className="px-3 py-2 rounded-xl forja-ember-btn text-zinc-950 text-xs font-black inline-flex items-center gap-1.5 shrink-0 transition"
        >
          {formOpen ? <X className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
          {formOpen ? 'Fechar' : 'Registrar'}
        </button>
      </div>

      {/* Formulário */}
      {formOpen && (
        <form onSubmit={handleSubmit} className="forja-card rounded-2xl p-4 space-y-3 border-orange-500/35">
          <p className="text-xs font-black uppercase tracking-wider text-orange-400">
            {editingId ? 'Editar Registro Corporal' : 'Novo Registro Corporal'}
          </p>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-[11px] font-bold text-zinc-400 block mb-1">Data</label>
              <input
                type="date"
                value={dateInput}
                onChange={(e) => setDateInput(e.target.value)}
                required
                className="w-full px-3 py-2 rounded-xl bg-[#070709] border border-white/10 text-xs font-bold text-white focus:outline-none focus:border-orange-500"
              />
            </div>
            <div>
              <label className="text-[11px] font-bold text-zinc-400 block mb-1">Peso (kg) *</label>
              <input
                type="number"
                step="0.1"
                inputMode="decimal"
                placeholder="80.0"
                value={pesoInput}
                onChange={(e) => setPesoInput(e.target.value)}
                required
                className="w-full px-3 py-2 rounded-xl bg-[#070709] border border-white/10 text-sm font-black text-white tabular-nums focus:outline-none focus:border-orange-500"
              />
            </div>
          </div>

          <div>
            <p className="text-[11px] font-bold text-zinc-400 mb-1.5 flex items-center gap-1">
              <Ruler className="w-3 h-3 text-cyan-400" />
              Medidas opcionais (cm)
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {MEASURE_FIELDS.map((mf) => (
                <div key={mf.id}>
                  <label className="text-[10px] text-zinc-500 block mb-0.5">{mf.label}</label>
                  <input
                    type="number"
                    step="0.1"
                    inputMode="decimal"
                    placeholder="—"
                    value={measures[mf.id]}
                    onChange={(e) =>
                      setMeasures((prev) => ({ ...prev, [mf.id]: e.target.value }))
                    }
                    className="w-full px-2.5 py-1.5 rounded-xl bg-[#070709] border border-white/10 text-xs font-bold text-zinc-100 tabular-nums focus:outline-none focus:border-cyan-400"
                  />
                </div>
              ))}
            </div>
          </div>

          <button
            type="submit"
            className="w-full py-3 rounded-xl forja-ember-btn text-zinc-950 font-black text-xs transition"
          >
            {editingId ? 'Salvar Alterações' : 'Salvar Peso & Recalibrar Água'}
          </button>
        </form>
      )}

      {/* KPIs */}
      <div className="grid grid-cols-3 gap-2.5">
        <div className="forja-card rounded-2xl p-3.5">
          <p className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">Peso Atual</p>
          <p className="text-xl font-black text-white tabular-nums mt-1">
            {String(stats.latestWeight).replace('.', ',')} <span className="text-xs text-zinc-400">kg</span>
          </p>
        </div>

        <div className="forja-card rounded-2xl p-3.5">
          <p className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">Últimos 30d</p>
          <p className="text-xl font-black text-cyan-300 tabular-nums mt-1">
            {formatSignedDelta(stats.delta30d)}
          </p>
        </div>

        <div className="forja-card rounded-2xl p-3.5">
          <p className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">Variação Total</p>
          <p className="text-xl font-black text-orange-400 tabular-nums mt-1">
            {formatSignedDelta(stats.totalDelta)}
          </p>
        </div>
      </div>

      {/* Gráfico de Tendência */}
      <div className="forja-card rounded-2xl p-4 space-y-2.5">
        <div className="flex items-center justify-between">
          <h4 className="text-xs font-black uppercase tracking-wider text-zinc-400">
            Tendência de Peso
          </h4>
          {inspectedEntry && (
            <span className="text-xs font-bold text-cyan-300 tabular-nums">
              {formatShortDateBR(`${inspectedEntry.date}T12:00:00`)}: {inspectedEntry.peso} kg
            </span>
          )}
        </div>

        {sortedAsc.length === 0 ? (
          <p className="text-center text-xs text-zinc-500 py-8">
            Registre seu primeiro peso acima para acompanhar a evolução corporal.
          </p>
        ) : (
          <WeightTrendChart
            entries={sortedAsc}
            selectedIdx={activeIdx}
            onSelectPoint={setSelectedPointIdx}
          />
        )}
      </div>

      {/* Registros Recentes */}
      {sortedDesc.length > 0 && (
        <div className="space-y-2">
          <h4 className="text-xs font-black uppercase tracking-wider text-zinc-400">
            Registros Recentes ({sortedDesc.length})
          </h4>
          {sortedDesc.slice(0, 12).map((entry) => {
            const filledMeasures = MEASURE_FIELDS.filter((mf) => entry[mf.id] > 0);
            return (
              <div
                key={entry.id}
                className="forja-card rounded-2xl p-3 flex items-start justify-between gap-3"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap tabular-nums">
                    <span className="text-sm font-black text-white">{entry.peso} kg</span>
                    <span className="text-[11px] font-semibold text-zinc-400">
                      {new Date(`${entry.date}T12:00:00`).toLocaleDateString('pt-BR')}
                    </span>
                  </div>
                  {filledMeasures.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 mt-1.5 tabular-nums">
                      {filledMeasures.map((mf) => (
                        <span
                          key={mf.id}
                          className="text-[10px] font-semibold px-2 py-0.5 rounded-md bg-[#161920] border border-white/[0.08] text-zinc-300"
                        >
                          {mf.label.replace(' (cm)', '')}: {entry[mf.id]} cm
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => openEditForm(entry)}
                    className="p-1.5 rounded-lg forja-surface text-zinc-400 hover:text-orange-400"
                    title="Editar registro"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteBodyLog?.(entry.id)}
                    className="p-1.5 rounded-lg text-zinc-500 hover:text-rose-400"
                    title="Excluir registro"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
