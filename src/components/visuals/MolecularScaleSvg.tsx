// src/components/visuals/MolecularScaleSvg.tsx
import React from 'react';
import { useSimulation } from '../../context/SimulationContext';
import type { SubstanceId } from '../../types/excretion';
import { SubstanceGlyph } from './SubstanceGlyph';

/**
 * Relative molecular size comparison diagram:
 * 적혈구(100) > 단백질(65) > [사구체 모세혈관 틈새 기준: 25] > 포도당(18) > 아미노산(14) > 요소(10) > 무기염류(6) > 물(4).
 * Uses standardized SubstanceGlyph shapes/colors and syncs with `activeSubstance` and `healthPreset`.
 */
export const MolecularScaleSvg: React.FC = () => {
  const { dataset, activeSubstance, toggleActiveSubstance, healthPreset } = useSimulation();

  // Sort all 7 substances in descending relativeSize order
  const sorted = [...dataset.substances].sort((a, b) => b.relativeSize - a.relativeSize);

  // X positions leaving a clear gap for the glomerular pore barrier between protein (idx 1) and glucose (idx 2)
  const getXPosition = (index: number) => {
    if (index === 0) return 75;
    if (index === 1) return 185;
    // Barrier sits at x = 265
    return 345 + (index - 2) * 96;
  };

  // Visual scale mapping so large vs small molecules are unmistakably distinct
  const getGlyphMultiplier = (relativeSize: number) => {
    if (relativeSize >= 100) return 3.0; // 72px
    if (relativeSize >= 65) return 2.3;  // 55px
    if (relativeSize >= 18) return 1.35; // 32px
    if (relativeSize >= 14) return 1.15; // 28px
    if (relativeSize >= 10) return 1.0;  // 24px
    if (relativeSize >= 6) return 0.85;  // 20px
    return 0.72;                         // 17px
  };

  const isProteinuria = healthPreset === 'proteinuria';

  return (
    <svg
      viewBox="0 0 840 245"
      width="100%"
      style={{ maxWidth: 840, height: 'auto', display: 'block', margin: '0 auto' }}
      role="img"
      aria-label="물질의 상대적 크기 및 사구체 여과 기준 비교"
    >
      {/* Left background zone: Non-filterable (큰 물질) */}
      <rect
        x={12}
        y={12}
        width={240}
        height={220}
        rx={14}
        fill="rgba(225, 29, 72, 0.08)"
        stroke="rgba(248, 113, 113, 0.35)"
        strokeWidth={1.5}
      />
      <text x={132} y={36} textAnchor="middle" fontSize={14} fontWeight={700} fill="#fda4af">
        여과 불가 (혈관 잔류)
      </text>

      {/* Right background zone: Filterable (작은 물질) */}
      <rect
        x={278}
        y={12}
        width={550}
        height={220}
        rx={14}
        fill="rgba(16, 185, 129, 0.08)"
        stroke="rgba(52, 211, 153, 0.35)"
        strokeWidth={1.5}
      />
      <text x={553} y={36} textAnchor="middle" fontSize={14} fontWeight={700} fill="#6ee7b7">
        여과 통과 (사구체 → 보먼주머니)
      </text>

      {/* Glomerular Capillary Pore Barrier (틈새 크기 기준: 25) */}
      <line
        x1={265}
        y1={14}
        x2={265}
        y2={230}
        stroke={isProteinuria ? '#f87171' : '#38bdf8'}
        strokeWidth={3}
        strokeDasharray={isProteinuria ? '10 8' : '6 5'}
      />
      <rect
        x={208}
        y={192}
        width={114}
        height={32}
        rx={8}
        fill="#0f172a"
        stroke={isProteinuria ? '#f87171' : '#38bdf8'}
        strokeWidth={1.5}
      />
      <text
        x={265}
        y={207}
        textAnchor="middle"
        fontSize={11.5}
        fontWeight={700}
        fill={isProteinuria ? '#fca5a5' : '#38bdf8'}
      >
        {isProteinuria ? '여과막 손상 (틈새 확대)' : '사구체 모세혈관 틈새'}
      </text>
      <text x={265} y={220} textAnchor="middle" fontSize={11} fill="#94a3b8">
        상대 크기 기준: 25
      </text>

      {/* Substance items */}
      {sorted.map((s, idx) => {
        const cx = getXPosition(idx);
        const mult = getGlyphMultiplier(s.relativeSize);
        const px = Math.round(24 * mult);
        const isSelected = activeSubstance === s.id;
        const isDimmed = activeSubstance !== null && !isSelected;
        const passesInCurrentPreset =
          s.canFilterNormal || (isProteinuria && s.id === 'protein');

        return (
          <g
            key={s.id}
            transform={`translate(${cx}, 106)`}
            onClick={() => toggleActiveSubstance(s.id as SubstanceId)}
            style={{
              cursor: 'pointer',
              opacity: isDimmed ? 0.35 : 1,
              transition: 'opacity 0.2s ease',
            }}
            role="button"
            aria-label={`${s.nameKo} (상대 크기 ${s.relativeSize})`}
          >
            {/* Selection highlight ring */}
            {isSelected && (
              <circle
                cx={0}
                cy={0}
                r={Math.max(26, px / 2 + 8)}
                fill="rgba(251, 191, 36, 0.16)"
                stroke="#fbbf24"
                strokeWidth={2.5}
              />
            )}

            {/* Embedded SVG glyph centered at (0,0) */}
            <g transform={`translate(${-px / 2}, ${-px / 2})`}>
              <SubstanceGlyph id={s.id as SubstanceId} size={mult} />
            </g>

            {/* Name & Relative Size */}
            <text
              x={0}
              y={54}
              textAnchor="middle"
              fontSize={14}
              fontWeight={700}
              fill={isSelected ? '#fbbf24' : '#f1f5f9'}
            >
              {s.nameKo}
            </text>
            <text
              x={0}
              y={72}
              textAnchor="middle"
              fontSize={12}
              fill="#94a3b8"
            >
              크기 {s.relativeSize}
            </text>
            <text
              x={0}
              y={88}
              textAnchor="middle"
              fontSize={11.5}
              fontWeight={700}
              fill={passesInCurrentPreset ? '#34d399' : '#f87171'}
            >
              {passesInCurrentPreset ? '통과 ○' : '불가 ✕'}
            </text>
          </g>
        );
      })}
    </svg>
  );
};
