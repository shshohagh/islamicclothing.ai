import React, { useState } from 'react';

export const MosqueBrandLogo: React.FC<{ className?: string }> = ({
  className = 'w-8 h-8',
}) => (
  <svg
    viewBox="0 0 40 40"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    <path
      d="M20 4C18.8 6.4 13 10.8 13 17V21H27V17C27 10.8 21.2 6.4 20 4Z"
      fill="#C99D44"
    />
    <path
      d="M20 2V5M8 14L9.5 16.5V34H30.5V16.5L32 14"
      stroke="#C99D44"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M16 34V26C16 23.8 17.8 22 20 22C22.2 22 24 23.8 24 26V34"
      fill="#FAF8F3"
      stroke="#C99D44"
      strokeWidth="1.4"
    />
    <rect x="6" y="33.5" width="28" height="2" rx="1" fill="#C99D44" />
  </svg>
);

export const StoreImage: React.FC<{
  src: string;
  alt: string;
  className?: string;
  fallbackLabel?: string;
}> = ({ src, alt, className = '', fallbackLabel }) => {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#F3EFE4] to-[#E6E0D2] text-[#133D2D] p-6 text-center ${className}`}
        role="img"
        aria-label={alt}
      >
        <MosqueBrandLogo className="w-10 h-10 mb-2 opacity-80" />
        <span className="font-serif text-sm font-medium text-[#14261E]">
          {fallbackLabel || alt}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
      loading="lazy"
    />
  );
};

export const MosqueSilhouetteScene: React.FC<{
  variant?: 'sunset' | 'twilight';
  className?: string;
}> = ({ variant = 'sunset', className = '' }) => (
  <svg
    viewBox="0 0 420 220"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    <defs>
      <radialGradient id={`glow-${variant}`} cx="50%" cy="60%" r="55%">
        <stop
          offset="0%"
          stopColor={variant === 'sunset' ? '#E2BA64' : '#C99D44'}
          stopOpacity="0.52"
        />
        <stop offset="65%" stopColor="#194E3A" stopOpacity="0.18" />
        <stop offset="100%" stopColor="#133D2D" stopOpacity="0" />
      </radialGradient>
    </defs>
    <rect width="420" height="220" fill={`url(#glow-${variant})`} />
    {/* Minarets */}
    <path
      d="M78 220V92L84 72L90 92V220H78Z"
      fill="#0B241A"
      fillOpacity="0.88"
    />
    <path
      d="M320 220V98L326 78L332 98V220H320Z"
      fill="#0B241A"
      fillOpacity="0.88"
    />
    {/* Central Dome */}
    <path
      d="M148 150C148 106 184 76 205 64C226 76 262 106 262 150H148Z"
      fill="#0E2E22"
    />
    <path
      d="M205 50V65"
      stroke="#E2BA64"
      strokeWidth="2"
      strokeLinecap="round"
    />
    <circle cx="205" cy="48" r="3" fill="#E2BA64" />
    {/* Side Domes */}
    <path
      d="M100 164C100 138 118 122 132 114C146 122 164 138 164 164H100Z"
      fill="#103427"
    />
    <path
      d="M248 164C248 138 266 122 280 114C294 122 312 138 312 164H248Z"
      fill="#103427"
    />
    {/* Base & Glowing Arches */}
    <rect x="64" y="156" width="286" height="64" fill="#0B241A" />
    {[118, 156, 205, 254, 292].map((cx) => (
      <path
        key={cx}
        d={`M${cx - 10} 220V188C${cx - 10} 180 ${cx} 174 ${cx} 174C${cx} 174 ${cx + 10} 180 ${cx + 10} 188V220H${cx - 10}Z`}
        fill="#E2BA64"
        fillOpacity="0.45"
      />
    ))}
  </svg>
);

export const HangingLanternsDecor: React.FC<{ className?: string }> = ({
  className = '',
}) => (
  <svg
    viewBox="0 0 220 220"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    <defs>
      <radialGradient id="lanternGlow1" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stopColor="#F5D37E" stopOpacity="0.65" />
        <stop offset="100%" stopColor="#C99D44" stopOpacity="0" />
      </radialGradient>
    </defs>
    {/* Left tall lantern */}
    <line x1="70" y1="0" x2="70" y2="56" stroke="#C99D44" strokeWidth="1.5" />
    <circle cx="70" cy="96" r="46" fill="url(#lanternGlow1)" />
    <path
      d="M70 56L54 74V116L70 132L86 116V74L70 56Z"
      fill="#184735"
      stroke="#E2BA64"
      strokeWidth="1.6"
    />
    <path
      d="M70 68L61 79V110L70 120L79 110V79L70 68Z"
      fill="#E2BA64"
      fillOpacity="0.65"
    />
    {/* Right medium lantern */}
    <line x1="154" y1="0" x2="154" y2="86" stroke="#C99D44" strokeWidth="1.5" />
    <circle cx="154" cy="122" r="40" fill="url(#lanternGlow1)" />
    <path
      d="M154 86L140 101V138L154 152L168 138V101L154 86Z"
      fill="#184735"
      stroke="#E2BA64"
      strokeWidth="1.6"
    />
    <path
      d="M154 96L146 106V133L154 142L162 133V106L154 96Z"
      fill="#E2BA64"
      fillOpacity="0.6"
    />
  </svg>
);

export const BlogVisualCard: React.FC<{
  type: 'mosque' | 'manuscript' | 'lantern';
}> = ({ type }) => {
  if (type === 'mosque') {
    return (
      <div className="relative h-44 w-full overflow-hidden bg-gradient-to-b from-[#DCE6EB] via-[#EFE7D6] to-[#D9C7A7]">
        <svg
          viewBox="0 0 360 200"
          className="h-full w-full"
          fill="none"
          aria-hidden="true"
        >
          <circle cx="258" cy="64" r="30" fill="#F6DFAC" fillOpacity="0.8" />
          <path
            d="M84 200V108L90 88L96 108V200H84Z"
            fill="#8D8B84"
          />
          <path
            d="M272 200V100L278 80L284 100V200H272Z"
            fill="#8D8B84"
          />
          <path
            d="M132 144C132 104 162 78 182 68C202 78 232 104 232 144H132Z"
            fill="#9EA099"
          />
          <rect x="64" y="144" width="242" height="56" fill="#B5B0A3" />
          {[112, 146, 182, 218, 252].map((cx) => (
            <path
              key={cx}
              d={`M${cx - 8} 200V170C${cx - 8} 163 ${cx} 158 ${cx} 158C${cx} 158 ${cx + 8} 163 ${cx + 8} 170V200H${cx - 8}Z`}
              fill="#6C736B"
            />
          ))}
        </svg>
      </div>
    );
  }

  if (type === 'manuscript') {
    return (
      <div className="relative h-44 w-full overflow-hidden bg-gradient-to-br from-[#F0E9DA] via-[#E4D6BC] to-[#C9B38D]">
        <svg
          viewBox="0 0 360 200"
          className="h-full w-full"
          fill="none"
          aria-hidden="true"
        >
          {/* Open book */}
          <path
            d="M72 152L176 138V58L82 72L72 152Z"
            fill="#FAF7F0"
            stroke="#B69E75"
            strokeWidth="1.5"
          />
          <path
            d="M284 152L180 138V58L274 72L284 152Z"
            fill="#F4EFE3"
            stroke="#B69E75"
            strokeWidth="1.5"
          />
          <line x1="96" y1="88" x2="158" y2="80" stroke="#C9B796" strokeWidth="2" />
          <line x1="96" y1="104" x2="158" y2="96" stroke="#C9B796" strokeWidth="2" />
          <line x1="96" y1="120" x2="158" y2="112" stroke="#C9B796" strokeWidth="2" />
          <line x1="196" y1="80" x2="258" y2="88" stroke="#C9B796" strokeWidth="2" />
          <line x1="196" y1="96" x2="258" y2="104" stroke="#C9B796" strokeWidth="2" />
          <line x1="196" y1="112" x2="258" y2="120" stroke="#C9B796" strokeWidth="2" />
          {/* Wooden prayer beads */}
          {[142, 156, 172, 188, 204, 218].map((x, idx) => (
            <circle
              key={x}
              cx={x}
              cy={158 + (idx % 2 === 0 ? 4 : 0)}
              r="5.5"
              fill="#6D4C2F"
            />
          ))}
        </svg>
      </div>
    );
  }

  return (
    <div className="relative h-44 w-full overflow-hidden bg-gradient-to-b from-[#2A261E] via-[#3A3022] to-[#1C1914]">
      <svg
        viewBox="0 0 360 200"
        className="h-full w-full"
        fill="none"
        aria-hidden="true"
      >
        <defs>
          <radialGradient id="blogLantern" cx="50%" cy="52%" r="45%">
            <stop offset="0%" stopColor="#F4C764" stopOpacity="0.8" />
            <stop offset="100%" stopColor="#2A261E" stopOpacity="0" />
          </radialGradient>
        </defs>
        <rect width="360" height="200" fill="url(#blogLantern)" />
        <path
          d="M180 34L154 64V138L180 162L206 138V64L180 34Z"
          fill="#221D15"
          stroke="#D7A74F"
          strokeWidth="2.2"
        />
        <path
          d="M180 54L164 74V128L180 144L196 128V74L180 54Z"
          fill="#F4C764"
          fillOpacity="0.72"
        />
        <rect x="132" y="162" width="96" height="10" rx="2" fill="#8C6B35" />
      </svg>
    </div>
  );
};
