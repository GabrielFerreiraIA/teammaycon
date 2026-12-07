import React, { useEffect, useMemo, useState } from 'react';
import {
  Check,
  CheckCircle2,
  ChevronDown,
  Dumbbell,
  Footprints,
  Info,
  Plus,
  Timer,
  Video,
} from 'lucide-react';
import type {
  DailyCheckin,
  ExerciseLogEntry,
  SetPerformance,
  WorkoutExercise,
  WorkoutPlan,
} from '../../types';
import { IconSocket, PrecisionProgressMeter } from '../ui/BespokePrimitives';
import { EmbeddedVideoPlayer } from '../ui/EmbeddedVideoPlayer';

interface WorkoutViewProps {
  workoutPlan: WorkoutPlan | null;
  initialSessionCode?: string;
  todayCheckin: DailyCheckin;
  onFinishWorkout: (payload: {
    sessionCode: string;
    sessionTitle: string;
    durationMinutes: number;
    totalVolumeKg: number;
    exercisesLog: ExerciseLogEntry[];
  }) => Promise<void>;
  onToggleCardio: () => void;
}

export const WorkoutView: React.FC<WorkoutViewProps> = ({
  workoutPlan,
  initialSessionCode,
  todayCheckin,
  onFinishWorkout,
  onToggleCardio,
}) => {
  const sessions = workoutPlan?.sessions || [];
  const [activeCode, setActiveCode] = useState<string>(
    initialSessionCode || sessions[0]?.code || 'A'
  );
  // Inline embedded video player expanded state (first exercise starts ready to view or toggle any)
  const [expandedVideo, setExpandedVideo] = useState<Record<string, boolean>>({});
  const [saving, setSaving] = useState(false);

  const [setsState, setSetsState] = useState<Record<string, SetPerformance[]>>({});
  const [startedAt] = useState<number>(() => Date.now());

  const [restSecondsLeft, setRestSecondsLeft] = useState<number>(0);
  const [restTotal, setRestTotal] = useState<number>(0);

  useEffect(() => {
    if (initialSessionCode) setActiveCode(initialSessionCode);
  }, [initialSessionCode]);

  const activeSession = useMemo(
    () => sessions.find((s) => s.code === activeCode) || sessions[0] || null,
    [sessions, activeCode]
  );

  useEffect(() => {
    if (!activeSession) return;
    setSetsState((prev) => {
      const next = { ...prev };
      for (const ex of activeSession.exercises) {
        if (!next[ex.id]) {
          next[ex.id] = Array.from({ length: ex.sets }, (_, i) => ({
            setNumber: i + 1,
            weightKg: ex.technique === 'Aquecimento' ? 10 : 20,
            repsDone: ex.technique === 'Aquecimento' ? 20 : 10,
            completed: false,
          }));
        }
      }
      return next;
    });
  }, [activeSession]);

  useEffect(() => {
    if (restSecondsLeft <= 0) return;
    const id = window.setInterval(() => {
      setRestSecondsLeft((s) => Math.max(0, s - 1));
    }, 1000);
    return () => window.clearInterval(id);
  }, [restSecondsLeft]);

  const toggleSet = (ex: WorkoutExercise, setIdx: number) => {
    setSetsState((prev) => {
      const list = [...(prev[ex.id] || [])];
      const target = list[setIdx];
      if (!target) return prev;
      const nowDone = !target.completed;
      list[setIdx] = { ...target, completed: nowDone };
      if (nowDone) {
        const rest = ex.restSeconds || 90;
        setRestSecondsLeft(rest);
        setRestTotal(rest);
      }
      return { ...prev, [ex.id]: list };
    });
  };

  const updateSetField = (
    exerciseId: string,
    setIdx: number,
    field: 'weightKg' | 'repsDone',
    value: number
  ) => {
    setSetsState((prev) => {
      const list = [...(prev[exerciseId] || [])];
      if (!list[setIdx]) return prev;
      list[setIdx] = { ...list[setIdx], [field]: Math.max(0, value) };
      return { ...prev, [exerciseId]: list };
    });
  };

  const { completedSets, totalSets, totalVolume } = useMemo(() => {
    if (!activeSession) return { completedSets: 0, totalSets: 0, totalVolume: 0 };
    let done = 0;
    let total = 0;
    let vol = 0;
    for (const ex of activeSession.exercises) {
      const list = setsState[ex.id] || [];
      total += list.length;
      for (const s of list) {
        if (s.completed) {
          done++;
          vol += s.weightKg * s.repsDone;
        }
      }
    }
    return { completedSets: done, totalSets: total, totalVolume: Math.round(vol) };
  }, [activeSession, setsState]);

  const handleFinish = async () => {
    if (!activeSession) return;
    setSaving(true);
    try {
      const elapsedMin = Math.max(15, Math.round((Date.now() - startedAt) / 60000));
      const exercisesLog: ExerciseLogEntry[] = activeSession.exercises.map((ex) => ({
        exerciseId: ex.id,
        exerciseName: ex.name,
        sets: setsState[ex.id] || [],
      }));
      await onFinishWorkout({
        sessionCode: activeSession.code,
        sessionTitle: `${activeSession.title} — ${activeSession.subtitle}`,
        durationMinutes: elapsedMin,
        totalVolumeKg: totalVolume,
        exercisesLog,
      });
    } finally {
      setSaving(false);
    }
  };

  if (!workoutPlan || !activeSession) {
    return (
      <div className="panel rounded-[26px] p-10 text-center">
        <Dumbbell className="w-8 h-8 mx-auto text-[var(--accent)] mb-3" strokeWidth={1.75} />
        <h2 className="text-lg font-semibold text-[var(--text-primary)]">
          Nenhum protocolo de treino ativo
        </h2>
        <p className="text-sm text-[var(--text-secondary)] mt-1">
          Seu treinador ainda não publicou sua ficha. Assim que ele enviar, ela aparecerá aqui.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-8">
      {/* Header & Split Selector */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--accent)]">
            {workoutPlan.title}
          </p>
          <h1 className="font-editorial text-2xl sm:text-3xl font-semibold text-[var(--text-primary)] mt-1">
            {activeSession.title} · {activeSession.subtitle}
          </h1>
        </div>

        {/* Segmented Split Tabs (A, B, C, D) */}
        <div
          className="inline-flex items-center p-1 rounded-2xl gap-1 overflow-x-auto no-scrollbar"
          style={{
            backgroundColor: 'var(--bg-surface)',
            border: '1px solid var(--border-subtle)',
          }}
        >
          {sessions.map((s) => {
            const active = s.code === activeSession.code;
            return (
              <button
                key={s.code}
                type="button"
                onClick={() => setActiveCode(s.code)}
                className="px-4 py-2 rounded-xl text-xs font-semibold transition-all whitespace-nowrap cursor-pointer"
                style={{
                  backgroundColor: active ? 'var(--accent)' : 'transparent',
                  color: active ? 'var(--text-on-accent)' : 'var(--text-secondary)',
                }}
              >
                Treino {s.code}
              </button>
            );
          })}
        </div>
      </div>

      {/* Execution Telemetry Strip */}
      <div className="panel rounded-[24px] p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-6">
            <div>
              <p className="text-[11px] text-[var(--text-muted)]">Séries Concluídas</p>
              <p className="font-tabular text-lg font-bold text-[var(--text-primary)]">
                {completedSets}/{totalSets}
              </p>
            </div>
            <div className="h-8 w-px bg-[var(--border-subtle)]" />
            <div>
              <p className="text-[11px] text-[var(--text-muted)]">Volume Movimentado</p>
              <p className="font-tabular text-lg font-bold text-[var(--accent)]">
                {totalVolume.toLocaleString('pt-BR')} kg
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 text-xs text-[var(--text-secondary)]">
            <Info className="w-3.5 h-3.5 text-[var(--accent)] shrink-0" strokeWidth={1.75} />
            <span>{workoutPlan.rest_rules}</span>
          </div>
        </div>

        <PrecisionProgressMeter
          value={completedSets}
          max={Math.max(1, totalSets)}
          height="sm"
        />
      </div>

      {/* Exercise Cards with INLINE EMBEDDED VIDEO PLAYER */}
      <div className="space-y-4">
        {activeSession.exercises.map((ex, idx) => {
          const exSets = setsState[ex.id] || [];
          const allDone = exSets.length > 0 && exSets.every((s) => s.completed);
          const videoOpen = expandedVideo[ex.id] ?? idx === 0;

          return (
            <article
              key={ex.id}
              className="panel rounded-[24px] p-5 sm:p-6 transition-colors"
              style={{
                borderColor: allDone ? 'var(--accent-border)' : 'var(--border-subtle)',
              }}
            >
              {/* Exercise Header */}
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 mb-4">
                <div className="flex items-start gap-3.5">
                  <div
                    className="w-9 h-9 rounded-xl flex items-center justify-center font-tabular text-xs font-bold shrink-0"
                    style={{
                      backgroundColor: allDone ? 'var(--accent)' : 'var(--accent-soft)',
                      color: allDone ? 'var(--text-on-accent)' : 'var(--accent)',
                      border: '1px solid var(--accent-border)',
                    }}
                  >
                    {allDone ? (
                      <Check className="w-4 h-4" strokeWidth={2.2} />
                    ) : (
                      String(idx + 1).padStart(2, '0')
                    )}
                  </div>
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-base font-semibold text-[var(--text-primary)]">
                        {ex.name}
                      </h3>
                      {ex.technique && (
                        <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-[var(--accent-soft)] text-[var(--accent)] border border-[var(--accent-border)]">
                          {ex.technique}
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-[var(--text-secondary)] mt-1">
                      <span className="font-tabular font-semibold text-[var(--text-primary)]">
                        {ex.sets} séries
                      </span>{' '}
                      × {ex.reps} · Descanso{' '}
                      <span className="font-tabular font-semibold">
                        {ex.restSeconds >= 60
                          ? `${Math.floor(ex.restSeconds / 60)}min${ex.restSeconds % 60 ? ` ${ex.restSeconds % 60}s` : ''}`
                          : `${ex.restSeconds}s`}
                      </span>
                    </p>
                    {ex.notes && (
                      <p className="text-xs text-[var(--text-muted)] mt-1.5 leading-relaxed">
                        {ex.notes}
                      </p>
                    )}
                  </div>
                </div>

                {/* Inline Embedded Video Toggle */}
                {ex.videoUrl && (
                  <button
                    type="button"
                    onClick={() =>
                      setExpandedVideo((prev) => ({ ...prev, [ex.id]: !videoOpen }))
                    }
                    className="h-9 px-3.5 rounded-xl text-xs font-semibold inline-flex items-center gap-2 shrink-0 self-start transition-colors cursor-pointer panel-subtle hover:border-[var(--accent-border)] text-[var(--text-primary)]"
                  >
                    <Video className="w-3.5 h-3.5 text-[var(--accent)]" strokeWidth={1.75} />
                    <span>{videoOpen ? 'Ocultar vídeo' : 'Ver execução'}</span>
                    <ChevronDown
                      className={`w-3.5 h-3.5 text-[var(--text-muted)] transition-transform ${
                        videoOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                )}
              </div>

              {/* Embedded Video Player right inside the card (ZERO loose links) */}
              {ex.videoUrl && videoOpen && (
                <div className="mb-5">
                  <EmbeddedVideoPlayer
                    url={ex.videoUrl}
                    title={ex.name}
                    notes={ex.notes}
                  />
                </div>
              )}

              {/* Laser-aligned Set Tracking Grid */}
              <div className="space-y-2">
                <div className="grid grid-cols-[54px_1fr_1fr_52px] gap-2.5 px-2 text-[10px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                  <span>Série</span>
                  <span>Carga (kg)</span>
                  <span>Reps</span>
                  <span className="text-right">Ok</span>
                </div>

                {exSets.map((s, sIdx) => (
                  <div
                    key={s.setNumber}
                    className="grid grid-cols-[54px_1fr_1fr_52px] gap-2.5 items-center p-2 rounded-xl transition-colors"
                    style={{
                      backgroundColor: s.completed
                        ? 'var(--status-ok-soft)'
                        : 'var(--bg-surface-2)',
                      border: `1px solid ${
                        s.completed ? 'var(--status-ok-border)' : 'var(--border-subtle)'
                      }`,
                    }}
                  >
                    <span className="font-tabular text-xs font-bold text-center text-[var(--text-secondary)]">
                      #{s.setNumber}
                    </span>
                    <input
                      type="number"
                      min={0}
                      step={1}
                      value={s.weightKg}
                      onChange={(e) =>
                        updateSetField(ex.id, sIdx, 'weightKg', Number(e.target.value))
                      }
                      aria-label={`Carga série ${s.setNumber}`}
                      className="h-9 px-3 rounded-lg font-tabular text-xs font-semibold bg-[var(--bg-surface)] text-[var(--text-primary)] border border-[var(--border-subtle)] focus:border-[var(--accent-border)] focus:outline-none w-full"
                    />
                    <input
                      type="number"
                      min={0}
                      step={1}
                      value={s.repsDone}
                      onChange={(e) =>
                        updateSetField(ex.id, sIdx, 'repsDone', Number(e.target.value))
                      }
                      aria-label={`Repetições série ${s.setNumber}`}
                      className="h-9 px-3 rounded-lg font-tabular text-xs font-semibold bg-[var(--bg-surface)] text-[var(--text-primary)] border border-[var(--border-subtle)] focus:border-[var(--accent-border)] focus:outline-none w-full"
                    />
                    <button
                      type="button"
                      onClick={() => toggleSet(ex, sIdx)}
                      aria-label={`Concluir série ${s.setNumber}`}
                      className="w-9 h-9 ml-auto rounded-lg flex items-center justify-center transition-all active:scale-95 cursor-pointer"
                      style={{
                        backgroundColor: s.completed ? 'var(--accent)' : 'var(--bg-elevated)',
                        color: s.completed ? 'var(--text-on-accent)' : 'var(--text-muted)',
                      }}
                    >
                      <Check className="w-4 h-4" strokeWidth={2.2} />
                    </button>
                  </div>
                ))}
              </div>
            </article>
          );
        })}
      </div>

      {/* Prescribed Cardio Block */}
      <div className="panel rounded-[24px] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <IconSocket accent>
            <Footprints className="w-4 h-4" strokeWidth={1.75} />
          </IconSocket>
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--accent)]">
              Cardio Prescrito
            </p>
            <p className="text-sm font-medium text-[var(--text-primary)] mt-0.5">
              {workoutPlan.cardio_prescription}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onToggleCardio}
          className="h-10 px-4 rounded-xl text-xs font-semibold inline-flex items-center justify-center gap-2 shrink-0 cursor-pointer"
          style={{
            backgroundColor: todayCheckin.cardio_completed
              ? 'var(--status-ok-soft)'
              : 'var(--bg-surface-2)',
            color: todayCheckin.cardio_completed ? 'var(--status-ok)' : 'var(--text-primary)',
            border: `1px solid ${
              todayCheckin.cardio_completed ? 'var(--status-ok-border)' : 'var(--border-subtle)'
            }`,
          }}
        >
          <CheckCircle2 className="w-4 h-4" strokeWidth={1.75} />
          <span>{todayCheckin.cardio_completed ? 'Cardio Concluído' : 'Marcar Cardio'}</span>
        </button>
      </div>

      {/* Finish Workout CTA */}
      <div className="flex justify-end">
        <button
          type="button"
          disabled={saving}
          onClick={handleFinish}
          className="w-full sm:w-auto h-12 px-7 rounded-xl font-semibold text-sm inline-flex items-center justify-center gap-2.5 transition-transform active:scale-[0.98] disabled:opacity-60 cursor-pointer"
          style={{
            backgroundColor: 'var(--accent)',
            color: 'var(--text-on-accent)',
          }}
        >
          <CheckCircle2 className="w-4 h-4" strokeWidth={2} />
          <span>{saving ? 'Salvando treino...' : `Finalizar ${activeSession.title} e Registrar`}</span>
        </button>
      </div>

      {/* Liquid Glass Floating Smart Rest Timer */}
      {restSecondsLeft > 0 && (
        <div className="fixed bottom-24 lg:bottom-6 right-4 sm:right-6 z-40 liquid-glass rounded-2xl p-4 w-72">
          <div className="flex items-center justify-between gap-2 mb-2.5">
            <div className="flex items-center gap-2 text-xs font-semibold text-[var(--accent-strong)]">
              <Timer className="w-4 h-4" strokeWidth={1.75} />
              <span>Descanso Ativo</span>
            </div>
            <span className="font-tabular text-lg font-bold text-[var(--text-primary)]">
              {Math.floor(restSecondsLeft / 60)}:
              {String(restSecondsLeft % 60).padStart(2, '0')}
            </span>
          </div>
          <PrecisionProgressMeter
            value={restTotal - restSecondsLeft}
            max={Math.max(1, restTotal)}
            height="sm"
          />
          <div className="mt-3 flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => {
                setRestSecondsLeft((s) => s + 15);
                setRestTotal((t) => t + 15);
              }}
              className="flex-1 h-8 rounded-lg text-xs font-semibold panel-subtle inline-flex items-center justify-center gap-1 cursor-pointer"
            >
              <Plus className="w-3 h-3" />
              <span>15s</span>
            </button>
            <button
              type="button"
              onClick={() => setRestSecondsLeft(0)}
              className="flex-1 h-8 rounded-lg text-xs font-semibold bg-[var(--accent-soft)] text-[var(--accent-strong)] cursor-pointer"
            >
              Pular
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
