import React, { useMemo, useState } from 'react';
import { Maximize2, Play, Video, X } from 'lucide-react';

/**
 * Converte qualquer formato de URL do YouTube (watch?v=, youtu.be/, shorts/, embed/)
 * em URL de embed segura + extrai videoId para thumbnail de alta qualidade.
 */
export function parseYouTubeVideo(rawUrl: string): {
  embedUrl: string;
  videoId: string | null;
  thumbnailUrl: string | null;
} {
  if (!rawUrl || !rawUrl.trim()) {
    return { embedUrl: '', videoId: null, thumbnailUrl: null };
  }
  const url = rawUrl.trim();
  const patterns = [
    /(?:youtube\.com\/embed\/)([a-zA-Z0-9_-]{11})/,
    /(?:youtube\.com\/watch\?v=)([a-zA-Z0-9_-]{11})/,
    /(?:youtu\.be\/)([a-zA-Z0-9_-]{11})/,
    /(?:youtube\.com\/shorts\/)([a-zA-Z0-9_-]{11})/,
  ];

  for (const re of patterns) {
    const match = url.match(re);
    if (match?.[1]) {
      const id = match[1];
      return {
        videoId: id,
        embedUrl: `https://www.youtube.com/embed/${id}?rel=0&modestbranding=1`,
        thumbnailUrl: `https://i.ytimg.com/vi/${id}/hqdefault.jpg`,
      };
    }
  }

  return { embedUrl: url, videoId: null, thumbnailUrl: null };
}

interface EmbeddedVideoPlayerProps {
  url: string;
  title: string;
  notes?: string;
  compact?: boolean;
  autoPlayInline?: boolean;
  className?: string;
}

/**
 * Player 100% embutido (ZERO links externos soltos).
 * Exibe thumbnail cinematográfica com botão Liquid Glass Play e carrega o iframe
 * diretamente no card (ou em modo Cinema expandido).
 */
export const EmbeddedVideoPlayer: React.FC<EmbeddedVideoPlayerProps> = ({
  url,
  title,
  notes,
  compact = false,
  autoPlayInline = false,
  className = '',
}) => {
  const [playing, setPlaying] = useState(autoPlayInline);
  const [theater, setTheater] = useState(false);

  const parsed = useMemo(() => parseYouTubeVideo(url), [url]);

  if (!parsed.embedUrl) {
    return (
      <div
        className={`rounded-2xl panel-subtle flex flex-col items-center justify-center gap-2 text-center p-4 ${
          compact ? 'aspect-video' : 'h-44'
        } ${className}`}
      >
        <Video className="w-5 h-5 text-[var(--text-muted)]" strokeWidth={1.75} />
        <p className="text-[11px] text-[var(--text-muted)]">
          Cole um link do YouTube para pré-visualizar o vídeo embutido
        </p>
      </div>
    );
  }

  const iframeSrc = parsed.embedUrl.includes('?')
    ? `${parsed.embedUrl}&autoplay=1`
    : `${parsed.embedUrl}?autoplay=1`;

  return (
    <>
      <div
        className={`relative aspect-video w-full overflow-hidden rounded-2xl border border-[var(--border-strong)] bg-black group ${className}`}
      >
        {playing ? (
          <iframe
            src={iframeSrc}
            title={title}
            className="w-full h-full"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          />
        ) : (
          <button
            type="button"
            onClick={() => setPlaying(true)}
            aria-label={`Reproduzir vídeo: ${title}`}
            className="relative w-full h-full flex items-center justify-center cursor-pointer text-left"
          >
            {parsed.thumbnailUrl ? (
              <img
                src={parsed.thumbnailUrl}
                alt={`Execução: ${title}`}
                loading="lazy"
                className="absolute inset-0 w-full h-full object-cover opacity-80 group-hover:scale-[1.03] transition-transform duration-500"
              />
            ) : (
              <div className="absolute inset-0 bg-gradient-to-br from-[#1f1712] to-[#0a0807]" />
            )}

            {/* Cinematic vignette */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-black/20" />

            {/* Liquid Glass Play Button */}
            <div className="relative z-10 w-14 h-14 rounded-full liquid-glass flex items-center justify-center text-[#F7F2EA] group-hover:scale-105 transition-transform duration-300">
              <Play className="w-5 h-5 fill-current ml-0.5 text-[var(--accent-strong)]" />
            </div>

            {!compact && (
              <div className="absolute bottom-3 left-3.5 right-12 z-10">
                <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#E6C27A]">
                  Execução Demonstrativa
                </p>
                <p className="text-xs font-semibold text-[#F7F2EA] truncate">{title}</p>
              </div>
            )}
          </button>
        )}

        {/* Expand to Theater Mode button */}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            setTheater(true);
          }}
          aria-label="Expandir vídeo em tela cinema"
          className="absolute top-2.5 right-2.5 z-20 w-8 h-8 rounded-xl liquid-glass flex items-center justify-center text-[#F7F2EA] hover:text-[var(--accent-strong)] cursor-pointer"
        >
          <Maximize2 className="w-3.5 h-3.5" strokeWidth={1.75} />
        </button>
      </div>

      {/* Theater Modal */}
      {theater && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-lg"
          onClick={() => setTheater(false)}
        >
          <div
            className="w-full max-w-3xl panel rounded-[28px] overflow-hidden border border-[var(--accent-border)]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-4 px-6 py-4 border-b border-[var(--border-subtle)]">
              <div className="min-w-0">
                <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[var(--accent)]">
                  Execução Técnica · Vídeo Embutido
                </p>
                <h3 className="text-base font-semibold text-[var(--text-primary)] truncate">
                  {title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setTheater(false)}
                aria-label="Fechar cinema"
                className="w-10 h-10 rounded-xl flex items-center justify-center panel-subtle text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
              >
                <X className="w-4 h-4" strokeWidth={1.75} />
              </button>
            </div>
            <div className="aspect-video bg-black">
              <iframe
                src={iframeSrc}
                title={title}
                className="w-full h-full"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            </div>
            {notes && (
              <div className="px-6 py-4 bg-[var(--bg-surface-2)] text-xs text-[var(--text-secondary)]">
                {notes}
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
};
