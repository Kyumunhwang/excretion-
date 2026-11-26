import React from 'react';
import type { SubstanceId } from '../../types/excretion';
import { useSimulation } from '../../context/SimulationContext';
import { SubstanceGlyph } from '../visuals/SubstanceGlyph';

/** Standardized substance display info */
const SUBSTANCES: Array<{ id: SubstanceId; label: string; color: string }> = [
  { id: 'rbc',        label: '적혈구',   color: '#E11D48' },
  { id: 'protein',    label: '단백질',   color: '#7C3AED' },
  { id: 'glucose',    label: '포도당',   color: '#F59E0B' },
  { id: 'amino_acid', label: '아미노산', color: '#06B6D4' },
  { id: 'urea',       label: '요소',     color: '#EAB308' },
  { id: 'salt',       label: '무기염류', color: '#10B981' },
  { id: 'water',      label: '물',       color: '#3B82F6' },
];

/**
 * Horizontal legend and substance filter bar.
 * Clicking a substance toggles activeSubstance; all other tabs and simulations react.
 */
const SubstanceFilterBar: React.FC = () => {
  const { activeSubstance, toggleActiveSubstance, setActiveSubstance } = useSimulation();

  return (
    <div className="substance-filter-bar" role="group" aria-label="물질 필터">
      {SUBSTANCES.map((s) => {
        const isActive = activeSubstance === s.id;
        const isDimmed = activeSubstance !== null && !isActive;
        return (
          <button
            key={s.id}
            className={`substance-btn${isActive ? ' active' : ''}${isDimmed ? ' dimmed' : ''}`}
            style={{ color: s.color }}
            onClick={() => toggleActiveSubstance(s.id)}
            aria-pressed={isActive}
            title={`${s.label} 경로 강조`}
          >
            <SubstanceGlyph id={s.id} size={0.85} />
            <span>{s.label}</span>
          </button>
        );
      })}
      <button
        className="substance-reset-btn"
        onClick={() => setActiveSubstance(null)}
        disabled={activeSubstance === null}
      >
        전체 물질 보기
      </button>
    </div>
  );
};

export { SubstanceFilterBar };
export default SubstanceFilterBar;
