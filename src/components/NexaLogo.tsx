import React, { useState } from 'react';

interface NexaLogoProps {
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl';
  className?: string;
  showText?: boolean;
  subtitle?: string;
  theme?: 'dark' | 'light';
}

export const OFFICIAL_LE_FLOU_LOGO =
  '/assets/aistudio/WhatsApp_Image_2026-12-12_at_10.59.37_AM_beae98e3.jpg';

export const NexaLogo: React.FC<NexaLogoProps> = ({
  size = 'md',
  className = '',
  showText = false,
  subtitle,
  theme = 'dark',
}) => {
  const [imageError, setImageError] = useState(false);

  const sizeMap = {
    xs: 'w-7 h-7',
    sm: 'w-9 h-9',
    md: 'w-11 h-11',
    lg: 'w-16 h-16',
    xl: 'w-20 h-20 sm:w-24 sm:h-24',
    '2xl': 'w-24 h-24 sm:w-28 sm:h-28',
  };

  const isLight = theme === 'light';

  return (
    <div className={`flex items-center gap-2.5 ${className}`}>
      <div
        className={`relative ${sizeMap[size]} shrink-0 rounded-full overflow-hidden flex items-center justify-center bg-[#FAF6EE] transition-transform duration-300 hover:scale-105 ${
          isLight
            ? 'ring-2 ring-[#C99B3B]/45 shadow-md shadow-[#B88933]/15'
            : 'ring-1 ring-[#D9AE57]/55 shadow-[0_0_16px_rgba(217,174,87,0.28)]'
        }`}
      >
        {!imageError ? (
          <img
            src={OFFICIAL_LE_FLOU_LOGO}
            alt="LE FLOU"
            className="w-full h-full object-cover select-none mix-blend-multiply scale-[2.15] translate-y-[21%]"
            onError={() => setImageError(true)}
          />
        ) : (
          <svg viewBox="0 0 36 36" fill="none" className="w-4/5 h-4/5 drop-shadow">
            <circle cx="18" cy="18" r="15" stroke="url(#leflou-ring)" strokeWidth="1.8" />
            <text
              x="18"
              y="22"
              textAnchor="middle"
              fill="#8F621A"
              fontSize="13"
              fontWeight="800"
              fontFamily="serif"
            >
              LF
            </text>
            <defs>
              <linearGradient id="leflou-ring" x1="3" y1="3" x2="33" y2="33" gradientUnits="userSpaceOnUse">
                <stop stopColor="#D4A446" />
                <stop offset="1" stopColor="#8F621A" />
              </linearGradient>
            </defs>
          </svg>
        )}
      </div>

      {showText && (
        <div className="flex flex-col select-none min-w-0">
          <div className="flex items-center gap-1.5 leading-none">
            <span
              className={`text-sm sm:text-base font-extrabold tracking-wider font-sans ${
                isLight
                  ? 'text-[#231E18]'
                  : 'bg-gradient-to-r from-[#FAF6EE] via-[#F2DEC0] to-[#E2B862] bg-clip-text text-transparent'
              }`}
            >
              LE FLOU
            </span>
          </div>
          {subtitle && (
            <span
              className={`text-[10px] tracking-wide font-medium mt-0.5 truncate hidden sm:block ${
                isLight ? 'text-[#756A5A]' : 'text-[#DFC592]/75'
              }`}
            >
              {subtitle}
            </span>
          )}
        </div>
      )}
    </div>
  );
};

export const LeFlouLogo = NexaLogo;
