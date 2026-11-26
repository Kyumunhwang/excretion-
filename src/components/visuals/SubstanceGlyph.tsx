// src/components/visuals/SubstanceGlyph.tsx
import React from 'react';
import { useSimulation } from '../../context/SimulationContext';
import type { SubstanceId } from '../../types/excretion';

export interface SubstanceGlyphProps {
  id: SubstanceId;
  /** Optional size multiplier (default 1 = 24px base). */
  size?: number;
  className?: string;
}

/**
 * Renders the standardized pure-SVG shape and color for each of the 7 substances
 * defined in excretionData.json:
 * - rbc: 붉은 원반 (biconcave disc)
 * - protein: 큰 보라색 다각형 (8-point macromolecule polygon, distinct from triangle)
 * - glucose: 주황색 육각형 (hexagon)
 * - amino_acid: 청록색 오각형 (pentagon)
 * - urea: 노란색 삼각형 (triangle)
 * - salt: 초록색 다이아몬드 (diamond)
 * - water: 파란색 물방울 (droplet)
 */
export const SubstanceGlyph: React.FC<SubstanceGlyphProps> = ({
  id,
  size = 1,
  className,
}) => {
  const { dataset } = useSimulation();
  const info = dataset.substances.find((s) => s.id === id);
  if (!info) return null;

  const fill = info.color;
  const px = Math.round(24 * size);

  const renderShape = () => {
    switch (info.shape) {
      case 'disc':
        return (
          <g>
            <ellipse
              cx="12"
              cy="12"
              rx="10.5"
              ry="7.5"
              fill={fill}
              stroke="#fda4af"
              strokeWidth="1.2"
            />
            <ellipse
              cx="12"
              cy="12"
              rx="5.2"
              ry="3"
              fill="#9f1239"
              opacity="0.55"
            />
          </g>
        );
      case 'polygon':
        // Distinct 8-vertex macromolecule polygon (clearly different from urea's 3-point triangle)
        return (
          <g>
            <polygon
              points="12,1.5 18.5,3.5 22.5,9.5 20.5,17 15,22 8,21.5 2.5,16 3,8 7.5,3"
              fill={fill}
              stroke="#ddd6fe"
              strokeWidth="1.2"
              strokeLinejoin="round"
            />
            <polygon
              points="12,6.5 16,9 15,15.5 9,16.5 7,10.5"
              fill="#c4b5fd"
              opacity="0.35"
            />
          </g>
        );
      case 'hexagon':
        return (
          <polygon
            points="12,1.5 21,6.75 21,17.25 12,22.5 3,17.25 3,6.75"
            fill={fill}
            stroke="#fde68a"
            strokeWidth="1.1"
            strokeLinejoin="round"
          />
        );
      case 'pentagon':
        return (
          <polygon
            points="12,1.5 22,8.8 18.2,21 5.8,21 2,8.8"
            fill={fill}
            stroke="#a5f3fc"
            strokeWidth="1.1"
            strokeLinejoin="round"
          />
        );
      case 'triangle':
        return (
          <polygon
            points="12,2 22,21 2,21"
            fill={fill}
            stroke="#fef08a"
            strokeWidth="1.1"
            strokeLinejoin="round"
          />
        );
      case 'diamond':
        return (
          <polygon
            points="12,1.5 22.5,12 12,22.5 1.5,12"
            fill={fill}
            stroke="#a7f3d0"
            strokeWidth="1.1"
            strokeLinejoin="round"
          />
        );
      case 'droplet':
        return (
          <g>
            <path
              d="M12,1.5 C16.5,7.5 20.5,11.5 20.5,15.5 C20.5,19.8 16.7,22.5 12,22.5 C7.3,22.5 3.5,19.8 3.5,15.5 C3.5,11.5 7.5,7.5 12,1.5 Z"
              fill={fill}
              stroke="#bfdbfe"
              strokeWidth="1.1"
            />
            <path
              d="M8.5,14 C8.5,16.5 9.8,18.2 11.5,18.8"
              fill="none"
              stroke="#eff6ff"
              strokeWidth="1.4"
              strokeLinecap="round"
              opacity="0.7"
            />
          </g>
        );
      default:
        return null;
    }
  };

  return (
    <svg
      width={px}
      height={px}
      viewBox="0 0 24 24"
      className={className}
      aria-label={info.nameKo}
      style={{ display: 'inline-block', verticalAlign: 'middle', flexShrink: 0 }}
    >
      {renderShape()}
    </svg>
  );
};
