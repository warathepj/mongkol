import React from 'react';
import { PieceType, SpecialType } from '../types/game';

interface ThaiPieceIconProps {
  type: PieceType;
  special?: SpecialType;
  className?: string;
}

// Respectful, contemporary geometric 2D Thai motifs (no human figures, clean silhouette separation for 8x8 readability)
export const ThaiPieceIcon: React.FC<ThaiPieceIconProps> = ({
  type,
  special = 'none',
  className = 'w-full h-full',
}) => {
  if (special === 'wheel') {
    return (
      <div className={`relative flex items-center justify-center ${className}`}>
        <div className="absolute inset-0 rounded-full bg-[#D9A938]/25 anim-aura" />
        <svg viewBox="0 0 64 64" className="w-[92%] h-[92%] anim-mandala drop-shadow-sm" aria-label="วงล้อบุญ">
          <defs>
            <radialGradient id="wheelGrad" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#FFF8E1" />
              <stop offset="55%" stopColor="#E6B83A" />
              <stop offset="100%" stopColor="#9E6E10" />
            </radialGradient>
          </defs>
          <circle cx="32" cy="32" r="27" fill="#16233B" stroke="#E6B83A" strokeWidth="3" />
          <circle cx="32" cy="32" r="21" fill="none" stroke="#F6E2A1" strokeWidth="1.5" strokeDasharray="3 3" />
          {[0, 45, 90, 135, 180, 225, 270, 315].map((angle) => (
            <g key={angle} transform={`rotate(${angle} 32 32)`}>
              <path
                d="M32 7 C37 16, 36 22, 32 25 C28 22, 27 16, 32 7 Z"
                fill="url(#wheelGrad)"
                stroke="#16233B"
                strokeWidth="0.9"
              />
            </g>
          ))}
          <circle cx="32" cy="32" r="8" fill="#A63228" stroke="#F6E2A1" strokeWidth="2" />
          <circle cx="32" cy="32" r="3.2" fill="#FFF8E1" />
        </svg>
      </div>
    );
  }

  return (
    <div className={`relative flex items-center justify-center ${className}`}>
      {special === 'aura' && (
        <div
          className="absolute inset-0 rounded-full pointer-events-none anim-aura"
          style={{
            background:
              'radial-gradient(circle, rgba(247,211,105,0.72) 0%, rgba(217,169,56,0.28) 55%, rgba(217,169,56,0) 78%)',
          }}
        />
      )}

      {special === 'beam_h' && (
        <div className="absolute inset-x-0 top-1/2 -translate-y-1/2 h-[30%] pointer-events-none rounded-full bg-gradient-to-r from-transparent via-[#FFE48E]/90 to-transparent flex items-center justify-between px-0.5">
          <span className="w-0 h-0 border-y-[5px] border-y-transparent border-r-[7px] border-r-[#FFF9E6]" />
          <span className="w-0 h-0 border-y-[5px] border-y-transparent border-l-[7px] border-l-[#FFF9E6]" />
        </div>
      )}

      {special === 'beam_v' && (
        <div className="absolute inset-y-0 left-1/2 -translate-x-1/2 w-[30%] pointer-events-none rounded-full bg-gradient-to-b from-transparent via-[#FFE48E]/90 to-transparent flex flex-col items-center justify-between py-0.5">
          <span className="w-0 h-0 border-x-[5px] border-x-transparent border-b-[7px] border-b-[#FFF9E6]" />
          <span className="w-0 h-0 border-x-[5px] border-x-transparent border-t-[7px] border-t-[#FFF9E6]" />
        </div>
      )}

      <svg
        viewBox="0 0 64 64"
        className="w-[88%] h-[88%] relative z-10 drop-shadow-[0_1.5px_1.5px_rgba(22,35,59,0.22)]"
        aria-hidden="true"
      >
        {type === 'lotus_pink' && (
          <g>
            {/* Outer petals */}
            <path d="M32 52 C14 48, 8 34, 15 24 C21 28, 26 36, 32 52 Z" fill="#B94B6D" stroke="#6E243B" strokeWidth="1.5" />
            <path d="M32 52 C50 48, 56 34, 49 24 C43 28, 38 36, 32 52 Z" fill="#B94B6D" stroke="#6E243B" strokeWidth="1.5" />
            {/* Mid petals */}
            <path d="M32 52 C16 44, 17 24, 24 15 C28 22, 31 35, 32 52 Z" fill="#DC7696" stroke="#7A2D45" strokeWidth="1.3" />
            <path d="M32 52 C48 44, 47 24, 40 15 C36 22, 33 35, 32 52 Z" fill="#DC7696" stroke="#7A2D45" strokeWidth="1.3" />
            {/* Center petal */}
            <path d="M32 9 C41 21, 41 40, 32 52 C23 40, 23 21, 32 9 Z" fill="#F2AFC3" stroke="#7A2D45" strokeWidth="1.4" />
            <path d="M32 16 C35 26, 35 39, 32 47 C29 39, 29 26, 32 16 Z" fill="#FCE5EC" opacity="0.8" />
            {/* Emerald base */}
            <path d="M21 51 Q32 57 43 51 Q32 49 21 51 Z" fill="#1D7258" stroke="#104233" strokeWidth="1.2" />
          </g>
        )}

        {type === 'lotus_white' && (
          <g>
            <path d="M32 52 C14 48, 8 34, 15 24 C21 28, 26 36, 32 52 Z" fill="#D7CFC0" stroke="#7D7568" strokeWidth="1.5" />
            <path d="M32 52 C50 48, 56 34, 49 24 C43 28, 38 36, 32 52 Z" fill="#D7CFC0" stroke="#7D7568" strokeWidth="1.5" />
            <path d="M32 52 C16 44, 17 24, 24 15 C28 22, 31 35, 32 52 Z" fill="#EFEAE0" stroke="#857C6E" strokeWidth="1.3" />
            <path d="M32 52 C48 44, 47 24, 40 15 C36 22, 33 35, 32 52 Z" fill="#EFEAE0" stroke="#857C6E" strokeWidth="1.3" />
            <path d="M32 9 C41 21, 41 40, 32 52 C23 40, 23 21, 32 9 Z" fill="#FFFFFF" stroke="#857C6E" strokeWidth="1.4" />
            <circle cx="32" cy="40" r="3.4" fill="#E6B83A" stroke="#9C7412" strokeWidth="1" />
            <path d="M21 51 Q32 57 43 51 Q32 49 21 51 Z" fill="#2A7A61" stroke="#144435" strokeWidth="1.2" />
          </g>
        )}

        {type === 'lotus_gold' && (
          <g>
            <path d="M32 52 C13 48, 7 34, 15 23 C22 28, 26 36, 32 52 Z" fill="#B88112" stroke="#6B4806" strokeWidth="1.5" />
            <path d="M32 52 C51 48, 57 34, 49 23 C42 28, 38 36, 32 52 Z" fill="#B88112" stroke="#6B4806" strokeWidth="1.5" />
            <path d="M32 52 C16 44, 17 24, 24 14 C28 22, 31 35, 32 52 Z" fill="#DDA924" stroke="#785207" strokeWidth="1.3" />
            <path d="M32 52 C48 44, 47 24, 40 14 C36 22, 33 35, 32 52 Z" fill="#DDA924" stroke="#785207" strokeWidth="1.3" />
            <path d="M32 8 C42 20, 42 40, 32 52 C22 40, 22 20, 32 8 Z" fill="#F8D66D" stroke="#785207" strokeWidth="1.4" />
            <path d="M32 16 C35 26, 35 38, 32 46 C29 38, 29 26, 32 16 Z" fill="#FFF4C2" />
            <path d="M21 51 Q32 57 43 51 Q32 49 21 51 Z" fill="#8D6110" stroke="#533704" strokeWidth="1.2" />
          </g>
        )}

        {type === 'bodhi' && (
          <g>
            {/* Heart-shaped emerald Bodhi leaf with tapering tip */}
            <path
              d="M32 7 C35 16, 48 22, 51 34 C53 43, 44 51, 32 49 C20 51, 11 43, 13 34 C16 22, 29 16, 32 7 Z"
              fill="#197859"
              stroke="#0D4331"
              strokeWidth="1.8"
            />
            <path
              d="M32 13 C34 20, 44 25, 46 34 C47 41, 41 46, 32 45 C23 46, 17 41, 18 34 C20 25, 30 20, 32 13 Z"
              fill="#279B74"
              opacity="0.7"
            />
            {/* Delicate golden veins */}
            <path d="M32 13 L32 56" stroke="#EED07A" strokeWidth="2.1" strokeLinecap="round" />
            <path d="M32 25 L23 31 M32 25 L41 31 M32 34 L20 40 M32 34 L44 40 M32 42 L24 46 M32 42 L40 46" stroke="#F6E5B2" strokeWidth="1.3" strokeLinecap="round" />
          </g>
        )}

        {type === 'frame' && (
          <g>
            {/* Triangular Thai-patterned locket frame (pure geometric, no figure) */}
            <path
              d="M32 7 L54 50 Q55 54 50 54 L14 54 Q9 54 10 50 Z"
              fill="#A63228"
              stroke="#631A14"
              strokeWidth="1.8"
            />
            <path
              d="M32 14 L48 47 Q49 49 46 49 L18 49 Q15 49 16 47 Z"
              fill="none"
              stroke="#E6B83A"
              strokeWidth="2.6"
            />
            {/* Inner geometric Thai diamond rosette */}
            <path d="M32 24 L40 37 L32 45 L24 37 Z" fill="#D9A938" stroke="#631A14" strokeWidth="1.1" />
            <circle cx="32" cy="36" r="3" fill="#FFF3CC" />
            <circle cx="32" cy="10" r="3" fill="#E6B83A" stroke="#631A14" strokeWidth="1" />
          </g>
        )}

        {type === 'kanok' && (
          <g>
            {/* Graceful contemporary Kanok flame motif on deep indigo teal */}
            <circle cx="32" cy="32" r="24" fill="#1E466E" stroke="#112941" strokeWidth="1.8" />
            <path
              d="M21 47 C18 36, 25 27, 30 22 C33 17, 35 12, 37 10 C38 17, 43 22, 42 30 C46 27, 47 22, 46 19 C50 28, 45 43, 33 48 C28 50, 23 49, 21 47 Z"
              fill="#E8BE4D"
              stroke="#112941"
              strokeWidth="1.2"
            />
            <path
              d="M26 44 C26 37, 31 31, 35 24 C37 29, 38 35, 34 42 C32 45, 28 45, 26 44 Z"
              fill="#35709C"
            />
          </g>
        )}

        {type === 'coin' && (
          <g>
            {/* Auspicious circular coin with square-diamond geometric center */}
            <circle cx="32" cy="32" r="23" fill="#C99422" stroke="#704F08" strokeWidth="1.8" />
            <circle cx="32" cy="32" r="18.5" fill="#F2CB57" stroke="#8C630B" strokeWidth="1.3" />
            <circle cx="32" cy="32" r="14" fill="none" stroke="#8C630B" strokeWidth="1.2" strokeDasharray="2.5 2.5" />
            {/* Pracham Yam inspired 4-point star */}
            <path
              d="M32 18 L36 28 L46 32 L36 36 L32 46 L28 36 L18 32 L28 28 Z"
              fill="#B37F14"
              stroke="#6B4806"
              strokeWidth="1"
            />
            <rect x="28.5" y="28.5" width="7" height="7" transform="rotate(45 32 32)" fill="#FFF4C2" stroke="#704F08" strokeWidth="1" />
          </g>
        )}

        {type === 'casket' && (
          <g>
            {/* Octagonal royal gold-lined Thai casket box */}
            <polygon
              points="21,10 43,10 54,21 54,43 43,54 21,54 10,43 10,21"
              fill="#192B47"
              stroke="#D9A938"
              strokeWidth="2.8"
            />
            <polygon
              points="23,15 41,15 49,23 49,41 41,49 23,49 15,41 15,23"
              fill="#243C61"
              stroke="#F3D98C"
              strokeWidth="1.1"
            />
            <path
              d="M32 20 C36 26, 40 30, 40 34 C40 39, 36 42, 32 42 C28 42, 24 39, 24 34 C24 30, 28 26, 32 20 Z"
              fill="#E5B73B"
            />
            <circle cx="32" cy="34" r="3.4" fill="#A63228" stroke="#FFF4D0" strokeWidth="1" />
          </g>
        )}

        {type === 'bell' && (
          <g>
            {/* Hanging ring */}
            <circle cx="32" cy="11" r="4" fill="none" stroke="#6E411D" strokeWidth="2.4" />
            <circle cx="32" cy="11" r="4" fill="none" stroke="#D9A462" strokeWidth="1.2" />
            {/* Bell dome */}
            <path
              d="M21 24 C21 17, 26 14, 32 14 C38 14, 43 17, 43 24 L48 45 L16 45 Z"
              fill="#A86832"
              stroke="#5A3415"
              strokeWidth="1.7"
            />
            <path
              d="M25 24 C25 20, 27 17, 30 17 L26 43 L20 43 Z"
              fill="#D19457"
              opacity="0.55"
            />
            {/* Decorative gold bands */}
            <path d="M18.5 39 L45.5 39" stroke="#F0C96D" strokeWidth="2.2" />
            <path d="M16 45 L48 45 L48 48.5 Q32 52 16 48.5 Z" fill="#7D4A20" stroke="#4D2B10" strokeWidth="1.3" />
            {/* Clapper */}
            <circle cx="32" cy="51.5" r="4" fill="#E6B83A" stroke="#6E411D" strokeWidth="1.2" />
          </g>
        )}
      </svg>

      {special === 'aura' && (
        <span className="absolute -bottom-0.5 inset-x-2 h-[3px] rounded-full bg-[#FFE285] z-20" />
      )}
    </div>
  );
};
