import React, { useState } from 'react';
import {
  Check,
  LogOut,
  MapPin,
  MessageCircle,
  Palette,
  Sparkles,
  User,
} from 'lucide-react';
import type { Profile, ThemeKey } from '../../types';
import { IconSocket, ThemeSwitcher } from '../ui/BespokePrimitives';

interface ProfileViewProps {
  profile: Profile;
  theme: ThemeKey;
  onThemeChange: (t: ThemeKey) => void;
  onUpdateProfile: (patch: Partial<Profile>) => Promise<void>;
  onReplayOnboarding: () => void;
  onSignOut: () => void;
}

export const ProfileView: React.FC<ProfileViewProps> = ({
  profile,
  theme,
  onThemeChange,
  onUpdateProfile,
  onReplayOnboarding,
  onSignOut,
}) => {
  const [goal, setGoal] = useState(profile.goal || '');
  const [city, setCity] = useState(profile.city || '');
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await onUpdateProfile({ goal: goal.trim(), city: city.trim() });
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    } finally {
      setSaving(false);
    }
  };

  const initials = profile.full_name
    .split(' ')
    .slice(0, 2)
    .map((p) => p[0])
    .join('')
    .toUpperCase();

  return (
    <div className="space-y-6 pb-8 max-w-3xl">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--accent)]">
          Conta & Personalização
        </p>
        <h1 className="font-editorial text-2xl sm:text-3xl font-semibold text-[var(--text-primary)] mt-1">
          Perfil do Atleta
        </h1>
      </div>

      {/* Athlete Identity Card */}
      <section className="panel rounded-[26px] p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div
            className="w-14 h-14 rounded-2xl flex items-center justify-center font-editorial text-lg font-bold shrink-0"
            style={{
              backgroundColor: 'var(--accent-soft)',
              border: '1px solid var(--accent-border)',
              color: 'var(--accent)',
            }}
          >
            {initials}
          </div>
          <div>
            <h2 className="text-lg font-semibold text-[var(--text-primary)]">
              {profile.full_name}
            </h2>
            <p className="text-xs text-[var(--text-muted)]">{profile.email}</p>
            <span className="inline-block mt-1.5 text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-[var(--accent-soft)] text-[var(--accent)]">
              Atleta Maycol Duarte Team
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={onSignOut}
          className="h-10 px-4 rounded-xl text-xs font-semibold inline-flex items-center gap-2 self-start sm:self-auto panel-subtle hover:border-[var(--status-danger)] text-[var(--text-secondary)] hover:text-[var(--status-danger)] cursor-pointer"
        >
          <LogOut className="w-4 h-4" />
          <span>Sair da conta</span>
        </button>
      </section>

      {/* Theme Selector */}
      <section className="panel rounded-[26px] p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <IconSocket accent>
            <Palette className="w-4 h-4" />
          </IconSocket>
          <div>
            <h3 className="text-sm font-semibold text-[var(--text-primary)]">
              Aparência & Paleta de Cores
            </h3>
            <p className="text-xs text-[var(--text-muted)] mt-0.5">
              Alterne entre Bronze Imperial (Marrom/Dourado), Noir (Preto/Branco) ou Marfim
            </p>
          </div>
        </div>
        <ThemeSwitcher theme={theme} onChange={onThemeChange} />
      </section>

      {/* Direct Coach Support (WhatsApp 24h + Dourados MS) */}
      <section className="panel-hero rounded-[26px] p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
        <div className="flex items-center gap-4">
          <img
            src="/assets/mascot-maycol.jpg"
            alt="Coach Maycol Duarte"
            className="w-16 h-16 rounded-2xl object-cover object-top shrink-0 border border-[#D9AE5F]/40"
          />
          <div className="space-y-1">
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#EBD094]">
              Suporte Direto 24h
            </p>
            <h3 className="font-editorial text-xl font-semibold text-[#F7F2EA]">
              Falar com o Coach Maycol Duarte
            </h3>
            <p className="text-xs text-[#F7F2EA]/70 leading-relaxed max-w-md">
              Dúvidas sobre execução, ajustes de protocolo ou agendamento do treino presencial semanal em Dourados/MS.
            </p>
          </div>
        </div>

        <a
          href="https://wa.me/5567999999999?text=Fala%20Coach%20Maycol!%20Estou%20no%20app%20Maycol%20Duarte%20Team."
          target="_blank"
          rel="noreferrer"
          className="h-11 px-5 rounded-xl text-xs font-semibold inline-flex items-center justify-center gap-2 shrink-0 transition-transform active:scale-95"
          style={{
            backgroundColor: '#D4A853',
            color: '#120D0A',
          }}
        >
          <MessageCircle className="w-4 h-4" />
          <span>Abrir WhatsApp 24h</span>
        </a>
      </section>

      {/* Editable Athlete Info */}
      <form onSubmit={handleSave} className="panel rounded-[26px] p-6 space-y-4">
        <div className="flex items-center gap-3 mb-2">
          <IconSocket>
            <User className="w-4 h-4" />
          </IconSocket>
          <h3 className="text-sm font-semibold text-[var(--text-primary)]">
            Dados do Protocolo
          </h3>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1.5">
              Objetivo Principal
            </label>
            <input
              type="text"
              value={goal}
              onChange={(e) => setGoal(e.target.value)}
              className="w-full h-11 px-3.5 rounded-xl text-sm bg-[var(--bg-surface-2)] text-[var(--text-primary)] border border-[var(--border-subtle)] focus:border-[var(--accent-border)] focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1.5">
              Cidade
            </label>
            <div className="relative">
              <MapPin className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" />
              <input
                type="text"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="w-full h-11 pl-10 pr-3.5 rounded-xl text-sm bg-[var(--bg-surface-2)] text-[var(--text-primary)] border border-[var(--border-subtle)] focus:border-[var(--accent-border)] focus:outline-none"
              />
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
          <button
            type="button"
            onClick={onReplayOnboarding}
            className="text-xs font-semibold text-[var(--accent)] inline-flex items-center gap-1.5 hover:underline cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Rever Tour Guiado do Mascote</span>
          </button>

          <button
            type="submit"
            disabled={saving}
            className="h-10 px-5 rounded-xl text-xs font-semibold inline-flex items-center gap-2 cursor-pointer"
            style={{
              backgroundColor: 'var(--accent)',
              color: 'var(--text-on-accent)',
            }}
          >
            {saved && <Check className="w-3.5 h-3.5" />}
            <span>{saving ? 'Salvando...' : saved ? 'Salvo' : 'Salvar Alterações'}</span>
          </button>
        </div>
      </form>
    </div>
  );
};
