import React, { useId } from 'react';
import { getTierMeta } from '../data/achievements';

const SHAPE_PATHS = {
  shield: {
    outer: 'M32 3 L56 12 V31 C56 46 45 56 32 61 C19 56 8 46 8 31 V12 Z',
    inner: 'M32 8 L51 15.5 V31 C51 43 42 51.5 32 55.5 C22 51.5 13 43 13 31 V15.5 Z'
  },
  hexagon: {
    outer: 'M32 3 L57 17.5 V46.5 L32 61 L7 46.5 V17.5 Z',
    inner: 'M32 8.5 L52 20 V44 L32 55.5 L12 44 V20 Z'
  },
  diamond: {
    outer: 'M32 3 L59 32 L32 61 L5 32 Z',
    inner: 'M32 9.5 L52.5 32 L32 54.5 L11.5 32 Z'
  },
  octagon: {
    outer: 'M21 4 H43 L60 21 V43 L43 60 H21 L4 43 V21 Z',
    inner: 'M23 9.5 H41 L54.5 23 V41 L41 54.5 H23 L9.5 41 V23 Z'
  },
  prism: {
    outer: 'M32 4 L58 23 L48 58 H16 L6 23 Z',
    inner: 'M32 10 L52 24.5 L44 52.5 H20 L12 24.5 Z'
  }
};

function renderVectorGlyph(icon, strokeColor) {
  const common = {
    stroke: strokeColor,
    strokeWidth: 2.2,
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
    fill: 'none'
  };

  switch (icon) {
    case 'anvil':
      return (
        <g {...common}>
          <path d="M21 27 H43 L40 34 H24 Z" />
          <path d="M26 34 V40 H38 V34" />
          <path d="M21 42 H43" />
        </g>
      );
    case 'bolt':
      return <path d="M34 19 L24 33 H32 L30 45 L40 31 H32 Z" {...common} />;
    case 'barbell':
      return (
        <g {...common}>
          <path d="M19 32 H45" />
          <path d="M22 25 V39" />
          <path d="M42 25 V39" />
          <path d="M18 28 V36" />
          <path d="M46 28 V36" />
        </g>
      );
    case 'layers':
      return (
        <g {...common}>
          <path d="M32 21 L44 27 L32 33 L20 27 Z" />
          <path d="M20 33 L32 39 L44 33" />
          <path d="M20 39 L32 45 L44 39" />
        </g>
      );
    case 'pulse':
      return <path d="M18 33 H24 L28 24 L34 40 L38 30 L41 33 H46" {...common} />;
    case 'wind':
      return (
        <g {...common}>
          <path d="M20 27 H39 C42 27 44 25 44 23 C44 21 42 19 40 19" />
          <path d="M18 33 H44" />
          <path d="M22 39 H37 C39.5 39 41 40.5 41 42.5" />
        </g>
      );
    case 'combo':
      return (
        <g {...common}>
          <circle cx="27" cy="32" r="6" />
          <circle cx="37" cy="32" r="6" />
        </g>
      );
    case 'droplet':
      return (
        <path
          d="M32 20 C32 20 41 29 41 35 C41 40 37 44 32 44 C27 44 23 40 23 35 C23 29 32 20 32 20 Z"
          {...common}
        />
      );
    case 'triad':
      return (
        <g {...common}>
          <path d="M32 20 L43 40 H21 Z" />
          <circle cx="32" cy="33" r="2.2" />
        </g>
      );
    case 'check':
      return <path d="M22 33 L29 40 L43 24" {...common} />;
    case 'flame':
      return (
        <path
          d="M33 20 C33 20 40 26 40 33 C40 38.5 36.5 43 32 43 C27.5 43 24 39 24 34 C24 30 27 27 28.5 25 C28.5 28 30.5 29.5 32 28 C33 26.5 32 23 33 20 Z"
          {...common}
        />
      );
    case 'calendar':
      return (
        <g {...common}>
          <rect x="21" y="23" width="22" height="19" rx="2" />
          <path d="M21 29 H43" />
          <path d="M27 20 V25" />
          <path d="M37 20 V25" />
        </g>
      );
    case 'spark':
      return (
        <path
          d="M32 19 L34.8 29.2 L45 32 L34.8 34.8 L32 45 L29.2 34.8 L19 32 L29.2 29.2 Z"
          {...common}
        />
      );
    case 'hammer':
      return (
        <g {...common}>
          <path d="M24 23 H37 L40 29 H24 Z" />
          <path d="M30 29 V44" />
        </g>
      );
    case 'clock':
      return (
        <g {...common}>
          <circle cx="32" cy="32" r="10.5" />
          <path d="M32 26 V32 L36.5 34.5" />
        </g>
      );
    case 'note':
      return (
        <g {...common}>
          <rect x="22" y="21" width="20" height="22" rx="2" />
          <path d="M26 28 H38" />
          <path d="M26 33 H38" />
          <path d="M26 38 H33" />
        </g>
      );
    case 'muscle':
    default:
      return (
        <g {...common}>
          <path d="M23 38 C23 30 27 23 33 23 C37 23 41 26 41 31 C41 35 37 38 33 38 H23 Z" />
          <path d="M28 31 C30 29 33 29 35 31" />
        </g>
      );
  }
}

const SIZE_CLASSES = {
  xs: 'w-8 h-8',
  sm: 'w-11 h-11',
  md: 'w-14 h-14',
  lg: 'w-16 h-16'
};

export function ForgeBadge({
  shape = 'shield',
  icon = 'anvil',
  level = 0,
  size = 'md',
  className = ''
}) {
  const uid = useId().replace(/:/g, '');
  const paths = SHAPE_PATHS[shape] || SHAPE_PATHS.shield;
  const tier = getTierMeta(level);
  const isWireframe = level <= 0;
  const isObsidian = level >= 5;
  const isPrestige = level >= 6;

  return (
    <div className={`relative shrink-0 inline-flex items-center justify-center ${SIZE_CLASSES[size] || SIZE_CLASSES.md} ${className}`}>
      <svg viewBox="0 0 64 64" className="w-full h-full overflow-visible" aria-hidden="true">
        <defs>
          <linearGradient id={`metal_${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={tier.accentHex} stopOpacity={isObsidian ? '0.95' : '0.85'} />
            <stop offset="50%" stopColor={tier.metalHex} />
            <stop offset="100%" stopColor={tier.borderHex} />
          </linearGradient>
          <linearGradient id={`core_${uid}`} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor={isObsidian ? '#18181b' : tier.innerHex} />
            <stop offset="100%" stopColor="#09090b" />
          </linearGradient>
        </defs>

        {isWireframe ? (
          <>
            <path
              d={paths.outer}
              fill="rgba(24, 24, 27, 0.35)"
              stroke="#3f3f46"
              strokeWidth="1.75"
              strokeDasharray="3.5 3"
            />
            <path
              d={paths.inner}
              fill="none"
              stroke="#27272a"
              strokeWidth="1.2"
              strokeDasharray="2 2.5"
            />
            {renderVectorGlyph(icon, '#52525b')}
          </>
        ) : (
          <>
            {/* Moldura externa metálica */}
            <path
              d={paths.outer}
              fill={`url(#metal_${uid})`}
              stroke={isPrestige ? '#fde047' : tier.borderHex}
              strokeWidth={isPrestige ? '1.8' : '1.4'}
            />
            {/* Núcleo interno tátil */}
            <path
              d={paths.inner}
              fill={`url(#core_${uid})`}
              stroke={isObsidian ? '#f97316' : 'rgba(255,255,255,0.22)'}
              strokeWidth={isObsidian ? '1.6' : '1.1'}
            />
            {/* Marca discreta de prestígio no topo */}
            {isPrestige && (
              <circle cx="32" cy="11" r="2.2" fill="#facc15" />
            )}
            {renderVectorGlyph(icon, isObsidian ? '#fb923c' : tier.accentHex)}
          </>
        )}
      </svg>
    </div>
  );
}
