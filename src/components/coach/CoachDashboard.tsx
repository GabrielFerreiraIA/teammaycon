import React, { useMemo, useState } from 'react';
import {
  Activity,
  ChevronRight,
  Dumbbell,
  Eye,
  Flame,
  Plus,
  Users,
  Utensils,
  Video,
} from 'lucide-react';
import type { ExerciseLibraryItem, StudentOverview } from '../../types';
import {
  BespokeDrawer,
  IconSocket,
  PrecisionProgressMeter,
  SearchInput,
} from '../ui/BespokePrimitives';
import { EmbeddedVideoPlayer, parseYouTubeVideo } from '../ui/EmbeddedVideoPlayer';

interface CoachDashboardProps {
  students: StudentOverview[];
  exerciseLibrary: ExerciseLibraryItem[];
  onEditWorkout: (studentId: string) => void;
  onEditDiet: (studentId: string) => void;
  onPreviewStudent: (studentId: string) => void;
  onAddExercise: (item: Omit<ExerciseLibraryItem, 'id'>) => Promise<void>;
}

export const CoachDashboard: React.FC<CoachDashboardProps> = ({
  students,
  exerciseLibrary,
  onEditWorkout,
  onEditDiet,
  onPreviewStudent,
  onAddExercise,
}) => {
  const [search, setSearch] = useState('');
  const [drawerStudent, setDrawerStudent] = useState<StudentOverview | null>(null);
  const [videoDrawerOpen, setVideoDrawerOpen] = useState(false);

  const [exName, setExName] = useState('');
  const [exGroup, setExGroup] = useState('Posterior & Glúteo');
  const [exVideo, setExVideo] = useState('');
  const [exNotes, setExNotes] = useState('');
  const [savingEx, setSavingEx] = useState(false);

  const filteredStudents = useMemo(() => {
    if (!search.trim()) return students;
    const q = search.toLowerCase();
    return students.filter(
      (s) =>
        s.profile.full_name.toLowerCase().includes(q) ||
        s.profile.goal.toLowerCase().includes(q) ||
        s.profile.city.toLowerCase().includes(q)
    );
  }, [students, search]);

  const avgAdherence = students.length
    ? Math.round(students.reduce((acc, s) => acc + s.weeklyAdherence, 0) / students.length)
    : 0;
  const totalLogs = students.reduce((acc, s) => acc + s.logs.length, 0);

  const handleSaveExercise = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!exName.trim() || !exVideo.trim()) return;
    setSavingEx(true);
    try {
      const normalized = parseYouTubeVideo(exVideo).embedUrl || exVideo.trim();
      await onAddExercise({
        name: exName.trim(),
        muscle_group: exGroup.trim(),
        video_url: normalized,
        default_rest_seconds: 90,
        is_compound: false,
        default_notes: exNotes.trim(),
      });
      setExName('');
      setExVideo('');
      setExNotes('');
      setVideoDrawerOpen(false);
    } finally {
      setSavingEx(false);
    }
  };

  return (
    <div className="space-y-6 pb-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--accent)]">
            Maycol Duarte Studio · Painel do Treinador
          </p>
          <h1 className="font-editorial text-2xl sm:text-3xl font-semibold text-[var(--text-primary)] mt-1">
            Radar de Atletas
          </h1>
        </div>

        <button
          type="button"
          onClick={() => setVideoDrawerOpen(true)}
          className="h-10 px-4 rounded-xl text-xs font-semibold inline-flex items-center gap-2 self-start sm:self-auto panel-subtle hover:border-[var(--accent-border)] text-[var(--text-primary)] cursor-pointer"
        >
          <Video className="w-4 h-4 text-[var(--accent)]" strokeWidth={1.75} />
          <span>Biblioteca de Vídeos ({exerciseLibrary.length})</span>
        </button>
      </div>

      {/* Unified Telemetry Strip — 100% Harmonious Tonal Palette */}
      <section className="panel rounded-[26px] p-5 sm:p-6 grid grid-cols-2 lg:grid-cols-4 gap-5">
        <div className="flex items-center gap-3.5">
          <IconSocket accent>
            <Users className="w-4 h-4" strokeWidth={1.75} />
          </IconSocket>
          <div>
            <p className="text-[11px] text-[var(--text-muted)]">Atletas Ativos</p>
            <p className="font-tabular text-xl font-bold text-[var(--text-primary)]">
              {students.length}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3.5">
          <IconSocket accent>
            <Activity className="w-4 h-4" strokeWidth={1.75} />
          </IconSocket>
          <div>
            <p className="text-[11px] text-[var(--text-muted)]">Constância Média</p>
            <p className="font-tabular text-xl font-bold text-[var(--accent-strong)]">
              {avgAdherence}%
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3.5">
          <IconSocket>
            <Dumbbell className="w-4 h-4 text-[var(--accent)]" strokeWidth={1.75} />
          </IconSocket>
          <div>
            <p className="text-[11px] text-[var(--text-muted)]">Treinos Registrados</p>
            <p className="font-tabular text-xl font-bold text-[var(--text-primary)]">{totalLogs}</p>
          </div>
        </div>
        <div className="flex items-center gap-3.5">
          <IconSocket>
            <Video className="w-4 h-4 text-[var(--accent)]" strokeWidth={1.75} />
          </IconSocket>
          <div>
            <p className="text-[11px] text-[var(--text-muted)]">Vídeos Embutidos</p>
            <p className="font-tabular text-xl font-bold text-[var(--text-primary)]">
              {exerciseLibrary.length}
            </p>
          </div>
        </div>
      </section>

      {/* Roster Table (Laser-aligned CSS Grid, Harmonious Gold Badges — ZERO jarring green) */}
      <section className="panel rounded-[26px] p-5 sm:p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <h2 className="text-sm font-semibold text-[var(--text-primary)]">
            Acompanhamento Individual
          </h2>
          <SearchInput
            value={search}
            onChange={setSearch}
            placeholder="Buscar aluno por nome ou objetivo..."
            className="w-full sm:w-72"
          />
        </div>

        <div className="hidden md:grid grid-cols-[1.5fr_112px_90px_250px_28px] gap-4 px-4 text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
          <span>Atleta</span>
          <span>Constância</span>
          <span>Ofensiva</span>
          <span className="text-right">Ações Rápidas</span>
          <span />
        </div>

        <div className="space-y-2.5">
          {filteredStudents.map((st) => {
            const latestWeight = st.metrics[st.metrics.length - 1]?.weight_kg;
            const highAdherence = st.weeklyAdherence >= 80;

            return (
              <div
                key={st.profile.id}
                onClick={() => setDrawerStudent(st)}
                className="p-4 rounded-2xl panel-subtle hover:border-[var(--accent-border)] transition-colors cursor-pointer grid grid-cols-1 md:grid-cols-[1.5fr_112px_90px_250px_28px] gap-4 items-center"
              >
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-[var(--text-primary)] truncate">
                    {st.profile.full_name}
                  </p>
                  <p className="text-xs text-[var(--text-muted)] truncate">
                    {st.profile.goal}
                    {latestWeight ? ` · ${latestWeight} kg` : ''}
                  </p>
                </div>

                <div>
                  <span
                    className="inline-flex font-tabular text-xs font-semibold px-2.5 py-1 rounded-lg whitespace-nowrap"
                    style={{
                      backgroundColor: highAdherence
                        ? 'var(--status-ok-soft)'
                        : 'var(--status-warn-soft)',
                      color: highAdherence ? 'var(--status-ok)' : 'var(--status-warn)',
                      border: `1px solid ${
                        highAdherence ? 'var(--status-ok-border)' : 'var(--border-subtle)'
                      }`,
                    }}
                  >
                    {st.weeklyAdherence}% sem.
                  </span>
                </div>

                <div className="flex items-center gap-1.5 font-tabular text-xs font-semibold text-[var(--text-primary)]">
                  <Flame className="w-3.5 h-3.5 text-[var(--accent)]" strokeWidth={1.75} />
                  <span>{st.streakDays}d</span>
                </div>

                <div className="flex flex-wrap items-center md:justify-end gap-1.5">
                  <button
                    type="button"
                    onMouseDown={(e) => e.stopPropagation()}
                    onClick={(e) => {
                      e.stopPropagation();
                      onEditWorkout(st.profile.id);
                    }}
                    className="h-8 px-2.5 rounded-lg text-[11px] font-semibold inline-flex items-center gap-1.5 bg-[var(--bg-surface)] border border-[var(--border-subtle)] hover:border-[var(--accent-border)] text-[var(--text-primary)] cursor-pointer"
                  >
                    <Dumbbell className="w-3 h-3 text-[var(--accent)]" strokeWidth={1.75} />
                    <span>Treino</span>
                  </button>
                  <button
                    type="button"
                    onMouseDown={(e) => e.stopPropagation()}
                    onClick={(e) => {
                      e.stopPropagation();
                      onEditDiet(st.profile.id);
                    }}
                    className="h-8 px-2.5 rounded-lg text-[11px] font-semibold inline-flex items-center gap-1.5 bg-[var(--bg-surface)] border border-[var(--border-subtle)] hover:border-[var(--accent-border)] text-[var(--text-primary)] cursor-pointer"
                  >
                    <Utensils className="w-3 h-3 text-[var(--accent)]" strokeWidth={1.75} />
                    <span>Dieta</span>
                  </button>
                  <button
                    type="button"
                    onMouseDown={(e) => e.stopPropagation()}
                    onClick={(e) => {
                      e.stopPropagation();
                      onPreviewStudent(st.profile.id);
                    }}
                    title="Visualizar app como este aluno"
                    className="h-8 px-2.5 rounded-lg text-[11px] font-semibold inline-flex items-center gap-1.5 liquid-glass-lens text-[var(--accent-strong)] cursor-pointer"
                  >
                    <Eye className="w-3 h-3" strokeWidth={1.75} />
                    <span>Ver App</span>
                  </button>
                </div>

                <ChevronRight
                  className="hidden md:block w-4 h-4 text-[var(--text-muted)] justify-self-end"
                  strokeWidth={1.75}
                />
              </div>
            );
          })}
        </div>
      </section>

      {/* Drawer: Student Deep-Dive */}
      <BespokeDrawer
        open={!!drawerStudent}
        onClose={() => setDrawerStudent(null)}
        title={drawerStudent?.profile.full_name || ''}
        subtitle={drawerStudent?.profile.goal}
      >
        {drawerStudent && (
          <div className="space-y-6">
            <div className="grid grid-cols-2 gap-3">
              <div className="p-4 rounded-2xl panel-subtle">
                <p className="text-[11px] text-[var(--text-muted)]">Constância 7 dias</p>
                <p className="font-tabular text-2xl font-bold text-[var(--accent-strong)] mt-1">
                  {drawerStudent.weeklyAdherence}%
                </p>
              </div>
              <div className="p-4 rounded-2xl panel-subtle">
                <p className="text-[11px] text-[var(--text-muted)]">Ofensiva Atual</p>
                <p className="font-tabular text-2xl font-bold text-[var(--text-primary)] mt-1">
                  {drawerStudent.streakDays} dias
                </p>
              </div>
            </div>

            <PrecisionProgressMeter
              value={drawerStudent.weeklyAdherence}
              max={100}
              label="Adesão semanal ao protocolo"
              valueText={`${drawerStudent.weeklyAdherence}%`}
            />

            <div>
              <h4 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)] mb-3">
                Últimas Pesagens
              </h4>
              {drawerStudent.metrics.length === 0 ? (
                <p className="text-xs text-[var(--text-muted)]">Sem check-ins corporais ainda.</p>
              ) : (
                <div className="space-y-2">
                  {[...drawerStudent.metrics]
                    .reverse()
                    .slice(0, 5)
                    .map((m) => (
                      <div
                        key={m.id}
                        className="p-3 rounded-xl panel-subtle flex items-center justify-between text-xs"
                      >
                        <div>
                          <p className="font-tabular font-semibold text-[var(--text-primary)]">
                            {m.weight_kg} kg
                            {m.waist_cm ? ` · Cintura ${m.waist_cm}cm` : ''}
                          </p>
                          {m.notes && (
                            <p className="text-[11px] text-[var(--text-muted)]">{m.notes}</p>
                          )}
                        </div>
                        <span className="font-tabular text-[11px] text-[var(--text-muted)]">
                          {m.recorded_at}
                        </span>
                      </div>
                    ))}
                </div>
              )}
            </div>

            <div className="space-y-2.5 pt-4 border-t border-[var(--border-subtle)]">
              <button
                type="button"
                onClick={() => {
                  const id = drawerStudent.profile.id;
                  setDrawerStudent(null);
                  onPreviewStudent(id);
                }}
                className="w-full h-11 rounded-xl text-xs font-semibold inline-flex items-center justify-center gap-2 liquid-glass-lens text-[var(--accent-strong)] cursor-pointer"
              >
                <Eye className="w-4 h-4" strokeWidth={1.75} />
                <span>Visualizar App como {drawerStudent.profile.full_name.split(' ')[0]}</span>
              </button>

              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    const id = drawerStudent.profile.id;
                    setDrawerStudent(null);
                    onEditWorkout(id);
                  }}
                  className="h-11 rounded-xl text-xs font-semibold inline-flex items-center justify-center gap-2 cursor-pointer"
                  style={{
                    backgroundColor: 'var(--accent)',
                    color: 'var(--text-on-accent)',
                  }}
                >
                  <Dumbbell className="w-4 h-4" strokeWidth={1.75} />
                  <span>Editar Treino</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const id = drawerStudent.profile.id;
                    setDrawerStudent(null);
                    onEditDiet(id);
                  }}
                  className="h-11 rounded-xl text-xs font-semibold inline-flex items-center justify-center gap-2 panel-subtle hover:border-[var(--accent-border)] text-[var(--text-primary)] cursor-pointer"
                >
                  <Utensils className="w-4 h-4 text-[var(--accent)]" strokeWidth={1.75} />
                  <span>Editar Dieta</span>
                </button>
              </div>
            </div>
          </div>
        )}
      </BespokeDrawer>

      {/* Drawer: Embedded Video Library (ALL videos playable inline!) */}
      <BespokeDrawer
        open={videoDrawerOpen}
        onClose={() => setVideoDrawerOpen(false)}
        title="Biblioteca de Vídeos Embutidos"
        subtitle="Cole qualquer link do YouTube — convertemos e embutimos automaticamente"
      >
        <form
          onSubmit={handleSaveExercise}
          className="space-y-4 mb-6 pb-6 border-b border-[var(--border-subtle)]"
        >
          <div>
            <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1">
              Nome do Exercício *
            </label>
            <input
              type="text"
              required
              value={exName}
              onChange={(e) => setExName(e.target.value)}
              placeholder="Ex: Rosca Scott Unilateral"
              className="w-full h-10 px-3 rounded-xl text-sm bg-[var(--bg-surface-2)] text-[var(--text-primary)] border border-[var(--border-subtle)]"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1">
              Grupamento Muscular *
            </label>
            <input
              type="text"
              required
              value={exGroup}
              onChange={(e) => setExGroup(e.target.value)}
              className="w-full h-10 px-3 rounded-xl text-sm bg-[var(--bg-surface-2)] text-[var(--text-primary)] border border-[var(--border-subtle)]"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1">
              Link do YouTube (qualquer formato) *
            </label>
            <input
              type="url"
              required
              value={exVideo}
              onChange={(e) => setExVideo(e.target.value)}
              placeholder="https://youtu.be/... ou youtube.com/watch?v=..."
              className="w-full h-10 px-3 rounded-xl text-sm bg-[var(--bg-surface-2)] text-[var(--text-primary)] border border-[var(--border-subtle)]"
            />
          </div>

          {exVideo.trim() && (
            <EmbeddedVideoPlayer url={exVideo} title={exName || 'Prévia do vídeo'} compact />
          )}

          <div>
            <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1">
              Dica de Execução
            </label>
            <input
              type="text"
              value={exNotes}
              onChange={(e) => setExNotes(e.target.value)}
              placeholder="Ex: Controle excêntrico de 2 segundos"
              className="w-full h-10 px-3 rounded-xl text-sm bg-[var(--bg-surface-2)] text-[var(--text-primary)] border border-[var(--border-subtle)]"
            />
          </div>
          <button
            type="submit"
            disabled={savingEx}
            className="w-full h-10 rounded-xl text-xs font-semibold inline-flex items-center justify-center gap-2 cursor-pointer"
            style={{
              backgroundColor: 'var(--accent)',
              color: 'var(--text-on-accent)',
            }}
          >
            <Plus className="w-4 h-4" />
            <span>{savingEx ? 'Salvando...' : 'Adicionar à Biblioteca'}</span>
          </button>
        </form>

        <div className="space-y-4">
          {exerciseLibrary.map((ex) => (
            <div key={ex.id} className="p-3.5 rounded-2xl panel-subtle space-y-2.5">
              <div className="flex items-center justify-between gap-2 text-xs">
                <div className="min-w-0">
                  <p className="font-semibold text-[var(--text-primary)] truncate">{ex.name}</p>
                  <p className="text-[11px] text-[var(--text-muted)]">{ex.muscle_group}</p>
                </div>
                <span className="text-[11px] font-tabular text-[var(--accent)] shrink-0">
                  {ex.default_rest_seconds}s
                </span>
              </div>
              <EmbeddedVideoPlayer url={ex.video_url} title={ex.name} compact />
            </div>
          ))}
        </div>
      </BespokeDrawer>
    </div>
  );
};
