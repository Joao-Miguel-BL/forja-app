import { DEFAULT_EXERCISES, getExerciseMeta, normalizeExercise } from '../data/exercises.js';
import { normalizeRoutine } from '../data/routines.js';

// ============================================================================
// EXPORTAR / IMPORTAR FICHA DE TREINO EM 1 CLIQUE (BASE64 URL-SAFE + UTF-8)
// Serializa apenas a estrutura da ficha (sem dados pessoais, cargas ou histórico).
// ============================================================================

function toUrlSafeBase64(str) {
  const bytes = new TextEncoder().encode(str);
  let binary = '';
  bytes.forEach((b) => {
    binary += String.fromCharCode(b);
  });
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function fromUrlSafeBase64(code) {
  const normalized = code.replace(/-/g, '+').replace(/_/g, '/');
  const padLen = (4 - (normalized.length % 4)) % 4;
  const padded = normalized + '='.repeat(padLen);
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new TextDecoder().decode(bytes);
}

export function encodeRoutineForShare(routine, allExercises = DEFAULT_EXERCISES) {
  const defaultIds = new Set(DEFAULT_EXERCISES.map((e) => e.id));
  const customUsed = new Map();

  const payloadSplits = (routine?.splits || []).map((sp) => ({
    n: String(sp.name || 'Treino').slice(0, 60),
    w: Array.isArray(sp.weekdays) ? sp.weekdays : [],
    e: (sp.exercises || []).map((ex) => {
      const exId = ex.exerciseId;
      if (exId && !defaultIds.has(exId) && !customUsed.has(exId)) {
        const meta = getExerciseMeta(ex, allExercises);
        customUsed.set(exId, {
          id: exId,
          name: ex.name,
          primarios: meta.primarios,
          secundarios: meta.secundarios,
          tipo: meta.tipo
        });
      }
      return {
        id: exId,
        s: Math.min(10, Math.max(1, Number(ex.sets) || 3)),
        r: typeof ex.repRange === 'string' ? ex.repRange.slice(0, 16) : '8-12'
      };
    })
  }));

  const compact = {
    v: 1,
    m: routine?.scheduleMode === 'weekdays' ? 'weekdays' : 'cycle',
    s: payloadSplits
  };

  if (customUsed.size > 0) {
    compact.c = [...customUsed.values()];
  }

  return toUrlSafeBase64(JSON.stringify(compact));
}

export function extractShareCode(rawInput) {
  const trimmed = String(rawInput || '').trim();
  if (!trimmed) return '';
  if (trimmed.includes('importFicha=')) {
    try {
      const url = trimmed.startsWith('http')
        ? new URL(trimmed)
        : new URL(`https://forja.local/${trimmed.replace(/^\?*/, '?')}`);
      return (url.searchParams.get('importFicha') || '').trim();
    } catch {
      const match = trimmed.match(/importFicha=([^&\s]+)/);
      return match ? decodeURIComponent(match[1]).trim() : trimmed;
    }
  }
  return trimmed;
}

export function decodeRoutineFromShare(rawInput, existingExercises = DEFAULT_EXERCISES) {
  try {
    const code = extractShareCode(rawInput);
    if (!code) {
      return { ok: false, error: 'Cole o link ou código da ficha para importar.' };
    }
    const jsonStr = fromUrlSafeBase64(code);
    const parsed = JSON.parse(jsonStr);

    if (!parsed || !Array.isArray(parsed.s) || parsed.s.length === 0) {
      return { ok: false, error: 'Código inválido ou ficha vazia.' };
    }

    const importedCustom = Array.isArray(parsed.c)
      ? parsed.c.map((item) => normalizeExercise(item))
      : [];

    const combinedPool = [...existingExercises, ...importedCustom];

    const rawRoutine = {
      scheduleMode: parsed.m === 'weekdays' ? 'weekdays' : 'cycle',
      splits: parsed.s.slice(0, 7).map((sp, idx) => ({
        id: `split_imp_${Date.now()}_${idx}`,
        name: String(sp.n || `Treino ${idx + 1}`).slice(0, 60),
        weekdays: Array.isArray(sp.w) ? sp.w : [],
        exercises: Array.isArray(sp.e)
          ? sp.e.map((ex, exIdx) => ({
              uid: `plan_imp_${idx}_${exIdx}_${Math.random().toString(36).slice(2, 5)}`,
              exerciseId: ex.id,
              sets: Math.min(10, Math.max(1, Number(ex.s) || 3)),
              repRange: typeof ex.r === 'string' ? ex.r : '8-12'
            }))
          : []
      }))
    };

    const normalized = normalizeRoutine(rawRoutine, {}, combinedPool);
    return {
      ok: true,
      routine: normalized,
      customExercises: importedCustom
    };
  } catch {
    return {
      ok: false,
      error: 'Não foi possível ler este código. Verifique se ele foi copiado por completo.'
    };
  }
}

export function buildRoutineShareUrl(code) {
  if (typeof window === 'undefined') return `?importFicha=${code}`;
  return `${window.location.origin}${window.location.pathname}?importFicha=${code}`;
}
