import React, { useState } from 'react';

interface CoachMascotProps {
  mood?: 'welcome' | 'coaching' | 'celebrate';
  size?: number;
  className?: string;
}

/**
 * Mini-Maycol: Exibe o avatar ilustrado oficial do Coach Maycol (/assets/mascot-maycol.jpg)
 * com iluminação especular de estúdio para o guia de Onboarding e cards do Coach.
 */
export const CoachMascotIllustration: React.FC<CoachMascotProps> = ({
  size = 104,
  className = '',
}) => {
  const [imgError, setImgError] = useState(false);

  return (
    <div
      style={{
        width: size,
        height: size,
        border: '1px solid var(--accent-border)',
        boxShadow: 'inset 0 1px 1px rgba(255,248,235,0.28), 0 16px 34px -12px rgba(0,0,0,0.75)',
      }}
      className={`relative shrink-0 rounded-3xl overflow-hidden bg-[#090706] flex items-center justify-center animate-mascot ${className}`}
    >
      {!imgError ? (
        <img
          src="/assets/mascot-maycol.jpg"
          alt="Coach Maycol Guia"
          onError={() => setImgError(true)}
          className="w-full h-full object-cover object-top"
          draggable={false}
        />
      ) : (
        <span className="font-editorial text-xl font-bold text-[var(--accent)]">MD</span>
      )}
    </div>
  );
};
