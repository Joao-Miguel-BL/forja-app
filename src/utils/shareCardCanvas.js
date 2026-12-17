import { MUSCLE_LABELS } from '../data/muscles.js';
import { formatDateBR, formatDuration } from './helpers.js';

export function buildCardPayload(record, levelInfo, prsBrokenCount = 0) {
  const musclesSummary = Object.entries(record?.muscleSets || {}).map(
    ([m, count]) => `${MUSCLE_LABELS[m] || m}: ${count}s`
  );
  return {
    splitName: record?.splitName || 'Treino Forjado',
    finishedAt: record?.finishedAt || new Date().toISOString(),
    durationSec: record?.durationSec || 0,
    totalSets: record?.totalSets || 0,
    totalVolume: record?.totalVolume || 0,
    prsBrokenCount: record?.newPrsCount ?? prsBrokenCount ?? 0,
    xpGained: record?.xpGained || 0,
    level: levelInfo?.level || 1,
    rankTitle: levelInfo?.rank?.title || 'Ferro I',
    musclesSummary
  };
}

function drawRoundedRect(ctx, x, y, width, height, radius) {
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + width - radius, y);
  ctx.quadraticCurveTo(x + width, y, x + width, y + radius);
  ctx.lineTo(x + width, y + height - radius);
  ctx.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
  ctx.lineTo(x + radius, y + height);
  ctx.quadraticCurveTo(x, y + height, x, y + height - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}

function loadImage(src) {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

function wrapLines(ctx, text, maxWidth) {
  const words = String(text || '').split(' ');
  const lines = [];
  let current = '';
  words.forEach((word) => {
    const test = current ? `${current} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && current) {
      lines.push(current);
      current = word;
    } else {
      current = test;
    }
  });
  if (current) lines.push(current);
  return lines.slice(0, 2);
}

export async function renderShareCardToBlob(cardData) {
  const W = 1080;
  const H = 1920;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');

  // 1. Fundo obsidiana texturizado
  ctx.fillStyle = '#070709';
  ctx.fillRect(0, 0, W, H);

  // Brilho radial laranja-brasa no topo e base
  const topGlow = ctx.createRadialGradient(W * 0.5, 220, 40, W * 0.5, 220, 620);
  topGlow.addColorStop(0, 'rgba(249, 115, 22, 0.24)');
  topGlow.addColorStop(0.55, 'rgba(234, 88, 12, 0.08)');
  topGlow.addColorStop(1, 'rgba(7, 7, 9, 0)');
  ctx.fillStyle = topGlow;
  ctx.fillRect(0, 0, W, H);

  const bottomGlow = ctx.createRadialGradient(W * 0.5, H - 220, 30, W * 0.5, H - 220, 520);
  bottomGlow.addColorStop(0, 'rgba(249, 115, 22, 0.14)');
  bottomGlow.addColorStop(1, 'rgba(7, 7, 9, 0)');
  ctx.fillStyle = bottomGlow;
  ctx.fillRect(0, 0, W, H);

  // Textura sutil de linhas metálicas diagonais
  ctx.save();
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.025)';
  ctx.lineWidth = 2;
  for (let i = -H; i < W + H; i += 44) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i - H * 0.35, H);
    ctx.stroke();
  }
  ctx.restore();

  // Moldura principal do card Stories
  drawRoundedRect(ctx, 64, 84, W - 128, H - 168, 52);
  ctx.fillStyle = 'rgba(16, 17, 20, 0.92)';
  ctx.fill();
  ctx.lineWidth = 2.5;
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
  ctx.stroke();

  // Barra superior em gradiente brasa
  const barGrad = ctx.createLinearGradient(120, 0, W - 120, 0);
  barGrad.addColorStop(0, 'rgba(249, 115, 22, 0)');
  barGrad.addColorStop(0.5, '#f97316');
  barGrad.addColorStop(1, 'rgba(249, 115, 22, 0)');
  ctx.fillStyle = barGrad;
  ctx.fillRect(140, 84, W - 280, 6);

  // Header com logo /icon-192.png
  const logoImg = await loadImage('/icon-192.png');
  const logoX = 124;
  const logoY = 152;
  const logoSize = 112;

  drawRoundedRect(ctx, logoX, logoY, logoSize, logoSize, 28);
  ctx.fillStyle = '#16181d';
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = 'rgba(249, 115, 22, 0.45)';
  ctx.stroke();

  if (logoImg) {
    ctx.save();
    drawRoundedRect(ctx, logoX + 6, logoY + 6, logoSize - 12, logoSize - 12, 22);
    ctx.clip();
    ctx.drawImage(logoImg, logoX + 6, logoY + 6, logoSize - 12, logoSize - 12);
    ctx.restore();
  }

  ctx.fillStyle = '#ffffff';
  ctx.font = '900 54px system-ui, -apple-system, Segoe UI, sans-serif';
  ctx.fillText('FORJA', 260, 206);

  ctx.fillStyle = '#fb923c';
  ctx.font = '700 26px system-ui, -apple-system, Segoe UI, sans-serif';
  ctx.fillText('TREINO CONCLUÍDO', 262, 246);

  // Badge de Nível + Rank
  const rankTitle = cardData.rankTitle || 'Ferro I';
  const levelText = `NV. ${cardData.level || 1} • ${rankTitle.toUpperCase()}`;
  ctx.font = '800 26px system-ui, -apple-system, Segoe UI, sans-serif';
  const badgeW = Math.min(390, ctx.measureText(levelText).width + 56);
  const badgeX = W - 124 - badgeW;
  drawRoundedRect(ctx, badgeX, 174, badgeW, 64, 32);
  ctx.fillStyle = 'rgba(249, 115, 22, 0.14)';
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = 'rgba(249, 115, 22, 0.5)';
  ctx.stroke();
  ctx.fillStyle = '#fb923c';
  ctx.textAlign = 'center';
  ctx.fillText(levelText, badgeX + badgeW / 2, 215);
  ctx.textAlign = 'left';

  // Nome do treino & Data
  ctx.fillStyle = '#a1a1aa';
  ctx.font = '600 30px system-ui, -apple-system, Segoe UI, sans-serif';
  ctx.fillText(formatDateBR(cardData.finishedAt), 124, 360);

  ctx.fillStyle = '#ffffff';
  ctx.font = '900 68px system-ui, -apple-system, Segoe UI, sans-serif';
  const titleLines = wrapLines(ctx, cardData.splitName || 'Treino Forjado', W - 248);
  let yCursor = 445;
  titleLines.forEach((line) => {
    ctx.fillText(line, 124, yCursor);
    yCursor += 78;
  });

  // Destaque de Volume Total
  const heroBoxY = yCursor + 36;
  drawRoundedRect(ctx, 124, heroBoxY, W - 248, 250, 36);
  const heroGrad = ctx.createLinearGradient(124, heroBoxY, W - 124, heroBoxY + 250);
  heroGrad.addColorStop(0, 'rgba(249, 115, 22, 0.18)');
  heroGrad.addColorStop(1, 'rgba(22, 24, 29, 0.95)');
  ctx.fillStyle = heroGrad;
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = 'rgba(249, 115, 22, 0.35)';
  ctx.stroke();

  ctx.fillStyle = '#fb923c';
  ctx.font = '800 26px system-ui, -apple-system, Segoe UI, sans-serif';
  ctx.fillText('VOLUME TOTAL LEVANTADO', 168, heroBoxY + 68);

  ctx.fillStyle = '#ffffff';
  ctx.font = '900 104px system-ui, -apple-system, Segoe UI, sans-serif';
  ctx.fillText(`${(cardData.totalVolume || 0).toLocaleString('pt-BR')} kg`, 168, heroBoxY + 188);

  // Grid de métricas 2x2
  const gridY = heroBoxY + 292;
  const colW = (W - 248 - 28) / 2;
  const boxH = 210;
  const metrics = [
    { label: 'DURAÇÃO', value: formatDuration(cardData.durationSec || 0), color: '#ffffff' },
    { label: 'TOTAL DE SÉRIES', value: `${cardData.totalSets || 0} séries`, color: '#fb923c' },
    { label: 'PRs BATIDOS', value: `${cardData.prsBrokenCount || 0}`, color: '#facc15' },
    { label: 'XP GANHO', value: `+${cardData.xpGained || 0} XP`, color: '#34d399' }
  ];

  metrics.forEach((m, i) => {
    const col = i % 2;
    const row = Math.floor(i / 2);
    const bx = 124 + col * (colW + 28);
    const by = gridY + row * (boxH + 28);

    drawRoundedRect(ctx, bx, by, colW, boxH, 32);
    ctx.fillStyle = '#16181d';
    ctx.fill();
    ctx.lineWidth = 1.8;
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)';
    ctx.stroke();

    ctx.fillStyle = '#a1a1aa';
    ctx.font = '700 24px system-ui, -apple-system, Segoe UI, sans-serif';
    ctx.fillText(m.label, bx + 36, by + 64);

    ctx.fillStyle = m.color;
    ctx.font = '900 54px system-ui, -apple-system, Segoe UI, sans-serif';
    ctx.fillText(m.value, bx + 36, by + 146);
  });

  // Lista resumida de músculos ou PRs
  const extraY = gridY + 2 * (boxH + 28) + 34;
  if (Array.isArray(cardData.musclesSummary) && cardData.musclesSummary.length > 0) {
    ctx.fillStyle = '#a1a1aa';
    ctx.font = '700 24px system-ui, -apple-system, Segoe UI, sans-serif';
    ctx.fillText('GRUPOS TRABALHADOS', 124, extraY);

    let chipX = 124;
    let chipY = extraY + 30;
    cardData.musclesSummary.slice(0, 6).forEach((chipText) => {
      ctx.font = '700 26px system-ui, -apple-system, Segoe UI, sans-serif';
      const cw = ctx.measureText(chipText).width + 44;
      if (chipX + cw > W - 124) {
        chipX = 124;
        chipY += 68;
      }
      drawRoundedRect(ctx, chipX, chipY, cw, 54, 18);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.05)';
      ctx.fill();
      ctx.lineWidth = 1.5;
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
      ctx.stroke();
      ctx.fillStyle = '#e4e4e7';
      ctx.fillText(chipText, chipX + 22, chipY + 36);
      chipX += cw + 16;
    });
  }

  // Rodapé
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(124, H - 205);
  ctx.lineTo(W - 124, H - 205);
  ctx.stroke();

  ctx.fillStyle = '#71717a';
  ctx.font = '800 26px system-ui, -apple-system, Segoe UI, sans-serif';
  ctx.fillText('FORJADO NO FERRO', 124, H - 140);

  ctx.textAlign = 'right';
  ctx.fillStyle = '#f97316';
  ctx.fillText('FORJA APP', W - 124, H - 140);
  ctx.textAlign = 'left';

  return new Promise((resolve) => {
    canvas.toBlob((blob) => resolve(blob), 'image/png');
  });
}

export async function shareOrDownloadCard(cardData) {
  const blob = await renderShareCardToBlob(cardData);
  if (!blob) throw new Error('Falha ao gerar imagem do card.');

  const datePart = new Date(cardData.finishedAt || Date.now()).toISOString().slice(0, 10);
  const fileName = `forja-treino-${datePart}.png`;
  const file = new File([blob], fileName, { type: 'image/png' });

  if (typeof navigator !== 'undefined' && navigator.share && navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({
        title: `Treino FORJA — ${cardData.splitName}`,
        text: `${cardData.splitName}: ${(cardData.totalVolume || 0).toLocaleString('pt-BR')} kg em ${cardData.totalSets} séries!`,
        files: [file]
      });
      return { method: 'shared' };
    } catch (err) {
      if (err?.name === 'AbortError') {
        return { method: 'cancelled' };
      }
    }
  }

  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = fileName;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  return { method: 'downloaded' };
}

export async function renderMonthlyReportToBlob(report, levelInfo) {
  const W = 1080;
  const H = 1920;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#070709';
  ctx.fillRect(0, 0, W, H);

  const topGlow = ctx.createRadialGradient(W * 0.5, 220, 40, W * 0.5, 220, 620);
  topGlow.addColorStop(0, 'rgba(249, 115, 22, 0.22)');
  topGlow.addColorStop(0.55, 'rgba(234, 88, 12, 0.08)');
  topGlow.addColorStop(1, 'rgba(7, 7, 9, 0)');
  ctx.fillStyle = topGlow;
  ctx.fillRect(0, 0, W, H);

  ctx.save();
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.025)';
  ctx.lineWidth = 2;
  for (let i = -H; i < W + H; i += 44) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i - H * 0.35, H);
    ctx.stroke();
  }
  ctx.restore();

  drawRoundedRect(ctx, 64, 84, W - 128, H - 168, 52);
  ctx.fillStyle = 'rgba(15, 17, 21, 0.94)';
  ctx.fill();
  ctx.lineWidth = 2.5;
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
  ctx.stroke();

  const barGrad = ctx.createLinearGradient(120, 0, W - 120, 0);
  barGrad.addColorStop(0, 'rgba(249, 115, 22, 0)');
  barGrad.addColorStop(0.5, '#f97316');
  barGrad.addColorStop(1, 'rgba(249, 115, 22, 0)');
  ctx.fillStyle = barGrad;
  ctx.fillRect(140, 84, W - 280, 6);

  const logoImg = await loadImage('/icon-192.png');
  const logoX = 124;
  const logoY = 152;
  const logoSize = 112;

  drawRoundedRect(ctx, logoX, logoY, logoSize, logoSize, 28);
  ctx.fillStyle = '#161920';
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = 'rgba(249, 115, 22, 0.45)';
  ctx.stroke();

  if (logoImg) {
    ctx.save();
    drawRoundedRect(ctx, logoX + 6, logoY + 6, logoSize - 12, logoSize - 12, 22);
    ctx.clip();
    ctx.drawImage(logoImg, logoX + 6, logoY + 6, logoSize - 12, logoSize - 12);
    ctx.restore();
  }

  ctx.fillStyle = '#ffffff';
  ctx.font = '900 54px system-ui, -apple-system, Segoe UI, sans-serif';
  ctx.fillText('FORJA', 260, 206);

  ctx.fillStyle = '#fb923c';
  ctx.font = '700 25px system-ui, -apple-system, Segoe UI, sans-serif';
  ctx.fillText('RELATÓRIO MENSAL', 262, 246);

  const rankTitle = levelInfo?.rank?.title || 'Ferro I';
  const levelText = `NV. ${levelInfo?.level || 1} • ${rankTitle.toUpperCase()}`;
  ctx.font = '800 26px system-ui, -apple-system, Segoe UI, sans-serif';
  const badgeW = Math.min(390, ctx.measureText(levelText).width + 56);
  const badgeX = W - 124 - badgeW;
  drawRoundedRect(ctx, badgeX, 174, badgeW, 64, 32);
  ctx.fillStyle = 'rgba(249, 115, 22, 0.14)';
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = 'rgba(249, 115, 22, 0.5)';
  ctx.stroke();
  ctx.fillStyle = '#fb923c';
  ctx.textAlign = 'center';
  ctx.fillText(levelText, badgeX + badgeW / 2, 215);
  ctx.textAlign = 'left';

  ctx.fillStyle = '#a1a1aa';
  ctx.font = '700 28px system-ui, -apple-system, Segoe UI, sans-serif';
  ctx.fillText('RESUMO DO MÊS', 124, 355);

  ctx.fillStyle = '#ffffff';
  ctx.font = '900 68px system-ui, -apple-system, Segoe UI, sans-serif';
  ctx.fillText(String(report.monthLabel || '').toUpperCase(), 124, 435);

  // Destaque Tonelagem Total
  const heroBoxY = 490;
  drawRoundedRect(ctx, 124, heroBoxY, W - 248, 240, 36);
  const heroGrad = ctx.createLinearGradient(124, heroBoxY, W - 124, heroBoxY + 240);
  heroGrad.addColorStop(0, 'rgba(249, 115, 22, 0.18)');
  heroGrad.addColorStop(1, 'rgba(22, 25, 32, 0.96)');
  ctx.fillStyle = heroGrad;
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = 'rgba(249, 115, 22, 0.38)';
  ctx.stroke();

  ctx.fillStyle = '#fb923c';
  ctx.font = '800 25px system-ui, -apple-system, Segoe UI, sans-serif';
  ctx.fillText('TONELAGEM TOTAL LEVANTADA', 168, heroBoxY + 66);

  ctx.fillStyle = '#ffffff';
  ctx.font = '900 102px system-ui, -apple-system, Segoe UI, sans-serif';
  ctx.fillText(report.formattedTonnage || '0 kg', 168, heroBoxY + 182);

  // Grid 2x3 de métricas do mês
  const gridY = heroBoxY + 280;
  const colW = (W - 248 - 28) / 2;
  const boxH = 195;
  const metrics = [
    {
      label: 'TREINOS & TEMPO',
      value: `${report.totalWorkouts}x • ${report.formattedHours}`,
      color: '#ffffff'
    },
    {
      label: 'DIAS ATIVOS / SEQ.',
      value: `${report.activeDaysCount}d • ${report.bestStreakInMonth}d seq`,
      color: '#fb923c'
    },
    {
      label: 'MÚSCULO TOP',
      value: report.topMuscle ? `${report.topMuscle.name} (${report.topMuscle.sets}s)` : '—',
      color: '#fdba74'
    },
    {
      label: 'PRs NO MÊS',
      value: `${report.prsCount || 0} recordes`,
      color: '#facc15'
    },
    {
      label: 'ÁGUA REGISTRADA',
      value: `${(report.totalWaterLiters || 0).toLocaleString('pt-BR')} L`,
      color: '#38bdf8'
    },
    {
      label: 'CARDIO TOTAL',
      value: `${report.totalCardioMin || 0} min`,
      color: '#fb7185'
    }
  ];

  metrics.forEach((m, i) => {
    const col = i % 2;
    const row = Math.floor(i / 2);
    const bx = 124 + col * (colW + 28);
    const by = gridY + row * (boxH + 24);

    drawRoundedRect(ctx, bx, by, colW, boxH, 30);
    ctx.fillStyle = '#161920';
    ctx.fill();
    ctx.lineWidth = 1.8;
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)';
    ctx.stroke();

    ctx.fillStyle = '#a1a1aa';
    ctx.font = '700 22px system-ui, -apple-system, Segoe UI, sans-serif';
    ctx.fillText(m.label, bx + 32, by + 58);

    ctx.fillStyle = m.color;
    ctx.font = '900 42px system-ui, -apple-system, Segoe UI, sans-serif';
    ctx.fillText(m.value, bx + 32, by + 136);
  });

  // Rodapé
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(124, H - 205);
  ctx.lineTo(W - 124, H - 205);
  ctx.stroke();

  ctx.fillStyle = '#71717a';
  ctx.font = '800 26px system-ui, -apple-system, Segoe UI, sans-serif';
  ctx.fillText('FORJADO NO FERRO', 124, H - 140);

  ctx.textAlign = 'right';
  ctx.fillStyle = '#f97316';
  ctx.fillText('FORJA APP', W - 124, H - 140);
  ctx.textAlign = 'left';

  return new Promise((resolve) => {
    canvas.toBlob((blob) => resolve(blob), 'image/png');
  });
}

export async function shareOrDownloadMonthlyReport(report, levelInfo) {
  const blob = await renderMonthlyReportToBlob(report, levelInfo);
  if (!blob) throw new Error('Falha ao gerar relatório PNG.');

  const fileName = `forja-relatorio-${report.monthKey || 'mes'}.png`;
  const file = new File([blob], fileName, { type: 'image/png' });

  if (typeof navigator !== 'undefined' && navigator.share && navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({
        title: `Relatório da Forja — ${report.monthLabel}`,
        text: `${report.monthLabel}: ${report.totalWorkouts} treinos e ${report.formattedTonnage} levantados na FORJA!`,
        files: [file]
      });
      return { method: 'shared' };
    } catch (err) {
      if (err?.name === 'AbortError') {
        return { method: 'cancelled' };
      }
    }
  }

  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = fileName;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  return { method: 'downloaded' };
}
