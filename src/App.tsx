import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowLeftRight,
  CheckCircle2,
  ClipboardEdit,
  Dumbbell,
  Eye,
  Home,
  LogOut,
  Shield,
  TrendingUp,
  User,
  Users,
  Utensils,
} from 'lucide-react';
import {
  addExerciseToLibrary,
  calculateStreak,
  coachPublishDietPlan,
  coachPublishWorkoutPlan,
  computeDisciplineScore,
  fetchAllStudentsForCoach,
  fetchExerciseLibrary,
  fetchProfile,
  fetchStudentBundle,
  getTodayISO,
  insertBodyMetric,
  insertWorkoutLog,
  supabase,
  updateProfile,
  upsertDailyCheckin,
} from './lib/supabase';
import type {
  BodyMetric,
  DailyCheckin,
  DietPlan,
  ExerciseLibraryItem,
  ExerciseLogEntry,
  Profile,
  StudentOverview,
  ThemeKey,
  WorkoutLog,
  WorkoutPlan,
} from './types';
import { LoginScreen } from './components/auth/LoginScreen';
import { MaycolCrestLogo } from './components/brand/MaycolCrestLogo';
import { CoachDashboard } from './components/coach/CoachDashboard';
import { DietBuilder } from './components/coach/DietBuilder';
import { WorkoutBuilder } from './components/coach/WorkoutBuilder';
import { CoachMascotGuide } from './components/onboarding/CoachMascotGuide';
import { DietView } from './components/student/DietView';
import { EvolutionView } from './components/student/EvolutionView';
import { HomeDashboard } from './components/student/HomeDashboard';
import { ProfileView } from './components/student/ProfileView';
import { WorkoutView } from './components/student/WorkoutView';
import { BespokeSelect, ThemeSwitcher } from './components/ui/BespokePrimitives';

type StudentTab = 'home' | 'workout' | 'diet' | 'evolution' | 'profile';
type CoachTab = 'students' | 'build-workout' | 'build-diet' | 'profile';

export default function App() {
  const [theme, setTheme] = useState<ThemeKey>(() => {
    const saved = localStorage.getItem('mdt-theme') as ThemeKey | null;
    return saved && ['bronze', 'noir', 'ivory'].includes(saved) ? saved : 'bronze';
  });

  const [booting, setBooting] = useState(true);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  // Student state
  const [studentTab, setStudentTab] = useState<StudentTab>('home');
  const [activeWorkoutCode, setActiveWorkoutCode] = useState<string | undefined>(undefined);
  const [workoutPlan, setWorkoutPlan] = useState<WorkoutPlan | null>(null);
  const [dietPlan, setDietPlan] = useState<DietPlan | null>(null);
  const [checkins, setCheckins] = useState<DailyCheckin[]>([]);
  const [metrics, setMetrics] = useState<BodyMetric[]>([]);
  const [logs, setLogs] = useState<WorkoutLog[]>([]);
  const [showOnboarding, setShowOnboarding] = useState(false);

  // Coach state + 1-click "Visualizar como Aluno" preview mode
  const [coachTab, setCoachTab] = useState<CoachTab>('students');
  const [students, setStudents] = useState<StudentOverview[]>([]);
  const [selectedStudentId, setSelectedStudentId] = useState<string>('');
  const [exerciseLibrary, setExerciseLibrary] = useState<ExerciseLibraryItem[]>([]);
  const [previewAsStudent, setPreviewAsStudent] = useState(false);

  const notify = useCallback((msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast((cur) => (cur === msg ? null : cur)), 3200);
  }, []);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('mdt-theme', theme);
  }, [theme]);

  const handleThemeChange = useCallback(
    async (next: ThemeKey) => {
      setTheme(next);
      if (profile) {
        try {
          await updateProfile(profile.id, { theme_preference: next });
        } catch {
          // non-blocking
        }
      }
    },
    [profile]
  );

  const loadUserWorkspace = useCallback(async (userId: string) => {
    const prof = await fetchProfile(userId);
    if (!prof) {
      setProfile(null);
      setBooting(false);
      return;
    }
    setProfile(prof);
    if (prof.theme_preference && ['bronze', 'noir', 'ivory'].includes(prof.theme_preference)) {
      setTheme(prof.theme_preference);
    }

    if (prof.role === 'coach') {
      const [allStudents, lib] = await Promise.all([
        fetchAllStudentsForCoach(),
        fetchExerciseLibrary(),
      ]);
      setStudents(allStudents);
      setExerciseLibrary(lib);
      if (allStudents.length > 0) setSelectedStudentId(allStudents[0].profile.id);
    } else {
      const bundle = await fetchStudentBundle(prof.id);
      setWorkoutPlan(bundle.workoutPlan);
      setDietPlan(bundle.dietPlan);
      setCheckins(bundle.checkins);
      setMetrics(bundle.metrics);
      setLogs(bundle.logs);
      if (!prof.onboarding_completed) {
        setShowOnboarding(true);
      }
    }
    setBooting(false);
  }, []);

  useEffect(() => {
    let mounted = true;
    supabase.auth.getSession().then(({ data }) => {
      if (!mounted) return;
      if (data.session?.user) {
        loadUserWorkspace(data.session.user.id);
      } else {
        setBooting(false);
      }
    });

    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session?.user) {
        loadUserWorkspace(session.user.id);
      } else {
        setProfile(null);
        setShowOnboarding(false);
        setPreviewAsStudent(false);
      }
    });

    return () => {
      mounted = false;
      listener.subscription.unsubscribe();
    };
  }, [loadUserWorkspace]);

  // Resolve active student view data (either logged-in student OR coach previewing a student)
  const isCoachAccount = profile?.role === 'coach';
  const showCoachMode = isCoachAccount && !previewAsStudent;

  const previewedStudent = useMemo(
    () => students.find((s) => s.profile.id === selectedStudentId) || students[0] || null,
    [students, selectedStudentId]
  );

  const effectiveProfile =
    isCoachAccount && previewAsStudent && previewedStudent ? previewedStudent.profile : profile;
  const effectiveWorkoutPlan =
    isCoachAccount && previewAsStudent && previewedStudent
      ? previewedStudent.workoutPlan
      : workoutPlan;
  const effectiveDietPlan =
    isCoachAccount && previewAsStudent && previewedStudent ? previewedStudent.dietPlan : dietPlan;
  const effectiveCheckins =
    isCoachAccount && previewAsStudent && previewedStudent ? previewedStudent.checkins : checkins;
  const effectiveMetrics =
    isCoachAccount && previewAsStudent && previewedStudent ? previewedStudent.metrics : metrics;
  const effectiveLogs =
    isCoachAccount && previewAsStudent && previewedStudent ? previewedStudent.logs : logs;

  const todayISO = getTodayISO();
  const todayCheckin: DailyCheckin = useMemo(() => {
    const found = effectiveCheckins.find((c) => c.checkin_date === todayISO);
    if (found) return found;
    return {
      student_id: effectiveProfile?.id || '',
      checkin_date: todayISO,
      meals_completed: [],
      water_ml: 0,
      workout_completed: false,
      cardio_completed: false,
      discipline_score: 0,
    };
  }, [effectiveCheckins, todayISO, effectiveProfile?.id]);

  const streakDays = useMemo(() => calculateStreak(effectiveCheckins), [effectiveCheckins]);

  const refreshCoachData = async () => {
    const [allStudents, lib] = await Promise.all([
      fetchAllStudentsForCoach(),
      fetchExerciseLibrary(),
    ]);
    setStudents(allStudents);
    setExerciseLibrary(lib);
  };

  const persistTodayCheckin = async (next: DailyCheckin) => {
    const totalMeals = effectiveDietPlan?.meals.length || 4;
    const waterGoal = effectiveDietPlan?.water_goal_ml || 4000;
    const score = computeDisciplineScore(next, totalMeals, waterGoal);
    const enriched: DailyCheckin = { ...next, discipline_score: score };

    if (isCoachAccount && previewAsStudent) {
      setStudents((prev) =>
        prev.map((st) => {
          if (st.profile.id !== enriched.student_id) return st;
          const exists = st.checkins.some((c) => c.checkin_date === enriched.checkin_date);
          const nextList = exists
            ? st.checkins.map((c) => (c.checkin_date === enriched.checkin_date ? enriched : c))
            : [enriched, ...st.checkins];
          return { ...st, checkins: nextList };
        })
      );
    } else {
      setCheckins((prev) => {
        const exists = prev.some((c) => c.checkin_date === enriched.checkin_date);
        return exists
          ? prev.map((c) => (c.checkin_date === enriched.checkin_date ? enriched : c))
          : [enriched, ...prev];
      });
    }

    try {
      await upsertDailyCheckin(enriched);
    } catch {
      notify('Não foi possível sincronizar o check-in agora.');
    }
  };

  const handleToggleMeal = async (mealId: string) => {
    if (!effectiveProfile) return;
    const exists = todayCheckin.meals_completed.includes(mealId);
    const nextMeals = exists
      ? todayCheckin.meals_completed.filter((id) => id !== mealId)
      : [...todayCheckin.meals_completed, mealId];
    await persistTodayCheckin({
      ...todayCheckin,
      student_id: effectiveProfile.id,
      meals_completed: nextMeals,
    });
    notify(exists ? 'Refeição desmarcada.' : 'Refeição registrada no Score Diário.');
  };

  const handleAddWater = async (deltaMl: number) => {
    if (!effectiveProfile) return;
    const nextWater = Math.max(0, todayCheckin.water_ml + deltaMl);
    await persistTodayCheckin({
      ...todayCheckin,
      student_id: effectiveProfile.id,
      water_ml: nextWater,
    });
  };

  const handleToggleCardio = async () => {
    if (!effectiveProfile) return;
    const nextVal = !todayCheckin.cardio_completed;
    await persistTodayCheckin({
      ...todayCheckin,
      student_id: effectiveProfile.id,
      cardio_completed: nextVal,
    });
    notify(nextVal ? 'Cardio concluído! +10 pts de disciplina.' : 'Cardio desmarcado.');
  };

  const handleFinishWorkout = async (payload: {
    sessionCode: string;
    sessionTitle: string;
    durationMinutes: number;
    totalVolumeKg: number;
    exercisesLog: ExerciseLogEntry[];
  }) => {
    if (!effectiveProfile) return;
    if (isCoachAccount && previewAsStudent) {
      await persistTodayCheckin({
        ...todayCheckin,
        student_id: effectiveProfile.id,
        workout_completed: true,
      });
      notify(`Pré-visualização: ${payload.sessionTitle} marcado como concluído.`);
      setStudentTab('home');
      return;
    }

    const saved = await insertWorkoutLog({
      student_id: effectiveProfile.id,
      session_code: payload.sessionCode,
      session_title: payload.sessionTitle,
      duration_minutes: payload.durationMinutes,
      total_volume_kg: payload.totalVolumeKg,
      exercises_log: payload.exercisesLog,
    });
    setLogs((prev) => [saved, ...prev]);
    await persistTodayCheckin({
      ...todayCheckin,
      student_id: effectiveProfile.id,
      workout_completed: true,
    });
    notify(`${payload.sessionTitle} registrado com sucesso!`);
    setStudentTab('home');
  };

  const handleAddMetric = async (metric: Omit<BodyMetric, 'id' | 'student_id'>) => {
    if (!effectiveProfile) return;
    const saved = await insertBodyMetric({ ...metric, student_id: effectiveProfile.id });
    if (isCoachAccount && previewAsStudent) {
      await refreshCoachData();
    } else {
      setMetrics((prev) => [...prev, saved]);
    }
    notify('Medidas registradas com sucesso.');
  };

  const handleCompleteOnboarding = async () => {
    setShowOnboarding(false);
    if (profile && !profile.onboarding_completed) {
      const updated = await updateProfile(profile.id, { onboarding_completed: true });
      setProfile(updated);
    }
  };

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    setProfile(null);
    setPreviewAsStudent(false);
    setStudentTab('home');
    setCoachTab('students');
  };

  const togglePreviewMode = (studentId?: string) => {
    if (studentId) setSelectedStudentId(studentId);
    setPreviewAsStudent((prev) => {
      const next = studentId ? true : !prev;
      if (next) setStudentTab('home');
      notify(next ? 'Visualizando interface como Aluno' : 'De volta ao Painel Coach Maycol');
      return next;
    });
  };

  if (booting) {
    return (
      <div className="min-h-dvh flex flex-col items-center justify-center gap-4">
        <MaycolCrestLogo size="lg" />
        <p className="text-xs text-[var(--text-muted)] tracking-widest uppercase">
          Carregando protocolo...
        </p>
      </div>
    );
  }

  if (!profile || !effectiveProfile) {
    return (
      <LoginScreen
        theme={theme}
        onThemeChange={handleThemeChange}
        onAuthSuccess={async () => {
          const { data } = await supabase.auth.getUser();
          if (data.user) await loadUserWorkspace(data.user.id);
        }}
      />
    );
  }

  const navItems = showCoachMode
    ? [
        { id: 'students', label: 'Atletas', icon: Users },
        { id: 'build-workout', label: 'Treinos', icon: Dumbbell },
        { id: 'build-diet', label: 'Dietas', icon: ClipboardEdit },
        { id: 'profile', label: 'Ajustes', icon: User },
      ]
    : [
        { id: 'home', label: 'Hoje', icon: Home },
        { id: 'workout', label: 'Treino', icon: Dumbbell },
        { id: 'diet', label: 'Dieta', icon: Utensils },
        { id: 'evolution', label: 'Evolução', icon: TrendingUp },
        { id: 'profile', label: 'Perfil', icon: User },
      ];

  const activeNav = showCoachMode ? coachTab : studentTab;
  const setActiveNav = (id: string) => {
    if (showCoachMode) setCoachTab(id as CoachTab);
    else setStudentTab(id as StudentTab);
  };

  return (
    <div className="min-h-dvh flex flex-col lg:flex-row">
      {/* Desktop Architectural Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:shrink-0 lg:sticky lg:top-0 lg:h-dvh border-r border-[var(--border-subtle)] bg-[var(--bg-surface)] px-5 py-6 justify-between">
        <div>
          <div className="flex items-center gap-3 pb-6 border-b border-[var(--border-subtle)]">
            <MaycolCrestLogo size="sm" showWordmark={false} />
            <div className="min-w-0">
              <p className="font-editorial text-xs font-semibold tracking-[0.16em] text-[var(--text-primary)] truncate">
                MAYCOL DUARTE
              </p>
              <p className="text-[10px] uppercase tracking-[0.22em] text-[var(--accent)] font-semibold">
                {showCoachMode ? 'Coach Studio' : isCoachAccount ? 'Visão do Aluno' : 'Team Member'}
              </p>
            </div>
          </div>

          {/* 1-Click Quick Switcher for Coach Maycol */}
          {isCoachAccount && (
            <button
              type="button"
              onClick={() => togglePreviewMode()}
              className="mt-5 w-full h-11 px-3.5 rounded-xl flex items-center justify-between gap-2 text-xs font-semibold transition-all cursor-pointer liquid-glass-lens text-[var(--accent-strong)] hover:brightness-110"
            >
              <span className="inline-flex items-center gap-2 truncate">
                {previewAsStudent ? (
                  <Shield className="w-4 h-4 shrink-0" strokeWidth={1.75} />
                ) : (
                  <Eye className="w-4 h-4 shrink-0" strokeWidth={1.75} />
                )}
                <span className="truncate">
                  {previewAsStudent ? 'Voltar ao Coach' : 'Ver como Aluno'}
                </span>
              </span>
              <ArrowLeftRight className="w-3.5 h-3.5 shrink-0 opacity-80" strokeWidth={1.75} />
            </button>
          )}

          <nav className="mt-5 space-y-1.5" aria-label="Navegação principal">
            {navItems.map((item) => {
              const active = activeNav === item.id;
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveNav(item.id)}
                  className="relative w-full h-11 px-3.5 rounded-xl flex items-center gap-3 text-sm font-medium transition-colors cursor-pointer"
                  style={{
                    color: active ? 'var(--accent-strong)' : 'var(--text-secondary)',
                  }}
                >
                  {active && (
                    <motion.span
                      layoutId="desktop-nav-lens"
                      transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                      className="absolute inset-0 rounded-xl liquid-glass-lens"
                    />
                  )}
                  <Icon className="relative z-10 w-4 h-4 shrink-0" strokeWidth={1.75} />
                  <span className="relative z-10">{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="space-y-4 pt-5 border-t border-[var(--border-subtle)]">
          <ThemeSwitcher theme={theme} onChange={handleThemeChange} compact />
          <div className="flex items-center justify-between gap-2">
            <div className="min-w-0">
              <p className="text-xs font-semibold text-[var(--text-primary)] truncate">
                {profile.full_name}
              </p>
              <p className="text-[11px] text-[var(--text-muted)] truncate">
                {isCoachAccount ? 'Head Coach' : 'Atleta Ativo'}
              </p>
            </div>
            <button
              type="button"
              onClick={handleSignOut}
              aria-label="Sair"
              className="w-9 h-9 rounded-xl flex items-center justify-center panel-subtle text-[var(--text-muted)] hover:text-[var(--status-danger)] cursor-pointer shrink-0"
            >
              <LogOut className="w-4 h-4" strokeWidth={1.75} />
            </button>
          </div>
        </div>
      </aside>

      {/* Mobile Liquid Glass Topbar */}
      <header className="lg:hidden sticky top-0 z-30 px-3.5 py-2.5 flex items-center justify-between gap-2 border-b border-[var(--border-subtle)] liquid-glass rounded-none">
        <div className="flex items-center gap-2 min-w-0">
          <MaycolCrestLogo size="sm" showWordmark={false} />
          <div className="min-w-0">
            <p className="font-editorial text-[11px] font-semibold tracking-[0.14em] text-[var(--text-primary)] leading-none truncate">
              MAYCOL DUARTE
            </p>
            <p className="text-[9px] uppercase tracking-[0.2em] text-[var(--accent)] mt-0.5 font-semibold truncate">
              {showCoachMode ? 'Coach Studio' : isCoachAccount ? 'Visão Aluno' : 'Team'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {isCoachAccount && (
            <button
              type="button"
              onClick={() => togglePreviewMode()}
              className="h-8 px-2.5 rounded-xl text-[10px] font-semibold inline-flex items-center gap-1.5 liquid-glass-lens text-[var(--accent-strong)] cursor-pointer whitespace-nowrap"
            >
              <ArrowLeftRight className="w-3 h-3" strokeWidth={2} />
              <span>{previewAsStudent ? 'Coach' : 'Aluno'}</span>
            </button>
          )}
          <ThemeSwitcher theme={theme} onChange={handleThemeChange} compact />
        </div>
      </header>

      {/* Main Content Canvas */}
      <main className="flex-1 min-w-0 px-4 py-6 sm:px-8 sm:py-8 pb-32 lg:pb-10">
        <div className="max-w-5xl mx-auto">
          {/* Coach Previewing Student Context Strip */}
          {isCoachAccount && previewAsStudent && previewedStudent && (
            <div className="relative mb-6 p-3.5 sm:px-5 rounded-2xl liquid-glass flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <Eye className="w-4 h-4 text-[var(--accent)] shrink-0" strokeWidth={1.75} />
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-[var(--text-primary)] truncate">
                    Modo Pré-visualização de Aluno
                  </p>
                  <p className="text-[11px] text-[var(--text-muted)] truncate">
                    Você está vendo exatamente o app de {previewedStudent.profile.full_name}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <BespokeSelect
                  value={previewedStudent.profile.id}
                  onChange={setSelectedStudentId}
                  className="w-44"
                  options={students.map((s) => ({
                    value: s.profile.id,
                    label: s.profile.full_name,
                  }))}
                />
                <button
                  type="button"
                  onClick={() => togglePreviewMode()}
                  className="h-11 px-4 rounded-xl text-xs font-semibold whitespace-nowrap cursor-pointer"
                  style={{
                    backgroundColor: 'var(--accent)',
                    color: 'var(--text-on-accent)',
                  }}
                >
                  Voltar ao Coach
                </button>
              </div>
            </div>
          )}

          <AnimatePresence mode="wait">
            <motion.div
              key={`${showCoachMode ? 'coach' : 'student'}-${activeNav}`}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            >
              {!showCoachMode && studentTab === 'home' && (
                <HomeDashboard
                  profile={effectiveProfile}
                  workoutPlan={effectiveWorkoutPlan}
                  dietPlan={effectiveDietPlan}
                  todayCheckin={todayCheckin}
                  streakDays={streakDays}
                  workoutLogs={effectiveLogs}
                  onStartWorkout={(code) => {
                    setActiveWorkoutCode(code);
                    setStudentTab('workout');
                  }}
                  onGoToTab={setStudentTab}
                  onToggleMeal={handleToggleMeal}
                  onToggleCardio={handleToggleCardio}
                  onAddWater={handleAddWater}
                />
              )}

              {!showCoachMode && studentTab === 'workout' && (
                <WorkoutView
                  workoutPlan={effectiveWorkoutPlan}
                  initialSessionCode={activeWorkoutCode}
                  todayCheckin={todayCheckin}
                  onFinishWorkout={handleFinishWorkout}
                  onToggleCardio={handleToggleCardio}
                />
              )}

              {!showCoachMode && studentTab === 'diet' && (
                <DietView
                  dietPlan={effectiveDietPlan}
                  todayCheckin={todayCheckin}
                  onToggleMeal={handleToggleMeal}
                  onAddWater={handleAddWater}
                />
              )}

              {!showCoachMode && studentTab === 'evolution' && (
                <EvolutionView
                  checkins={effectiveCheckins}
                  metrics={effectiveMetrics}
                  logs={effectiveLogs}
                  streakDays={streakDays}
                  onAddMetric={handleAddMetric}
                />
              )}

              {!showCoachMode && studentTab === 'profile' && (
                <ProfileView
                  profile={effectiveProfile}
                  theme={theme}
                  onThemeChange={handleThemeChange}
                  onUpdateProfile={async (patch) => {
                    const updated = await updateProfile(effectiveProfile.id, patch);
                    if (!isCoachAccount) setProfile(updated);
                    else await refreshCoachData();
                    notify('Perfil atualizado.');
                  }}
                  onReplayOnboarding={() => setShowOnboarding(true)}
                  onSignOut={handleSignOut}
                />
              )}

              {showCoachMode && coachTab === 'students' && (
                <CoachDashboard
                  students={students}
                  exerciseLibrary={exerciseLibrary}
                  onEditWorkout={(studentId) => {
                    setSelectedStudentId(studentId);
                    setCoachTab('build-workout');
                  }}
                  onEditDiet={(studentId) => {
                    setSelectedStudentId(studentId);
                    setCoachTab('build-diet');
                  }}
                  onPreviewStudent={(studentId) => togglePreviewMode(studentId)}
                  onAddExercise={async (item) => {
                    await addExerciseToLibrary(item);
                    await refreshCoachData();
                    notify('Exercício adicionado à biblioteca com vídeo embutido!');
                  }}
                />
              )}

              {showCoachMode && coachTab === 'build-workout' && (
                <WorkoutBuilder
                  students={students}
                  selectedStudentId={selectedStudentId}
                  onSelectStudent={setSelectedStudentId}
                  exerciseLibrary={exerciseLibrary}
                  onPublish={async (studentId, plan, existingId) => {
                    await coachPublishWorkoutPlan(studentId, profile.id, plan, existingId);
                    await refreshCoachData();
                    notify('Protocolo de treino publicado para o aluno!');
                  }}
                />
              )}

              {showCoachMode && coachTab === 'build-diet' && (
                <DietBuilder
                  students={students}
                  selectedStudentId={selectedStudentId}
                  onSelectStudent={setSelectedStudentId}
                  onPublish={async (studentId, plan, existingId) => {
                    await coachPublishDietPlan(studentId, profile.id, plan, existingId);
                    await refreshCoachData();
                    notify('Protocolo nutricional publicado para o aluno!');
                  }}
                />
              )}

              {showCoachMode && coachTab === 'profile' && (
                <ProfileView
                  profile={profile}
                  theme={theme}
                  onThemeChange={handleThemeChange}
                  onUpdateProfile={async (patch) => {
                    const updated = await updateProfile(profile.id, patch);
                    setProfile(updated);
                    notify('Perfil do Coach atualizado.');
                  }}
                  onReplayOnboarding={() => setShowOnboarding(true)}
                  onSignOut={handleSignOut}
                />
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </main>

      {/* TRUE APPLE LIQUID GLASS FLOATING BOTTOM DOCK (Mobile) */}
      <nav
        aria-label="Navegação mobile"
        className="lg:hidden fixed bottom-3.5 inset-x-3.5 z-30 rounded-[26px] p-1.5 liquid-glass"
        style={{ paddingBottom: 'max(0.375rem, env(safe-area-inset-bottom))' }}
      >
        <div
          className="relative grid gap-1"
          style={{ gridTemplateColumns: `repeat(${navItems.length}, minmax(0, 1fr))` }}
        >
          {navItems.map((item) => {
            const active = activeNav === item.id;
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveNav(item.id)}
                className="relative flex flex-col items-center justify-center min-h-[50px] py-1.5 px-1 rounded-[20px] transition-colors cursor-pointer"
                style={{
                  color: active ? 'var(--accent-strong)' : 'var(--text-secondary)',
                }}
              >
                {active && (
                  <motion.span
                    layoutId="mobile-liquid-glass-lens"
                    transition={{ type: 'spring', stiffness: 440, damping: 32 }}
                    className="absolute inset-0 rounded-[20px] liquid-glass-lens"
                  />
                )}
                <Icon
                  className="relative z-10 w-[18px] h-[18px]"
                  strokeWidth={active ? 2.1 : 1.7}
                />
                <span className="relative z-10 text-[10px] font-semibold mt-1 truncate max-w-full">
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Decoupled Onboarding Mascot Guide */}
      {showOnboarding && (
        <CoachMascotGuide
          studentName={effectiveProfile.full_name}
          theme={theme}
          onThemeChange={handleThemeChange}
          onComplete={handleCompleteOnboarding}
        />
      )}

      {/* Liquid Glass Floating Toast */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: -12, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.96 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            className="fixed top-5 right-5 z-50 liquid-glass rounded-2xl px-4 py-3 flex items-center gap-2.5 max-w-sm"
          >
            <CheckCircle2 className="w-4 h-4 text-[var(--accent-strong)] shrink-0" strokeWidth={2} />
            <span className="text-xs font-semibold text-[var(--text-primary)]">{toast}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
