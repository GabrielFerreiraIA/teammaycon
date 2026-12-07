import React, { useState } from 'react';
import { ArrowRight, Check, Sparkles, X } from 'lucide-react';
import type { ThemeKey } from '../../types';
import { CoachMascotIllustration } from '../brand/CoachMascotIllustration';
import { ThemeSwitcher } from '../ui/BespokePrimitives';

interface CoachMascotGuideProps {
  studentName: string;
  theme: ThemeKey;
  onThemeChange: (t: ThemeKey) => void;
  onComplete: () => void;
}

const STEPS: {
  mood: 'welcome' | 'coaching' | 'celebrate';
  tag: string;
  title: string;
  message: string;
  tip: string;
}[] = [
  {
    mood: 'welcome',
    tag: 'Boas-vindas ao Team',
    title: 'Fala, atleta! Eu sou o Coach Maycol.',
    message:
      'Montei este app para você ter seu treino, dieta e evolução na palma da mão — sem PDF perdido no WhatsApp. Em menos de 1 minuto eu te mostro onde fica tudo.',
    tip: 'Dica: a tela Hoje sempre destaca sua próxima missão do dia.',
  },
  {
    mood: 'coaching',
    tag: 'Treino & Execução',
    title: 'Vídeos, cargas e descanso automático',
    message:
      'Na aba Treino você vê sua divisão ABCD completa. Não lembra como faz um exercício como Agachamento Sumô ou Rosca Scott? Toque no vídeo para ver a execução e marque suas cargas em cada série.',
    tip: 'O cronômetro de descanso (1min ou 2min) dispara automaticamente quando você fecha uma série.',
  },
  {
    mood: 'coaching',
    tag: 'Dieta & Hidratação',
    title: 'Refeições com substituições inteligentes',
    message:
      'Na aba Dieta você dá check em cada refeição, consulta todas as substituições liberadas e acompanha sua meta diária de água (4 litros) com toques rápidos.',
    tip: 'Pesar os alimentos depois de prontos e bater a proteína é o segredo da saciedade.',
  },
  {
    mood: 'celebrate',
    tag: 'Constância & Evolução',
    title: 'Mantenha sua Ofensiva viva todo dia',
    message:
      'Cada treino concluído, refeição marcada e litro de água eleva seu Score Diário de Disciplina. Eu acompanho sua constância e suas medidas direto do meu painel para ajustar seu protocolo.',
    tip: 'Quanto maior sua ofensiva, maior sua patente no Maycol Duarte Team.',
  },
  {
    mood: 'welcome',
    tag: 'Seu Estilo Visual',
    title: 'Escolha o acabamento do seu app',
    message:
      'Você pode alternar a qualquer momento entre Bronze Imperial, Monochrome Noir (preto e branco do brasão) ou Atelier Marfim.',
    tip: 'Teste abaixo e clique em Começar Protocolo quando estiver pronto.',
  },
];

export const CoachMascotGuide: React.FC<CoachMascotGuideProps> = ({
  studentName,
  theme,
  onThemeChange,
  onComplete,
}) => {
  const [stepIdx, setStepIdx] = useState(0);
  const step = STEPS[stepIdx];
  const isLast = stepIdx === STEPS.length - 1;
  const firstName = studentName.split(' ')[0] || 'Atleta';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md">
      <div className="w-full max-w-xl panel rounded-[28px] p-6 sm:p-8 relative overflow-hidden">
        {/* Top bar */}
        <div className="flex items-center justify-between gap-3 mb-6">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[var(--accent-soft)] border border-[var(--accent-border)] text-[var(--accent)] text-[11px] font-semibold">
            <Sparkles className="w-3.5 h-3.5" />
            <span>
              Guia do Coach · {stepIdx + 1}/{STEPS.length}
            </span>
          </div>
          <button
            type="button"
            onClick={onComplete}
            className="text-xs font-medium text-[var(--text-muted)] hover:text-[var(--text-primary)] inline-flex items-center gap-1 cursor-pointer"
          >
            <span>Pular tour</span>
            <X className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Mascot + Speech Bubble Layout (Duolingo-inspired luxury craft) */}
        <div className="flex flex-col sm:flex-row items-center sm:items-start gap-5">
          <div className="flex flex-col items-center shrink-0">
            <CoachMascotIllustration mood={step.mood} size={104} />
            <span className="mt-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-[var(--accent)]">
              Mini-Maycol
            </span>
          </div>

          {/* Speech Bubble */}
          <div className="relative flex-1 panel-subtle rounded-2xl p-5 border border-[var(--accent-border)]">
            {/* Pointer arrow on desktop */}
            <div
              className="hidden sm:block absolute -left-2 top-8 w-4 h-4 rotate-45 bg-[var(--bg-surface-2)] border-l border-b border-[var(--accent-border)]"
              aria-hidden="true"
            />
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[var(--accent)]">
              {step.tag}
            </p>
            <h2 className="mt-1 font-editorial text-lg sm:text-xl font-semibold text-[var(--text-primary)]">
              {stepIdx === 0 ? `Fala, ${firstName}! Eu sou o Coach Maycol.` : step.title}
            </h2>
            <p className="mt-2.5 text-sm text-[var(--text-secondary)] leading-relaxed">
              {step.message}
            </p>

            {isLast ? (
              <div className="mt-4 pt-4 border-t border-[var(--border-subtle)] flex flex-col gap-2">
                <span className="text-xs font-medium text-[var(--text-muted)]">
                  Escolha sua paleta preferida:
                </span>
                <ThemeSwitcher theme={theme} onChange={onThemeChange} />
              </div>
            ) : (
              <div className="mt-4 px-3.5 py-2.5 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-xs text-[var(--text-secondary)]">
                {step.tip}
              </div>
            )}
          </div>
        </div>

        {/* Footer controls */}
        <div className="mt-7 flex items-center justify-between gap-4">
          {/* Progress dots */}
          <div className="flex items-center gap-1.5">
            {STEPS.map((_, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => setStepIdx(idx)}
                aria-label={`Ir para passo ${idx + 1}`}
                className="h-1.5 rounded-full transition-all cursor-pointer"
                style={{
                  width: idx === stepIdx ? 24 : 8,
                  backgroundColor: idx === stepIdx ? 'var(--accent)' : 'var(--border-strong)',
                }}
              />
            ))}
          </div>

          <div className="flex items-center gap-2.5">
            {stepIdx > 0 && (
              <button
                type="button"
                onClick={() => setStepIdx((s) => s - 1)}
                className="h-10 px-4 rounded-xl text-xs font-semibold text-[var(--text-secondary)] hover:text-[var(--text-primary)] panel-subtle cursor-pointer"
              >
                Voltar
              </button>
            )}
            <button
              type="button"
              onClick={() => (isLast ? onComplete() : setStepIdx((s) => s + 1))}
              className="h-10 px-5 rounded-xl text-xs font-semibold inline-flex items-center gap-2 transition-transform active:scale-[0.98] cursor-pointer"
              style={{
                backgroundColor: 'var(--accent)',
                color: 'var(--text-on-accent)',
              }}
            >
              <span>{isLast ? 'Começar Protocolo' : 'Próximo'}</span>
              {isLast ? <Check className="w-4 h-4" /> : <ArrowRight className="w-4 h-4" />}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
