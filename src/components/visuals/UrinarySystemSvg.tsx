// src/components/visuals/UrinarySystemSvg.tsx
import React from 'react';
import { useSimulation } from '../../context/SimulationContext';
import type { OrganId } from '../../types/excretion';

interface LabelPillProps {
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

const SvgLabelPill: React.FC<LabelPillProps> = ({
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
  const width = isRevealed ? Math.max(88, label.length * 16 + 24) : 44;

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
      aria-label={isRevealed ? label : '가려진 기관명'}
    >
      <rect
        x={-width / 2}
        y={-17}
        width={width}
        height={34}
        rx={17}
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
        y={6}
        textAnchor="middle"
        fontSize={16}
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
 * Full human urinary system interactive SVG.
 * Connects abdominal aorta/vena cava -> renal_artery / renal_vein ->
 * left & right kidneys -> ureters -> bladder -> urethra.
 * Syncs with SimulationContext `selectedOrgan` and `blindMode`.
 */
export const UrinarySystemSvg: React.FC = () => {
  const {
    selectedOrgan,
    setSelectedOrgan,
    blindMode,
    isLabelRevealed,
    toggleRevealLabel,
  } = useSimulation();

  const isActive = (organ: OrganId) => selectedOrgan === organ;
  const select = (organ: OrganId) => () => setSelectedOrgan(organ);

  return (
    <svg
      viewBox="0 0 640 620"
      width="100%"
      style={{ maxWidth: 640, height: 'auto', display: 'block', margin: '0 auto' }}
      role="img"
      aria-label="인체 배설계 전체 해부도"
    >
      <defs>
        <linearGradient id="kidneyGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#b91c1c" />
          <stop offset="100%" stopColor="#7f1d1d" />
        </linearGradient>
        <linearGradient id="kidneyActiveGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#ef4444" />
          <stop offset="100%" stopColor="#b91c1c" />
        </linearGradient>
        <linearGradient id="bladderGrad" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#fde047" />
          <stop offset="100%" stopColor="#ca8a04" />
        </linearGradient>
      </defs>

      {/* Subtle torso silhouette */}
      <path
        d="M110,20 C90,140 85,280 95,430 C105,520 140,590 220,605 L420,605 C500,590 535,520 545,430 C555,280 550,140 530,20 Z"
        fill="#1e293b"
        stroke="#334155"
        strokeWidth={2}
      />

      {/* Central Inferior Vena Cava (대정맥) & Abdominal Aorta (대동맥) */}
      <path
        d="M336,30 L336,355"
        stroke="#2563eb"
        strokeWidth={18}
        strokeLinecap="round"
        opacity={0.85}
      />
      <path
        d="M304,30 L304,355"
        stroke="#dc2626"
        strokeWidth={18}
        strokeLinecap="round"
        opacity={0.9}
      />

      {/* Renal Arteries (콩팥동맥: 대동맥 -> 좌/우 콩팥 오목한 곳) */}
      <g
        id="renal_artery"
        onClick={select('renal_artery')}
        style={{ cursor: 'pointer' }}
      >
        {/* Right kidney artery (viewer's left) */}
        <path
          d="M304,175 C270,175 245,182 215,190"
          fill="none"
          stroke={isActive('renal_artery') ? '#fca5a5' : '#ef4444'}
          strokeWidth={isActive('renal_artery') ? 13 : 10}
          strokeLinecap="round"
        />
        {/* Left kidney artery (viewer's right) */}
        <path
          d="M304,165 C355,165 390,172 425,182"
          fill="none"
          stroke={isActive('renal_artery') ? '#fca5a5' : '#ef4444'}
          strokeWidth={isActive('renal_artery') ? 13 : 10}
          strokeLinecap="round"
        />
        {/* Flow direction arrows */}
        <polygon points="248,176 234,183 248,189" fill="#fef2f2" />
        <polygon points="392,165 406,173 391,179" fill="#fef2f2" />
      </g>

      {/* Renal Veins (콩팥정맥: 좌/우 콩팥 -> 대정맥) */}
      <g
        id="renal_vein"
        onClick={select('renal_vein')}
        style={{ cursor: 'pointer' }}
      >
        {/* Right kidney vein (viewer's left) */}
        <path
          d="M215,212 C250,210 285,205 336,205"
          fill="none"
          stroke={isActive('renal_vein') ? '#93c5fd' : '#3b82f6'}
          strokeWidth={isActive('renal_vein') ? 13 : 10}
          strokeLinecap="round"
        />
        {/* Left kidney vein (viewer's right) */}
        <path
          d="M425,202 C390,202 365,198 336,198"
          fill="none"
          stroke={isActive('renal_vein') ? '#93c5fd' : '#3b82f6'}
          strokeWidth={isActive('renal_vein') ? 13 : 10}
          strokeLinecap="round"
        />
        <polygon points="274,202 288,207 275,214" fill="#eff6ff" />
        <polygon points="376,194 362,200 376,206" fill="#eff6ff" />
      </g>

      {/* Ureters (오줌관: 좌/우 콩팥 -> 방광 상단) */}
      <g
        id="ureter"
        onClick={select('ureter')}
        style={{ cursor: 'pointer' }}
      >
        <path
          d="M212,226 C225,300 265,375 288,452"
          fill="none"
          stroke={isActive('ureter') ? '#fde047' : '#eab308'}
          strokeWidth={isActive('ureter') ? 10 : 7}
          strokeLinecap="round"
        />
        <path
          d="M428,218 C415,295 375,375 352,452"
          fill="none"
          stroke={isActive('ureter') ? '#fde047' : '#eab308'}
          strokeWidth={isActive('ureter') ? 10 : 7}
          strokeLinecap="round"
        />
      </g>

      {/* Kidneys (우 콩팥 & 좌 콩팥) */}
      <g
        id="kidney"
        onClick={select('kidney')}
        style={{ cursor: 'pointer' }}
      >
        {/* Right Kidney (viewer's left, slightly lower due to liver) */}
        <path
          d="M195,128 C142,124 118,165 120,210 C122,258 148,292 195,286 C220,282 225,252 214,228 C206,212 206,194 214,178 C225,156 220,130 195,128 Z"
          fill={isActive('kidney') ? 'url(#kidneyActiveGrad)' : 'url(#kidneyGrad)'}
          stroke={isActive('kidney') ? '#fbbf24' : '#fca5a5'}
          strokeWidth={isActive('kidney') ? 4 : 2}
        />
        {/* Left Kidney (viewer's right) */}
        <path
          d="M445,120 C498,116 522,157 520,202 C518,250 492,284 445,278 C420,274 415,244 426,220 C434,204 434,186 426,170 C415,148 420,122 445,120 Z"
          fill={isActive('kidney') ? 'url(#kidneyActiveGrad)' : 'url(#kidneyGrad)'}
          stroke={isActive('kidney') ? '#fbbf24' : '#fca5a5'}
          strokeWidth={isActive('kidney') ? 4 : 2}
        />
      </g>

      {/* Urethra (요도: 방광 아래 -> 몸 밖) */}
      <g
        id="urethra"
        onClick={select('urethra')}
        style={{ cursor: 'pointer' }}
      >
        <path
          d="M320,524 L320,592"
          fill="none"
          stroke={isActive('urethra') ? '#fde047' : '#ca8a04'}
          strokeWidth={isActive('urethra') ? 14 : 10}
          strokeLinecap="round"
        />
      </g>

      {/* Bladder (방광) */}
      <g
        id="bladder"
        onClick={select('bladder')}
        style={{ cursor: 'pointer' }}
      >
        <path
          d="M276,445 C258,468 265,515 320,528 C375,515 382,468 364,445 C345,428 295,428 276,445 Z"
          fill="url(#bladderGrad)"
          stroke={isActive('bladder') ? '#fef08a' : '#eab308'}
          strokeWidth={isActive('bladder') ? 4 : 2}
        />
      </g>

      {/* Leader lines for vessels */}
      <line x1="255" y1="178" x2="255" y2="96" stroke="#fca5a5" strokeWidth={1.5} strokeDasharray="3 3" />
      <line x1="385" y1="202" x2="385" y2="96" stroke="#93c5fd" strokeWidth={1.5} strokeDasharray="3 3" />

      {/* High-contrast Korean labels with blindMode support */}
      <SvgLabelPill
        organId="renal_artery"
        label="콩팥동맥"
        x={235}
        y={80}
        isSelected={isActive('renal_artery')}
        isRevealed={isLabelRevealed('renal_artery')}
        onSelect={setSelectedOrgan}
        onToggleReveal={toggleRevealLabel}
        blindMode={blindMode}
      />
      <SvgLabelPill
        organId="renal_vein"
        label="콩팥정맥"
        x={405}
        y={80}
        isSelected={isActive('renal_vein')}
        isRevealed={isLabelRevealed('renal_vein')}
        onSelect={setSelectedOrgan}
        onToggleReveal={toggleRevealLabel}
        blindMode={blindMode}
      />
      <SvgLabelPill
        organId="kidney"
        label="콩팥 (우)"
        x={150}
        y={316}
        isSelected={isActive('kidney')}
        isRevealed={isLabelRevealed('kidney')}
        onSelect={setSelectedOrgan}
        onToggleReveal={toggleRevealLabel}
        blindMode={blindMode}
      />
      <SvgLabelPill
        organId="kidney"
        label="콩팥 (좌)"
        x={490}
        y={308}
        isSelected={isActive('kidney')}
        isRevealed={isLabelRevealed('kidney')}
        onSelect={setSelectedOrgan}
        onToggleReveal={toggleRevealLabel}
        blindMode={blindMode}
      />
      <SvgLabelPill
        organId="ureter"
        label="오줌관"
        x={208}
        y={382}
        isSelected={isActive('ureter')}
        isRevealed={isLabelRevealed('ureter')}
        onSelect={setSelectedOrgan}
        onToggleReveal={toggleRevealLabel}
        blindMode={blindMode}
      />
      <SvgLabelPill
        organId="bladder"
        label="방광"
        x={320}
        y={482}
        isSelected={isActive('bladder')}
        isRevealed={isLabelRevealed('bladder')}
        onSelect={setSelectedOrgan}
        onToggleReveal={toggleRevealLabel}
        blindMode={blindMode}
      />
      <SvgLabelPill
        organId="urethra"
        label="요도"
        x={402}
        y={566}
        isSelected={isActive('urethra')}
        isRevealed={isLabelRevealed('urethra')}
        onSelect={setSelectedOrgan}
        onToggleReveal={toggleRevealLabel}
        blindMode={blindMode}
      />
    </svg>
  );
};
