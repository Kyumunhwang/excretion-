// src/components/visuals/KidneyCrossSectionSvg.tsx
import React from 'react';
import { useSimulation } from '../../context/SimulationContext';
import type { OrganId } from '../../types/excretion';

interface CrossSectionLabelProps {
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

const CrossSectionLabel: React.FC<CrossSectionLabelProps> = ({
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
  const width = isRevealed ? Math.max(92, label.length * 15 + 24) : 44;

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
      aria-label={isRevealed ? label : '가려진 구조명'}
    >
      <rect
        x={-width / 2}
        y={-16}
        width={width}
        height={32}
        rx={16}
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
            : '#475569'
        }
        strokeWidth={isSelected ? 2.5 : 1.5}
      />
      <text
        x={0}
        y={5}
        textAnchor="middle"
        fontSize={15}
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
 * Longitudinal kidney cross-section SVG.
 * Anatomically distinguishes:
 * - Outer cortex (콩팥 겉질) containing Malpighian corpuscles (말피기소체)
 * - Inner medulla pyramids (콩팥 속질) with renal tubules (세뇨관) & collecting ducts (집합관)
 * - Medial funnel cavity: renal pelvis (콩팥깔때기) -> ureter (오줌관)
 * - Renal artery (콩팥동맥) & renal vein (콩팥정맥) at the hilum
 */
export const KidneyCrossSectionSvg: React.FC = () => {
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

  // Coordinates of Malpighian corpuscles distributed in the outer cortex
  const corpuscles = [
    { cx: 185, cy: 110 },
    { cx: 120, cy: 165 },
    { cx: 100, cy: 245 },
    { cx: 118, cy: 330 },
    { cx: 182, cy: 398 },
    { cx: 255, cy: 115 },
  ];

  return (
    <svg
      viewBox="0 0 560 520"
      width="100%"
      style={{ maxWidth: 560, height: 'auto', display: 'block', margin: '0 auto' }}
      role="img"
      aria-label="콩팥 종단면 구조도"
    >
      <defs>
        <radialGradient id="cortexGrad" cx="45%" cy="50%" r="60%">
          <stop offset="0%" stopColor="#991b1b" />
          <stop offset="100%" stopColor="#dc2626" />
        </radialGradient>
        <linearGradient id="medullaGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#7f1d1d" />
          <stop offset="100%" stopColor="#b91c1c" />
        </linearGradient>
        <linearGradient id="pelvisGrad" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#fde047" />
          <stop offset="100%" stopColor="#eab308" />
        </linearGradient>
      </defs>

      {/* 1. Outer Cortex (콩팥 겉질) — outer bean-shaped rim */}
      <g id="kidney_cortex" onClick={select('kidney_cortex')} style={{ cursor: 'pointer' }}>
        <path
          d="M250,55 C120,50 48,145 48,255 C48,365 120,460 250,455 C315,452 342,400 322,340 C306,296 306,216 322,172 C342,112 315,58 250,55 Z"
          fill="url(#cortexGrad)"
          stroke={isActive('kidney_cortex') ? '#fbbf24' : '#fca5a5'}
          strokeWidth={isActive('kidney_cortex') ? 5 : 2.5}
        />
      </g>

      {/* 2. Inner Medulla (콩팥 속질) — renal pyramids arranged radially */}
      <g id="kidney_medulla" onClick={select('kidney_medulla')} style={{ cursor: 'pointer' }}>
        {/* Inner medulla background zone */}
        <path
          d="M245,105 C155,102 102,170 102,255 C102,340 155,408 245,405 C282,404 300,365 292,320 L292,190 C300,145 282,106 245,105 Z"
          fill="#450a0a"
          opacity={0.45}
        />
        {/* Renal pyramids (부채꼴 속질 피라미드) */}
        <path
          d="M170,122 C195,112 225,116 245,134 L256,204 L212,212 Z"
          fill="url(#medullaGrad)"
          stroke={isActive('kidney_medulla') ? '#fbbf24' : '#f87171'}
          strokeWidth={isActive('kidney_medulla') ? 3 : 1.5}
        />
        <path
          d="M118,195 C122,165 138,144 160,136 L206,218 L184,244 Z"
          fill="url(#medullaGrad)"
          stroke={isActive('kidney_medulla') ? '#fbbf24' : '#f87171'}
          strokeWidth={isActive('kidney_medulla') ? 3 : 1.5}
        />
        <path
          d="M114,295 C108,265 110,234 118,208 L184,250 L184,274 Z"
          fill="url(#medullaGrad)"
          stroke={isActive('kidney_medulla') ? '#fbbf24' : '#f87171'}
          strokeWidth={isActive('kidney_medulla') ? 3 : 1.5}
        />
        <path
          d="M158,376 C136,362 122,340 116,310 L188,280 L210,304 Z"
          fill="url(#medullaGrad)"
          stroke={isActive('kidney_medulla') ? '#fbbf24' : '#f87171'}
          strokeWidth={isActive('kidney_medulla') ? 3 : 1.5}
        />
        <path
          d="M242,386 C218,396 190,394 170,382 L216,306 L256,312 Z"
          fill="url(#medullaGrad)"
          stroke={isActive('kidney_medulla') ? '#fbbf24' : '#f87171'}
          strokeWidth={isActive('kidney_medulla') ? 3 : 1.5}
        />
      </g>

      {/* 3. Renal Pelvis (콩팥깔때기) — separate medial funnel cavity, NOT inside medulla */}
      <g id="renal_pelvis" onClick={select('renal_pelvis')} style={{ cursor: 'pointer' }}>
        <path
          d="M208,214 L260,192 C288,196 312,222 332,250 C362,285 376,335 385,392 L352,392 C345,342 330,300 296,274 C272,294 238,310 210,308 C192,285 192,238 208,214 Z"
          fill="url(#pelvisGrad)"
          stroke={isActive('renal_pelvis') ? '#ffffff' : '#ca8a04'}
          strokeWidth={isActive('renal_pelvis') ? 4 : 2}
        />
      </g>

      {/* 4. Ureter (오줌관) extending from renal pelvis */}
      <g id="ureter" onClick={select('ureter')} style={{ cursor: 'pointer' }}>
        <path
          d="M368,392 C376,435 382,468 386,502"
          fill="none"
          stroke={isActive('ureter') ? '#fef08a' : '#eab308'}
          strokeWidth={isActive('ureter') ? 22 : 18}
          strokeLinecap="round"
        />
      </g>

      {/* 5. Renal Artery (콩팥동맥) & Renal Vein (콩팥정맥) at Hilum */}
      <g id="renal_artery" onClick={select('renal_artery')} style={{ cursor: 'pointer' }}>
        <path
          d="M475,182 C405,182 355,192 310,214"
          fill="none"
          stroke={isActive('renal_artery') ? '#fca5a5' : '#ef4444'}
          strokeWidth={isActive('renal_artery') ? 16 : 12}
          strokeLinecap="round"
        />
        <polygon points="362,188 346,198 365,202" fill="#fef2f2" />
      </g>
      <g id="renal_vein" onClick={select('renal_vein')} style={{ cursor: 'pointer' }}>
        <path
          d="M312,248 C360,248 410,242 475,242"
          fill="none"
          stroke={isActive('renal_vein') ? '#93c5fd' : '#3b82f6'}
          strokeWidth={isActive('renal_vein') ? 16 : 12}
          strokeLinecap="round"
        />
        <polygon points="410,236 426,243 410,250" fill="#eff6ff" />
      </g>

      {/* 6. Microscopic Nephron structures overlaid across Cortex -> Medulla -> Pelvis */}
      {/* Malpighian Corpuscles (말피기소체) in Cortex */}
      <g
        id="malpighian_corpuscle"
        onClick={select('malpighian_corpuscle')}
        style={{ cursor: 'pointer' }}
      >
        {corpuscles.map((pt, idx) => (
          <g key={idx}>
            <circle
              cx={pt.cx}
              cy={pt.cy}
              r={isActive('malpighian_corpuscle') ? 11 : 8.5}
              fill="#fef08a"
              stroke="#b91c1c"
              strokeWidth={2}
            />
            <circle cx={pt.cx} cy={pt.cy} r={4.5} fill="#ef4444" />
          </g>
        ))}
      </g>

      {/* Renal Tubules (세뇨관) extending from corpuscles into medulla */}
      <g id="renal_tubule" onClick={select('renal_tubule')} style={{ cursor: 'pointer' }}>
        <path
          d="M185,118 C195,142 175,165 204,184 C216,192 222,205 228,214"
          fill="none"
          stroke={isActive('renal_tubule') ? '#67e8f9' : '#38bdf8'}
          strokeWidth={isActive('renal_tubule') ? 4.5 : 3}
          strokeLinecap="round"
        />
        <path
          d="M128,168 C150,180 158,205 180,218"
          fill="none"
          stroke={isActive('renal_tubule') ? '#67e8f9' : '#38bdf8'}
          strokeWidth={isActive('renal_tubule') ? 4.5 : 3}
          strokeLinecap="round"
        />
      </g>

      {/* Collecting Ducts (집합관) converging through medulla pyramids into renal pelvis */}
      <g id="collecting_duct" onClick={select('collecting_duct')} style={{ cursor: 'pointer' }}>
        <path
          d="M148,252 L206,256 M152,328 L208,284 M206,368 L228,302"
          fill="none"
          stroke={isActive('collecting_duct') ? '#fef08a' : '#fde047'}
          strokeWidth={isActive('collecting_duct') ? 4.5 : 3}
          strokeLinecap="round"
          strokeDasharray="6 3"
        />
      </g>

      {/* Leader lines */}
      <line x1="88" y1="100" x2="108" y2="122" stroke="#fca5a5" strokeWidth={1.5} strokeDasharray="3 3" />
      <line x1="185" y1="102" x2="290" y2="56" stroke="#fde047" strokeWidth={1.5} strokeDasharray="3 3" />
      <line x1="145" y1="262" x2="82" y2="275" stroke="#f87171" strokeWidth={1.5} strokeDasharray="3 3" />
      <line x1="196" y1="176" x2="132" y2="395" stroke="#38bdf8" strokeWidth={1.5} strokeDasharray="3 3" />
      <line x1="175" y1="340" x2="180" y2="445" stroke="#fde047" strokeWidth={1.5} strokeDasharray="3 3" />
      <line x1="255" y1="255" x2="438" y2="318" stroke="#fde047" strokeWidth={1.5} strokeDasharray="3 3" />

      {/* High-contrast labels with blindMode support */}
      <CrossSectionLabel
        organId="kidney_cortex"
        label="콩팥 겉질"
        x={76}
        y={84}
        isSelected={isActive('kidney_cortex')}
        isRevealed={isLabelRevealed('kidney_cortex')}
        onSelect={setSelectedOrgan}
        onToggleReveal={toggleRevealLabel}
        blindMode={blindMode}
      />
      <CrossSectionLabel
        organId="malpighian_corpuscle"
        label="말피기소체"
        x={330}
        y={48}
        isSelected={isActive('malpighian_corpuscle')}
        isRevealed={isLabelRevealed('malpighian_corpuscle')}
        onSelect={setSelectedOrgan}
        onToggleReveal={toggleRevealLabel}
        blindMode={blindMode}
      />
      <CrossSectionLabel
        organId="kidney_medulla"
        label="콩팥 속질"
        x={68}
        y={282}
        isSelected={isActive('kidney_medulla')}
        isRevealed={isLabelRevealed('kidney_medulla')}
        onSelect={setSelectedOrgan}
        onToggleReveal={toggleRevealLabel}
        blindMode={blindMode}
      />
      <CrossSectionLabel
        organId="renal_tubule"
        label="세뇨관"
        x={106}
        y={408}
        isSelected={isActive('renal_tubule')}
        isRevealed={isLabelRevealed('renal_tubule')}
        onSelect={setSelectedOrgan}
        onToggleReveal={toggleRevealLabel}
        blindMode={blindMode}
      />
      <CrossSectionLabel
        organId="collecting_duct"
        label="집합관"
        x={182}
        y={462}
        isSelected={isActive('collecting_duct')}
        isRevealed={isLabelRevealed('collecting_duct')}
        onSelect={setSelectedOrgan}
        onToggleReveal={toggleRevealLabel}
        blindMode={blindMode}
      />
      <CrossSectionLabel
        organId="renal_artery"
        label="콩팥동맥"
        x={472}
        y={150}
        isSelected={isActive('renal_artery')}
        isRevealed={isLabelRevealed('renal_artery')}
        onSelect={setSelectedOrgan}
        onToggleReveal={toggleRevealLabel}
        blindMode={blindMode}
      />
      <CrossSectionLabel
        organId="renal_vein"
        label="콩팥정맥"
        x={472}
        y={268}
        isSelected={isActive('renal_vein')}
        isRevealed={isLabelRevealed('renal_vein')}
        onSelect={setSelectedOrgan}
        onToggleReveal={toggleRevealLabel}
        blindMode={blindMode}
      />
      <CrossSectionLabel
        organId="renal_pelvis"
        label="콩팥깔때기"
        x={460}
        y={326}
        isSelected={isActive('renal_pelvis')}
        isRevealed={isLabelRevealed('renal_pelvis')}
        onSelect={setSelectedOrgan}
        onToggleReveal={toggleRevealLabel}
        blindMode={blindMode}
      />
      <CrossSectionLabel
        organId="ureter"
        label="오줌관"
        x={448}
        y={474}
        isSelected={isActive('ureter')}
        isRevealed={isLabelRevealed('ureter')}
        onSelect={setSelectedOrgan}
        onToggleReveal={toggleRevealLabel}
        blindMode={blindMode}
      />
    </svg>
  );
};
