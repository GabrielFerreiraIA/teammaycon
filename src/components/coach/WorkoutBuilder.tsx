import React, { useEffect, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Check,
  Dumbbell,
  Plus,
  Send,
  Trash2,
  Video,
} from 'lucide-react';
import type {
  ExerciseLibraryItem,
  StudentOverview,
  WorkoutExercise,
  WorkoutPlan,
  WorkoutSession,
} from '../../types';
import { BespokeSelect } from '../ui/BespokePrimitives';
import { EmbeddedVideoPlayer, parseYouTubeVideo } from '../ui/EmbeddedVideoPlayer';

interface WorkoutBuilderProps {
  students: StudentOverview[];
  selectedStudentId: string;
  onSelectStudent: (id: string) => void;
  exerciseLibrary: ExerciseLibraryItem[];
  onPublish: (
    studentId: string,
    plan: Pick<WorkoutPlan, 'title' | 'cardio_prescription' | 'rest_rules' | 'sessions'>,
    existingId?: string
  ) => Promise<void>;
}

const TECHNIQUES = [
  'Multiarticular',
  'Monoarticular',
  'Aquecimento',
  'Drop Set',
  'Bi-Set',
  'Amplitude Máxima',
  'Até a Falha',
];

const SPLIT_CODES = ['A', 'B', 'C', 'D', 'E', 'F'];

export const WorkoutBuilder: React.FC<WorkoutBuilderProps> = ({
  students,
  selectedStudentId,
  onSelectStudent,
  exerciseLibrary,
  onPublish,
}) => {
  const student = students.find((s) => s.profile.id === selectedStudentId) || students[0];
  const [title, setTitle] = useState('Protocolo ABCD — Alta Performance');
  const [cardio, setCardio] = useState('1h de caminhada rápida ou 45min de escada');
  const [restRules, setRestRules] = useState(
    '2min para multiarticulares · 1min para monoarticulares'
  );
  const [sessions, setSessions] = useState<WorkoutSession[]>([]);
  const [activeCode, setActiveCode] = useState('A');
  const [libraryPick, setLibraryPick] = useState('');
  const [previewVideoId, setPreviewVideoId] = useState<string | null>(null);
  const [publishing, setPublishing] = useState(false);

  useEffect(() => {
    if (!student) return;
    if (student.workoutPlan) {
      setTitle(student.workoutPlan.title);
      setCardio(student.workoutPlan.cardio_prescription);
      setRestRules(student.workoutPlan.rest_rules);
      setSessions(student.workoutPlan.sessions || []);
      setActiveCode(student.workoutPlan.sessions?.[0]?.code || 'A');
    } else {
      setTitle(`Protocolo ABCD — ${student.profile.full_name.split(' ')[0]}`);
      setCardio('1h de caminhada rápida ou 45min de escada');
      setRestRules('2min para multiarticulares · 1min para monoarticulares');
      setSessions([
        {
          code: 'A',
          title: 'Treino A',
          subtitle: 'Posterior e Glúteo',
          focus: 'Inferiores',
          exercises: [],
        },
      ]);
      setActiveCode('A');
    }
  }, [student?.profile.id]);

  const activeSession = sessions.find((s) => s.code === activeCode) || sessions[0];

  const updateSession = (code: string, updater: (s: WorkoutSession) => WorkoutSession) => {
    setSessions((prev) => prev.map((s) => (s.code === code ? updater(s) : s)));
  };

  const addSplit = () => {
    const nextCode = SPLIT_CODES.find((c) => !sessions.some((s) => s.code === c));
    if (!nextCode) return;
    const newSession: WorkoutSession = {
      code: nextCode,
      title: `Treino ${nextCode}`,
      subtitle: 'Novo Grupamento',
      focus: 'Personalizado',
      exercises: [],
    };
    setSessions((prev) => [...prev, newSession]);
    setActiveCode(nextCode);
  };

  const addExerciseFromLibrary = (libId: string) => {
    setLibraryPick('');
    const found = exerciseLibrary.find((e) => e.id === libId);
    if (!found || !activeSession) return;
    const ex: WorkoutExercise = {
      id: `ex-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      name: found.name,
      sets: 4,
      reps: '8–12 reps',
      restSeconds: found.default_rest_seconds || 90,
      technique: found.is_compound ? 'Multiarticular' : 'Monoarticular',
      notes: found.default_notes || '',
      videoUrl: found.video_url,
    };
    updateSession(activeSession.code, (s) => ({
      ...s,
      exercises: [...s.exercises, ex],
    }));
  };

  const addBlankExercise = () => {
    if (!activeSession) return;
    const ex: WorkoutExercise = {
      id: `ex-${Date.now()}`,
      name: 'Novo Exercício',
      sets: 4,
      reps: '8–12 reps',
      restSeconds: 90,
      technique: 'Multiarticular',
      notes: '',
      videoUrl: '',
    };
    updateSession(activeSession.code, (s) => ({
      ...s,
      exercises: [...s.exercises, ex],
    }));
  };

  const updateExercise = (exId: string, patch: Partial<WorkoutExercise>) => {
    if (!activeSession) return;
    updateSession(activeSession.code, (s) => ({
      ...s,
      exercises: s.exercises.map((e) => (e.id === exId ? { ...e, ...patch } : e)),
    }));
  };

  const removeExercise = (exId: string) => {
    if (!activeSession) return;
    updateSession(activeSession.code, (s) => ({
      ...s,
      exercises: s.exercises.filter((e) => e.id !== exId),
    }));
  };

  const moveExercise = (idx: number, dir: -1 | 1) => {
    if (!activeSession) return;
    const target = idx + dir;
    if (target < 0 || target >= activeSession.exercises.length) return;
    updateSession(activeSession.code, (s) => {
      const next = [...s.exercises];
      [next[idx], next[target]] = [next[target], next[idx]];
      return { ...s, exercises: next };
    });
  };

  const handlePublish = async () => {
    if (!student) return;
    setPublishing(true);
    try {
      const normalizedSessions = sessions.map((s) => ({
        ...s,
        exercises: s.exercises.map((ex) => ({
          ...ex,
          videoUrl: ex.videoUrl ? parseYouTubeVideo(ex.videoUrl).embedUrl || ex.videoUrl : '',
        })),
      }));
      await onPublish(
        student.profile.id,
        {
          title: title.trim(),
          cardio_prescription: cardio.trim(),
          rest_rules: restRules.trim(),
          sessions: normalizedSessions,
        },
        student.workoutPlan?.id
      );
    } finally {
      setPublishing(false);
    }
  };

  if (!student) {
    return (
      <div className="panel rounded-[26px] p-10 text-center">
        <p className="text-sm text-[var(--text-secondary)]">Nenhum aluno cadastrado ainda.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-8">
      {/* Studio Top Bar */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--accent)]">
            Workout Studio · Coach Maycol
          </p>
          <h1 className="font-editorial text-2xl sm:text-3xl font-semibold text-[var(--text-primary)] mt-1">
            Montar Protocolo de Treino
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
            className="h-11 px-5 rounded-xl text-xs font-semibold inline-flex items-center justify-center gap-2 shrink-0 cursor-pointer disabled:opacity-60 transition-transform active:scale-[0.98]"
            style={{
              backgroundColor: 'var(--accent)',
              color: 'var(--text-on-accent)',
            }}
          >
            <Send className="w-4 h-4" />
            <span>{publishing ? 'Publicando...' : 'Publicar Treino'}</span>
          </button>
        </div>
      </div>

      {/* Global Protocol Settings */}
      <section className="panel rounded-[24px] p-5 grid grid-cols-1 md:grid-cols-3 gap-4">
        <div>
          <label className="block text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)] mb-1.5">
            Nome do Protocolo
          </label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full h-10 px-3.5 rounded-xl text-sm bg-[var(--bg-surface-2)] text-[var(--text-primary)] border border-[var(--border-subtle)] focus:border-[var(--accent-border)] focus:outline-none"
          />
        </div>
        <div>
          <label className="block text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)] mb-1.5">
            Prescrição de Cardio
          </label>
          <input
            type="text"
            value={cardio}
            onChange={(e) => setCardio(e.target.value)}
            className="w-full h-10 px-3.5 rounded-xl text-sm bg-[var(--bg-surface-2)] text-[var(--text-primary)] border border-[var(--border-subtle)] focus:border-[var(--accent-border)] focus:outline-none"
          />
        </div>
        <div>
          <label className="block text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)] mb-1.5">
            Regra de Intervalos
          </label>
          <input
            type="text"
            value={restRules}
            onChange={(e) => setRestRules(e.target.value)}
            className="w-full h-10 px-3.5 rounded-xl text-sm bg-[var(--bg-surface-2)] text-[var(--text-primary)] border border-[var(--border-subtle)] focus:border-[var(--accent-border)] focus:outline-none"
          />
        </div>
      </section>

      {/* Split Switcher (A, B, C, D + Add) */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-1.5 flex-wrap">
          {sessions.map((s) => {
            const active = s.code === activeSession?.code;
            return (
              <button
                key={s.code}
                type="button"
                onClick={() => setActiveCode(s.code)}
                className="h-10 px-4 rounded-xl text-xs font-semibold transition-all cursor-pointer"
                style={{
                  backgroundColor: active ? 'var(--accent)' : 'var(--bg-surface)',
                  color: active ? 'var(--text-on-accent)' : 'var(--text-secondary)',
                  border: `1px solid ${active ? 'transparent' : 'var(--border-subtle)'}`,
                }}
              >
                Treino {s.code} ({s.exercises.length})
              </button>
            );
          })}
          {sessions.length < SPLIT_CODES.length && (
            <button
              type="button"
              onClick={addSplit}
              className="h-10 px-3.5 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 panel-subtle hover:border-[var(--accent-border)] text-[var(--accent)] cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Divisão</span>
            </button>
          )}
        </div>
      </div>

      {/* Active Split Editor */}
      {activeSession && (
        <section className="panel rounded-[26px] p-5 sm:p-6 space-y-5">
          {/* Split Header + Quick Add from Library */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 pb-5 border-b border-[var(--border-subtle)]">
            <div className="lg:col-span-5">
              <label className="block text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)] mb-1.5">
                Grupamento do {activeSession.title}
              </label>
              <input
                type="text"
                value={activeSession.subtitle}
                onChange={(e) =>
                  updateSession(activeSession.code, (s) => ({ ...s, subtitle: e.target.value }))
                }
                placeholder="Ex: Posterior e Glúteo"
                className="w-full h-11 px-3.5 rounded-xl text-sm font-medium bg-[var(--bg-surface-2)] text-[var(--text-primary)] border border-[var(--border-subtle)] focus:border-[var(--accent-border)] focus:outline-none"
              />
            </div>

            <div className="lg:col-span-5">
              <label className="block text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)] mb-1.5">
                Adicionar da Biblioteca (com vídeo)
              </label>
              <BespokeSelect
                value={libraryPick}
                onChange={addExerciseFromLibrary}
                searchable
                placeholder="Buscar exercício na biblioteca..."
                options={exerciseLibrary.map((item) => ({
                  value: item.id,
                  label: item.name,
                  meta: `${item.muscle_group} · ${item.default_rest_seconds}s descanso`,
                }))}
              />
            </div>

            <div className="lg:col-span-2 flex items-end">
              <button
                type="button"
                onClick={addBlankExercise}
                className="w-full h-11 px-3 rounded-xl text-xs font-semibold inline-flex items-center justify-center gap-1.5 panel-subtle hover:border-[var(--accent-border)] text-[var(--text-primary)] cursor-pointer"
              >
                <Plus className="w-4 h-4 text-[var(--accent)]" />
                <span>Manual</span>
              </button>
            </div>
          </div>

          {/* Exercise List */}
          {activeSession.exercises.length === 0 ? (
            <div className="py-10 text-center">
              <Dumbbell className="w-7 h-7 mx-auto text-[var(--text-muted)] mb-2" />
              <p className="text-sm text-[var(--text-secondary)]">
                Selecione um exercício da biblioteca acima ou clique em Manual.
              </p>
            </div>
          ) : (
            <div className="space-y-3.5">
              {activeSession.exercises.map((ex, idx) => (
                <div
                  key={ex.id}
                  className="p-4 rounded-2xl panel-subtle space-y-3"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center gap-3">
                    <span className="font-tabular text-xs font-bold text-[var(--accent)] w-7 shrink-0">
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    <input
                      type="text"
                      value={ex.name}
                      onChange={(e) => updateExercise(ex.id, { name: e.target.value })}
                      className="flex-1 h-9 px-3 rounded-lg text-sm font-semibold bg-[var(--bg-surface)] text-[var(--text-primary)] border border-[var(--border-subtle)] focus:border-[var(--accent-border)] focus:outline-none"
                    />
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => moveExercise(idx, -1)}
                        disabled={idx === 0}
                        aria-label="Mover para cima"
                        className="w-8 h-8 rounded-lg flex items-center justify-center bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[var(--text-secondary)] disabled:opacity-30 cursor-pointer"
                      >
                        <ArrowUp className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => moveExercise(idx, 1)}
                        disabled={idx === activeSession.exercises.length - 1}
                        aria-label="Mover para baixo"
                        className="w-8 h-8 rounded-lg flex items-center justify-center bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[var(--text-secondary)] disabled:opacity-30 cursor-pointer"
                      >
                        <ArrowDown className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => removeExercise(ex.id)}
                        aria-label="Remover exercício"
                        className="w-8 h-8 rounded-lg flex items-center justify-center bg-[var(--status-danger-soft)] text-[var(--status-danger)] cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* Sets / Reps / Rest / Technique */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                    <div>
                      <label className="block text-[10px] text-[var(--text-muted)] mb-1">
                        Séries
                      </label>
                      <input
                        type="number"
                        min={1}
                        max={12}
                        value={ex.sets}
                        onChange={(e) => updateExercise(ex.id, { sets: Number(e.target.value) })}
                        className="w-full h-9 px-3 rounded-lg font-tabular text-xs font-semibold bg-[var(--bg-surface)] text-[var(--text-primary)] border border-[var(--border-subtle)] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] text-[var(--text-muted)] mb-1">
                        Repetições
                      </label>
                      <input
                        type="text"
                        value={ex.reps}
                        onChange={(e) => updateExercise(ex.id, { reps: e.target.value })}
                        className="w-full h-9 px-3 rounded-lg text-xs font-semibold bg-[var(--bg-surface)] text-[var(--text-primary)] border border-[var(--border-subtle)] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] text-[var(--text-muted)] mb-1">
                        Descanso (seg)
                      </label>
                      <div className="flex gap-1">
                        {[60, 90, 120].map((sec) => (
                          <button
                            key={sec}
                            type="button"
                            onClick={() => updateExercise(ex.id, { restSeconds: sec })}
                            className="flex-1 h-9 rounded-lg font-tabular text-[11px] font-semibold cursor-pointer"
                            style={{
                              backgroundColor:
                                ex.restSeconds === sec ? 'var(--accent-soft)' : 'var(--bg-surface)',
                              color:
                                ex.restSeconds === sec ? 'var(--accent)' : 'var(--text-muted)',
                              border: `1px solid ${
                                ex.restSeconds === sec
                                  ? 'var(--accent-border)'
                                  : 'var(--border-subtle)'
                              }`,
                            }}
                          >
                            {sec}s
                          </button>
                        ))}
                      </div>
                    </div>
                    <div>
                      <label className="block text-[10px] text-[var(--text-muted)] mb-1">
                        Técnica
                      </label>
                      <BespokeSelect
                        value={ex.technique || 'Multiarticular'}
                        onChange={(val) => updateExercise(ex.id, { technique: val })}
                        options={TECHNIQUES.map((t) => ({ value: t, label: t }))}
                      />
                    </div>
                  </div>

                  {/* Notes & Embedded Video Controls */}
                  <div className="grid grid-cols-1 sm:grid-cols-[1fr_1fr_auto] gap-2.5 items-center">
                    <input
                      type="text"
                      value={ex.notes || ''}
                      onChange={(e) => updateExercise(ex.id, { notes: e.target.value })}
                      placeholder="Observação técnica (ex: em cima do step para aumentar amplitude)"
                      className="h-9 px-3 rounded-lg text-xs bg-[var(--bg-surface)] text-[var(--text-secondary)] placeholder:text-[var(--text-muted)] border border-[var(--border-subtle)] focus:outline-none"
                    />
                    <div className="relative">
                      <Video className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-[var(--accent)]" />
                      <input
                        type="url"
                        value={ex.videoUrl || ''}
                        onChange={(e) => updateExercise(ex.id, { videoUrl: e.target.value })}
                        placeholder="Cole link do YouTube (embutido automaticamente)"
                        className="w-full h-9 pl-8 pr-3 rounded-lg text-xs bg-[var(--bg-surface)] text-[var(--text-secondary)] placeholder:text-[var(--text-muted)] border border-[var(--border-subtle)] focus:outline-none"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        setPreviewVideoId((cur) => (cur === ex.id ? null : ex.id))
                      }
                      className="h-9 px-3 rounded-lg text-[11px] font-semibold inline-flex items-center justify-center gap-1.5 bg-[var(--bg-surface)] border border-[var(--border-subtle)] hover:border-[var(--accent-border)] text-[var(--accent)] cursor-pointer whitespace-nowrap"
                    >
                      <Video className="w-3.5 h-3.5" strokeWidth={1.75} />
                      <span>{previewVideoId === ex.id ? 'Fechar player' : 'Ver vídeo'}</span>
                    </button>
                  </div>

                  {previewVideoId === ex.id && (
                    <div className="pt-1">
                      <EmbeddedVideoPlayer
                        url={ex.videoUrl || ''}
                        title={ex.name}
                        notes={ex.notes}
                        compact
                      />
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}

          {/* Footer quick-publish */}
          <div className="pt-4 border-t border-[var(--border-subtle)] flex items-center justify-between gap-4">
            <span className="text-xs text-[var(--text-muted)] inline-flex items-center gap-1.5">
              <Check className="w-3.5 h-3.5 text-[var(--status-ok)]" />
              Sincronização direta com o app de {student.profile.full_name}
            </span>
            <button
              type="button"
              disabled={publishing}
              onClick={handlePublish}
              className="h-10 px-5 rounded-xl text-xs font-semibold inline-flex items-center gap-2 cursor-pointer"
              style={{
                backgroundColor: 'var(--accent)',
                color: 'var(--text-on-accent)',
              }}
            >
              <Send className="w-3.5 h-3.5" />
              <span>{publishing ? 'Publicando...' : 'Salvar & Enviar Protocolo'}</span>
            </button>
          </div>
        </section>
      )}
    </div>
  );
};
