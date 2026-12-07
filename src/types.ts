export type ThemeKey = 'bronze' | 'noir' | 'ivory';
export type UserRole = 'student' | 'coach';

export interface Profile {
  id: string;
  email: string;
  full_name: string;
  role: UserRole;
  goal: string;
  city: string;
  whatsapp: string;
  theme_preference: ThemeKey;
  onboarding_completed: boolean;
  avatar_url?: string | null;
  created_at?: string;
}

export interface ExerciseLibraryItem {
  id: string;
  name: string;
  muscle_group: string;
  video_url: string;
  default_rest_seconds: number;
  is_compound: boolean;
  default_notes: string;
}

export interface WorkoutExercise {
  id: string;
  name: string;
  sets: number;
  reps: string;
  restSeconds: number;
  technique?: string;
  notes?: string;
  videoUrl: string;
}

export interface WorkoutSession {
  code: string; // 'A' | 'B' | 'C' | 'D' | 'E'
  title: string;
  subtitle: string;
  focus: string;
  exercises: WorkoutExercise[];
}

export interface WorkoutPlan {
  id: string;
  student_id: string;
  coach_id?: string | null;
  title: string;
  cardio_prescription: string;
  rest_rules: string;
  sessions: WorkoutSession[];
  is_active: boolean;
  updated_at?: string;
}

export interface DietItem {
  food: string;
  detail: string;
  substitutions: string[];
}

export interface DietMeal {
  id: string;
  title: string;
  time: string;
  subtitle: string;
  items: DietItem[];
}

export interface DietPlan {
  id: string;
  student_id: string;
  coach_id?: string | null;
  title: string;
  water_goal_ml: number;
  hunger_option: string;
  observations: string[];
  meals: DietMeal[];
  is_active: boolean;
  updated_at?: string;
}

export interface SetPerformance {
  setNumber: number;
  weightKg: number;
  repsDone: number;
  completed: boolean;
}

export interface ExerciseLogEntry {
  exerciseId: string;
  exerciseName: string;
  sets: SetPerformance[];
}

export interface WorkoutLog {
  id: string;
  student_id: string;
  session_code: string;
  session_title: string;
  duration_minutes: number;
  total_volume_kg: number;
  exercises_log: ExerciseLogEntry[];
  completed_at: string;
}

export interface DailyCheckin {
  id?: string;
  student_id: string;
  checkin_date: string; // YYYY-MM-DD
  meals_completed: string[];
  water_ml: number;
  workout_completed: boolean;
  cardio_completed: boolean;
  discipline_score: number;
}

export interface BodyMetric {
  id: string;
  student_id: string;
  recorded_at: string; // YYYY-MM-DD
  weight_kg: number;
  body_fat_pct?: number | null;
  waist_cm?: number | null;
  hip_cm?: number | null;
  arm_cm?: number | null;
  thigh_cm?: number | null;
  notes?: string;
}

export interface StudentOverview {
  profile: Profile;
  workoutPlan: WorkoutPlan | null;
  dietPlan: DietPlan | null;
  checkins: DailyCheckin[];
  metrics: BodyMetric[];
  logs: WorkoutLog[];
  weeklyAdherence: number;
  streakDays: number;
}
