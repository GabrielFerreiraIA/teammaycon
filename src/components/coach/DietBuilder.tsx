import React, { useEffect, useState } from 'react';
import { Droplets, Plus, Send, Trash2, Utensils } from 'lucide-react';
import type { DietItem, DietMeal, DietPlan, StudentOverview } from '../../types';
import { BespokeSelect } from '../ui/BespokePrimitives';

interface DietBuilderProps {
  students: StudentOverview[];
  selectedStudentId: string;
  onSelectStudent: (id: string) => void;
  onPublish: (
    studentId: string,
    plan: Pick<DietPlan, 'title' | 'water_goal_ml' | 'hunger_option' | 'observations' | 'meals'>,
    existingId?: string
  ) => Promise<void>;
}

export const DietBuilder: React.FC<DietBuilderProps> = ({
  students,
  selectedStudentId,
  onSelectStudent,
  onPublish,
}) => {
  const student = students.find((s) => s.profile.id === selectedStudentId) || students[0];
  const [title, setTitle] = useState('Protocolo Nutricional Individual');
  const [waterGoal, setWaterGoal] = useState(4000);
  const [hungerOption, setHungerOption] = useState('100g de melancia ou morango');
  const [observations, setObservations] = useState<string[]>([
    'Pesar os alimentos depois de prontos.',
    'Use o mínimo de óleo possível.',
    'Não use azeite na salada.',
    'Sal continua normal.',
  ]);
  const [newObs, setNewObs] = useState('');
  const [meals, setMeals] = useState<DietMeal[]>([]);
  const [publishing, setPublishing] = useState(false);

  useEffect(() => {
    if (!student) return;
    if (student.dietPlan) {
      setTitle(student.dietPlan.title);
      setWaterGoal(student.dietPlan.water_goal_ml || 4000);
      setHungerOption(student.dietPlan.hunger_option || '100g de melancia ou morango');
      setObservations(student.dietPlan.observations || []);
      setMeals(student.dietPlan.meals || []);
    } else {
      setTitle(`Dieta — ${student.profile.full_name.split(' ')[0]}`);
      setWaterGoal(4000);
      setHungerOption('100g de melancia ou morango');
      setMeals([
        {
          id: 'm1',
          title: '1ª Refeição',
          time: '07:30',
          subtitle: 'Desjejum',
          items: [{ food: '4 ovos inteiros', detail: 'Mexido ou cozido', substitutions: [] }],
        },
      ]);
    }
  }, [student?.profile.id]);

  const addMeal = () => {
    const idx = meals.length + 1;
    setMeals((prev) => [
      ...prev,
      {
        id: `m-${Date.now()}`,
        title: `${idx}ª Refeição`,
        time: '12:00',
        subtitle: 'Refeição prescrita',
        items: [{ food: '150g peito de frango', detail: 'Pesar após pronto', substitutions: ['150g patinho'] }],
      },
    ]);
  };

  const updateMeal = (mealId: string, patch: Partial<DietMeal>) => {
    setMeals((prev) => prev.map((m) => (m.id === mealId ? { ...m, ...patch } : m)));
  };

  const removeMeal = (mealId: string) => {
    setMeals((prev) => prev.filter((m) => m.id !== mealId));
  };

  const addItem = (mealId: string) => {
    setMeals((prev) =>
      prev.map((m) =>
        m.id === mealId
          ? {
              ...m,
              items: [...m.items, { food: '', detail: '', substitutions: [] }],
            }
          : m
      )
    );
  };

  const updateItem = (mealId: string, itemIdx: number, patch: Partial<DietItem>) => {
    setMeals((prev) =>
      prev.map((m) =>
        m.id === mealId
          ? {
              ...m,
              items: m.items.map((it, i) => (i === itemIdx ? { ...it, ...patch } : it)),
            }
          : m
      )
    );
  };

  const removeItem = (mealId: string, itemIdx: number) => {
    setMeals((prev) =>
      prev.map((m) =>
        m.id === mealId
          ? { ...m, items: m.items.filter((_, i) => i !== itemIdx) }
          : m
      )
    );
  };

  const handlePublish = async () => {
    if (!student) return;
    setPublishing(true);
    try {
      await onPublish(
        student.profile.id,
        {
          title: title.trim(),
          water_goal_ml: waterGoal,
          hunger_option: hungerOption.trim(),
          observations,
          meals,
        },
        student.dietPlan?.id
      );
    } finally {
      setPublishing(false);
    }
  };

  if (!student) return null;

  return (
    <div className="space-y-6 pb-8">
      {/* Studio Top Bar */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--accent)]">
            Nutrition Studio · Coach Maycol
          </p>
          <h1 className="font-editorial text-2xl sm:text-3xl font-semibold text-[var(--text-primary)] mt-1">
            Montar Dieta & Hidratação
          </h1>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          <BespokeSelect
            value={student.profile.id}
            onChange={onSelectStudent}
            searchable
            className="w-full sm:w-64"
            options={students.map((s) => ({
              value: s.profile.id,
              label: s.profile.full_name,
              meta: s.profile.goal,
            }))}
          />
          <button
            type="button"
            disabled={publishing}
            onClick={handlePublish}
            className="h-11 px-5 rounded-xl text-xs font-semibold inline-flex items-center justify-center gap-2 shrink-0 cursor-pointer disabled:opacity-60"
            style={{
              backgroundColor: 'var(--accent)',
              color: 'var(--text-on-accent)',
            }}
          >
            <Send className="w-4 h-4" />
            <span>{publishing ? 'Publicando...' : 'Publicar Dieta'}</span>
          </button>
        </div>
      </div>

      {/* Diet Header Parameters */}
      <section className="panel rounded-[24px] p-5 grid grid-cols-1 md:grid-cols-3 gap-4">
        <div>
          <label className="block text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)] mb-1.5">
            Título da Dieta
          </label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full h-10 px-3.5 rounded-xl text-sm bg-[var(--bg-surface-2)] text-[var(--text-primary)] border border-[var(--border-subtle)] focus:outline-none"
          />
        </div>
        <div>
          <label className="block text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)] mb-1.5">
            Meta de Água Diária
          </label>
          <div className="flex items-center gap-1.5">
            {[3000, 3500, 4000, 4500, 5000].map((ml) => (
              <button
                key={ml}
                type="button"
                onClick={() => setWaterGoal(ml)}
                className="flex-1 h-10 rounded-xl font-tabular text-xs font-semibold cursor-pointer"
                style={{
                  backgroundColor:
                    waterGoal === ml ? 'var(--accent-soft)' : 'var(--bg-surface-2)',
                  color: waterGoal === ml ? 'var(--accent)' : 'var(--text-muted)',
                  border: `1px solid ${
                    waterGoal === ml ? 'var(--accent-border)' : 'var(--border-subtle)'
                  }`,
                }}
              >
                {(ml / 1000).toFixed(1)}L
              </button>
            ))}
          </div>
        </div>
        <div>
          <label className="block text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)] mb-1.5">
            Se Sentir Fome
          </label>
          <input
            type="text"
            value={hungerOption}
            onChange={(e) => setHungerOption(e.target.value)}
            className="w-full h-10 px-3.5 rounded-xl text-sm bg-[var(--bg-surface-2)] text-[var(--text-primary)] border border-[var(--border-subtle)] focus:outline-none"
          />
        </div>
      </section>

      {/* Meals Builder */}
      <div className="space-y-4">
        {meals.map((meal) => (
          <section key={meal.id} className="panel rounded-[24px] p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[var(--border-subtle)]">
              <div className="flex items-center gap-2.5 flex-1 min-w-[220px]">
                <Utensils className="w-4 h-4 text-[var(--accent)] shrink-0" />
                <input
                  type="text"
                  value={meal.title}
                  onChange={(e) => updateMeal(meal.id, { title: e.target.value })}
                  className="h-9 px-3 rounded-lg text-sm font-semibold bg-[var(--bg-surface-2)] text-[var(--text-primary)] border border-[var(--border-subtle)] w-40"
                />
                <input
                  type="text"
                  value={meal.time}
                  onChange={(e) => updateMeal(meal.id, { time: e.target.value })}
                  placeholder="07:30"
                  className="h-9 px-2.5 rounded-lg font-tabular text-xs font-semibold bg-[var(--bg-surface-2)] text-[var(--accent)] border border-[var(--border-subtle)] w-20 text-center"
                />
                <input
                  type="text"
                  value={meal.subtitle}
                  onChange={(e) => updateMeal(meal.id, { subtitle: e.target.value })}
                  placeholder="Descrição curta"
                  className="hidden sm:block flex-1 h-9 px-3 rounded-lg text-xs bg-[var(--bg-surface-2)] text-[var(--text-secondary)] border border-[var(--border-subtle)]"
                />
              </div>

              <button
                type="button"
                onClick={() => removeMeal(meal.id)}
                aria-label="Remover refeição"
                className="w-9 h-9 rounded-xl flex items-center justify-center bg-[var(--status-danger-soft)] text-[var(--status-danger)] cursor-pointer"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-2.5">
              {meal.items.map((item, idx) => (
                <div
                  key={idx}
                  className="p-3 rounded-xl panel-subtle grid grid-cols-1 md:grid-cols-[1.2fr_0.9fr_1.4fr_36px] gap-2.5 items-center"
                >
                  <input
                    type="text"
                    value={item.food}
                    onChange={(e) => updateItem(meal.id, idx, { food: e.target.value })}
                    placeholder="Alimento + gramatura (ex: 150g peito de frango)"
                    className="h-9 px-3 rounded-lg text-xs font-semibold bg-[var(--bg-surface)] text-[var(--text-primary)] border border-[var(--border-subtle)] focus:outline-none"
                  />
                  <input
                    type="text"
                    value={item.detail}
                    onChange={(e) => updateItem(meal.id, idx, { detail: e.target.value })}
                    placeholder="Preparo (ex: pesar pronto)"
                    className="h-9 px-3 rounded-lg text-xs bg-[var(--bg-surface)] text-[var(--text-secondary)] border border-[var(--border-subtle)] focus:outline-none"
                  />
                  <input
                    type="text"
                    value={(item.substitutions || []).join(', ')}
                    onChange={(e) =>
                      updateItem(meal.id, idx, {
                        substitutions: e.target.value
                          .split(',')
                          .map((s) => s.trim())
                          .filter(Boolean),
                      })
                    }
                    placeholder="Substituições separadas por vírgula"
                    className="h-9 px-3 rounded-lg text-xs bg-[var(--bg-surface)] text-[var(--text-secondary)] border border-[var(--border-subtle)] focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => removeItem(meal.id, idx)}
                    aria-label="Remover alimento"
                    className="w-9 h-9 rounded-lg flex items-center justify-center text-[var(--text-muted)] hover:text-[var(--status-danger)] cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>

            <button
              type="button"
              onClick={() => addItem(meal.id)}
              className="h-9 px-3.5 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 panel-subtle hover:border-[var(--accent-border)] text-[var(--accent)] cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Adicionar alimento</span>
            </button>
          </section>
        ))}

        <button
          type="button"
          onClick={addMeal}
          className="w-full h-12 rounded-2xl text-xs font-semibold inline-flex items-center justify-center gap-2 border border-dashed border-[var(--accent-border)] text-[var(--accent)] hover:bg-[var(--accent-soft)] transition-colors cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Adicionar Nova Refeição</span>
        </button>
      </div>

      {/* Observations Editor */}
      <section className="panel rounded-[24px] p-5 space-y-4">
        <div className="flex items-center gap-2.5">
          <Droplets className="w-4 h-4 text-[var(--accent)]" />
          <h3 className="text-sm font-semibold text-[var(--text-primary)]">
            Observações & Regras do Coach
          </h3>
        </div>

        <div className="space-y-2">
          {observations.map((obs, idx) => (
            <div key={idx} className="flex items-center gap-2">
              <input
                type="text"
                value={obs}
                onChange={(e) =>
                  setObservations((prev) => prev.map((o, i) => (i === idx ? e.target.value : o)))
                }
                className="flex-1 h-9 px-3 rounded-lg text-xs bg-[var(--bg-surface-2)] text-[var(--text-primary)] border border-[var(--border-subtle)]"
              />
              <button
                type="button"
                onClick={() => setObservations((prev) => prev.filter((_, i) => i !== idx))}
                className="w-9 h-9 rounded-lg flex items-center justify-center text-[var(--text-muted)] hover:text-[var(--status-danger)] cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>

        <div className="flex gap-2">
          <input
            type="text"
            value={newObs}
            onChange={(e) => setNewObs(e.target.value)}
            placeholder="Adicionar nova regra..."
            className="flex-1 h-10 px-3.5 rounded-xl text-xs bg-[var(--bg-surface-2)] text-[var(--text-primary)] border border-[var(--border-subtle)]"
          />
          <button
            type="button"
            onClick={() => {
              if (!newObs.trim()) return;
              setObservations((prev) => [...prev, newObs.trim()]);
              setNewObs('');
            }}
            className="h-10 px-4 rounded-xl text-xs font-semibold panel-subtle hover:border-[var(--accent-border)] text-[var(--accent)] cursor-pointer"
          >
            Incluir
          </button>
        </div>
      </section>
    </div>
  );
};
