import React from 'react';

export function LoginScreen({ authLoading, signingIn, authError, onGoogleSignIn }) {
  if (authLoading) {
    return (
      <div className="min-h-screen bg-[#070709] text-zinc-100 font-sans antialiased flex items-center justify-center p-4">
        <div className="flex flex-col items-center gap-4">
          <div className="w-16 h-16 rounded-2xl bg-[#101114] border border-orange-500/40 p-1.5 flex items-center justify-center forja-ember-glow animate-pulse">
            <img src="/icon-192.png" alt="FORJA" className="w-full h-full object-contain rounded-xl" />
          </div>
          <p className="text-sm font-semibold text-zinc-400">Carregando sua forja...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#070709] text-zinc-100 font-sans antialiased selection:bg-orange-500/30 selection:text-orange-200 flex items-center justify-center p-4 relative overflow-hidden">
      {/* Brilho sutil de brasa ao fundo */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[420px] h-[420px] bg-orange-600/10 rounded-full blur-[120px] pointer-events-none" />

      <div className="forja-card rounded-3xl p-7 w-full max-w-sm shadow-2xl space-y-6 relative z-10 animate-forja-slide">
        <div className="text-center space-y-3">
          <div className="w-20 h-20 rounded-2xl bg-[#16181d] border border-orange-500/35 p-2 flex items-center justify-center forja-ember-glow mx-auto">
            <img src="/icon-192.png" alt="Logo FORJA" className="w-full h-full object-contain rounded-xl" />
          </div>
          <div>
            <h1 className="font-black tracking-[0.18em] text-2xl text-white">FORJA</h1>
            <p className="text-xs font-semibold text-zinc-400 mt-1">Treino • Cardio • Água • Evolução</p>
          </div>
          <p className="text-sm text-zinc-400 leading-relaxed">
            Entre com sua conta Google para salvar sua ficha, treinos, recordes e troféus com sincronização na nuvem e modo offline.
          </p>
        </div>

        <div className="flex items-center justify-center gap-2 flex-wrap">
          <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-orange-500/10 border border-orange-500/25 text-orange-400">
            12 Grupos Musculares
          </span>
          <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-rose-500/10 border border-rose-500/25 text-rose-400">
            Cardio
          </span>
          <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-cyan-500/10 border border-cyan-500/25 text-cyan-400">
            Offline PWA
          </span>
        </div>

        {authError && (
          <div className="bg-rose-950/50 border border-rose-500/40 text-rose-200 text-xs rounded-xl px-3.5 py-2.5">
            {authError}
          </div>
        )}

        <button
          onClick={onGoogleSignIn}
          disabled={signingIn}
          className="w-full py-3.5 px-4 rounded-2xl bg-zinc-100 hover:bg-white disabled:opacity-60 disabled:cursor-not-allowed text-zinc-950 font-extrabold text-sm flex items-center justify-center gap-3 shadow-lg transition cursor-pointer active:scale-[0.99]"
        >
          <svg className="w-5 h-5 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
            <path
              fill="#4285F4"
              d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
            />
            <path
              fill="#34A853"
              d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
            />
            <path
              fill="#FBBC05"
              d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
            />
            <path
              fill="#EA4335"
              d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
            />
          </svg>
          <span>{signingIn ? 'Entrando...' : 'Entrar com Google'}</span>
        </button>
      </div>
    </div>
  );
}
