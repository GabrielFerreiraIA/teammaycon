import React from 'react';

interface MaycolCrestLogoProps {
  size?: 'sm' | 'md' | 'lg' | 'xl';
  showWordmark?: boolean;
  className?: string;
}

const iconSizes = {
  sm: 'h-9 w-auto',
  md: 'h-12 w-auto',
  lg: 'h-20 w-auto',
  xl: 'h-28 w-auto',
};

const fullSizes = {
  sm: 'h-12 w-auto',
  md: 'h-20 w-auto',
  lg: 'h-28 sm:h-32 w-auto',
  xl: 'h-36 sm:h-44 w-auto',
};

/**
 * Usa os arquivos oficiais enviados pelo Maycol Duarte:
 * - /assets/maycol-crest.png (Brasão Leão Rampante)
 * - /assets/maycol-logo-full.png (Brasão + MAYCOL DUARTE TEAM)
 * Com fusão óptica (.logo-optical) adaptada para os 3 temas (Bronze, Noir e Marfim).
 */
export const MaycolCrestLogo: React.FC<MaycolCrestLogoProps> = ({
  size = 'md',
  showWordmark = true,
  className = '',
}) => {
  if (showWordmark) {
    return (
      <div className={`inline-flex items-center justify-center select-none ${className}`}>
        <img
          src="/assets/maycol-logo-full.png"
          alt="Maycol Duarte Team"
          className={`${fullSizes[size]} object-contain logo-optical`}
          draggable={false}
        />
      </div>
    );
  }

  return (
    <div className={`inline-flex items-center justify-center select-none ${className}`}>
      <img
        src="/assets/maycol-crest.png"
        alt="Brasão Maycol Duarte Team"
        className={`${iconSizes[size]} object-contain logo-optical`}
        draggable={false}
      />
    </div>
  );
};
