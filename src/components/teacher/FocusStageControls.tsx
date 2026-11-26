/**
 * FocusStageControls.tsx
 * 3-step progressive teaching focus buttons for the Nephron simulation:
 * All -> 1단계: 여과만 보기 -> 2단계: 재흡수만 보기 -> 3단계: 분비만 보기
 * Displays an expandable explanation card + teacher questioning tip (교사용 발문 팁)
 * synchronized with `focusStage` in SimulationContext.
 */

import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  ChevronDown,
  ChevronUp,
  Layers,
  Lightbulb,
  Sparkles,
} from 'lucide-react';
import { useSimulation } from '../../context/SimulationContext';
import type { FocusStageId, SubstanceInfo, UrineFormationStageInfo } from '../../types/excretion';

export interface FocusStageControlsProps {
  /** Optional extra CSS class name */
  className?: string;
}

interface StageButtonMeta {
  id: FocusStageId;
  labelKo: string;
  shortTagKo: string;
  accentColor: string;
  bgSoft: string;
}

const STAGE_BUTTONS: StageButtonMeta[] = [
  {
    id: 'all',
    labelKo: '전체 보기',
    shortTagKo: '통합 흐름',
    accentColor: '#334155',
    bgSoft: '#F1F5F9',
  },
  {
    id: 'filtration',
    labelKo: '1단계: 여과만 보기',
    shortTagKo: '사구체 → 보먼주머니',
    accentColor: '#2563EB',
    bgSoft: '#EFF6FF',
  },
  {
    id: 'reabsorption',
    labelKo: '2단계: 재흡수만 보기',
    shortTagKo: '세뇨관 → 모세혈관',
    accentColor: '#059669',
    bgSoft: '#ECFDF5',
  },
  {
    id: 'secretion',
    labelKo: '3단계: 분비만 보기',
    shortTagKo: '모세혈관 → 세뇨관',
    accentColor: '#D97706',
    bgSoft: '#FFFBEB',
  },
];

export const FocusStageControls: React.FC<FocusStageControlsProps> = ({ className }) => {
  const { focusStage, setFocusStage, dataset, isLabelRevealed } = useSimulation();
  const [cardExpanded, setCardExpanded] = useState<boolean>(true);

  const substanceMap = useMemo(() => {
    const map = new Map<string, SubstanceInfo>();
    for (const s of dataset.substances) {
      map.set(s.id, s);
    }
    return map;
  }, [dataset.substances]);

  const activeStageInfo: UrineFormationStageInfo | null = useMemo(() => {
    if (focusStage === 'all') return null;
    return dataset.urineStages.find((st) => st.id === focusStage) ?? null;
  }, [focusStage, dataset.urineStages]);

  const activeMeta =
    STAGE_BUTTONS.find((btn) => btn.id === focusStage) ?? STAGE_BUTTONS[0];

  return (
    <section
      className={className}
      aria-label="오줌 생성 3단계 집중 포커스 제어"
      style={{
        background: '#FFFFFF',
        border: '2px solid #CBD5E1',
        borderRadius: '16px',
        padding: '14px 16px',
        display: 'flex',
        flexDirection: 'column',
        gap: '12px',
        boxShadow: '0 4px 14px rgba(15, 23, 42, 0.06)',
      }}
    >
      {/* Progressive Focus Buttons */}
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          gap: '8px',
        }}
        role="group"
        aria-label="단계별 집중 포커스 선택"
      >
        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '6px',
            fontSize: '14px',
            fontWeight: 800,
            color: '#1E293B',
            marginRight: '6px',
          }}
        >
          <Layers size={18} color="#2563EB" />
          <span>단계별 집중 포커스</span>
        </div>

        {STAGE_BUTTONS.map((btn) => {
          const isActive = focusStage === btn.id;
          return (
            <button
              key={btn.id}
              type="button"
              onClick={() => setFocusStage(btn.id)}
              aria-pressed={isActive}
              style={{
                minHeight: '46px',
                padding: '8px 16px',
                borderRadius: '12px',
                border: `2px solid ${isActive ? btn.accentColor : '#CBD5E1'}`,
                background: isActive ? btn.accentColor : '#F8FAFC',
                color: isActive ? '#FFFFFF' : '#1E293B',
                fontSize: '15px',
                fontWeight: 700,
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                transition: 'all 0.16s ease',
                boxShadow: isActive ? `0 4px 12px ${btn.accentColor}33` : 'none',
              }}
            >
              <span>{btn.labelKo}</span>
            </button>
          );
        })}

        <button
          type="button"
          onClick={() => setCardExpanded((prev) => !prev)}
          aria-expanded={cardExpanded}
          style={{
            marginLeft: 'auto',
            minHeight: '44px',
            padding: '6px 12px',
            borderRadius: '10px',
            border: '1.5px solid #CBD5E1',
            background: '#F8FAFC',
            color: '#334155',
            fontSize: '14px',
            fontWeight: 700,
            cursor: 'pointer',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '4px',
          }}
        >
          <span>{cardExpanded ? '해설 접기' : '해설 & 발문 보기'}</span>
          {cardExpanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
        </button>
      </div>

      {/* Expandable Explanation & Teacher Questioning Tip Card */}
      {cardExpanded && (
        <div
          style={{
            background: activeMeta.bgSoft,
            border: `2px solid ${activeMeta.accentColor}44`,
            borderRadius: '12px',
            padding: '14px 16px',
            display: 'flex',
            flexDirection: 'column',
            gap: '10px',
          }}
        >
          {activeStageInfo ? (
            <>
              <div
                style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '8px',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                  <span
                    style={{
                      background: activeMeta.accentColor,
                      color: '#FFFFFF',
                      padding: '4px 12px',
                      borderRadius: '999px',
                      fontSize: '14px',
                      fontWeight: 800,
                    }}
                  >
                    {activeStageInfo.order}단계 ·{' '}
                    {isLabelRevealed(activeStageInfo.id) ? activeStageInfo.nameKo : '???'}
                  </span>
                  <span
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '6px',
                      fontSize: '16px',
                      fontWeight: 800,
                      color: '#0F172A',
                    }}
                  >
                    <span>
                      {isLabelRevealed(activeStageInfo.fromOrganId)
                        ? activeStageInfo.fromNameKo
                        : '?'}
                    </span>
                    <ArrowRight size={18} color={activeMeta.accentColor} />
                    <span>
                      {isLabelRevealed(activeStageInfo.toOrganId)
                        ? activeStageInfo.toNameKo
                        : '?'}
                    </span>
                  </span>
                </div>
                <span
                  style={{
                    fontSize: '13px',
                    fontWeight: 700,
                    color: '#475569',
                    background: '#FFFFFF',
                    padding: '4px 10px',
                    borderRadius: '8px',
                    border: '1px solid #CBD5E1',
                  }}
                >
                  원동력: {activeStageInfo.drivingForceKo}
                </span>
              </div>

              <p
                style={{
                  margin: 0,
                  fontSize: '16px',
                  lineHeight: 1.6,
                  color: '#0F172A',
                  fontWeight: 500,
                }}
              >
                {activeStageInfo.detailKo}
              </p>

              {/* Moved & Retained Substances */}
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', alignItems: 'center' }}>
                <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '6px' }}>
                  <span style={{ fontSize: '13px', fontWeight: 800, color: '#0F172A' }}>
                    이동 물질:
                  </span>
                  {activeStageInfo.movedSubstances.map((subId) => {
                    const info = substanceMap.get(subId);
                    if (!info) return null;
                    return (
                      <span
                        key={subId}
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '5px',
                          background: '#FFFFFF',
                          border: `1.5px solid ${info.color}`,
                          color: '#0F172A',
                          borderRadius: '999px',
                          padding: '2px 10px',
                          fontSize: '13px',
                          fontWeight: 700,
                        }}
                      >
                        <span
                          style={{
                            width: '10px',
                            height: '10px',
                            borderRadius: '50%',
                            background: info.color,
                            display: 'inline-block',
                          }}
                        />
                        {info.nameKo}
                      </span>
                    );
                  })}
                </div>

                {activeStageInfo.retainedSubstances.length > 0 && (
                  <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '6px' }}>
                    <span style={{ fontSize: '13px', fontWeight: 800, color: '#64748B' }}>
                      이동 안 함(잔류):
                    </span>
                    {activeStageInfo.retainedSubstances.map((subId) => {
                      const info = substanceMap.get(subId);
                      if (!info) return null;
                      return (
                        <span
                          key={subId}
                          style={{
                            background: '#E2E8F0',
                            color: '#334155',
                            borderRadius: '999px',
                            padding: '2px 10px',
                            fontSize: '13px',
                            fontWeight: 600,
                          }}
                        >
                          {info.nameKo}
                        </span>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Teacher Questioning Tip */}
              <div
                style={{
                  background: '#FEF9C3',
                  border: '1.5px solid #FACC15',
                  borderRadius: '10px',
                  padding: '10px 12px',
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: '8px',
                }}
              >
                <Lightbulb size={20} color="#CA8A04" style={{ flexShrink: 0, marginTop: '2px' }} />
                <div style={{ fontSize: '15px', lineHeight: 1.5, color: '#713F12' }}>
                  <strong style={{ marginRight: '6px' }}>교사용 발문 팁:</strong>
                  {activeStageInfo.teacherTip}
                </div>
              </div>
            </>
          ) : (
            /* 'all' stage overview */
            <>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Sparkles size={18} color="#2563EB" />
                <span style={{ fontSize: '16px', fontWeight: 800, color: '#0F172A' }}>
                  오줌 생성 3단계 전체 흐름 (여과 → 재흡수 → 분비)
                </span>
              </div>
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))',
                  gap: '10px',
                }}
              >
                {dataset.urineStages.map((stage) => (
                  <button
                    key={stage.id}
                    type="button"
                    onClick={() => setFocusStage(stage.id)}
                    style={{
                      textAlign: 'left',
                      background: '#FFFFFF',
                      border: '1.5px solid #CBD5E1',
                      borderRadius: '10px',
                      padding: '10px 12px',
                      cursor: 'pointer',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '4px',
                    }}
                  >
                    <span style={{ fontSize: '14px', fontWeight: 800, color: '#1E40AF' }}>
                      {stage.order}단계 · {stage.nameKo} ({stage.directionKo})
                    </span>
                    <span style={{ fontSize: '13px', color: '#475569', lineHeight: 1.45 }}>
                      {stage.summaryKo}
                    </span>
                  </button>
                ))}
              </div>
              <div
                style={{
                  background: '#FEF9C3',
                  border: '1.5px solid #FACC15',
                  borderRadius: '10px',
                  padding: '10px 12px',
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: '8px',
                }}
              >
                <Lightbulb size={20} color="#CA8A04" style={{ flexShrink: 0, marginTop: '2px' }} />
                <div style={{ fontSize: '15px', lineHeight: 1.5, color: '#713F12' }}>
                  <strong style={{ marginRight: '6px' }}>수업 진행 팁:</strong>
                  먼저 <strong>전체 보기</strong>로 혈액이 들어와 오줌이 만들어지는 큰 흐름을
                  보여 준 뒤, <strong>1단계 → 2단계 → 3단계</strong> 버튼을 순서대로 눌러 각
                  부위를 확대하며 물질 이동 방향을 질문해 보세요.
                </div>
              </div>
            </>
          )}
        </div>
      )}
    </section>
  );
};

export default FocusStageControls;
