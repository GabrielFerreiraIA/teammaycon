-- ============================================================
-- MAYCOL DUARTE TEAM — Schema Completo + RLS (Supabase)
-- ============================================================

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 1. Profiles (Alunos & Coach)
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL,
  full_name TEXT NOT NULL DEFAULT 'Atleta do Team',
  role TEXT NOT NULL DEFAULT 'student' CHECK (role IN ('student', 'coach')),
  goal TEXT DEFAULT 'Hipertrofia & Definição',
  city TEXT DEFAULT 'Dourados, MS',
  whatsapp TEXT DEFAULT '',
  theme_preference TEXT NOT NULL DEFAULT 'bronze' CHECK (theme_preference IN ('bronze', 'noir', 'ivory')),
  onboarding_completed BOOLEAN NOT NULL DEFAULT FALSE,
  avatar_url TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Helper: verifica se o usuário autenticado é coach
CREATE OR REPLACE FUNCTION public.is_coach()
RETURNS BOOLEAN
LANGUAGE sql
SECURITY DEFINER
STABLE
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = auth.uid() AND role = 'coach'
  );
$$;

-- Trigger para criar profile automaticamente no signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  INSERT INTO public.profiles (id, email, full_name, role)
  VALUES (
    NEW.id,
    COALESCE(NEW.email, ''),
    COALESCE(NEW.raw_user_meta_data->>'full_name', split_part(COALESCE(NEW.email, 'Atleta'), '@', 1)),
    COALESCE(NEW.raw_user_meta_data->>'role', 'student')
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- 2. Biblioteca de Exercícios & Vídeos
CREATE TABLE IF NOT EXISTS public.exercise_library (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL UNIQUE,
  muscle_group TEXT NOT NULL,
  video_url TEXT NOT NULL,
  default_rest_seconds INTEGER NOT NULL DEFAULT 90,
  is_compound BOOLEAN NOT NULL DEFAULT FALSE,
  default_notes TEXT DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. Planos de Treino (Protocolos ABCD / ABCDE)
CREATE TABLE IF NOT EXISTS public.workout_plans (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  coach_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  title TEXT NOT NULL DEFAULT 'Protocolo ABCD — Alta Performance',
  cardio_prescription TEXT NOT NULL DEFAULT '1h de caminhada rápida ou 45min de escada (pós-treino ou separado)',
  rest_rules TEXT NOT NULL DEFAULT '2min para multiarticulares · 1min para monoarticulares',
  sessions JSONB NOT NULL DEFAULT '[]'::jsonb,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_workout_plans_student ON public.workout_plans(student_id);

-- 4. Planos de Dieta
CREATE TABLE IF NOT EXISTS public.diet_plans (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  coach_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  title TEXT NOT NULL DEFAULT 'Protocolo Nutricional Individual',
  water_goal_ml INTEGER NOT NULL DEFAULT 4000,
  hunger_option TEXT NOT NULL DEFAULT '100g de melancia ou morango',
  observations JSONB NOT NULL DEFAULT '[]'::jsonb,
  meals JSONB NOT NULL DEFAULT '[]'::jsonb,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_diet_plans_student ON public.diet_plans(student_id);

-- 5. Registros de Treinos Concluídos (Cargas, Reps & Duração)
CREATE TABLE IF NOT EXISTS public.workout_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  session_code TEXT NOT NULL,
  session_title TEXT NOT NULL,
  duration_minutes INTEGER NOT NULL DEFAULT 45,
  total_volume_kg NUMERIC(10, 1) NOT NULL DEFAULT 0,
  exercises_log JSONB NOT NULL DEFAULT '[]'::jsonb,
  completed_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_workout_logs_student_date ON public.workout_logs(student_id, completed_at DESC);

-- 6. Check-in Diário (Constância de Dieta, Água, Treino & Cardio)
CREATE TABLE IF NOT EXISTS public.daily_checkins (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  checkin_date DATE NOT NULL DEFAULT CURRENT_DATE,
  meals_completed JSONB NOT NULL DEFAULT '[]'::jsonb,
  water_ml INTEGER NOT NULL DEFAULT 0,
  workout_completed BOOLEAN NOT NULL DEFAULT FALSE,
  cardio_completed BOOLEAN NOT NULL DEFAULT FALSE,
  discipline_score INTEGER NOT NULL DEFAULT 0 CHECK (discipline_score >= 0 AND discipline_score <= 100),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (student_id, checkin_date)
);

CREATE INDEX IF NOT EXISTS idx_daily_checkins_student_date ON public.daily_checkins(student_id, checkin_date DESC);

-- 7. Evolução Corporal (Peso & Medidas)
CREATE TABLE IF NOT EXISTS public.body_metrics (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  recorded_at DATE NOT NULL DEFAULT CURRENT_DATE,
  weight_kg NUMERIC(5, 2) NOT NULL,
  body_fat_pct NUMERIC(4, 1),
  waist_cm NUMERIC(5, 1),
  hip_cm NUMERIC(5, 1),
  arm_cm NUMERIC(5, 1),
  thigh_cm NUMERIC(5, 1),
  notes TEXT DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_body_metrics_student_date ON public.body_metrics(student_id, recorded_at DESC);

-- ============================================================
-- ROW LEVEL SECURITY (RLS)
-- ============================================================

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.exercise_library ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.workout_plans ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.diet_plans ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.workout_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.daily_checkins ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.body_metrics ENABLE ROW LEVEL SECURITY;

-- Profiles
DROP POLICY IF EXISTS "profiles_select" ON public.profiles;
CREATE POLICY "profiles_select" ON public.profiles
  FOR SELECT USING (id = auth.uid() OR public.is_coach());

DROP POLICY IF EXISTS "profiles_update" ON public.profiles;
CREATE POLICY "profiles_update" ON public.profiles
  FOR UPDATE USING (id = auth.uid() OR public.is_coach());

DROP POLICY IF EXISTS "profiles_insert" ON public.profiles;
CREATE POLICY "profiles_insert" ON public.profiles
  FOR INSERT WITH CHECK (id = auth.uid() OR public.is_coach());

-- Exercise Library (todos autenticados leem; coach edita)
DROP POLICY IF EXISTS "exercise_library_select" ON public.exercise_library;
CREATE POLICY "exercise_library_select" ON public.exercise_library
  FOR SELECT USING (auth.role() = 'authenticated');

DROP POLICY IF EXISTS "exercise_library_coach_all" ON public.exercise_library;
CREATE POLICY "exercise_library_coach_all" ON public.exercise_library
  FOR ALL USING (public.is_coach());

-- Workout Plans
DROP POLICY IF EXISTS "workout_plans_select" ON public.workout_plans;
CREATE POLICY "workout_plans_select" ON public.workout_plans
  FOR SELECT USING (student_id = auth.uid() OR public.is_coach());

DROP POLICY IF EXISTS "workout_plans_coach_write" ON public.workout_plans;
CREATE POLICY "workout_plans_coach_write" ON public.workout_plans
  FOR ALL USING (public.is_coach());

-- Diet Plans
DROP POLICY IF EXISTS "diet_plans_select" ON public.diet_plans;
CREATE POLICY "diet_plans_select" ON public.diet_plans
  FOR SELECT USING (student_id = auth.uid() OR public.is_coach());

DROP POLICY IF EXISTS "diet_plans_coach_write" ON public.diet_plans;
CREATE POLICY "diet_plans_coach_write" ON public.diet_plans
  FOR ALL USING (public.is_coach());

-- Workout Logs
DROP POLICY IF EXISTS "workout_logs_select" ON public.workout_logs;
CREATE POLICY "workout_logs_select" ON public.workout_logs
  FOR SELECT USING (student_id = auth.uid() OR public.is_coach());

DROP POLICY IF EXISTS "workout_logs_insert" ON public.workout_logs;
CREATE POLICY "workout_logs_insert" ON public.workout_logs
  FOR INSERT WITH CHECK (student_id = auth.uid());

-- Daily Checkins
DROP POLICY IF EXISTS "daily_checkins_select" ON public.daily_checkins;
CREATE POLICY "daily_checkins_select" ON public.daily_checkins
  FOR SELECT USING (student_id = auth.uid() OR public.is_coach());

DROP POLICY IF EXISTS "daily_checkins_upsert" ON public.daily_checkins;
CREATE POLICY "daily_checkins_upsert" ON public.daily_checkins
  FOR ALL USING (student_id = auth.uid() OR public.is_coach());

-- Body Metrics
DROP POLICY IF EXISTS "body_metrics_select" ON public.body_metrics;
CREATE POLICY "body_metrics_select" ON public.body_metrics
  FOR SELECT USING (student_id = auth.uid() OR public.is_coach());

DROP POLICY IF EXISTS "body_metrics_write" ON public.body_metrics;
CREATE POLICY "body_metrics_write" ON public.body_metrics
  FOR ALL USING (student_id = auth.uid() OR public.is_coach());

-- ============================================================
-- SEED INICIAL: Biblioteca de Exercícios (Vídeos Preservados)
-- ============================================================

INSERT INTO public.exercise_library (name, muscle_group, video_url, default_rest_seconds, is_compound, default_notes)
VALUES
  ('Aquecimento / Mobilidade Superiores', 'Mobilidade', 'https://www.youtube.com/embed/M8goKw7_-tU', 60, FALSE, 'Ativação articular pré-treino'),
  ('Aquecimento / Mobilidade Inferiores', 'Mobilidade', 'https://www.youtube.com/embed/sBJK1MU1JGg', 60, FALSE, 'Mobilidade de quadril e tornozelo'),
  ('Agachamento Sumô com Halteres', 'Posterior & Glúteo', 'https://www.youtube.com/embed/Rg25JFpGLGg', 120, TRUE, 'Em cima do step para aumentar amplitude'),
  ('Búlgaro com Halteres', 'Posterior & Glúteo', 'https://www.youtube.com/embed/oM4dQnw2r44', 120, TRUE, 'Tronco levemente inclinado para foco em glúteo'),
  ('Stiff', 'Posterior & Glúteo', 'https://www.youtube.com/embed/tEksXMG96lA', 90, TRUE, 'Coluna neutra e alongamento máximo de posterior'),
  ('Mesa Flexora', 'Posterior & Glúteo', 'https://www.youtube.com/embed/0puAmlxM_i8', 60, FALSE, 'Controle excêntrico de 2 segundos'),
  ('Elevação Pélvica Máquina', 'Posterior & Glúteo', 'https://www.youtube.com/embed/tngY5FrF5MQ', 120, TRUE, 'Pico de contração de 1s no topo'),
  ('Cadeira Abdutora', 'Posterior & Glúteo', 'https://www.youtube.com/embed/Rg25JFpGLGg', 60, FALSE, 'Drop set: 10 reps tronco reto + 10 reps tronco inclinado'),
  ('Cadeira Extensora', 'Quadríceps', 'https://www.youtube.com/embed/I_s_nJzuIt0', 60, FALSE, 'Extensão completa com controle na descida'),
  ('Agachamento Hack (Rack)', 'Quadríceps', 'https://www.youtube.com/embed/rRts63f3lpg', 120, TRUE, 'Amplitude máxima mantendo lombar apoiada'),
  ('Leg Press 45°', 'Quadríceps', 'https://www.youtube.com/embed/dqqu74zI9RE', 120, TRUE, 'Não travar joelhos no topo'),
  ('Cadeira Flexora', 'Posterior & Glúteo', 'https://www.youtube.com/embed/oM4dQnw2r44', 60, FALSE, 'Quadril fixo no banco durante toda a série'),
  ('Glúteo Coice no Cabo', 'Posterior & Glúteo', 'https://www.youtube.com/embed/gYsf4QlZTT8', 60, FALSE, 'Evitar hiperextensão lombar'),
  ('Panturrilha em Pé Máquina', 'Panturrilha', 'https://www.youtube.com/embed/SsNlVHY15Xs', 60, FALSE, 'Pausa de 1s em alongamento e no pico'),
  ('Supino com Halteres', 'Peito', 'https://www.youtube.com/embed/XwT-yKjAcvI', 120, TRUE, 'Escápulas retraídas e amplitude controlada'),
  ('Peck Deck (Crucifixo Máquina)', 'Peito', 'https://www.youtube.com/embed/XwT-yKjAcvI', 60, FALSE, 'Foco na adução máxima do peitoral'),
  ('Desenvolvimento com Halteres', 'Ombro', 'https://www.youtube.com/embed/W9YyGiSkmQI', 90, TRUE, 'Controle total na fase excêntrica'),
  ('Elevação Lateral com Halteres', 'Ombro', 'https://www.youtube.com/embed/XwT-yKjAcvI', 60, FALSE, 'Cotovelos levemente flexionados no plano escapular'),
  ('Posterior de Ombro Máquina', 'Ombro', 'https://www.youtube.com/embed/2rXo5RgfUwk', 60, FALSE, 'Evitar encolher trapézio'),
  ('Puxada Aberta Frente Pronada', 'Costas', 'https://www.youtube.com/embed/2rXo5RgfUwk', 120, TRUE, 'Puxar com cotovelos em direção ao quadril'),
  ('Puxada Triângulo', 'Costas', 'https://www.youtube.com/embed/2rXo5RgfUwk', 90, TRUE, 'Peito aberto e contração dorsal no final'),
  ('Remada Curvada com Barra', 'Costas', 'https://www.youtube.com/embed/KuQ1dIEfDIk', 120, TRUE, 'Tronco estável a 45°'),
  ('Remada Baixa', 'Costas', 'https://www.youtube.com/embed/KuQ1dIEfDIk', 90, TRUE, 'Alongar dorsais sem perder postura lombar'),
  ('Rosca Scott Máquina', 'Braços', 'https://www.youtube.com/embed/W9YyGiSkmQI', 60, FALSE, 'Sem impulso de tronco; foco total no bíceps'),
  ('Rosca Alternada', 'Braços', 'https://www.youtube.com/embed/W9YyGiSkmQI', 60, FALSE, 'Supinação completa do punho na subida'),
  ('Tríceps Francês Unilateral', 'Braços', 'https://www.youtube.com/embed/M8goKw7_-tU', 60, FALSE, 'Alongamento máximo da cabeça longa'),
  ('Tríceps Corda', 'Braços', 'https://www.youtube.com/embed/M8goKw7_-tU', 60, FALSE, 'Abrir a corda no final da extensão'),
  ('Abdômen Infra (Elevação de Pernas)', 'Abdômen', 'https://www.youtube.com/embed/dL8YAQLmKDY', 60, FALSE, 'Executar até a falha técnica')
ON CONFLICT (name) DO NOTHING;
