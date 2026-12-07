import React, { useEffect, useId, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { Check, ChevronDown, Search, X } from 'lucide-react';
import type { ThemeKey } from '../../types';

/* 1. 10X Sculpted Metallic Progress Meter (Recessed channel + ruler ticks + specular sheen + glowing tip) */
export const PrecisionProgressMeter: React.FC<{
  value: number;
  max?: number;
  label?: string;
  valueText?: string;
  height?: 'sm' | 'md';
  tone?: 'accent' | 'ok' | 'water';
}> = ({ value, max = 100, label, valueText, height = 'md', tone = 'accent' }) => {
  const safeMax = max > 0 ? max : 1;
  const pct = Math.max(0, Math.min(100, Math.round((value / safeMax) * 100)));

  const gradient =
    tone === 'water'
      ? 'linear-gradient(90deg, var(--accent-deep) 0%, var(--metric-water) 100%)'
      : tone === 'ok'
        ? 'linear-gradient(90deg, var(--accent) 0%, var(--status-ok) 100%)'
        : 'linear-gradient(90deg, var(--accent-deep) 0%, var(--accent) 60%, var(--accent-strong) 100%)';

  return (
    <div className="w-full">
      {(label || valueText) && (
        <div className="flex items-center justify-between gap-2 mb-2 text-xs">
          {label && <span className="font-medium text-[var(--text-secondary)]">{label}</span>}
          {valueText && (
            <span className="font-tabular font-semibold text-[var(--text-primary)]">{valueText}</span>
          )}
        </div>
      )}
      <div
        className={`relative w-full overflow-hidden rounded-full ${
          height === 'sm' ? 'h-2.5' : 'h-3.5'
        }`}
        style={{
          backgroundColor: 'var(--bg-elevated)',
          boxShadow: 'inset 0 2px 5px rgba(0,0,0,0.52), 0 1px 0 rgba(255,255,255,0.06)',
          border: '1px solid var(--border-subtle)',
        }}
      >
        {/* Precision millimeter ruler ticks */}
        <div
          className="absolute inset-0 pointer-events-none opacity-30"
          style={{
            backgroundImage:
              'repeating-linear-gradient(to right, transparent 0, transparent 9.5%, var(--border-strong) 9.5%, var(--border-strong) 10%)',
          }}
        />
        <motion.div
          initial={false}
          animate={{ width: `${pct}%` }}
          transition={{ type: 'spring', stiffness: 180, damping: 26 }}
          className={`h-full rounded-full relative overflow-hidden ${pct > 8 ? 'bar-sheen' : ''}`}
          style={{
            background: gradient,
            boxShadow: 'inset 0 1px 1px rgba(255,255,255,0.45), 0 0 14px var(--accent-soft)',
          }}
        >
          {/* Glowing endpoint bead */}
          {pct >= 6 && (
            <span
              className="absolute right-0.5 top-1/2 -translate-y-1/2 w-1.5 h-1.5 rounded-full bg-white/85"
              aria-hidden="true"
            />
          )}
        </motion.div>
      </div>
    </div>
  );
};

/* 2. 10X Discipline Ring (Gradient stroke + luminous tip + crisp tabular readout) */
export const DisciplineRing: React.FC<{
  value: number;
  size?: number;
  strokeWidth?: number;
  label: string;
  sublabel?: string;
  tone?: 'accent' | 'ok' | 'water';
}> = ({ value, size = 88, strokeWidth = 6.5, label, sublabel, tone = 'accent' }) => {
  const gradId = useId();
  const clamped = Math.max(0, Math.min(100, Math.round(value)));
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (clamped / 100) * circumference;

  const stopStart =
    tone === 'water'
      ? 'var(--accent-deep)'
      : tone === 'ok'
        ? 'var(--accent)'
        : 'var(--accent-deep)';
  const stopEnd =
    tone === 'water'
      ? 'var(--metric-water)'
      : tone === 'ok'
        ? 'var(--status-ok)'
        : 'var(--accent-strong)';

  return (
    <div className="flex flex-col items-center">
      <div className="relative" style={{ width: size, height: size }}>
        <svg width={size} height={size} className="-rotate-90">
          <defs>
            <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor={stopStart} />
              <stop offset="100%" stopColor={stopEnd} />
            </linearGradient>
          </defs>
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke="var(--bg-elevated)"
            strokeWidth={strokeWidth}
          />
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke={`url(#${gradId})`}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            className="transition-all duration-700 ease-out"
            style={{
              filter: clamped > 0 ? 'drop-shadow(0 0 6px var(--accent-soft))' : 'none',
            }}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="font-tabular text-base font-bold leading-none text-[var(--text-primary)]">
            {clamped}%
          </span>
        </div>
      </div>
      <span className="mt-2.5 text-xs font-semibold text-[var(--text-primary)]">{label}</span>
      {sublabel && <span className="text-[11px] text-[var(--text-muted)] mt-0.5">{sublabel}</span>}
    </div>
  );
};

/* 3. Sculpted Icon Socket (Consistent 40x40 geometric receptacle with specular top bevel) */
export const IconSocket: React.FC<{
  children: React.ReactNode;
  accent?: boolean;
  className?: string;
}> = ({ children, accent = false, className = '' }) => (
  <div
    className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${className}`}
    style={{
      background: accent
        ? 'linear-gradient(145deg, var(--accent-soft) 0%, rgba(0,0,0,0.08) 100%)'
        : 'linear-gradient(145deg, var(--bg-elevated) 0%, var(--bg-surface-2) 100%)',
      border: `1px solid ${accent ? 'var(--accent-border)' : 'var(--border-subtle)'}`,
      boxShadow: 'var(--specular-top)',
      color: accent ? 'var(--accent)' : 'var(--text-secondary)',
    }}
  >
    {children}
  </div>
);

/* 4. Custom Select (Zero native <select>) */
export interface SelectOption {
  value: string;
  label: string;
  meta?: string;
}

export const BespokeSelect: React.FC<{
  value: string;
  onChange: (val: string) => void;
  options: SelectOption[];
  placeholder?: string;
  searchable?: boolean;
  className?: string;
}> = ({ value, onChange, options, placeholder = 'Selecionar...', searchable = false, className = '' }) => {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onDocClick);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDocClick);
      document.removeEventListener('keydown', onKey);
    };
  }, []);

  const selected = options.find((o) => o.value === value);
  const filtered = query.trim()
    ? options.filter(
        (o) =>
          o.label.toLowerCase().includes(query.toLowerCase()) ||
          (o.meta && o.meta.toLowerCase().includes(query.toLowerCase()))
      )
    : options;

  return (
    <div ref={ref} className={`relative ${className}`}>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="w-full h-11 px-3.5 rounded-xl flex items-center justify-between gap-2 text-sm text-left transition-colors cursor-pointer"
        style={{
          backgroundColor: 'var(--bg-surface-2)',
          border: `1px solid ${open ? 'var(--accent-border)' : 'var(--border-subtle)'}`,
          color: selected ? 'var(--text-primary)' : 'var(--text-muted)',
        }}
      >
        <span className="truncate font-medium">{selected ? selected.label : placeholder}</span>
        <ChevronDown
          strokeWidth={1.75}
          className={`w-4 h-4 shrink-0 text-[var(--text-muted)] transition-transform duration-200 ${
            open ? 'rotate-180' : ''
          }`}
        />
      </button>

      {open && (
        <div
          className="absolute left-0 right-0 mt-2 z-50 rounded-2xl overflow-hidden panel"
          style={{ maxHeight: 280 }}
        >
          {searchable && (
            <div className="p-2 border-b border-[var(--border-subtle)]">
              <div className="relative">
                <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" />
                <input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Filtrar..."
                  className="w-full h-9 pl-8 pr-7 rounded-lg text-xs bg-[var(--bg-surface-2)] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none"
                  autoFocus
                />
                {query && (
                  <button
                    type="button"
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => setQuery('')}
                    className="absolute right-2 top-1/2 -translate-y-1/2 text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>
          )}
          <div className="overflow-y-auto max-h-56 p-1.5 space-y-0.5">
            {filtered.length === 0 ? (
              <p className="px-3 py-4 text-xs text-center text-[var(--text-muted)]">
                Nenhuma opção encontrada.
              </p>
            ) : (
              filtered.map((opt) => {
                const isSelected = opt.value === value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => {
                      onChange(opt.value);
                      setOpen(false);
                      setQuery('');
                    }}
                    className="w-full px-3 py-2.5 rounded-xl flex items-center justify-between gap-2 text-left text-xs transition-colors cursor-pointer"
                    style={{
                      backgroundColor: isSelected ? 'var(--accent-soft)' : 'transparent',
                      color: isSelected ? 'var(--accent)' : 'var(--text-primary)',
                    }}
                  >
                    <div className="min-w-0">
                      <p className="font-medium truncate">{opt.label}</p>
                      {opt.meta && (
                        <p className="text-[11px] text-[var(--text-muted)] truncate">{opt.meta}</p>
                      )}
                    </div>
                    {isSelected && <Check className="w-3.5 h-3.5 shrink-0" />}
                  </button>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
};

/* 5. Search Input with instant Clear (×) */
export const SearchInput: React.FC<{
  value: string;
  onChange: (val: string) => void;
  placeholder?: string;
  className?: string;
}> = ({ value, onChange, placeholder = 'Buscar...', className = '' }) => (
  <div className={`relative ${className}`}>
    <Search
      strokeWidth={1.75}
      className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--text-muted)] pointer-events-none"
    />
    <input
      type="text"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      className="w-full h-11 pl-10 pr-9 rounded-xl text-sm bg-[var(--bg-surface-2)] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] border border-[var(--border-subtle)] focus:border-[var(--accent-border)] focus:outline-none transition-colors"
    />
    {value && (
      <button
        type="button"
        aria-label="Limpar busca"
        onMouseDown={(e) => e.preventDefault()}
        onClick={() => onChange('')}
        className="absolute right-2.5 top-1/2 -translate-y-1/2 w-6 h-6 rounded-lg flex items-center justify-center text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-elevated)] cursor-pointer"
      >
        <X className="w-3.5 h-3.5" />
      </button>
    )}
  </div>
);

/* 6. Slide-Over Drawer (Escape + Backdrop Blur) */
export const BespokeDrawer: React.FC<{
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  children: React.ReactNode;
}> = ({ open, onClose, title, subtitle, children }) => {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div
        className="fixed inset-0 bg-black/65 backdrop-blur-sm transition-opacity"
        onClick={onClose}
      />
      <aside
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className="relative z-10 w-full max-w-lg h-full bg-[var(--bg-surface)] border-l border-[var(--border-subtle)] flex flex-col shadow-2xl"
      >
        <div className="flex items-start justify-between gap-4 px-6 py-5 border-b border-[var(--border-subtle)]">
          <div className="min-w-0">
            <h3 className="text-lg font-semibold text-[var(--text-primary)] truncate">{title}</h3>
            {subtitle && (
              <p className="text-xs text-[var(--text-secondary)] mt-0.5 truncate">{subtitle}</p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar painel"
            className="w-9 h-9 rounded-xl flex items-center justify-center bg-[var(--bg-surface-2)] border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto p-6">{children}</div>
      </aside>
    </div>
  );
};

/* 7. Tactile 3-Theme Switcher (Liquid Glass pill) */
const THEMES: { key: ThemeKey; label: string; swatch: string }[] = [
  { key: 'bronze', label: 'Bronze', swatch: '#D9AE5F' },
  { key: 'noir', label: 'Noir', swatch: '#F4F4F6' },
  { key: 'ivory', label: 'Marfim', swatch: '#7A4E24' },
];

export const ThemeSwitcher: React.FC<{
  theme: ThemeKey;
  onChange: (t: ThemeKey) => void;
  compact?: boolean;
}> = ({ theme, onChange, compact = false }) => (
  <div
    className="inline-flex items-center p-0.5 sm:p-1 rounded-xl gap-0.5 sm:gap-1 shrink-0"
    style={{
      backgroundColor: 'var(--bg-surface-2)',
      border: '1px solid var(--border-subtle)',
    }}
    role="group"
    aria-label="Selecionar paleta de cores"
  >
    {THEMES.map((item) => {
      const active = theme === item.key;
      return (
        <button
          key={item.key}
          type="button"
          onClick={() => onChange(item.key)}
          aria-pressed={active}
          className={`relative flex items-center gap-1 rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
            compact ? 'px-2 py-1 text-[10px]' : 'px-3 py-1.5 text-xs'
          } font-semibold`}
          style={{
            backgroundColor: active ? 'var(--bg-elevated)' : 'transparent',
            color: active ? 'var(--text-primary)' : 'var(--text-muted)',
            boxShadow: active ? 'var(--specular-top)' : 'none',
          }}
        >
          <span
            className="w-2 h-2 rounded-full shrink-0 border border-black/25"
            style={{ backgroundColor: item.swatch }}
          />
          <span>{item.label}</span>
        </button>
      );
    })}
  </div>
);

/* 8. Geometric Rank Emblem */
export const RankEmblem: React.FC<{ level: number; size?: number }> = ({ level, size = 38 }) => (
  <svg width={size} height={size} viewBox="0 0 44 44" fill="none" aria-hidden="true">
    <polygon
      points="22,3 39,12.5 39,31.5 22,41 5,31.5 5,12.5"
      fill="var(--accent-soft)"
      stroke="var(--accent)"
      strokeWidth="1.8"
    />
    <polygon
      points="22,8 34,15 34,29 22,36 10,29 10,15"
      fill="none"
      stroke="var(--accent)"
      strokeOpacity="0.45"
      strokeWidth="1"
    />
    <text
      x="22"
      y="26"
      textAnchor="middle"
      fill="var(--accent)"
      fontSize="13"
      fontWeight="700"
      fontFamily="JetBrains Mono, monospace"
    >
      {String(level).padStart(2, '0')}
    </text>
  </svg>
);
