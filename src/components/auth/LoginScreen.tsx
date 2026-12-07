import React, { useState } from 'react';
import { ArrowRight, Eye, EyeOff, Lock, Mail, Sparkles, User } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import type { ThemeKey } from '../../types';
import { MaycolCrestLogo } from '../brand/MaycolCrestLogo';
import { MaycolHeroStage } from '../brand/MaycolHeroStage';
import { ThemeSwitcher } from '../ui/BespokePrimitives';

interface LoginScreenProps {
  theme: ThemeKey;
  onThemeChange: (t: ThemeKey) => void;
  onAuthSuccess: () => void;
}

export const LoginScreen: React.FC<LoginScreenProps> = ({
  theme,
  onThemeChange,
  onAuthSuccess,
}) => {
  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      if (mode === 'login') {
        const { error: err } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });
        if (err) throw err;
        onAuthSuccess();
      } else {
        if (!fullName.trim()) throw new Error('Informe seu nome completo.');
        const { error: err } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: {
            data: { full_name: fullName.trim(), role: 'student' },
          },
        });
        if (err) throw err;
        onAuthSuccess();
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Não foi possível autenticar.';
      setError(
        msg.includes('Invalid login')
          ? 'E-mail ou senha incorretos. Verifique seus dados.'
          : msg
      );
    } finally {
      setLoading(false);
    }
  };

  const quickLogin = async (demoEmail: string, demoPassword: string) => {
    setEmail(demoEmail);
    setPassword(demoPassword);
    setError('');
    setLoading(true);
    try {
      const { error: err } = await supabase.auth.signInWithPassword({
        email: demoEmail,
        password: demoPassword,
      });
      if (err) throw err;
      onAuthSuccess();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Erro ao entrar.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-dvh flex flex-col justify-between px-4 py-5 sm:px-8 sm:py-8">
      {/* Top Bar */}
      <header className="w-full max-w-6xl mx-auto flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <MaycolCrestLogo size="sm" showWordmark={false} className="text-[var(--accent)] shrink-0" />
          <div className="min-w-0">
            <p className="font-editorial text-[11px] sm:text-sm font-semibold tracking-[0.12em] sm:tracking-[0.16em] text-[var(--text-primary)] truncate">
              MAYCOL DUARTE
            </p>
            <p className="text-[9px] sm:text-[10px] uppercase tracking-[0.2em] text-[var(--text-muted)] truncate">
              Alta Performance
            </p>
          </div>
        </div>
        <ThemeSwitcher theme={theme} onChange={onThemeChange} compact />
      </header>

      {/* Main Split Editorial Stage */}
      <main className="w-full max-w-6xl mx-auto my-6 sm:my-10 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-stretch">
        {/* Left: Cinematic Coach Showcase */}
        <div className="lg:col-span-6 flex flex-col">
          <MaycolHeroStage className="flex-1" />
        </div>

        {/* Right: Luxury Access Panel */}
        <div className="lg:col-span-6 flex flex-col justify-center">
          <div className="panel rounded-[28px] p-6 sm:p-10">
            <div className="mb-8">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[var(--accent-soft)] border border-[var(--accent-border)] text-[var(--accent)] text-[11px] font-semibold mb-4">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Área Exclusiva do Team</span>
              </div>
              <h1 className="font-editorial text-2xl sm:text-3xl font-semibold tracking-wide text-[var(--text-primary)]">
                {mode === 'login' ? 'Acesse seu Protocolo' : 'Criar Conta de Atleta'}
              </h1>
              <p className="mt-2 text-sm text-[var(--text-secondary)] leading-relaxed">
                {mode === 'login'
                  ? 'Treino prescrito, vídeos de execução, dieta individual e monitoramento de constância em um só lugar.'
                  : 'Cadastre-se para receber seu plano personalizado diretamente do Coach Maycol Duarte.'}
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              {mode === 'signup' && (
                <div>
                  <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1.5">
                    Nome completo
                  </label>
                  <div className="relative">
                    <User className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" />
                    <input
                      type="text"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Ex: Michelly Silva"
                      required
                      className="w-full h-12 pl-10 pr-4 rounded-xl text-sm bg-[var(--bg-surface-2)] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] border border-[var(--border-subtle)] focus:border-[var(--accent-border)] focus:outline-none transition-colors"
                    />
                  </div>
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1.5">
                  E-mail
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="seu@email.com"
                    required
                    className="w-full h-12 pl-10 pr-4 rounded-xl text-sm bg-[var(--bg-surface-2)] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] border border-[var(--border-subtle)] focus:border-[var(--accent-border)] focus:outline-none transition-colors"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1.5">
                  Senha
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" />
                  <input
                    type={showPass ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    required
                    minLength={6}
                    className="w-full h-12 pl-10 pr-11 rounded-xl text-sm bg-[var(--bg-surface-2)] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] border border-[var(--border-subtle)] focus:border-[var(--accent-border)] focus:outline-none transition-colors"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPass((v) => !v)}
                    aria-label="Mostrar ou ocultar senha"
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer p-1"
                  >
                    {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {error && (
                <div
                  className="px-4 py-3 rounded-xl text-xs font-medium"
                  style={{
                    backgroundColor: 'var(--status-danger-soft)',
                    color: 'var(--status-danger)',
                    border: '1px solid rgba(226, 97, 91, 0.25)',
                  }}
                >
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full h-12 rounded-xl font-semibold text-sm flex items-center justify-center gap-2 transition-all active:scale-[0.98] disabled:opacity-60 cursor-pointer"
                style={{
                  backgroundColor: 'var(--accent)',
                  color: 'var(--text-on-accent)',
                  boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.28)',
                }}
              >
                <span>{loading ? 'Autenticando...' : mode === 'login' ? 'Entrar no Team' : 'Criar minha conta'}</span>
                {!loading && <ArrowRight className="w-4 h-4" />}
              </button>
            </form>

            {/* Quick Access Demo Accounts for Presentation */}
            <div className="mt-7 pt-6 border-t border-[var(--border-subtle)]">
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[var(--text-muted)] mb-3">
                Acesso Rápido (Contas Reais de Demonstração)
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <button
                  type="button"
                  disabled={loading}
                  onClick={() => quickLogin('michelly@maycolduarte.com', 'Atleta2026!')}
                  className="px-3.5 py-2.5 rounded-xl text-left transition-colors cursor-pointer panel-subtle hover:border-[var(--accent-border)]"
                >
                  <p className="text-xs font-semibold text-[var(--text-primary)]">Entrar como Aluna</p>
                  <p className="text-[11px] text-[var(--text-muted)]">Michelly · Protocolo ABCD</p>
                </button>
                <button
                  type="button"
                  disabled={loading}
                  onClick={() => quickLogin('coach@maycolduarte.com', 'Maycol2026!')}
                  className="px-3.5 py-2.5 rounded-xl text-left transition-colors cursor-pointer panel-subtle hover:border-[var(--accent-border)]"
                >
                  <p className="text-xs font-semibold text-[var(--accent)]">Entrar como Coach</p>
                  <p className="text-[11px] text-[var(--text-muted)]">Maycol · Painel Admin</p>
                </button>
              </div>
            </div>

            <div className="mt-5 text-center">
              <button
                type="button"
                onClick={() => {
                  setMode(mode === 'login' ? 'signup' : 'login');
                  setError('');
                }}
                className="text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--accent)] transition-colors cursor-pointer"
              >
                {mode === 'login'
                  ? 'Primeiro acesso? Criar conta de aluno'
                  : 'Já tem conta? Fazer login'}
              </button>
            </div>
          </div>
        </div>
      </main>

      <footer className="w-full max-w-6xl mx-auto text-center text-[11px] text-[var(--text-muted)]">
        © {new Date().getFullYear()} Maycol Duarte Team · Consultoria de Alta Performance
      </footer>
    </div>
  );
};
