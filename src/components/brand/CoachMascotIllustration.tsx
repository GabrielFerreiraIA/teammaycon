import React, { useState } from 'react';

interface CoachMascotProps {
  mood?: 'welcome' | 'coaching' | 'celebrate';
  size?: number;
  className?: string;
}

const MASCOT_CANDIDATES = ['/assets/mascot-maycol.webp', '/assets/mascot-maycol.png'];

/**
 * Mini-Maycol: Detecta automaticamente se existe /assets/mascot-maycol.webp ou .png
 * gerada por IA; enquanto não existir, exibe a ilustração vetorial autoral.
 */
export const CoachMascotIllustration: React.FC<CoachMascotProps> = ({
  mood = 'welcome',
  size = 96,
  className = '',
}) => {
  const [imgIdx, setImgIdx] = useState(0);
  const [imgLoaded, setImgLoaded] = useState(false);
  const hasCandidate = imgIdx < MASCOT_CANDIDATES.length;

  return (
    <div
      style={{ width: size, height: size }}
      className={`relative shrink-0 rounded-3xl overflow-hidden flex items-center justify-center animate-mascot ${className}`}
    >
      {/* Ambient studio halo behind mascot */}
      <div
        className="absolute inset-0 rounded-3xl"
        style={{
          background:
            'radial-gradient(circle at 50% 35%, rgba(212, 168, 83, 0.26) 0%, rgba(22, 18, 16, 0.96) 72%)',
          border: '1px solid var(--accent-border)',
        }}
      />

      {hasCandidate && (
        <img
          src={MASCOT_CANDIDATES[imgIdx]}
          alt="Mascote Coach Maycol"
          onLoad={() => setImgLoaded(true)}
          onError={() => setImgIdx((i) => i + 1)}
          className={`absolute inset-0 z-20 w-full h-full object-cover transition-opacity duration-300 ${
            imgLoaded ? 'opacity-100' : 'opacity-0'
          }`}
        />
      )}

      <svg
        viewBox="0 0 120 120"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={`relative z-10 w-full h-full transition-opacity duration-300 ${
          imgLoaded ? 'opacity-0' : 'opacity-100'
        }`}
        aria-label="Mascote Coach Maycol"
      >
        {/* Athletic Torso / Fitted Compression Tee */}
        <path
          d="M22 120 C24 93 36 82 60 82 C84 82 96 93 98 120 Z"
          fill="#1B1715"
          stroke="var(--accent)"
          strokeOpacity="0.45"
          strokeWidth="1.5"
        />
        {/* Broad athletic shoulder highlight */}
        <path
          d="M29 102 C35 90 46 86 60 86 C74 86 85 90 91 102"
          stroke="rgba(255,245,230,0.16)"
          strokeWidth="2"
          strokeLinecap="round"
        />
        {/* Mini Gold Lion Crest on Chest */}
        <path
          d="M55 96 L60 94 L65 96 L65 103 C65 106 62.5 108 60 109 C57.5 108 55 106 55 103 Z"
          stroke="var(--accent)"
          strokeWidth="1.5"
          fill="rgba(212,168,83,0.18)"
        />

        {/* Neck */}
        <rect x="51" y="69" width="18" height="16" rx="7" fill="#C9926E" />
        <path d="M51 74 C55 78 65 78 69 74" fill="#A6714F" fillOpacity="0.55" />

        {/* Ears */}
        <ellipse cx="36" cy="52" rx="4.5" ry="6.5" fill="#C9926E" />
        <ellipse cx="84" cy="52" rx="4.5" ry="6.5" fill="#C9926E" />

        {/* Head */}
        <rect x="38" y="27" width="44" height="48" rx="20" fill="#D8A17D" />
        {/* Warm studio light on forehead/cheek */}
        <ellipse cx="52" cy="40" rx="10" ry="6" fill="#EBB998" fillOpacity="0.45" />

        {/* Short Athletic Hair */}
        <path
          d="M37 44 C36 30 45 22 60 22 C75 22 84 30 83 44 C80 36 73 32 60 32 C47 32 40 36 37 44 Z"
          fill="#221915"
        />
        <path
          d="M44 27 C52 24 64 24 74 28"
          stroke="#3E2E26"
          strokeWidth="2"
          strokeLinecap="round"
        />

        {/* Groomed Champion Beard */}
        <path
          d="M39 54 C39 67 48 76 60 76 C72 76 81 67 81 54 C79 59 75 62 71 62 C68 60 64 59 60 59 C56 59 52 60 49 62 C45 62 41 59 39 54 Z"
          fill="#241B17"
        />

        {/* Eyebrows */}
        <path
          d={mood === 'coaching' ? 'M46 44 L55 43' : 'M46 43 Q50.5 41 55 43'}
          stroke="#221915"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
        <path
          d={mood === 'coaching' ? 'M65 43 L74 44' : 'M65 43 Q69.5 41 74 43'}
          stroke="#221915"
          strokeWidth="2.4"
          strokeLinecap="round"
        />

        {/* Eyes */}
        <circle cx="50.5" cy="50" r="2.7" fill="#18120F" />
        <circle cx="69.5" cy="50" r="2.7" fill="#18120F" />
        <circle cx="51.4" cy="49.1" r="0.9" fill="#FFFFFF" />
        <circle cx="70.4" cy="49.1" r="0.9" fill="#FFFFFF" />

        {/* Confident Warm Smile */}
        {mood === 'celebrate' ? (
          <path d="M52 63 Q60 70 68 63 Z" fill="#FFF8F0" />
        ) : (
          <path
            d="M53 64 Q60 68.5 67 64"
            stroke="#FFF8F0"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
        )}

        {/* Coaching Gesture / Champion Badge Spark */}
        {mood === 'celebrate' && (
          <>
            <path d="M96 26 L98 31 L103 33 L98 35 L96 40 L94 35 L89 33 L94 31 Z" fill="var(--accent)" />
            <circle cx="24" cy="30" r="2.5" fill="var(--accent)" fillOpacity="0.8" />
          </>
        )}
        {mood === 'coaching' && (
          <circle cx="96" cy="96" r="10" fill="var(--accent)" />
        )}
        {mood === 'coaching' && (
          <path d="M93 96 L95.5 98.5 L100 93.5" stroke="#120D0A" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
        )}
      </svg>
    </div>
  );
};
