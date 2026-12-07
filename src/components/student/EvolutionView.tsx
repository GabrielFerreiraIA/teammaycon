import React, { useMemo, useState } from 'react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Calendar, Dumbbell, Flame, Plus, Scale, TrendingDown, Trophy } from 'lucide-react';
import { getRankInfo, getTodayISO } from '../../lib/supabase';
import type { BodyMetric, DailyCheckin, WorkoutLog } from '../../types';
import {
  BespokeDrawer,
  IconSocket,
  PrecisionProgressMeter,
  RankEmblem,
} from '../ui/BespokePrimitives';

interface EvolutionViewProps {
  checkins: DailyCheckin[];
  metrics: BodyMetric[];
  logs: WorkoutLog[];
  streakDays: number;
  onAddMetric: (metric: Omit<BodyMetric, 'id' | 'student_id'>) => Promise<void>;
}

export const EvolutionView: React.FC<EvolutionViewProps> = ({
  checkins,
  metrics,
  logs,
  streakDays,
  onAddMetric,
}) => {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [saving, setSaving] = useState(false);

  const [weightKg, setWeightKg] = useState(
    metrics.length ? String(metrics[metrics.length - 1].weight_kg) : '64.0'
  );
  const [bodyFat, setBodyFat] = useState(
    metrics.length && metrics[metrics.length - 1].body_fat_pct
      ? String(metrics[metrics.length - 1].body_fat_pct)
      : ''
  );
  const [waistCm, setWaistCm] = useState(
    metrics.length && metrics[metrics.length - 1].waist_cm
      ? String(metrics[metrics.length - 1].waist_cm)
      : ''
  );
  const [hipCm, setHipCm] = useState(
    metrics.length && metrics[metrics.length - 1].hip_cm
      ? String(metrics[metrics.length - 1].hip_cm)
      : ''
  );
  const [notes, setNotes] = useState('');

  const rank = getRankInfo(streakDays, logs.length);

  // Build 28-day consistency heatmap
  const heatmapDays = useMemo(() => {
    const byDate = new Map<string, DailyCheckin>();
    for (const c of checkins) byDate.set(c.checkin_date, c);

    const days: { iso: string; label: string; score: number }[] = [];
    const cursor = new Date();
    cursor.setDate(cursor.getDate() - 27);

    for (let i = 0; i < 28; i++) {
      const offset = cursor.getTimezoneOffset();
      const local = new Date(cursor.getTime() - offset * 60 * 1000);
      const iso = local.toISOString().slice(0, 10);
      const entry = byDate.get(iso);
      days.push({
        iso,
        label: `${String(cursor.getDate()).padStart(2, '0')}/${String(
          cursor.getMonth() + 1
        ).padStart(2, '0')}`,
        score: entry?.discipline_score || 0,
      });
      cursor.setDate(cursor.getDate() + 1);
    }
    return days;
  }, [checkins]);

  const chartData = useMemo(
    () =>
      metrics.map((m) => ({
        date: m.recorded_at.slice(5).split('-').reverse().join('/'),
        peso: Number(m.weight_kg),
        cintura: m.waist_cm ? Number(m.waist_cm) : undefined,
      })),
    [metrics]
  );

  const firstMetric = metrics[0];
  const latestMetric = metrics[metrics.length - 1];
  const weightDelta =
    firstMetric && latestMetric
      ? Number((latestMetric.weight_kg - firstMetric.weight_kg).toFixed(1))
      : 0;

  const handleSaveMetric = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!weightKg) return;
    setSaving(true);
    try {
      await onAddMetric({
        recorded_at: getTodayISO(),
        weight_kg: Number(weightKg),
        body_fat_pct: bodyFat ? Number(bodyFat) : null,
        waist_cm: waistCm ? Number(waistCm) : null,
        hip_cm: hipCm ? Number(hipCm) : null,
        notes: notes.trim(),
      });
      setNotes('');
      setDrawerOpen(false);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6 pb-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--accent)]">
            Biometria & Constância
          </p>
          <h1 className="font-editorial text-2xl sm:text-3xl font-semibold text-[var(--text-primary)] mt-1">
            Sua Evolução no Team
          </h1>
        </div>

        <button
          type="button"
          onClick={() => setDrawerOpen(true)}
          className="h-10 px-4 rounded-xl text-xs font-semibold inline-flex items-center gap-2 self-start sm:self-auto cursor-pointer transition-transform active:scale-[0.98]"
          style={{
            backgroundColor: 'var(--accent)',
            color: 'var(--text-on-accent)',
          }}
        >
          <Plus className="w-4 h-4" />
          <span>Registrar Medidas</span>
        </button>
      </div>

      {/* Gamification & Rank Showcase */}
      <section className="panel-hero rounded-[26px] p-6 sm:p-7">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <RankEmblem level={rank.current.id} size={56} />
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#D4A853]">
                Patente Atual · Nível {rank.current.id}/5
              </p>
              <h2 className="font-editorial text-2xl font-semibold text-[#F6F2EC] mt-0.5">
                {rank.current.name}
              </h2>
              <p className="text-xs text-[#F6F2EC]/70 mt-0.5">{rank.current.subtitle}</p>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4 sm:gap-6 border-t md:border-t-0 md:border-l border-white/10 pt-4 md:pt-0 md:pl-6">
            <div>
              <p className="text-[11px] text-[#F6F2EC]/60 flex items-center gap-1">
                <Flame className="w-3.5 h-3.5 text-[#D4A853]" /> Ofensiva
              </p>
              <p className="font-tabular text-xl font-bold text-[#F6F2EC] mt-1">{streakDays}d</p>
            </div>
            <div>
              <p className="text-[11px] text-[#F6F2EC]/60 flex items-center gap-1">
                <Dumbbell className="w-3.5 h-3.5 text-[#D4A853]" /> Treinos
              </p>
              <p className="font-tabular text-xl font-bold text-[#F6F2EC] mt-1">{logs.length}</p>
            </div>
            <div>
              <p className="text-[11px] text-[#F6F2EC]/60 flex items-center gap-1">
                <Trophy className="w-3.5 h-3.5 text-[#D4A853]" /> Pontos
              </p>
              <p className="font-tabular text-xl font-bold text-[#D4A853] mt-1">{rank.points}</p>
            </div>
          </div>
        </div>

        <div className="mt-6">
          <PrecisionProgressMeter
            value={rank.progress}
            max={100}
            label={
              rank.current.id === rank.next.id
                ? 'Você atingiu o topo da hierarquia Maycol Duarte Team'
                : `Faltam ${Math.max(0, rank.next.minPoints - rank.points)} pts para ${rank.next.name}`
            }
            valueText={`${rank.progress}%`}
          />
        </div>
      </section>

      {/* 28-Day Consistency Heatmap */}
      <section className="panel rounded-[26px] p-5 sm:p-6">
        <div className="flex items-center justify-between gap-3 mb-4">
          <div className="flex items-center gap-3">
            <IconSocket accent>
              <Calendar className="w-4 h-4" />
            </IconSocket>
            <div>
              <h3 className="text-sm font-semibold text-[var(--text-primary)]">
                Mapa de Constância (28 Dias)
              </h3>
              <p className="text-xs text-[var(--text-muted)]">
                Cada bloco reflete seu Score Diário de Disciplina
              </p>
            </div>
          </div>
          <div className="hidden sm:flex items-center gap-1.5 text-[11px] text-[var(--text-muted)]">
            <span>0%</span>
            <span className="w-3 h-3 rounded bg-[var(--bg-elevated)]" />
            <span className="w-3 h-3 rounded bg-[var(--accent)] opacity-45" />
            <span className="w-3 h-3 rounded bg-[var(--accent)]" />
            <span>100%</span>
          </div>
        </div>

        <div className="grid grid-cols-7 sm:grid-cols-14 gap-2">
          {heatmapDays.map((day) => {
            const opacity =
              day.score >= 85 ? 1 : day.score >= 60 ? 0.65 : day.score > 0 ? 0.3 : 0;
            return (
              <div
                key={day.iso}
                title={`${day.label}: ${day.score}% de disciplina`}
                className="aspect-square rounded-lg flex items-center justify-center text-[10px] font-tabular font-semibold transition-transform hover:scale-105"
                style={{
                  backgroundColor:
                    opacity > 0
                      ? `color-mix(in srgb, var(--accent) ${Math.round(opacity * 100)}%, var(--bg-elevated))`
                      : 'var(--bg-elevated)',
                  color: opacity >= 0.65 ? 'var(--text-on-accent)' : 'var(--text-muted)',
                  border: '1px solid var(--border-subtle)',
                }}
              >
                {day.label.slice(0, 2)}
              </div>
            );
          })}
        </div>
      </section>

      {/* Weight & Body Metrics Chart */}
      <section className="panel rounded-[26px] p-5 sm:p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div className="flex items-center gap-3">
            <IconSocket>
              <Scale className="w-4 h-4 text-[var(--accent)]" />
            </IconSocket>
            <div>
              <h3 className="text-sm font-semibold text-[var(--text-primary)]">
                Curva de Peso Corporal
              </h3>
              <p className="text-xs text-[var(--text-muted)]">
                Acompanhamento de check-ins periódicos
              </p>
            </div>
          </div>

          {latestMetric && (
            <div className="flex items-center gap-4">
              <div>
                <p className="text-[11px] text-[var(--text-muted)]">Peso Atual</p>
                <p className="font-tabular text-lg font-bold text-[var(--text-primary)]">
                  {latestMetric.weight_kg} kg
                </p>
              </div>
              <div className="h-8 w-px bg-[var(--border-subtle)]" />
              <div>
                <p className="text-[11px] text-[var(--text-muted)]">Variação</p>
                <p
                  className="font-tabular text-sm font-bold inline-flex items-center gap-1"
                  style={{
                    color: weightDelta <= 0 ? 'var(--status-ok)' : 'var(--accent)',
                  }}
                >
                  <TrendingDown className="w-3.5 h-3.5" />
                  <span>
                    {weightDelta > 0 ? `+${weightDelta}` : weightDelta} kg
                  </span>
                </p>
              </div>
            </div>
          )}
        </div>

        {chartData.length > 0 ? (
          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
                <defs>
                  <linearGradient id="weightFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="var(--accent)" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="var(--accent)" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border-subtle)" vertical={false} />
                <XAxis
                  dataKey="date"
                  tick={{ fill: 'var(--text-muted)', fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  domain={['dataMin - 1', 'dataMax + 1']}
                  tick={{ fill: 'var(--text-muted)', fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'var(--bg-surface)',
                    border: '1px solid var(--accent-border)',
                    borderRadius: 12,
                    fontSize: 12,
                    color: 'var(--text-primary)',
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="peso"
                  name="Peso (kg)"
                  stroke="var(--accent)"
                  strokeWidth={2.5}
                  fill="url(#weightFill)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <p className="text-xs text-[var(--text-muted)] text-center py-8">
            Registre sua primeira pesagem para iniciar o gráfico de evolução.
          </p>
        )}

        {/* Latest Measurements Strip */}
        {latestMetric && (
          <div className="mt-5 pt-5 border-t border-[var(--border-subtle)] grid grid-cols-2 sm:grid-cols-4 gap-3">
            {[
              { label: '% Gordura', val: latestMetric.body_fat_pct ? `${latestMetric.body_fat_pct}%` : '—' },
              { label: 'Cintura', val: latestMetric.waist_cm ? `${latestMetric.waist_cm} cm` : '—' },
              { label: 'Quadril', val: latestMetric.hip_cm ? `${latestMetric.hip_cm} cm` : '—' },
              { label: 'Coxa', val: latestMetric.thigh_cm ? `${latestMetric.thigh_cm} cm` : '—' },
            ].map((m) => (
              <div key={m.label} className="p-3 rounded-xl panel-subtle">
                <p className="text-[11px] text-[var(--text-muted)]">{m.label}</p>
                <p className="font-tabular text-sm font-bold text-[var(--text-primary)] mt-0.5">
                  {m.val}
                </p>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Recent Completed Workouts */}
      <section className="panel rounded-[26px] p-5 sm:p-6">
        <h3 className="text-sm font-semibold text-[var(--text-primary)] mb-4">
          Histórico de Treinos Registrados
        </h3>
        {logs.length === 0 ? (
          <p className="text-xs text-[var(--text-muted)] py-4">
            Seus treinos finalizados aparecerão aqui com volume total e duração.
          </p>
        ) : (
          <div className="divide-y divide-[var(--border-subtle)]">
            {logs.slice(0, 8).map((log) => (
              <div
                key={log.id}
                className="py-3.5 grid grid-cols-[1fr_92px_82px] items-center gap-3 text-xs"
              >
                <div className="min-w-0">
                  <p className="font-semibold text-[var(--text-primary)] truncate">
                    {log.session_title}
                  </p>
                  <p className="text-[11px] text-[var(--text-muted)]">
                    {new Date(log.completed_at).toLocaleDateString('pt-BR')} · {log.duration_minutes} min
                  </p>
                </div>
                <span className="font-tabular font-semibold text-right text-[var(--accent)]">
                  {Number(log.total_volume_kg).toLocaleString('pt-BR')} kg
                </span>
                <span className="text-right font-semibold text-[var(--status-ok)]">Concluído</span>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Drawer: Register New Body Metrics */}
      <BespokeDrawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        title="Registrar Check-in Corporal"
        subtitle="Estes dados ficam visíveis imediatamente no painel do Coach Maycol"
      >
        <form onSubmit={handleSaveMetric} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1.5">
                Peso (kg) *
              </label>
              <input
                type="number"
                step="0.1"
                required
                value={weightKg}
                onChange={(e) => setWeightKg(e.target.value)}
                className="w-full h-11 px-3.5 rounded-xl font-tabular text-sm bg-[var(--bg-surface-2)] text-[var(--text-primary)] border border-[var(--border-subtle)] focus:border-[var(--accent-border)] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1.5">
                % Gordura (opcional)
              </label>
              <input
                type="number"
                step="0.1"
                value={bodyFat}
                onChange={(e) => setBodyFat(e.target.value)}
                className="w-full h-11 px-3.5 rounded-xl font-tabular text-sm bg-[var(--bg-surface-2)] text-[var(--text-primary)] border border-[var(--border-subtle)] focus:border-[var(--accent-border)] focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1.5">
                Cintura (cm)
              </label>
              <input
                type="number"
                step="0.1"
                value={waistCm}
                onChange={(e) => setWaistCm(e.target.value)}
                className="w-full h-11 px-3.5 rounded-xl font-tabular text-sm bg-[var(--bg-surface-2)] text-[var(--text-primary)] border border-[var(--border-subtle)] focus:border-[var(--accent-border)] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1.5">
                Quadril (cm)
              </label>
              <input
                type="number"
                step="0.1"
                value={hipCm}
                onChange={(e) => setHipCm(e.target.value)}
                className="w-full h-11 px-3.5 rounded-xl font-tabular text-sm bg-[var(--bg-surface-2)] text-[var(--text-primary)] border border-[var(--border-subtle)] focus:border-[var(--accent-border)] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1.5">
              Observação para o Coach
            </label>
            <textarea
              rows={3}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Ex: Energia alta nos treinos, zero fome à noite..."
              className="w-full p-3.5 rounded-xl text-sm bg-[var(--bg-surface-2)] text-[var(--text-primary)] border border-[var(--border-subtle)] focus:border-[var(--accent-border)] focus:outline-none resize-none"
            />
          </div>

          <button
            type="submit"
            disabled={saving}
            className="w-full h-11 rounded-xl text-sm font-semibold cursor-pointer disabled:opacity-60"
            style={{
              backgroundColor: 'var(--accent)',
              color: 'var(--text-on-accent)',
            }}
          >
            {saving ? 'Salvando...' : 'Salvar Evolução'}
          </button>
        </form>
      </BespokeDrawer>
    </div>
  );
};
