import React, { useState } from 'react';
import { Award, ShieldCheck } from 'lucide-react';
import { MaycolCrestLogo } from './MaycolCrestLogo';

interface MaycolHeroStageProps {
  compact?: boolean;
  className?: string;
}

/**
 * Palco editorial para a foto oficial do Maycol Duarte.
 * Para ativar a foto definitiva, basta salvar a imagem em:
 *   public/assets/maycol-hero.webp (formato 4:5, 1200x1500px)
 * Enquanto não existir, exibe uma composição arquitetural de estúdio com o brasão heráldico.
 */
const HERO_CANDIDATES = [
  '/assets/maycol-hero.webp',
  '/assets/maycol-hero.png',
  '/assets/maycol-hero.jpg',
];

export const MaycolHeroStage: React.FC<MaycolHeroStageProps> = ({
  compact = false,
  className = '',
}) => {
  const [candidateIdx, setCandidateIdx] = useState(0);
  const [photoLoaded, setPhotoLoaded] = useState(false);
  const photoError = candidateIdx >= HERO_CANDIDATES.length;

  return (
    <div
      className={`relative overflow-hidden rounded-[28px] panel-hero flex flex-col justify-between ${
        compact ? 'min-h-[210px]' : 'min-h-[420px] lg:min-h-[600px]'
      } ${className}`}
    >
      {/* Official photo drop-in slot (accepts .webp, .png, or .jpg automatically) */}
      {!photoError && (
        <img
          src={HERO_CANDIDATES[candidateIdx]}
          alt="Maycol Duarte — Atleta Campeão Estadual de Fisiculturismo"
          onLoad={() => setPhotoLoaded(true)}
          onError={() => setCandidateIdx((i) => i + 1)}
          className={`absolute inset-0 w-full h-full object-cover object-top transition-opacity duration-700 ${
            photoLoaded ? 'opacity-90' : 'opacity-0'
          }`}
        />
      )}

      {/* Architectural Lighting & Championship Vignette */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background: photoLoaded
            ? 'linear-gradient(180deg, rgba(11,9,8,0.45) 0%, rgba(11,9,8,0.18) 38%, rgba(11,9,8,0.92) 100%)'
            : 'radial-gradient(circle at 50% 28%, rgba(212, 168, 83, 0.18) 0%, rgba(15, 11, 9, 0.92) 64%), linear-gradient(180deg, rgba(255,255,255,0.03) 0%, rgba(0,0,0,0.65) 100%)',
        }}
      />

      {/* Subtle Architectural Grid Lines */}
      {!photoLoaded && (
        <div
          className="absolute inset-0 opacity-[0.07] pointer-events-none"
          style={{
            backgroundImage:
              'linear-gradient(to right, rgba(212,168,83,0.45) 1px, transparent 1px), linear-gradient(to bottom, rgba(212,168,83,0.45) 1px, transparent 1px)',
            backgroundSize: '48px 48px',
          }}
        />
      )}

      {/* Top Tag */}
      <div className="relative z-10 flex items-center justify-between p-6 sm:p-8">
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/[0.06] border border-white/10 backdrop-blur-md">
          <Award className="w-3.5 h-3.5 text-[#D4A853]" />
          <span className="text-[11px] font-semibold tracking-wide text-[#F6F2EC]/90">
            Campeão Estadual IFBB
          </span>
        </div>
        <div className="inline-flex items-center gap-1.5 text-[11px] font-medium text-[#F6F2EC]/65">
          <ShieldCheck className="w-3.5 h-3.5 text-[#D4A853]" />
          <span>Consultoria Privada</span>
        </div>
      </div>

      {/* Center Heraldic Focal Point when photo is not yet dropped in */}
      {!photoLoaded && (
        <div className="relative z-10 flex flex-col items-center justify-center px-6 py-8 sm:py-14 text-center">
          <div className="relative">
            <div
              className="absolute -inset-10 rounded-full blur-3xl opacity-30 pointer-events-none"
              style={{ background: 'var(--accent)' }}
            />
            <MaycolCrestLogo size={compact ? 'lg' : 'xl'} className="relative text-[#F6F2EC]" />
          </div>
          {!compact && (
            <p className="mt-6 max-w-xs text-xs sm:text-sm text-[#F6F2EC]/65 leading-relaxed">
              Método de treino, nutrição e constância forjado nos palcos — desenhado para levar seu físico ao próximo patamar com saúde e precisão.
            </p>
          )}
        </div>
      )}

      {/* Bottom Editorial Signature */}
      <div className="relative z-10 p-6 sm:p-8 mt-auto">
        <div className="flex items-end justify-between gap-4 border-t border-white/10 pt-5">
          <div>
            <p className="text-[11px] uppercase tracking-[0.22em] text-[#D4A853] font-semibold">
              Head Coach
            </p>
            <h3 className="font-editorial text-xl sm:text-2xl text-[#F6F2EC] tracking-wide mt-0.5">
              Maycol Duarte
            </h3>
            <p className="text-xs text-[#F6F2EC]/60 mt-1">
              Dourados, MS · Presencial & Online
            </p>
          </div>
          <div className="text-right shrink-0">
            <span className="inline-block font-tabular text-xs px-2.5 py-1 rounded-lg bg-white/[0.06] border border-white/10 text-[#F6F2EC]/80">
              24h Suporte
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
