import React, { useState } from 'react';
import { Gamepad2 } from 'lucide-react';
import { WorldTheme } from '../types/game';

interface ArcadeArtworkProps {
  theme: WorldTheme;
  compact?: boolean;
  slim?: boolean;
  heightClass?: string;
  className?: string;
}

export const ArcadeArtwork: React.FC<ArcadeArtworkProps> = ({
  theme,
  compact = false,
  slim = false,
  heightClass,
  className = '',
}) => {
  const [imgFailed, setImgFailed] = useState(false);

  const resolvedHeight =
    heightClass ??
    (slim ? 'h-[68px] sm:h-[74px]' : compact ? 'h-20 sm:h-24' : 'h-28 sm:h-32');

  return (
    <div
      className={`relative overflow-hidden rounded-lg border-2 ${resolvedHeight} ${className}`}
      style={{
        borderColor: theme.borderHex,
        backgroundColor: theme.bgHex,
      }}
    >
      {!imgFailed ? (
        <img
          src={theme.imagePath}
          alt={`Escenario retro arcade ${theme.arcadeStyle} para ${theme.title}`}
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          className="w-full h-full object-cover object-center"
        />
      ) : (
        <div
          className="w-full h-full flex flex-col items-center justify-center gap-2 p-4"
          style={{
            background: `linear-gradient(135deg, ${theme.bgHex} 0%, ${theme.surfaceHex} 100%)`,
          }}
        >
          <Gamepad2
            className="w-8 h-8"
            style={{ color: theme.primaryAccent }}
            aria-hidden="true"
          />
          <span className="font-arcade text-[10px] text-white text-center">
            {theme.marqueeTag}
          </span>
        </div>
      )}

      {/* Measured contrast scrim for WCAG AA text legibility */}
      <div
        className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/45 to-black/20 pointer-events-none"
        aria-hidden="true"
      />

      {/* Arcade Marquee Overlay */}
      <div className="absolute inset-x-0 bottom-0 p-2.5 sm:p-3 flex flex-col gap-1">
        <span
          className="font-arcade text-[9px] sm:text-[10px] leading-snug drop-shadow"
          style={{ color: theme.highlightAccent }}
        >
          {theme.marqueeTag}
        </span>
        {!compact && (
          <span className="text-xs text-slate-100 font-medium line-clamp-1">
            {theme.gameFlavor}
          </span>
        )}
      </div>
    </div>
  );
};
