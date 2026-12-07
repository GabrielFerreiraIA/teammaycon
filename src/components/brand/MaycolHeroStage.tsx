import React, { useState } from 'react';
import { Award, ShieldCheck } from 'lucide-react';
import { MaycolCrestLogo } from './MaycolCrestLogo';

interface MaycolHeroStageProps {
  compact?: boolean;
  className?: string;
}

export const MaycolHeroStage: React.FC<MaycolHeroStageProps> = ({
  compact = false,
  className = '',
}) => {
  const [photoLoaded, setPhotoLoaded] = useState(false);
  const [photoError, setPhotoError] = useState(false);

  return (
    <div
      className={`relative overflow-hidden rounded-[28px] panel-hero flex flex-col justify-between ${
        compact ? 'min-h-[240px]' : 'min-h-[480px] sm:min-h-[560px] lg:min-h-[640px]'
      } ${className}`}
    >
      {/* Official Championship Stage Photograph */}
      {!photoError && (
        <img
          src="/assets/maycol-hero.jpg"
          alt="Maycol Duarte — Atleta Campeão Estadual de Fisiculturismo"
          onLoad={() => setPhotoLoaded(true)}
          onError={() => setPhotoError(true)}
          className={`absolute inset-0 w-full h-full object-cover object-[50%_18%] transition-opacity duration-500 ${
            photoLoaded ? 'opacity-100' : 'opacity-0'
          }`}
        />
      )}

      {/* Precision Edge Vignette (Keeps face, physique, medal & trophy crystal clear) */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background: photoLoaded
            ? 'linear-gradient(180deg, rgba(9,7,6,0.58) 0%, rgba(9,7,6,0.04) 22%, rgba(9,7,6,0.06) 66%, rgba(9,7,6,0.92) 100%)'
            : 'radial-gradient(circle at 50% 28%, rgba(217, 174, 95, 0.18) 0%, rgba(15, 11, 9, 0.92) 64%)',
        }}
      />

      {/* Top Glass Badges */}
      <div className="relative z-10 flex items-center justify-between gap-2 p-5 sm:p-7">
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full liquid-glass">
          <Award className="w-3.5 h-3.5 text-[#EBD094]" strokeWidth={1.75} />
          <span className="text-[11px] font-semibold tracking-wide text-[#F7F2EA]">
            Campeão Estadual IFBB
          </span>
        </div>
        <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-black/45 backdrop-blur-md border border-white/10 text-[11px] font-medium text-[#F7F2EA]/85">
          <ShieldCheck className="w-3.5 h-3.5 text-[#EBD094]" strokeWidth={1.75} />
          <span>Team Oficial</span>
        </div>
      </div>

      {/* Fallback Crest only if image fails */}
      {!photoLoaded && (
        <div className="relative z-10 flex flex-col items-center justify-center px-6 py-10 text-center">
          <MaycolCrestLogo size={compact ? 'lg' : 'xl'} />
        </div>
      )}

      {/* Bottom Editorial Signature */}
      <div className="relative z-10 p-5 sm:p-7 mt-auto">
        <div className="flex items-end justify-between gap-4 border-t border-white/15 pt-4">
          <div className="flex items-center gap-3.5 min-w-0">
            <MaycolCrestLogo size="sm" showWordmark={false} className="shrink-0" />
            <div className="min-w-0">
              <p className="text-[10px] uppercase tracking-[0.24em] text-[#EBD094] font-semibold">
                Head Coach
              </p>
              <h3 className="font-editorial text-xl sm:text-2xl text-[#F7F2EA] tracking-wide leading-tight truncate">
                Maycol Duarte
              </h3>
              <p className="text-xs text-[#F7F2EA]/70 mt-0.5 truncate">
                Dourados, MS · Presencial & Online
              </p>
            </div>
          </div>
          <div className="text-right shrink-0">
            <span className="inline-block font-tabular text-[11px] font-semibold px-2.5 py-1 rounded-xl liquid-glass text-[#F7F2EA]">
              24h Suporte
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
