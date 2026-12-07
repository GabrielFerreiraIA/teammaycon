import React from 'react';
import {
  CheckCircle2,
  ChevronRight,
  Droplets,
  Dumbbell,
  Flame,
  Footprints,
  Play,
  Utensils,
} from 'lucide-react';
import { getRankInfo } from '../../lib/supabase';
import type { DailyCheckin, DietPlan, Profile, WorkoutLog, WorkoutPlan } from '../../types';
import {
  DisciplineRing,
  IconSocket,
  PrecisionProgressMeter,
  RankEmblem,
} from '../ui/BespokePrimitives';

interface HomeDashboardProps {
  profile: Profile;
  workoutPlan: WorkoutPlan | null;
  dietPlan: DietPlan | null;
  todayCheckin: DailyCheckin;
  streakDays: number;
  workoutLogs: WorkoutLog[];
  onStartWorkout: (sessionCode: string) => void;
  onGoToTab: (tab: 'home' | 'workout' | 'diet' | 'evolution' | 'profile') => void;
  onToggleMeal: (mealId: string) => void;
  onToggleCardio: () => void;
  onAddWater: (deltaMl: number) => void;
}

export const HomeDashboard: React.FC<HomeDashboardProps> = ({
  profile,
  workoutPlan,
  dietPlan,
  todayCheckin,
  streakDays,
  workoutLogs,
  onStartWorkout,
  onGoToTab,
  onToggleMeal,
  onToggleCardio,
  onAddWater,
}) => {
  const firstName = profile.full_name.split(' ')[0] || 'Atleta';
  const sessions = workoutPlan?.sessions || [];

  // Suggest next workout session based on last completed log
  const lastLogCode = workoutLogs[0]?.session_code;
  const lastIdx = sessions.findIndex((s) => s.code === lastLogCode);
  const nextSession = sessions.length
    ? sessions[(lastIdx + 1) % sessions.length]
    : null;

  const meals = dietPlan?.meals || [];
  const nextMeal = meals.find((m) => !todayCheckin.meals_completed.includes(m.id)) || meals[0];
  const waterGoal = dietPlan?.water_goal_ml || 4000;
  const waterPct = Math.min(100, Math.round((todayCheckin.water_ml / waterGoal) * 100));
  const dietPct = meals.length
    ? Math.round((todayCheckin.meals_completed.length / meals.length) * 100)
    : 0;
  const rank = getRankInfo(streakDays, workoutLogs.length);

  const todayFormatted = new Intl.DateTimeFormat('pt-BR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  }).format(new Date());

  return (
    <div className="space-y-6">
      {/* Greeting & Live Streak Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium capitalize text-[var(--text-muted)]">
            {todayFormatted}
          </p>
          <h1 className="font-editorial text-2xl sm:text-3xl font-semibold tracking-wide text-[var(--text-primary)] mt-1">
            Bom treino, {firstName}
          </h1>
          <p className="text-sm text-[var(--text-secondary)] mt-0.5">{profile.goal}</p>
        </div>

        {/* Streak Pill */}
        <div
          className="inline-flex items-center gap-3 px-4 py-2.5 rounded-2xl self-start sm:self-auto"
          style={{
            backgroundColor: 'var(--accent-soft)',
            border: '1px solid var(--accent-border)',
          }}
        >
          <Flame className="w-5 h-5 text-[var(--accent)]" />
          <div>
            <p className="font-tabular text-sm font-bold leading-none text-[var(--text-primary)]">
              {streakDays} {streakDays === 1 ? 'dia' : 'dias'}
            </p>
            <p className="text-[11px] text-[var(--text-secondary)] mt-0.5">Ofensiva ativa</p>
          </div>
        </div>
      </div>

      {/* PROTAGONIST HERO: Today's Prescribed Workout */}
      <section className="panel-hero rounded-[28px] p-6 sm:p-8 relative overflow-hidden">
        <div
          className="absolute -right-12 -top-12 w-56 h-56 rounded-full blur-3xl opacity-20 pointer-events-none"
          style={{ backgroundColor: 'var(--accent)' }}
        />

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-3 max-w-xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/[0.08] border border-white/15 text-[11px] font-semibold text-[#D4A853]">
              <Dumbbell className="w-3.5 h-3.5" />
              <span>
                {todayCheckin.workout_completed
                  ? 'Treino de Hoje Concluído'
                  : 'Próximo Treino Prescrito'}
              </span>
            </div>

            {nextSession ? (
              <>
                <h2 className="font-editorial text-2xl sm:text-4xl font-semibold tracking-wide text-[#F6F2EC]">
                  {nextSession.title} — {nextSession.subtitle}
                </h2>
                <p className="text-sm text-[#F6F2EC]/70 leading-relaxed">
                  {nextSession.exercises.length} exercícios prescritos ·{' '}
                  {workoutPlan?.rest_rules || '2min multiarticulares · 1min monoarticulares'}
                </p>
              </>
            ) : (
              <>
                <h2 className="font-editorial text-2xl sm:text-3xl font-semibold text-[#F6F2EC]">
                  Aguardando Protocolo do Coach
                </h2>
                <p className="text-sm text-[#F6F2EC]/70">
                  Assim que o Coach Maycol publicar sua ficha de treino, ela aparecerá aqui automaticamente.
                </p>
              </>
            )}
          </div>

          {nextSession && (
            <div className="flex flex-col sm:flex-row lg:flex-col gap-2.5 shrink-0">
              <button
                type="button"
                onClick={() => onStartWorkout(nextSession.code)}
                className="h-12 px-6 rounded-xl font-semibold text-sm inline-flex items-center justify-center gap-2.5 transition-transform active:scale-[0.98] cursor-pointer"
                style={{
                  backgroundColor: '#D4A853',
                  color: '#120D0A',
                  boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.4)',
                }}
              >
                <Play className="w-4 h-4 fill-current" />
                <span>
                  {todayCheckin.workout_completed ? 'Abrir Treino' : `Iniciar ${nextSession.title}`}
                </span>
              </button>
              <button
                type="button"
                onClick={() => onGoToTab('workout')}
                className="h-10 px-4 rounded-xl text-xs font-semibold text-[#F6F2EC]/80 hover:text-white bg-white/[0.06] border border-white/10 inline-flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <span>Ver divisão ABCD</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </div>
      </section>

      {/* UNIFIED TELEMETRY BAND (Apple Fitness+ / Whoop inspired) */}
      <section className="panel rounded-[26px] p-5 sm:p-7">
        <div className="flex items-center justify-between gap-4 mb-5">
          <div>
            <h3 className="text-sm font-semibold text-[var(--text-primary)]">
              Painel de Disciplina Diária
            </h3>
            <p className="text-xs text-[var(--text-muted)]">
              Constância real combinando treino, refeições, água e cardio
            </p>
          </div>
          <span
            className="font-tabular text-xs font-bold px-3 py-1 rounded-full"
            style={{
              backgroundColor:
                todayCheckin.discipline_score >= 80
                  ? 'var(--status-ok-soft)'
                  : 'var(--accent-soft)',
              color:
                todayCheckin.discipline_score >= 80 ? 'var(--status-ok)' : 'var(--accent)',
            }}
          >
            Score {todayCheckin.discipline_score}/100
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-5 pt-2">
          <DisciplineRing
            value={todayCheckin.discipline_score}
            label="Disciplina"
            sublabel="Meta ≥ 80%"
            tone="accent"
          />
          <DisciplineRing
            value={todayCheckin.workout_completed ? 100 : 0}
            label="Treino"
            sublabel={todayCheckin.workout_completed ? 'Concluído' : 'Pendente'}
            tone="ok"
          />
          <DisciplineRing
            value={dietPct}
            label="Dieta"
            sublabel={`${todayCheckin.meals_completed.length}/${meals.length} refeições`}
            tone="accent"
          />
          <DisciplineRing
            value={waterPct}
            label="Hidratação"
            sublabel={`${(todayCheckin.water_ml / 1000).toFixed(2)}L / ${(waterGoal / 1000).toFixed(1)}L`}
            tone="water"
          />
        </div>
      </section>

      {/* TWO-COLUMN OPERATIONAL STRIP: Next Meal + Hydration/Cardio */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Next Meal Action Card */}
        <div className="lg:col-span-7 panel rounded-[26px] p-5 sm:p-6 flex flex-col justify-between gap-4">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3">
              <IconSocket accent>
                <Utensils className="w-4 h-4" />
              </IconSocket>
              <div>
                <p className="text-xs text-[var(--text-muted)]">Próxima Refeição</p>
                <h3 className="text-base font-semibold text-[var(--text-primary)]">
                  {nextMeal ? `${nextMeal.title} · ${nextMeal.time}` : 'Dieta do dia'}
                </h3>
              </div>
            </div>
            <button
              type="button"
              onClick={() => onGoToTab('diet')}
              className="text-xs font-semibold text-[var(--accent)] hover:underline cursor-pointer"
            >
              Ver dieta
            </button>
          </div>

          {nextMeal && (
            <ul className="space-y-2">
              {nextMeal.items.slice(0, 4).map((item, i) => (
                <li
                  key={i}
                  className="flex items-baseline justify-between gap-3 text-sm py-1.5 border-b border-[var(--border-subtle)] last:border-b-0"
                >
                  <span className="font-medium text-[var(--text-primary)]">{item.food}</span>
                  <span className="text-xs text-[var(--text-muted)] truncate">{item.detail}</span>
                </li>
              ))}
            </ul>
          )}

          {nextMeal && (
            <button
              type="button"
              onClick={() => onToggleMeal(nextMeal.id)}
              className="w-full h-11 rounded-xl text-xs font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
              style={{
                backgroundColor: todayCheckin.meals_completed.includes(nextMeal.id)
                  ? 'var(--status-ok-soft)'
                  : 'var(--bg-surface-2)',
                color: todayCheckin.meals_completed.includes(nextMeal.id)
                  ? 'var(--status-ok)'
                  : 'var(--text-primary)',
                border: '1px solid var(--border-subtle)',
              }}
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>
                {todayCheckin.meals_completed.includes(nextMeal.id)
                  ? 'Todas as refeições concluídas'
                  : `Marcar ${nextMeal.title} como feita`}
              </span>
            </button>
          )}
        </div>

        {/* Right Stack: Quick Water + Cardio + Next Rank */}
        <div className="lg:col-span-5 flex flex-col gap-5">
          {/* Water & Cardio Quick Control */}
          <div className="panel rounded-[26px] p-5 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <IconSocket>
                  <Droplets className="w-4 h-4 text-[var(--metric-water)]" strokeWidth={1.75} />
                </IconSocket>
                <div>
                  <p className="text-xs font-semibold text-[var(--text-primary)]">Água Hoje</p>
                  <p className="font-tabular text-xs text-[var(--text-muted)]">
                    {(todayCheckin.water_ml / 1000).toFixed(2)}L de {(waterGoal / 1000).toFixed(1)}L
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => onAddWater(250)}
                  className="h-8 px-2.5 rounded-lg text-xs font-tabular font-semibold panel-subtle hover:border-[var(--accent-border)] cursor-pointer"
                >
                  +250ml
                </button>
                <button
                  type="button"
                  onClick={() => onAddWater(500)}
                  className="h-8 px-2.5 rounded-lg text-xs font-tabular font-semibold cursor-pointer"
                  style={{
                    backgroundColor: 'var(--accent-soft)',
                    color: 'var(--accent)',
                    border: '1px solid var(--accent-border)',
                  }}
                >
                  +500ml
                </button>
              </div>
            </div>

            <PrecisionProgressMeter value={todayCheckin.water_ml} max={waterGoal} height="sm" tone="water" />

            {/* Cardio toggle */}
            <button
              type="button"
              onClick={onToggleCardio}
              className="w-full p-3.5 rounded-xl flex items-center justify-between gap-3 text-left transition-colors cursor-pointer panel-subtle hover:border-[var(--accent-border)]"
            >
              <div className="flex items-center gap-3 min-w-0">
                <Footprints
                  className="w-4 h-4 shrink-0"
                  style={{
                    color: todayCheckin.cardio_completed ? 'var(--status-ok)' : 'var(--accent)',
                  }}
                />
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-[var(--text-primary)]">Cardio do Dia</p>
                  <p className="text-[11px] text-[var(--text-muted)] truncate">
                    {workoutPlan?.cardio_prescription || '1h caminhada rápida ou 45min escada'}
                  </p>
                </div>
              </div>
              <span
                className="text-[11px] font-semibold px-2.5 py-1 rounded-lg shrink-0"
                style={{
                  backgroundColor: todayCheckin.cardio_completed
                    ? 'var(--status-ok-soft)'
                    : 'var(--bg-elevated)',
                  color: todayCheckin.cardio_completed
                    ? 'var(--status-ok)'
                    : 'var(--text-secondary)',
                }}
              >
                {todayCheckin.cardio_completed ? 'Feito' : 'Marcar'}
              </span>
            </button>
          </div>

          {/* Next Victory / Rank Card */}
          <div
            onClick={() => onGoToTab('evolution')}
            className="panel rounded-[26px] p-5 cursor-pointer hover:border-[var(--accent-border)] transition-colors"
          >
            <div className="flex items-center gap-3.5 mb-3">
              <RankEmblem level={rank.current.id} />
              <div className="min-w-0 flex-1">
                <p className="text-[11px] text-[var(--text-muted)]">Patente no Team</p>
                <p className="text-sm font-semibold text-[var(--text-primary)] truncate">
                  {rank.current.name}
                </p>
              </div>
              <span className="font-tabular text-xs font-semibold text-[var(--accent)]">
                {rank.points} pts
              </span>
            </div>
            <PrecisionProgressMeter
              value={rank.progress}
              max={100}
              height="sm"
              label={
                rank.current.id === rank.next.id
                  ? 'Patamar máximo alcançado'
                  : `Próxima patente: ${rank.next.name}`
              }
              valueText={`${rank.progress}%`}
            />
          </div>
        </div>
      </div>
    </div>
  );
};
