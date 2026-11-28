import React from 'react';

/**
 * Subtle organic layered contour waves matching the paper-cut neumorphic corner geometry
 * seen across the reference visual designs.
 */
export function NeumorphicCornerContours({ className = '' }: { className?: string }) {
  return (
    <div className={`pointer-events-none select-none overflow-hidden ${className}`} aria-hidden="true">
      {/* Top-Right Layered Wave Contour */}
      <svg
        className="absolute -top-6 -right-6 w-56 h-56 md:w-72 md:h-72 text-[#DCE3EC]"
        viewBox="0 0 240 240"
        fill="none"
      >
        <defs>
          <filter id="neuWaveShadowTR" x="-20%" y="-20%" width="140%" height="140%">
            <feDropShadow dx="-4" dy="6" stdDeviation="6" floodColor="#A3B1C6" floodOpacity="0.35" />
          </filter>
        </defs>
        <path
          d="M90 0C108 32 135 45 162 62C192 80 205 112 240 128V0H90Z"
          fill="#E8EEF4"
          filter="url(#neuWaveShadowTR)"
        />
        <path
          d="M135 0C150 24 170 38 192 52C212 65 224 85 240 96V0H135Z"
          fill="#E2E9F1"
          filter="url(#neuWaveShadowTR)"
        />
      </svg>

      {/* Bottom-Left Layered Wave Contour */}
      <svg
        className="absolute -bottom-6 -left-6 w-60 h-60 md:w-80 md:h-80 text-[#DCE3EC]"
        viewBox="0 0 260 260"
        fill="none"
      >
        <defs>
          <filter id="neuWaveShadowBL" x="-20%" y="-20%" width="140%" height="140%">
            <feDropShadow dx="5" dy="-5" stdDeviation="6" floodColor="#A3B1C6" floodOpacity="0.32" />
          </filter>
        </defs>
        <path
          d="M0 110C34 125 60 150 78 182C96 212 128 228 155 260H0V110Z"
          fill="#E8EEF4"
          filter="url(#neuWaveShadowBL)"
        />
        <path
          d="M0 155C26 168 45 188 60 212C74 234 94 246 112 260H0V155Z"
          fill="#E2E9F1"
          filter="url(#neuWaveShadowBL)"
        />
      </svg>
    </div>
  );
}
