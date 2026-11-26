import React, { useCallback, useEffect, useRef, useState } from 'react';
import type { NutrientId, SubstanceId } from '../../types/excretion';
import { useSimulation } from '../../context/SimulationContext';

/** Step IDs for the animated pathway flow */
type FlowStep =
  | 'idle'
  | 'breakdown'
  | 'liver'
  | 'blood'
  | 'kidney'
  | 'urine'
  | 'done';

interface NutrientConfig {
  id: NutrientId;
  label: string;
  color: string;
  elements: string;
  hasNitrogen: boolean;
  wastes: string[];
  equation: string;
}

const NUTRIENTS: NutrientConfig[] = [
  {
    id: 'carbohydrate',
    label: '탄수화물',
    color: '#f97316',
    elements: 'C · H · O',
    hasNitrogen: false,
    wastes: ['CO₂', 'H₂O'],
    equation: '포도당 + O₂ → CO₂ + H₂O + 에너지',
  },
  {
    id: 'fat',
    label: '지방',
    color: '#facc15',
    elements: 'C · H · O',
    hasNitrogen: false,
    wastes: ['CO₂', 'H₂O'],
    equation: '지방산 + O₂ → CO₂ + H₂O + 에너지',
  },
  {
    id: 'protein',
    label: '단백질',
    color: '#a78bfa',
    elements: 'C · H · O · N',
    hasNitrogen: true,
    wastes: ['CO₂', 'H₂O', 'NH₃→요소'],
    equation: '아미노산 + O₂ → CO₂ + H₂O + NH₃(→요소)',
  },
];

/** Excretion pathway entries */
const PATHWAY_ROWS: Array<{ substance: string; color: string; routes: string[] }> = [
  { substance: 'CO₂ (이산화탄소)', color: '#94a3b8', routes: ['폐 → 날숨'] },
  {
    substance: 'H₂O (물)',
    color: '#3B82F6',
    routes: ['폐 → 날숨/수증기', '콩팥 → 오줌', '피부 → 땀'],
  },
  {
    substance: '요소 (NH₃ 전환)',
    color: '#EAB308',
    routes: ['콩팥 → 오줌', '피부 → 땀'],
  },
];

/** Related SubstanceId for filter sync */
const WASTE_TO_SUBSTANCE: Record<string, SubstanceId | null> = {
  '요소 (NH₃ 전환)': 'urea',
  'H₂O (물)': 'water',
};

const STEP_LABELS: Record<FlowStep, string> = {
  idle: '',
  breakdown: '1단계: 세포 호흡 — 분자 결합 분해',
  liver: '2단계: 간에서 NH₃ → 요소 전환',
  blood: '3단계: 혈액으로 요소 운반',
  kidney: '4단계: 콩팥에서 여과·배설',
  urine: '5단계: 오줌으로 최종 배출',
  done: '전체 경로 완료!',
};

/**
 * Tab 1 — 노폐물의 생성과 배출 interactive simulator.
 * Shows cellular respiration waste products, NH₃→urea liver conversion,
 * and excretion pathway for each major macronutrient.
 */
const NutrientWasteSimulator: React.FC = () => {
  const { activeSubstance, setActiveSubstance } = useSimulation();
  const [selectedNutrient, setSelectedNutrient] = useState<NutrientConfig>(NUTRIENTS[0]);
  const [step, setStep] = useState<FlowStep>('idle');
  const [animating, setAnimating] = useState(false);
  const stepTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const STEPS: FlowStep[] = selectedNutrient.hasNitrogen
    ? ['breakdown', 'liver', 'blood', 'kidney', 'urine', 'done']
    : ['breakdown', 'kidney', 'urine', 'done'];

  const clearTimer = useCallback(() => {
    if (stepTimerRef.current !== null) {
      clearTimeout(stepTimerRef.current);
      stepTimerRef.current = null;
    }
  }, []);

  const advanceStep = useCallback(() => {
    setStep((prev) => {
      const idx = STEPS.indexOf(prev);
      if (idx < STEPS.length - 1) {
        stepTimerRef.current = setTimeout(advanceStep, 1400);
        return STEPS[idx + 1];
      }
      setAnimating(false);
      return 'done';
    });
  }, [STEPS]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleStart = useCallback(() => {
    clearTimer();
    setStep('idle');
    setAnimating(true);
    stepTimerRef.current = setTimeout(() => {
      setStep(STEPS[0]);
      stepTimerRef.current = setTimeout(advanceStep, 1400);
    }, 100);
  }, [STEPS, clearTimer, advanceStep]);

  const handleReset = useCallback(() => {
    clearTimer();
    setAnimating(false);
    setStep('idle');
    setActiveSubstance(null);
  }, [clearTimer, setActiveSubstance]);

  useEffect(() => () => clearTimer(), [clearTimer]);

  /** Sync substance filter: when urea pathway is highlighted */
  useEffect(() => {
    if (step === 'urine' && selectedNutrient.hasNitrogen) {
      setActiveSubstance('urea');
    } else if (step === 'kidney') {
      setActiveSubstance('water');
    }
  }, [step, selectedNutrient, setActiveSubstance]);

  const isStepActive = (s: FlowStep) =>
    STEPS.indexOf(step) >= STEPS.indexOf(s) && step !== 'idle';

  return (
    <div className="flex-col gap-lg" style={{ maxWidth: 900, margin: '0 auto' }}>

      {/* ── 배설 vs 배출/배변 구분 카드 ── */}
      <div
        className="card"
        style={{
          borderLeft: '4px solid #f472b6',
          background: 'color-mix(in srgb, #f472b6 8%, #1e293b)',
        }}
      >
        <p className="font-bold text-lg" style={{ color: '#f472b6', marginBottom: 6 }}>
          ⚠️ 핵심 개념 구분 — 배설 vs 배출(배변)
        </p>
        <div className="flex gap-lg" style={{ flexWrap: 'wrap' }}>
          <div style={{ flex: 1, minWidth: 220 }}>
            <span className="font-bold" style={{ color: '#34d399' }}>배설 (排泄, Excretion)</span>
            <p className="text-sm text-muted" style={{ marginTop: 4 }}>
              세포 호흡 결과 발생한 <strong>노폐물(CO₂, H₂O, 요소)</strong>을 폐·콩팥·피부를 통해 몸 밖으로 내보내는 과정.
            </p>
          </div>
          <div style={{ flex: 1, minWidth: 220 }}>
            <span className="font-bold" style={{ color: '#f87171' }}>배출/배변 (排便, Egestion)</span>
            <p className="text-sm text-muted" style={{ marginTop: 4 }}>
              소화되지 않은 <strong>음식물 찌꺼기(대변)</strong>를 항문을 통해 내보내는 과정. 배설과 다릅니다!
            </p>
          </div>
        </div>
      </div>

      {/* ── Nutrient selector ── */}
      <div>
        <p className="font-semibold text-muted" style={{ marginBottom: 8 }}>3대 영양소 선택</p>
        <div className="flex gap-md">
          {NUTRIENTS.map((n) => (
            <button
              key={n.id}
              className={`btn${selectedNutrient.id === n.id ? ' btn-primary' : ' btn-secondary'}`}
              style={
                selectedNutrient.id === n.id
                  ? { background: n.color, color: '#0f172a' }
                  : {}
              }
              onClick={() => { setSelectedNutrient(n); handleReset(); }}
            >
              <span style={{ fontSize: 18 }}>
                {n.id === 'carbohydrate' ? '🌾' : n.id === 'fat' ? '🫙' : '🥚'}
              </span>
              {n.label}
              <span className="text-xs" style={{ opacity: 0.75 }}>({n.elements})</span>
            </button>
          ))}
        </div>
      </div>

      {/* ── Cellular respiration equation ── */}
      <div className="card" style={{ borderColor: selectedNutrient.color }}>
        <p className="text-sm text-muted" style={{ marginBottom: 4 }}>세포 호흡 반응식</p>
        <p className="font-bold text-lg" style={{ color: selectedNutrient.color }}>
          {selectedNutrient.equation}
        </p>
        <div className="flex gap-sm" style={{ marginTop: 10, flexWrap: 'wrap' }}>
          {selectedNutrient.wastes.map((w) => (
            <span
              key={w}
              className="rounded-sm"
              style={{
                padding: '4px 10px',
                background: w.includes('요소') ? '#EAB30820' : w === 'CO₂' ? '#94a3b820' : '#3B82F620',
                color: w.includes('요소') ? '#EAB308' : w === 'CO₂' ? '#94a3b8' : '#3B82F6',
                fontSize: 14,
                fontWeight: 600,
              }}
            >
              {w}
            </span>
          ))}
        </div>
      </div>

      {/* ── Molecular bond-breaking & atom recombination ── */}
      <div className="card" style={{ background: '#1e293b' }}>
        <div className="flex justify-between items-center" style={{ marginBottom: 10 }}>
          <p className="font-bold text-sm" style={{ color: '#38bdf8' }}>
            🔬 분자 결합 분해 및 원소 재조합 시각화
          </p>
          <span className="text-xs text-muted">
            {animating || step !== 'idle' ? '⚡ 세포 호흡 진행 중 (+ O₂ 결합)' : '선택된 영양소 구성 원소'}
          </span>
        </div>

        <div className="flex items-center gap-md" style={{ flexWrap: 'wrap', justifyContent: 'space-around', padding: '6px 0' }}>
          {/* Before: Nutrient atoms with bonds */}
          <div className="flex-col items-center gap-xs">
            <span className="text-xs text-muted" style={{ marginBottom: 4 }}>
              {selectedNutrient.label} 분자 원소
            </span>
            <div
              className="flex items-center gap-xs rounded-lg p-sm"
              style={{
                background: '#0f172a',
                border: `1px solid ${selectedNutrient.color}80`,
              }}
            >
              <AtomBadge symbol="C" name="탄소" color="#475569" textColor="#f8fafc" />
              <BondLine broken={step !== 'idle'} />
              <AtomBadge symbol="H" name="수소" color="#e2e8f0" textColor="#0f172a" />
              <BondLine broken={step !== 'idle'} />
              <AtomBadge symbol="O" name="산소" color="#ef4444" textColor="#ffffff" />
              {selectedNutrient.hasNitrogen && (
                <>
                  <BondLine broken={step !== 'idle'} />
                  <AtomBadge symbol="N" name="질소" color="#8b5cf6" textColor="#ffffff" />
                </>
              )}
            </div>
          </div>

          {/* Plus Oxygen from respiration */}
          <div className="flex-col items-center">
            <span style={{ fontSize: 18, color: '#38bdf8', fontWeight: 'bold' }}>+</span>
            <div
              className="flex items-center gap-xs rounded-lg p-sm"
              style={{ background: '#0f172a', border: '1px solid #38bdf840' }}
            >
              <AtomBadge symbol="O₂" name="산소" color="#ef4444" textColor="#ffffff" />
            </div>
            <span className="text-xs text-muted" style={{ marginTop: 2 }}>호흡 공급</span>
          </div>

          <div style={{ fontSize: 20, color: step !== 'idle' ? '#38bdf8' : '#64748b' }}>➔</div>

          {/* After: Resulting waste products */}
          <div className="flex-col items-center gap-xs">
            <span className="text-xs text-muted" style={{ marginBottom: 4 }}>
              생성되는 노폐물 분자
            </span>
            <div className="flex gap-sm" style={{ flexWrap: 'wrap' }}>
              <div
                className="flex-col items-center rounded p-sm"
                style={{
                  background: '#0f172a',
                  border: '1px solid #94a3b860',
                  minWidth: 75,
                }}
              >
                <span className="font-bold text-sm" style={{ color: '#94a3b8' }}>CO₂</span>
                <span className="text-xs text-muted">이산화탄소</span>
                <span className="text-xs" style={{ color: '#64748b', marginTop: 2 }}>[C + O₂]</span>
              </div>

              <div
                className="flex-col items-center rounded p-sm"
                style={{
                  background: '#0f172a',
                  border: activeSubstance === 'water' ? '2px solid #3B82F6' : '1px solid #3B82F660',
                  boxShadow: activeSubstance === 'water' ? '0 0 10px #3B82F680' : 'none',
                  minWidth: 75,
                }}
              >
                <span className="font-bold text-sm" style={{ color: '#3B82F6' }}>H₂O</span>
                <span className="text-xs text-muted">물</span>
                <span className="text-xs" style={{ color: '#64748b', marginTop: 2 }}>[H + O₂]</span>
              </div>

              {selectedNutrient.hasNitrogen && (
                <div
                  className="flex-col items-center rounded p-sm"
                  style={{
                    background: '#0f172a',
                    border: activeSubstance === 'urea' ? '2px solid #EAB308' : '1px solid #f8717180',
                    boxShadow: activeSubstance === 'urea' ? '0 0 12px #EAB308aa' : 'none',
                    minWidth: 90,
                  }}
                >
                  <span className="font-bold text-sm" style={{ color: '#f87171' }}>NH₃ ➔ 요소</span>
                  <span className="text-xs" style={{ color: '#facc15' }}>암모니아→요소</span>
                  <span className="text-xs" style={{ color: '#f87171', marginTop: 2 }}>[N + H (독성)]</span>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* ── Animation controls ── */}
      <div className="flex gap-md items-center">
        <button className="btn btn-primary" onClick={handleStart} disabled={animating}>
          ▶ 경로 시뮬레이션 시작
        </button>
        <button className="btn btn-secondary btn-sm" onClick={handleReset}>
          ↩ 초기화
        </button>
        {step !== 'idle' && (
          <span
            className="font-semibold"
            style={{ color: '#38bdf8', fontSize: 14, flex: 1 }}
          >
            {STEP_LABELS[step]}
          </span>
        )}
      </div>

      {/* ── Animated pathway flow ── */}
      {selectedNutrient.hasNitrogen ? (
        <ProteinPathwayDiagram
          isStepActive={isStepActive}
          nutrientColor={selectedNutrient.color}
          activeSubstance={activeSubstance}
        />
      ) : (
        <BasicPathwayDiagram
          isStepActive={isStepActive}
          nutrientColor={selectedNutrient.color}
          activeSubstance={activeSubstance}
        />
      )}

      {/* ── Excretion pathways table ── */}
      <div>
        <p className="font-bold" style={{ marginBottom: 10 }}>배출 경로 요약표</p>
        <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ background: '#273549' }}>
                <th style={thStyle}>노폐물</th>
                <th style={thStyle}>배출 경로</th>
              </tr>
            </thead>
            <tbody>
              {PATHWAY_ROWS.map((row) => {
                const substanceId = WASTE_TO_SUBSTANCE[row.substance] ?? null;
                const isHighlighted =
                  activeSubstance !== null && activeSubstance === substanceId;
                return (
                  <tr
                    key={row.substance}
                    style={{
                      background: isHighlighted
                        ? `color-mix(in srgb, ${row.color} 15%, #1e293b)`
                        : 'transparent',
                      cursor: substanceId ? 'pointer' : 'default',
                      transition: 'background 0.2s',
                    }}
                    onClick={() => substanceId && setActiveSubstance(substanceId)}
                  >
                    <td style={{ ...tdStyle, color: row.color, fontWeight: 700 }}>
                      {row.substance}
                    </td>
                    <td style={tdStyle}>
                      {row.routes.map((r) => (
                        <span
                          key={r}
                          className="rounded-sm"
                          style={{
                            display: 'inline-block',
                            marginRight: 6,
                            marginBottom: 4,
                            padding: '2px 8px',
                            background: '#273549',
                            fontSize: 13,
                          }}
                        >
                          {r}
                        </span>
                      ))}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

/* ── Helper components ──────────────────────────────────────── */

const AtomBadge: React.FC<{ symbol: string; name: string; color: string; textColor: string }> = ({
  symbol,
  name,
  color,
  textColor,
}) => (
  <div
    style={{
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      width: 38,
      height: 38,
      borderRadius: '50%',
      background: color,
      color: textColor,
      fontWeight: 'bold',
      fontSize: 13,
      lineHeight: 1,
      boxShadow: '0 2px 4px rgba(0,0,0,0.3)',
    }}
    title={name}
  >
    {symbol}
    <span style={{ fontSize: 9, opacity: 0.85, fontWeight: 500 }}>{name}</span>
  </div>
);

const BondLine: React.FC<{ broken: boolean }> = ({ broken }) => (
  <div
    style={{
      width: broken ? 16 : 12,
      height: 3,
      background: broken ? '#f87171' : '#64748b',
      borderStyle: broken ? 'dashed' : 'solid',
      transition: 'all 0.4s ease',
      position: 'relative',
    }}
  >
    {broken && (
      <span
        style={{
          position: 'absolute',
          top: -12,
          left: '50%',
          transform: 'translateX(-50%)',
          fontSize: 10,
        }}
      >
        💥
      </span>
    )}
  </div>
);

interface PathwayProps {
  isStepActive: (s: FlowStep) => boolean;
  nutrientColor: string;
  activeSubstance?: SubstanceId | null;
}

const NODE_STYLE: React.CSSProperties = {
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  gap: 4,
  minWidth: 90,
};

const nodeBox = (active: boolean, color: string, highlighted = false): React.CSSProperties => ({
  width: 80,
  height: 56,
  borderRadius: 10,
  border: `2px solid ${highlighted ? '#fbbf24' : active ? color : '#334155'}`,
  background: highlighted
    ? `color-mix(in srgb, #fbbf24 30%, #1e293b)`
    : active
    ? `color-mix(in srgb, ${color} 20%, #1e293b)`
    : '#1e293b',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  fontSize: 24,
  transition: 'all 0.4s ease',
  boxShadow: highlighted
    ? `0 0 16px #fbbf24cc`
    : active
    ? `0 0 12px ${color}60`
    : 'none',
});

const Arrow: React.FC<{ active: boolean; color: string; highlighted?: boolean }> = ({
  active,
  color,
  highlighted = false,
}) => (
  <div
    style={{
      width: 32,
      height: 2,
      background: highlighted ? '#fbbf24' : active ? color : '#334155',
      position: 'relative',
      alignSelf: 'center',
      transition: 'background 0.4s',
      flexShrink: 0,
    }}
  >
    <span
      style={{
        position: 'absolute',
        right: -6,
        top: -8,
        fontSize: 14,
        color: highlighted ? '#fbbf24' : active ? color : '#334155',
        transition: 'color 0.4s',
      }}
    >
      ▶
    </span>
  </div>
);

const ProteinPathwayDiagram: React.FC<PathwayProps> = ({ isStepActive, nutrientColor, activeSubstance }) => {
  const isUrea = activeSubstance === 'urea';
  const isWater = activeSubstance === 'water';

  return (
    <div className="card flex-col gap-md">
      <div className="flex justify-between items-center">
        <p className="font-semibold text-sm text-muted">단백질 노폐물 처리 경로 (NH₃ 독성 해독 및 배설)</p>
        {isUrea && (
          <span className="text-xs rounded-sm" style={{ padding: '2px 8px', background: '#EAB30830', color: '#EAB308', fontWeight: 600 }}>
            ★ 요소 배출 경로 강조 표시 중
          </span>
        )}
      </div>
      <div className="flex items-center gap-sm" style={{ flexWrap: 'wrap', justifyContent: 'center' }}>

        <div style={NODE_STYLE}>
          <div style={nodeBox(isStepActive('breakdown'), nutrientColor)}>🥚</div>
          <span style={{ fontSize: 11, color: '#94a3b8' }}>세포 호흡</span>
        </div>
        <Arrow active={isStepActive('breakdown')} color={nutrientColor} />

        <div style={NODE_STYLE}>
          <div style={nodeBox(isStepActive('breakdown'), '#94a3b8')}>💨</div>
          <span style={{ fontSize: 11, color: '#94a3b8' }}>CO₂→폐</span>
        </div>

        <div style={{ alignSelf: 'center', color: '#475569', margin: '0 4px' }}>+</div>

        <div style={NODE_STYLE}>
          <div style={nodeBox(isStepActive('breakdown'), '#3B82F6', isWater)}>💧</div>
          <span style={{ fontSize: 11, color: isWater ? '#38bdf8' : '#94a3b8', fontWeight: isWater ? 700 : 400 }}>H₂O</span>
        </div>

        <div style={{ alignSelf: 'center', color: '#475569', margin: '0 4px' }}>+</div>

        <div style={NODE_STYLE}>
          <div style={nodeBox(isStepActive('liver'), '#f87171', isUrea)}>⚗️</div>
          <span style={{ fontSize: 11, color: isUrea ? '#facc15' : '#94a3b8', fontWeight: isUrea ? 700 : 400 }}>NH₃ (독성↑)</span>
        </div>
        <Arrow active={isStepActive('liver')} color="#f87171" highlighted={isUrea} />

        <div style={NODE_STYLE}>
          <div style={nodeBox(isStepActive('liver'), '#f59e0b', isUrea)}>🫀</div>
          <span style={{ fontSize: 11, color: isUrea ? '#facc15' : '#94a3b8', fontWeight: isUrea ? 700 : 400 }}>간 (NH₃→요소)</span>
        </div>
        <Arrow active={isStepActive('blood')} color="#EAB308" highlighted={isUrea} />

        <div style={NODE_STYLE}>
          <div style={nodeBox(isStepActive('blood'), '#EAB308', isUrea)}>🩸</div>
          <span style={{ fontSize: 11, color: isUrea ? '#facc15' : '#94a3b8', fontWeight: isUrea ? 700 : 400 }}>혈액 (요소 운반)</span>
        </div>
        <Arrow active={isStepActive('kidney')} color="#EAB308" highlighted={isUrea} />

        <div style={NODE_STYLE}>
          <div style={nodeBox(isStepActive('kidney'), '#38bdf8', isUrea)}>🫘</div>
          <span style={{ fontSize: 11, color: isUrea ? '#facc15' : '#94a3b8', fontWeight: isUrea ? 700 : 400 }}>콩팥 (여과·배설)</span>
        </div>
        <Arrow active={isStepActive('urine')} color="#38bdf8" highlighted={isUrea} />

        <div style={NODE_STYLE}>
          <div style={nodeBox(isStepActive('urine'), '#a3e635', isUrea)}>🚰</div>
          <span style={{ fontSize: 11, color: isUrea ? '#facc15' : '#94a3b8', fontWeight: isUrea ? 700 : 400 }}>오줌 (최종 배출)</span>
        </div>
      </div>

      {isStepActive('liver') && (
        <div
          className="card"
          style={{ borderLeft: '4px solid #f59e0b', background: 'color-mix(in srgb,#f59e0b 8%,#1e293b)', fontSize: 13 }}
        >
          <strong style={{ color: '#f59e0b' }}>간의 역할:</strong>{' '}
          독성이 강한 암모니아(NH₃)를 독성이 약한 <strong>요소</strong>로 전환하여 혈액으로 내보냅니다.
        </div>
      )}
    </div>
  );
};

const BasicPathwayDiagram: React.FC<PathwayProps> = ({ isStepActive, nutrientColor, activeSubstance }) => {
  const isWater = activeSubstance === 'water';

  return (
    <div className="card flex-col gap-md">
      <div className="flex justify-between items-center">
        <p className="font-semibold text-sm text-muted">탄수화물/지방 노폐물 처리 경로 (C, H, O 분해)</p>
        {isWater && (
          <span className="text-xs rounded-sm" style={{ padding: '2px 8px', background: '#3B82F630', color: '#38bdf8', fontWeight: 600 }}>
            ★ 물 배출 경로 강조 표시 중
          </span>
        )}
      </div>
      <div className="flex items-center gap-sm" style={{ flexWrap: 'wrap', justifyContent: 'center' }}>
        <div style={NODE_STYLE}>
          <div style={nodeBox(isStepActive('breakdown'), nutrientColor)}>🌾</div>
          <span style={{ fontSize: 11, color: '#94a3b8' }}>세포 호흡</span>
        </div>
        <Arrow active={isStepActive('breakdown')} color={nutrientColor} />

        <div style={NODE_STYLE}>
          <div style={nodeBox(isStepActive('breakdown'), '#94a3b8')}>💨</div>
          <span style={{ fontSize: 11, color: '#94a3b8' }}>CO₂ → 폐 (날숨)</span>
        </div>

        <div style={{ alignSelf: 'center', color: '#475569', margin: '0 4px' }}>+</div>

        <div style={NODE_STYLE}>
          <div style={nodeBox(isStepActive('kidney'), '#3B82F6', isWater)}>💧</div>
          <span style={{ fontSize: 11, color: isWater ? '#38bdf8' : '#94a3b8', fontWeight: isWater ? 700 : 400 }}>H₂O</span>
        </div>
        <Arrow active={isStepActive('kidney')} color="#3B82F6" highlighted={isWater} />

        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          <div style={NODE_STYLE}>
            <div style={nodeBox(isStepActive('kidney'), '#38bdf8')}>🫁</div>
            <span style={{ fontSize: 11, color: '#94a3b8' }}>폐 (날숨)</span>
          </div>
          <div style={NODE_STYLE}>
            <div style={nodeBox(isStepActive('urine'), '#38bdf8', isWater)}>🫘</div>
            <span style={{ fontSize: 11, color: isWater ? '#38bdf8' : '#94a3b8', fontWeight: isWater ? 700 : 400 }}>콩팥 (오줌)</span>
          </div>
          <div style={NODE_STYLE}>
            <div style={nodeBox(isStepActive('urine'), '#a3e635', isWater)}>🌿</div>
            <span style={{ fontSize: 11, color: isWater ? '#38bdf8' : '#94a3b8', fontWeight: isWater ? 700 : 400 }}>피부 (땀)</span>
          </div>
        </div>
      </div>
    </div>
  );
};

const thStyle: React.CSSProperties = {
  padding: '10px 16px',
  textAlign: 'left',
  fontSize: 14,
  fontWeight: 700,
  color: '#94a3b8',
  borderBottom: '1px solid #334155',
};

const tdStyle: React.CSSProperties = {
  padding: '10px 16px',
  fontSize: 14,
  borderBottom: '1px solid #1e293b',
  verticalAlign: 'middle',
};

export { NutrientWasteSimulator };
export default NutrientWasteSimulator;
