// src/components/visuals/MicroscopeViewCanvas.tsx
import React from 'react';
import { useSimulation } from '../../context/SimulationContext';
import type { OrganId } from '../../types/excretion';

interface MicroLabelProps {
  organId: OrganId;
  label: string;
  x: number;
  y: number;
  isSelected: boolean;
  isRevealed: boolean;
  onSelect: (organ: OrganId) => void;
  onToggleReveal: (key: string) => void;
  blindMode: boolean;
}

const MicroLabelPill: React.FC<MicroLabelProps> = ({
  organId,
  label,
  x,
  y,
  isSelected,
  isRevealed,
  onSelect,
  onToggleReveal,
  blindMode,
}) => {
  const display = isRevealed ? label : '?';
  const width = isRevealed ? Math.max(90, label.length * 14 + 26) : 44;

  const handleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    onSelect(organId);
    if (blindMode) {
      onToggleReveal(organId);
    }
  };

  return (
    <g
      transform={`translate(${x}, ${y})`}
      onClick={handleClick}
      style={{ cursor: 'pointer' }}
      role="button"
      aria-label={isRevealed ? label : '가려진 현미경 구조명'}
    >
      <rect
        x={-width / 2}
        y={-15}
        width={width}
        height={30}
        rx={15}
        fill={
          !isRevealed
            ? '#334155'
            : isSelected
            ? '#f59e0b'
            : '#0f172a'
        }
        stroke={
          !isRevealed
            ? '#38bdf8'
            : isSelected
            ? '#fef08a'
            : '#64748b'
        }
        strokeWidth={isSelected ? 2.5 : 1.5}
      />
      <text
        x={0}
        y={5}
        textAnchor="middle"
        fontSize={14}
        fontWeight={700}
        fill={!isRevealed ? '#38bdf8' : isSelected ? '#0f172a' : '#f8fafc'}
        style={{ userSelect: 'none' }}
      >
        {display}
      </text>
    </g>
  );
};

/**
 * High-detail optical microscope H&E-stained style histology illustration
 * of a renal cortex/medulla field: Malpighian corpuscle (glomerulus + Bowman's capsule),
 * renal tubule, peritubular capillaries, and collecting duct.
 */
export const MicroscopeViewCanvas: React.FC = () => {
  const {
    selectedOrgan,
    setSelectedOrgan,
    blindMode,
    isLabelRevealed,
    toggleRevealLabel,
  } = useSimulation();

  const isActive = (organ: OrganId) => selectedOrgan === organ;
  const select = (organ: OrganId) => (e: React.MouseEvent) => {
    e.stopPropagation();
    setSelectedOrgan(organ);
  };

  // Hematoxylin-stained purple nuclei around Bowman's capsule & tubules
  const bowmanNuclei = [
    { cx: 146, cy: 178 },
    { cx: 162, cy: 136 },
    { cx: 205, cy: 112 },
    { cx: 256, cy: 118 },
    { cx: 294, cy: 152 },
    { cx: 298, cy: 206 },
    { cx: 274, cy: 252 },
    { cx: 222, cy: 276 },
    { cx: 170, cy: 264 },
    { cx: 144, cy: 226 },
  ];

  const glomerulusNuclei = [
    { cx: 196, cy: 172 },
    { cx: 226, cy: 164 },
    { cx: 244, cy: 190 },
    { cx: 214, cy: 204 },
    { cx: 186, cy: 206 },
    { cx: 208, cy: 230 },
    { cx: 238, cy: 224 },
    { cx: 254, cy: 202 },
  ];

  const tubuleNuclei = [
    { cx: 368, cy: 168 },
    { cx: 392, cy: 154 },
    { cx: 416, cy: 168 },
    { cx: 420, cy: 196 },
    { cx: 396, cy: 210 },
    { cx: 372, cy: 198 },
    { cx: 356, cy: 278 },
    { cx: 382, cy: 266 },
    { cx: 406, cy: 282 },
    { cx: 404, cy: 310 },
    { cx: 378, cy: 320 },
    { cx: 354, cy: 306 },
  ];

  return (
    <svg
      viewBox="0 0 640 500"
      width="100%"
      style={{ maxWidth: 640, height: 'auto', display: 'block', margin: '0 auto' }}
      role="img"
      aria-label="광학 현미경 H&E 염색 조직 관찰도"
    >
      <defs>
        <clipPath id="microscopeAperture">
          <circle cx="320" cy="250" r="222" />
        </clipPath>
        <radialGradient id="heBackground" cx="50%" cy="50%" r="55%">
          <stop offset="0%" stopColor="#fdf2f8" />
          <stop offset="80%" stopColor="#fce7f3" />
          <stop offset="100%" stopColor="#f5d0fe" />
        </radialGradient>
      </defs>

      {/* Microscope outer eyepiece bezel */}
      <circle cx="320" cy="250" r="234" fill="#0f172a" stroke="#475569" strokeWidth={4} />
      <circle cx="320" cy="250" r="224" fill="url(#heBackground)" />

      {/* Clipped histology field */}
      <g clipPath="url(#microscopeAperture)">
        {/* Subtle interstitial tissue texture */}
        <circle cx="280" cy="360" r="65" fill="#fbcfe8" opacity={0.45} />
        <circle cx="445" cy="260" r="55" fill="#fbcfe8" opacity={0.4} />

        {/* 1. Malpighian Corpuscle outer ring highlight */}
        <g
          id="malpighian_corpuscle"
          onClick={select('malpighian_corpuscle')}
          style={{ cursor: 'pointer' }}
        >
          <circle
            cx="220"
            cy="196"
            r="96"
            fill="none"
            stroke={isActive('malpighian_corpuscle') ? '#f59e0b' : '#a855f7'}
            strokeWidth={isActive('malpighian_corpuscle') ? 4 : 1.5}
            strokeDasharray="6 4"
            opacity={isActive('malpighian_corpuscle') ? 1 : 0.6}
          />
        </g>

        {/* 2. Bowman's Capsule (보먼주머니) — squamous epithelial cup + capsular space */}
        <g
          id="bowmans_capsule"
          onClick={select('bowmans_capsule')}
          style={{ cursor: 'pointer' }}
        >
          <ellipse
            cx="220"
            cy="196"
            rx="84"
            ry="82"
            fill="#fff1f2"
            stroke={isActive('bowmans_capsule') ? '#f59e0b' : '#9333ea'}
            strokeWidth={isActive('bowmans_capsule') ? 5 : 3.5}
          />
          <ellipse
            cx="220"
            cy="196"
            rx="76"
            ry="74"
            fill="#fdf2f8"
            stroke="#d8b4fe"
            strokeWidth={1.5}
          />
          {bowmanNuclei.map((n, i) => (
            <ellipse
              key={i}
              cx={n.cx}
              cy={n.cy}
              rx={5.5}
              ry={3.2}
              fill="#5b21b6"
            />
          ))}
        </g>

        {/* 3. Glomerulus (사구체) — dense H&E capillary tuft inside Bowman's capsule */}
        <g
          id="glomerulus"
          onClick={select('glomerulus')}
          style={{ cursor: 'pointer' }}
        >
          {/* Afferent / Efferent capillary stems */}
          <path
            d="M126,184 C155,184 166,190 182,192"
            fill="none"
            stroke="#e11d48"
            strokeWidth={10}
            strokeLinecap="round"
          />
          {/* Capillary tuft */}
          <path
            d="M178,188 C176,158 205,142 232,150 C258,158 268,185 258,214 C248,240 218,248 192,236 C172,226 170,202 178,188 Z"
            fill="#f472b6"
            stroke={isActive('glomerulus') ? '#fbbf24' : '#be185d'}
            strokeWidth={isActive('glomerulus') ? 4 : 2.5}
          />
          {/* Inner capillary loops */}
          <path
            d="M188,186 C204,162 238,166 242,192 C246,218 214,234 194,218 C182,208 200,188 220,192 C234,195 236,214 218,218"
            fill="none"
            stroke="#be123c"
            strokeWidth={4.5}
            strokeLinecap="round"
          />
          {/* RBCs inside glomerulus */}
          <circle cx="204" cy="182" r="3.5" fill="#e11d48" />
          <circle cx="232" cy="178" r="3.5" fill="#e11d48" />
          <circle cx="222" cy="210" r="3.5" fill="#e11d48" />
          <circle cx="196" cy="212" r="3.5" fill="#e11d48" />
          {/* Endothelial/podocyte purple nuclei */}
          {glomerulusNuclei.map((n, i) => (
            <circle key={i} cx={n.cx} cy={n.cy} r={4.2} fill="#4c1d95" />
          ))}
        </g>

        {/* 4. Renal Tubules (세뇨관) — cuboidal epithelium cross-sections */}
        <g
          id="renal_tubule"
          onClick={select('renal_tubule')}
          style={{ cursor: 'pointer' }}
        >
          {/* Connection from Bowman's capsule */}
          <path
            d="M294,216 C322,222 338,200 356,184"
            fill="none"
            stroke="#f9a8d4"
            strokeWidth={24}
            strokeLinecap="round"
          />
          <path
            d="M294,216 C322,222 338,200 356,184"
            fill="none"
            stroke="#fdf2f8"
            strokeWidth={9}
            strokeLinecap="round"
          />
          {/* Upper tubule cross-section */}
          <ellipse
            cx="394"
            cy="182"
            rx="42"
            ry="36"
            fill="#f9a8d4"
            stroke={isActive('renal_tubule') ? '#f59e0b' : '#9d174d'}
            strokeWidth={isActive('renal_tubule') ? 4 : 2}
          />
          <ellipse cx="394" cy="182" rx="16" ry="13" fill="#fdf2f8" stroke="#f472b6" strokeWidth={1.5} />

          {/* Lower tubule cross-section */}
          <ellipse
            cx="380"
            cy="294"
            rx="44"
            ry="38"
            fill="#f9a8d4"
            stroke={isActive('renal_tubule') ? '#f59e0b' : '#9d174d'}
            strokeWidth={isActive('renal_tubule') ? 4 : 2}
          />
          <ellipse cx="380" cy="294" rx="17" ry="14" fill="#fdf2f8" stroke="#f472b6" strokeWidth={1.5} />

          {/* Purple hematoxylin nuclei in cuboidal cells */}
          {tubuleNuclei.map((n, i) => (
            <circle key={i} cx={n.cx} cy={n.cy} r={4.5} fill="#5b21b6" />
          ))}
        </g>

        {/* 5. Peritubular Capillaries (모세혈관) wrapping around tubules */}
        <g
          id="peritubular_capillaries"
          onClick={select('peritubular_capillaries')}
          style={{ cursor: 'pointer' }}
        >
          <path
            d="M326,154 C350,126 424,126 446,162 C464,194 446,236 416,246 C384,256 340,242 332,270"
            fill="none"
            stroke={isActive('peritubular_capillaries') ? '#fbbf24' : '#e11d48'}
            strokeWidth={isActive('peritubular_capillaries') ? 8 : 6}
            strokeLinecap="round"
          />
          <circle cx="356" cy="136" r="3.5" fill="#fecdd3" />
          <circle cx="436" cy="150" r="3.5" fill="#fecdd3" />
          <circle cx="442" cy="218" r="3.5" fill="#fecdd3" />
          <circle cx="378" cy="248" r="3.5" fill="#fecdd3" />
        </g>

        {/* 6. Collecting Duct (집합관) — wider duct with columnar cells */}
        <g
          id="collecting_duct"
          onClick={select('collecting_duct')}
          style={{ cursor: 'pointer' }}
        >
          <path
            d="M452,320 C486,320 508,354 504,394 C500,428 470,448 438,442 C406,436 390,402 396,368 C402,338 424,320 452,320 Z"
            fill="#f5d0fe"
            stroke={isActive('collecting_duct') ? '#f59e0b' : '#7e22ce'}
            strokeWidth={isActive('collecting_duct') ? 4 : 2.5}
          />
          <ellipse cx="448" cy="382" rx="24" ry="26" fill="#fdf4ff" stroke="#c084fc" strokeWidth={1.5} />
          {[
            { cx: 448, cy: 336 },
            { cx: 484, cy: 356 },
            { cx: 488, cy: 398 },
            { cx: 460, cy: 426 },
            { cx: 418, cy: 416 },
            { cx: 410, cy: 374 },
            { cx: 424, cy: 342 },
          ].map((n, i) => (
            <circle key={i} cx={n.cx} cy={n.cy} r={4.8} fill="#4c1d95" />
          ))}
        </g>
      </g>

      {/* Magnification badge */}
      <g transform="translate(320, 44)">
        <rect x="-78" y="-13" width="156" height="26" rx="13" fill="#0f172a" stroke="#475569" strokeWidth={1.5} />
        <text x="0" y="5" textAnchor="middle" fontSize={13} fontWeight={700} fill="#e2e8f0">
          H&amp;E 염색 (×400 모식도)
        </text>
      </g>

      {/* Leader lines */}
      <line x1="160" y1="115" x2="112" y2="88" stroke="#a855f7" strokeWidth={1.5} strokeDasharray="3 3" />
      <line x1="198" y1="186" x2="96" y2="176" stroke="#be185d" strokeWidth={1.5} strokeDasharray="3 3" />
      <line x1="166" y1="258" x2="108" y2="318" stroke="#9333ea" strokeWidth={1.5} strokeDasharray="3 3" />
      <line x1="436" y1="144" x2="516" y2="122" stroke="#e11d48" strokeWidth={1.5} strokeDasharray="3 3" />
      <line x1="422" y1="286" x2="532" y2="262" stroke="#9d174d" strokeWidth={1.5} strokeDasharray="3 3" />
      <line x1="472" y1="406" x2="530" y2="430" stroke="#7e22ce" strokeWidth={1.5} strokeDasharray="3 3" />

      {/* Interactive Labels */}
      <MicroLabelPill
        organId="malpighian_corpuscle"
        label="말피기소체"
        x={96}
        y={80}
        isSelected={isActive('malpighian_corpuscle')}
        isRevealed={isLabelRevealed('malpighian_corpuscle')}
        onSelect={setSelectedOrgan}
        onToggleReveal={toggleRevealLabel}
        blindMode={blindMode}
      />
      <MicroLabelPill
        organId="glomerulus"
        label="사구체"
        x={76}
        y={176}
        isSelected={isActive('glomerulus')}
        isRevealed={isLabelRevealed('glomerulus')}
        onSelect={setSelectedOrgan}
        onToggleReveal={toggleRevealLabel}
        blindMode={blindMode}
      />
      <MicroLabelPill
        organId="bowmans_capsule"
        label="보먼주머니"
        x={96}
        y={330}
        isSelected={isActive('bowmans_capsule')}
        isRevealed={isLabelRevealed('bowmans_capsule')}
        onSelect={setSelectedOrgan}
        onToggleReveal={toggleRevealLabel}
        blindMode={blindMode}
      />
      <MicroLabelPill
        organId="peritubular_capillaries"
        label="모세혈관"
        x={534}
        y={116}
        isSelected={isActive('peritubular_capillaries')}
        isRevealed={isLabelRevealed('peritubular_capillaries')}
        onSelect={setSelectedOrgan}
        onToggleReveal={toggleRevealLabel}
        blindMode={blindMode}
      />
      <MicroLabelPill
        organId="renal_tubule"
        label="세뇨관"
        x={548}
        y={258}
        isSelected={isActive('renal_tubule')}
        isRevealed={isLabelRevealed('renal_tubule')}
        onSelect={setSelectedOrgan}
        onToggleReveal={toggleRevealLabel}
        blindMode={blindMode}
      />
      <MicroLabelPill
        organId="collecting_duct"
        label="집합관"
        x={542}
        y={434}
        isSelected={isActive('collecting_duct')}
        isRevealed={isLabelRevealed('collecting_duct')}
        onSelect={setSelectedOrgan}
        onToggleReveal={toggleRevealLabel}
        blindMode={blindMode}
      />
    </svg>
  );
};
