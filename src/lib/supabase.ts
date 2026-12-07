import { createClient } from '@supabase/supabase-js';
import type {
  BodyMetric,
  DailyCheckin,
  DietPlan,
  ExerciseLibraryItem,
  Profile,
  StudentOverview,
  WorkoutLog,
  WorkoutPlan,
} from '../types';

const supabaseUrl =
  (import.meta.env.VITE_SUPABASE_URL as string) ||
  'https://ituxsjvkqjgjahysgexq.supabase.co';
const supabaseAnonKey =
  (import.meta.env.VITE_SUPABASE_ANON_KEY as string) ||
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Iml0dXhzanZrcWpnamFoeXNnZXhxIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTY2NDAyODksImV4cCI6MjExMjIxNjI4OX0.nJ7KUdrcFQliXnv58AJR3G6nsyyM6ZhALNMBxXzQfoQ';

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
  },
});

export function getTodayISO(): string {
  const now = new Date();
  const offset = now.getTimezoneOffset();
  const local = new Date(now.getTime() - offset * 60 * 1000);
  return local.toISOString().slice(0, 10);
}

export function computeDisciplineScore(
  checkin: Pick<DailyCheckin, 'meals_completed' | 'water_ml' | 'workout_completed' | 'cardio_completed'>,
  totalMeals: number,
  waterGoalMl: number
): number {
  const workoutPts = checkin.workout_completed ? 35 : 0;
  const mealRatio = totalMeals > 0 ? Math.min(1, checkin.meals_completed.length / totalMeals) : 0;
  const dietPts = Math.round(mealRatio * 35);
  const waterRatio = waterGoalMl > 0 ? Math.min(1, checkin.water_ml / waterGoalMl) : 0;
  const waterPts = Math.round(waterRatio * 20);
  const cardioPts = checkin.cardio_completed ? 10 : 0;
  return Math.min(100, workoutPts + dietPts + waterPts + cardioPts);
}

export function calculateStreak(checkins: DailyCheckin[]): number {
  if (!checkins.length) return 0;
  const byDate = new Map<string, DailyCheckin>();
  for (const c of checkins) byDate.set(c.checkin_date, c);

  let streak = 0;
  const cursor = new Date();
  for (let i = 0; i < 60; i++) {
    const offset = cursor.getTimezoneOffset();
    const local = new Date(cursor.getTime() - offset * 60 * 1000);
    const iso = local.toISOString().slice(0, 10);
    const entry = byDate.get(iso);
    if (entry && entry.discipline_score >= 60) {
      streak++;
    } else if (i > 0) {
      break;
    }
    cursor.setDate(cursor.getDate() - 1);
  }
  return streak;
}

export function getRankInfo(streakDays: number, completedWorkouts: number) {
  const points = streakDays * 15 + completedWorkouts * 25;
  const ranks = [
    { id: 1, name: 'Iniciado', minPoints: 0, subtitle: 'Primeiros passos na disciplina' },
    { id: 2, name: 'Consistente', minPoints: 80, subtitle: 'Rotina blindada sem desculpas' },
    { id: 3, name: 'Forja de Ferro', minPoints: 200, subtitle: 'Execução e carga em progressão' },
    { id: 4, name: 'Elite Estadual', minPoints: 400, subtitle: 'Mentalidade de palco e constância' },
    { id: 5, name: 'Campeão do Team', minPoints: 700, subtitle: 'Patamar máximo Maycol Duarte Team' },
  ];

  let current = ranks[0];
  let next = ranks[1];
  for (let i = 0; i < ranks.length; i++) {
    if (points >= ranks[i].minPoints) {
      current = ranks[i];
      next = ranks[i + 1] || ranks[i];
    }
  }
  const span = Math.max(1, next.minPoints - current.minPoints);
  const progress = current.id === next.id ? 100 : Math.min(100, Math.round(((points - current.minPoints) / span) * 100));
  return { current, next, points, progress };
}

export async function fetchProfile(userId: string): Promise<Profile | null> {
  const { data, error } = await supabase.from('profiles').select('*').eq('id', userId).single();
  if (error) return null;
  return data as Profile;
}

export async function updateProfile(userId: string, patch: Partial<Profile>) {
  const { data, error } = await supabase
    .from('profiles')
    .update({ ...patch, updated_at: new Date().toISOString() })
    .eq('id', userId)
    .select()
    .single();
  if (error) throw error;
  return data as Profile;
}

export async function fetchStudentBundle(studentId: string) {
  const [workoutRes, dietRes, checkinsRes, metricsRes, logsRes] = await Promise.all([
    supabase
      .from('workout_plans')
      .select('*')
      .eq('student_id', studentId)
      .eq('is_active', true)
      .order('updated_at', { ascending: false })
      .limit(1)
      .maybeSingle(),
    supabase
      .from('diet_plans')
      .select('*')
      .eq('student_id', studentId)
      .eq('is_active', true)
      .order('updated_at', { ascending: false })
      .limit(1)
      .maybeSingle(),
    supabase
      .from('daily_checkins')
      .select('*')
      .eq('student_id', studentId)
      .order('checkin_date', { ascending: false })
      .limit(35),
    supabase
      .from('body_metrics')
      .select('*')
      .eq('student_id', studentId)
      .order('recorded_at', { ascending: true })
      .limit(30),
    supabase
      .from('workout_logs')
      .select('*')
      .eq('student_id', studentId)
      .order('completed_at', { ascending: false })
      .limit(30),
  ]);

  return {
    workoutPlan: (workoutRes.data as WorkoutPlan) || null,
    dietPlan: (dietRes.data as DietPlan) || null,
    checkins: (checkinsRes.data as DailyCheckin[]) || [],
    metrics: (metricsRes.data as BodyMetric[]) || [],
    logs: (logsRes.data as WorkoutLog[]) || [],
  };
}

export async function upsertDailyCheckin(checkin: DailyCheckin): Promise<DailyCheckin> {
  const { data, error } = await supabase
    .from('daily_checkins')
    .upsert(
      {
        student_id: checkin.student_id,
        checkin_date: checkin.checkin_date,
        meals_completed: checkin.meals_completed,
        water_ml: checkin.water_ml,
        workout_completed: checkin.workout_completed,
        cardio_completed: checkin.cardio_completed,
        discipline_score: checkin.discipline_score,
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'student_id,checkin_date' }
    )
    .select()
    .single();
  if (error) throw error;
  return data as DailyCheckin;
}

export async function insertWorkoutLog(log: Omit<WorkoutLog, 'id' | 'completed_at'>): Promise<WorkoutLog> {
  const { data, error } = await supabase.from('workout_logs').insert(log).select().single();
  if (error) throw error;
  return data as WorkoutLog;
}

export async function insertBodyMetric(metric: Omit<BodyMetric, 'id'>): Promise<BodyMetric> {
  const { data, error } = await supabase.from('body_metrics').insert(metric).select().single();
  if (error) throw error;
  return data as BodyMetric;
}

export async function fetchExerciseLibrary(): Promise<ExerciseLibraryItem[]> {
  const { data, error } = await supabase
    .from('exercise_library')
    .select('*')
    .order('muscle_group', { ascending: true })
    .order('name', { ascending: true });
  if (error) return [];
  return (data as ExerciseLibraryItem[]) || [];
}

export async function addExerciseToLibrary(item: Omit<ExerciseLibraryItem, 'id'>): Promise<ExerciseLibraryItem> {
  const { data, error } = await supabase
    .from('exercise_library')
    .upsert(item, { onConflict: 'name' })
    .select()
    .single();
  if (error) throw error;
  return data as ExerciseLibraryItem;
}

export async function fetchAllStudentsForCoach(): Promise<StudentOverview[]> {
  const { data: profiles, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('role', 'student')
    .order('full_name', { ascending: true });

  if (error || !profiles) return [];

  const overviews = await Promise.all(
    (profiles as Profile[]).map(async (profile) => {
      const bundle = await fetchStudentBundle(profile.id);
      const last7 = bundle.checkins.slice(0, 7);
      const weeklyAdherence = last7.length
        ? Math.round(last7.reduce((acc, c) => acc + c.discipline_score, 0) / last7.length)
        : 0;
      const streakDays = calculateStreak(bundle.checkins);
      return {
        profile,
        ...bundle,
        weeklyAdherence,
        streakDays,
      };
    })
  );

  return overviews;
}

export async function coachPublishWorkoutPlan(
  studentId: string,
  coachId: string,
  plan: Pick<WorkoutPlan, 'title' | 'cardio_prescription' | 'rest_rules' | 'sessions'>,
  existingId?: string
): Promise<WorkoutPlan> {
  if (existingId) {
    const { data, error } = await supabase
      .from('workout_plans')
      .update({
        ...plan,
        coach_id: coachId,
        updated_at: new Date().toISOString(),
      })
      .eq('id', existingId)
      .select()
      .single();
    if (error) throw error;
    return data as WorkoutPlan;
  }

  const { data, error } = await supabase
    .from('workout_plans')
    .insert({
      student_id: studentId,
      coach_id: coachId,
      ...plan,
      is_active: true,
    })
    .select()
    .single();
  if (error) throw error;
  return data as WorkoutPlan;
}

export async function coachPublishDietPlan(
  studentId: string,
  coachId: string,
  plan: Pick<DietPlan, 'title' | 'water_goal_ml' | 'hunger_option' | 'observations' | 'meals'>,
  existingId?: string
): Promise<DietPlan> {
  if (existingId) {
    const { data, error } = await supabase
      .from('diet_plans')
      .update({
        ...plan,
        coach_id: coachId,
        updated_at: new Date().toISOString(),
      })
      .eq('id', existingId)
      .select()
      .single();
    if (error) throw error;
    return data as DietPlan;
  }

  const { data, error } = await supabase
    .from('diet_plans')
    .insert({
      student_id: studentId,
      coach_id: coachId,
      ...plan,
      is_active: true,
    })
    .select()
    .single();
  if (error) throw error;
  return data as DietPlan;
}
