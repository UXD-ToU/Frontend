import { useId } from 'react';
import styled, { keyframes } from 'styled-components';
import { asset } from '../styles';

const showAnimation = keyframes`
  0%, 12%, 88%, 100% { opacity: 0; }
  23%, 77% { opacity: 1; }
`;

const tiedLoop = 'M179 110 C151 75 121 55 103 65 C68 74 68 127 100 137 C123 144 152 125 179 119 Z';
const looseLoop = 'M179 120 C147 105 120 78 93 76 C67 74 59 104 31 117 C61 121 75 103 94 104 C124 107 145 131 179 132 Z';
const tiedTail = 'M176 119 C161 122 137 137 112 171 L136 165 L145 185 C154 160 166 145 182 128 Z';
const looseTail = 'M176 123 C157 131 127 153 88 159 L103 167 L96 182 C136 174 166 152 182 131 Z';
const tiedFold = 'M177 108 C154 93 131 84 113 90 M171 115 C149 108 137 112 128 118';
const looseFold = 'M177 125 C150 117 115 82 95 91 M171 124 C147 120 128 100 112 99';

const Frame = styled.svg`
  display: block;
  width: min(calc(100% - 34px), 359px, 52dvh);
  height: auto;
  margin-inline: auto;

  .reduced-motion-gift { display: none; }
  .untying { opacity: 0; animation: ${showAnimation} 3.6s ease-in-out infinite; }

  @media (prefers-reduced-motion: reduce) {
    .tied-gift, .untying { display: none; }
    .reduced-motion-gift { display: block; }
  }
`;

const gift = asset('analysis-gift.png');

function RibbonMotion({ tied, loose }: { tied: string; loose: string }) {
  return <animate attributeName="d" dur="3.6s" repeatCount="indefinite"
    values={`${tied};${tied};${loose};${loose};${tied};${tied}`}
    keyTimes="0;.12;.42;.58;.88;1" calcMode="spline"
    keySplines=".42 0 .58 1;.42 0 .58 1;.42 0 .58 1;.42 0 .58 1;.42 0 .58 1" />;
}

export function AnalysisGift() {
  const id = useId();
  return (
    <Frame width="359" height="359" viewBox="0 0 359 359" aria-hidden="true">
      <defs>
        <linearGradient id={`${id}-lid`} x2="0%" y2="100%">
          <stop stopColor="#ffe0ec" /><stop offset="1" stopColor="#f9c5da" />
        </linearGradient>
        <linearGradient id={`${id}-ribbon`} x2="0%" y2="100%">
          <stop stopColor="#ffa9c8" /><stop offset="1" stopColor="#f997bd" />
        </linearGradient>
        <clipPath id={`${id}-base`}><rect y="194" width="359" height="165" /></clipPath>
      </defs>
      <image className="tied-gift" href={gift} width="359" height="359">
        <animate attributeName="opacity" dur="3.6s" repeatCount="indefinite"
          values="1;1;0;0;1;1" keyTimes="0;.12;.23;.77;.88;1" />
      </image>
      <g className="untying">
        <image href={gift} width="359" height="359" clipPath={`url(#${id}-base)`} />
        <path d="M64 151 Q64 135 90 122 H269 Q295 135 295 151 V181 Q295 194 282 194 H77 Q64 194 64 181 Z"
          fill={`url(#${id}-lid)`} />
        <path d="M157 122 H199 V194 H157 Z" fill="#ffbfd6" />
        <path d="M67 148 H292" stroke="#ffe3ed" strokeOpacity=".7" />
        {[false, true].map((mirrored) => (
          <g key={String(mirrored)} transform={mirrored ? 'translate(359 0) scale(-1 1)' : undefined}>
            <path d={tiedTail} fill="#f9a2c3"><RibbonMotion tied={tiedTail} loose={looseTail} /></path>
            <path d={tiedLoop} fill={`url(#${id}-ribbon)`}><RibbonMotion tied={tiedLoop} loose={looseLoop} /></path>
            <path d={tiedFold} fill="none" stroke="#ffd0e1" strokeWidth="5" strokeLinecap="round">
              <RibbonMotion tied={tiedFold} loose={looseFold} />
            </path>
          </g>
        ))}
        <rect x="161" y="94" width="34" height="35" rx="12" fill="#ffb0cc" stroke="#ffd0e1" strokeWidth="4">
          <animate attributeName="opacity" dur="3.6s" repeatCount="indefinite"
            values="1;1;0;0;1;1" keyTimes="0;.18;.4;.6;.82;1" />
        </rect>
      </g>
      <image className="reduced-motion-gift" href={gift} width="359" height="359" />
    </Frame>
  );
}
