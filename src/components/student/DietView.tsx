import React, { useState } from 'react';
import {
  AlertCircle,
  Check,
  ChevronDown,
  Droplets,
  Minus,
  Plus,
  Sparkles,
  Utensils,
} from 'lucide-react';
import type { DailyCheckin, DietPlan } from '../../types';
import { IconSocket, PrecisionProgressMeter } from '../ui/BespokePrimitives';

interface DietViewProps {
  dietPlan: DietPlan | null;
  todayCheckin: DailyCheckin;
  onToggleMeal: (mealId: string) => void;
  onAddWater: (deltaMl: number) => void;
}

export const DietView: React.FC<DietViewProps> = ({
  dietPlan,
  todayCheckin,
  onToggleMeal,
  onAddWater,
}) => {
  const [expandedSub, setExpandedSub] = useState<Record<string, boolean>>({});

  if (!dietPlan) {
    return (
      <div className="panel rounded-[26px] p-10 text-center">
        <Utensils className="w-8 h-8 mx-auto text-[var(--accent)] mb-3" />
        <h2 className="text-lg font-semibold text-[var(--text-primary)]">
          Nenhum protocolo nutricional ativo
        </h2>
        <p className="text-sm text-[var(--text-secondary)] mt-1">
          Assim que o Coach Maycol publicar sua dieta, suas refeições e substituições aparecerão aqui.
        </p>
      </div>
    );
  }

  const completedCount = todayCheckin.meals_completed.length;
  const totalMeals = dietPlan.meals.length;
  const waterGoal = dietPlan.water_goal_ml || 4000;

  return (
    <div className="space-y-6 pb-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--accent)]">
            Protocolo Nutricional
          </p>
          <h1 className="font-editorial text-2xl sm:text-3xl font-semibold text-[var(--text-primary)] mt-1">
            {dietPlan.title}
          </h1>
        </div>
        <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl panel-subtle text-xs font-semibold">
          <span className="text-[var(--text-muted)]">Refeições hoje:</span>
          <span className="font-tabular text-[var(--accent)]">
            {completedCount}/{totalMeals}
          </span>
        </div>
      </div>

      {/* Tactile Hydration Control Panel */}
      <section className="panel rounded-[26px] p-5 sm:p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <IconSocket>
              <Droplets className="w-4 h-4 text-[var(--metric-water)]" strokeWidth={1.75} />
            </IconSocket>
            <div>
              <h2 className="text-sm font-semibold text-[var(--text-primary)]">
                Meta de Hidratação Diária
              </h2>
              <p className="font-tabular text-xs text-[var(--text-secondary)] mt-0.5">
                {(todayCheckin.water_ml / 1000).toFixed(2)}L ingeridos de{' '}
                {(waterGoal / 1000).toFixed(1)}L prescritos
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onAddWater(-250)}
              aria-label="Remover 250ml"
              className="h-9 w-9 rounded-xl flex items-center justify-center panel-subtle text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
            >
              <Minus className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => onAddWater(250)}
              className="h-9 px-3.5 rounded-xl font-tabular text-xs font-semibold panel-subtle hover:border-[var(--accent-border)] inline-flex items-center gap-1 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>250ml</span>
            </button>
            <button
              type="button"
              onClick={() => onAddWater(500)}
              className="h-9 px-3.5 rounded-xl font-tabular text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
              style={{
                backgroundColor: 'var(--accent)',
                color: 'var(--text-on-accent)',
              }}
            >
              <Plus className="w-3.5 h-3.5" />
              <span>500ml</span>
            </button>
          </div>
        </div>

        <PrecisionProgressMeter
          value={todayCheckin.water_ml}
          max={waterGoal}
          valueText={`${Math.min(100, Math.round((todayCheckin.water_ml / waterGoal) * 100))}%`}
          label="Progresso de água"
          tone={todayCheckin.water_ml >= waterGoal ? 'ok' : 'water'}
        />
      </section>

      {/* Meals List */}
      <div className="space-y-4">
        {dietPlan.meals.map((meal) => {
          const isDone = todayCheckin.meals_completed.includes(meal.id);

          return (
            <article
              key={meal.id}
              className="panel rounded-[24px] p-5 sm:p-6 transition-colors"
              style={{
                borderColor: isDone ? 'var(--status-ok-border)' : 'var(--border-subtle)',
              }}
            >
              <div className="flex items-start justify-between gap-4 pb-4 border-b border-[var(--border-subtle)]">
                <div>
                  <div className="flex items-center gap-2.5">
                    <span className="font-tabular text-xs font-semibold px-2.5 py-0.5 rounded-lg bg-[var(--accent-soft)] text-[var(--accent)]">
                      {meal.time}
                    </span>
                    <h3 className="text-base font-semibold text-[var(--text-primary)]">
                      {meal.title}
                    </h3>
                  </div>
                  {meal.subtitle && (
                    <p className="text-xs text-[var(--text-muted)] mt-1">{meal.subtitle}</p>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => onToggleMeal(meal.id)}
                  className="h-9 px-3.5 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 transition-all active:scale-95 cursor-pointer shrink-0"
                  style={{
                    backgroundColor: isDone ? 'var(--accent)' : 'var(--bg-surface-2)',
                    color: isDone ? 'var(--text-on-accent)' : 'var(--text-primary)',
                    border: `1px solid ${isDone ? 'transparent' : 'var(--border-subtle)'}`,
                  }}
                >
                  <Check className="w-3.5 h-3.5" />
                  <span>{isDone ? 'Concluída' : 'Marcar feita'}</span>
                </button>
              </div>

              <ul className="mt-4 space-y-3">
                {meal.items.map((item, idx) => {
                  const subKey = `${meal.id}-${idx}`;
                  const hasSubs = item.substitutions && item.substitutions.length > 0;
                  const isOpen = !!expandedSub[subKey];

                  return (
                    <li
                      key={idx}
                      className="p-3.5 rounded-2xl panel-subtle flex flex-col gap-2"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <p className="text-sm font-semibold text-[var(--text-primary)]">
                            {item.food}
                          </p>
                          {item.detail && (
                            <p className="text-xs text-[var(--text-muted)] mt-0.5">{item.detail}</p>
                          )}
                        </div>
                        {hasSubs && (
                          <button
                            type="button"
                            onClick={() =>
                              setExpandedSub((prev) => ({ ...prev, [subKey]: !prev[subKey] }))
                            }
                            className="text-[11px] font-semibold text-[var(--accent)] inline-flex items-center gap-1 shrink-0 cursor-pointer hover:underline"
                          >
                            <span>Substituições ({item.substitutions.length})</span>
                            <ChevronDown
                              className={`w-3.5 h-3.5 transition-transform ${
                                isOpen ? 'rotate-180' : ''
                              }`}
                            />
                          </button>
                        )}
                      </div>

                      {hasSubs && isOpen && (
                        <div className="pt-2 border-t border-[var(--border-subtle)] flex flex-wrap gap-1.5">
                          {item.substitutions.map((sub, sIdx) => (
                            <span
                              key={sIdx}
                              className="text-[11px] font-medium px-2.5 py-1 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[var(--text-secondary)]"
                            >
                              {sub}
                            </span>
                          ))}
                        </div>
                      )}
                    </li>
                  );
                })}
              </ul>
            </article>
          );
        })}
      </div>

      {/* Bottom Split: Hunger Option + Coach Rules */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-5 panel rounded-[24px] p-5 sm:p-6">
          <div className="flex items-center gap-3 mb-3">
            <IconSocket accent>
              <Sparkles className="w-4 h-4" />
            </IconSocket>
            <div>
              <p className="text-[11px] uppercase tracking-[0.16em] text-[var(--accent)] font-semibold">
                Se sentir fome
              </p>
              <h3 className="text-sm font-semibold text-[var(--text-primary)]">
                Opção Liberada Extra
              </h3>
            </div>
          </div>
          <p className="text-sm font-medium text-[var(--text-primary)] p-4 rounded-2xl panel-subtle">
            {dietPlan.hunger_option}
          </p>
        </div>

        <div className="lg:col-span-7 panel rounded-[24px] p-5 sm:p-6">
          <div className="flex items-center gap-3 mb-3">
            <IconSocket>
              <AlertCircle className="w-4 h-4 text-[var(--accent)]" />
            </IconSocket>
            <div>
              <p className="text-[11px] uppercase tracking-[0.16em] text-[var(--text-muted)] font-semibold">
                Diretrizes do Coach Maycol
              </p>
              <h3 className="text-sm font-semibold text-[var(--text-primary)]">
                Regras Inegociáveis da Dieta
              </h3>
            </div>
          </div>
          <ul className="space-y-2">
            {dietPlan.observations.map((obs, idx) => (
              <li
                key={idx}
                className="flex items-start gap-2.5 text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed"
              >
                <span className="w-1.5 h-1.5 rounded-full bg-[var(--accent)] mt-2 shrink-0" />
                <span>{obs}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
};
