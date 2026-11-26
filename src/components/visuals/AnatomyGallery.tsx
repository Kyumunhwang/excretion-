// src/components/visuals/AnatomyGallery.tsx
import React, { useMemo, useState } from 'react';
import { UrinarySystemSvg } from './UrinarySystemSvg';
import { KidneyCrossSectionSvg } from './KidneyCrossSectionSvg';
import { MicroscopeViewCanvas } from './MicroscopeViewCanvas';
import { MolecularScaleSvg } from './MolecularScaleSvg';
import { SubstanceGlyph } from './SubstanceGlyph';
import { useSimulation } from '../../context/SimulationContext';
import type { OrganId, OrganSystemCategory, SubstanceId } from '../../types/excretion';

type GalleryViewMode = 'all' | 'urinary' | 'kidney' | 'microscope' | 'molecular';

const CATEGORY_LABEL: Record<OrganSystemCategory, string> = {
  urinary_organ: '배설계 기관',
  kidney_layer: '콩팥 층 구조',
  nephron_part: '네프론 구조',
};

/**
 * Tab 2 main gallery integrating the 4 visual views (Urinary System, Kidney Cross-Section,
 * H&E Microscope View, Molecular Scale) alongside an interactive OrganInfo detail panel
 * synchronized with `selectedOrgan`, `activeSubstance`, and `blindMode`.
 */
export const AnatomyGallery: React.FC = () => {
  const {
    dataset,
    selectedOrgan,
    setSelectedOrgan,
    activeSubstance,
    toggleActiveSubstance,
    blindMode,
    isLabelRevealed,
    toggleRevealLabel,
  } = useSimulation();

  const [viewMode, setViewMode] = useState<GalleryViewMode>('all');

  const activeOrganInfo = useMemo(() => {
    const id: OrganId = selectedOrgan ?? 'kidney';
    return dataset.organs.find((o) => o.id === id) ?? dataset.organs[0];
  }, [dataset.organs, selectedOrgan]);

  const isSelectedOrganRevealed = activeOrganInfo
    ? isLabelRevealed(activeOrganInfo.id)
    : true;

  const viewTabs: Array<{ id: GalleryViewMode; label: string }> = [
    { id: 'all', label: '전체 한눈에 보기' },
    { id: 'urinary', label: '1. 인체 배설계' },
    { id: 'kidney', label: '2. 콩팥 종단면' },
    { id: 'microscope', label: '3. 현미경 조직 (H&E)' },
    { id: 'molecular', label: '4. 분자 크기 비교' },
  ];

  const showUrinary = viewMode === 'all' || viewMode === 'urinary';
  const showKidney = viewMode === 'all' || viewMode === 'kidney';
  const showMicroscope = viewMode === 'all' || viewMode === 'microscope';
  const showMolecular = viewMode === 'all' || viewMode === 'molecular';

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: 16,
        padding: 16,
        maxWidth: 1600,
        margin: '0 auto',
      }}
    >
      {/* Top view selector bar */}
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 12,
          padding: '12px 16px',
          background: 'var(--color-surface)',
          border: '1px solid var(--color-border)',
          borderRadius: 'var(--radius-md)',
        }}
      >
        <div>
          <h2 style={{ fontSize: 20, fontWeight: 700, color: 'var(--color-text)' }}>
            배설계의 구조와 콩팥 단면 · 현미경 관찰
          </h2>
          <p style={{ fontSize: 14, color: 'var(--color-text-muted)', marginTop: 2 }}>
            각 그림의 기관이나 라벨을 클릭하면 오른쪽 해설 패널과 연동됩니다.
          </p>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          {viewTabs.map((tab) => {
            const active = viewMode === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setViewMode(tab.id)}
                style={{
                  minHeight: 44,
                  padding: '8px 14px',
                  borderRadius: 'var(--radius-sm)',
                  border: active
                    ? '1px solid var(--color-primary)'
                    : '1px solid var(--color-border)',
                  background: active ? 'rgba(56, 189, 248, 0.16)' : 'var(--color-surface-2)',
                  color: active ? 'var(--color-primary)' : 'var(--color-text)',
                  fontWeight: active ? 700 : 500,
                  fontSize: 14,
                  cursor: 'pointer',
                }}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Main 2-column responsive workspace: Visual cards + OrganInfo detail panel */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'minmax(0, 1fr) 360px',
          gap: 16,
          alignItems: 'start',
        }}
      >
        {/* Left: Visual diagrams */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns:
              viewMode === 'all' ? 'repeat(auto-fit, minmax(380px, 1fr))' : '1fr',
            gap: 16,
          }}
        >
          {showUrinary && (
            <section
              style={{
                background: 'var(--color-surface)',
                border: '1px solid var(--color-border)',
                borderRadius: 'var(--radius-lg)',
                padding: 16,
              }}
            >
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  marginBottom: 10,
                }}
              >
                <h3 style={{ fontSize: 18, fontWeight: 700, color: 'var(--color-text)' }}>
                  1. 인체 배설계 전체 해부도
                </h3>
                <span style={{ fontSize: 12, color: 'var(--color-text-muted)' }}>
                  콩팥 → 오줌관 → 방광 → 요도
                </span>
              </div>
              <UrinarySystemSvg />
            </section>
          )}

          {showKidney && (
            <section
              style={{
                background: 'var(--color-surface)',
                border: '1px solid var(--color-border)',
                borderRadius: 'var(--radius-lg)',
                padding: 16,
              }}
            >
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  marginBottom: 10,
                }}
              >
                <h3 style={{ fontSize: 18, fontWeight: 700, color: 'var(--color-text)' }}>
                  2. 콩팥 종단면 3층 구조
                </h3>
                <span style={{ fontSize: 12, color: 'var(--color-text-muted)' }}>
                  겉질(말피기소체) · 속질(세뇨관/집합관) · 콩팥깔때기
                </span>
              </div>
              <KidneyCrossSectionSvg />
            </section>
          )}

          {showMicroscope && (
            <section
              style={{
                background: 'var(--color-surface)',
                border: '1px solid var(--color-border)',
                borderRadius: 'var(--radius-lg)',
                padding: 16,
              }}
            >
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  marginBottom: 10,
                }}
              >
                <h3 style={{ fontSize: 18, fontWeight: 700, color: 'var(--color-text)' }}>
                  3. 광학 현미경 조직 관찰 (H&amp;E 염색)
                </h3>
                <span style={{ fontSize: 12, color: 'var(--color-text-muted)' }}>
                  말피기소체 · 세뇨관 · 모세혈관 단면
                </span>
              </div>
              <MicroscopeViewCanvas />
            </section>
          )}

          {showMolecular && (
            <section
              style={{
                gridColumn: viewMode === 'all' ? '1 / -1' : undefined,
                background: 'var(--color-surface)',
                border: '1px solid var(--color-border)',
                borderRadius: 'var(--radius-lg)',
                padding: 16,
              }}
            >
              <div
                style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: 8,
                  marginBottom: 12,
                }}
              >
                <div>
                  <h3 style={{ fontSize: 18, fontWeight: 700, color: 'var(--color-text)' }}>
                    4. 물질 크기 비교와 사구체 여과 원리
                  </h3>
                  <p style={{ fontSize: 13, color: 'var(--color-text-muted)' }}>
                    적혈구 &gt; 단백질 &gt; [여과막 틈새 25] &gt; 포도당 &gt; 아미노산 &gt; 요소 &gt; 무기염류 &gt; 물
                  </p>
                </div>

                {/* Quick substance filter pills */}
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                  {dataset.substances.map((s) => {
                    const isSelected = activeSubstance === s.id;
                    return (
                      <button
                        key={s.id}
                        type="button"
                        onClick={() => toggleActiveSubstance(s.id as SubstanceId)}
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: 6,
                          minHeight: 36,
                          padding: '4px 10px',
                          borderRadius: 999,
                          border: isSelected
                            ? '2px solid var(--color-warning)'
                            : '1px solid var(--color-border)',
                          background: isSelected
                            ? 'rgba(251, 191, 36, 0.16)'
                            : 'var(--color-surface-2)',
                          color: 'var(--color-text)',
                          fontSize: 13,
                          fontWeight: 600,
                          cursor: 'pointer',
                        }}
                      >
                        <SubstanceGlyph id={s.id as SubstanceId} size={0.75} />
                        <span>{s.nameKo}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
              <MolecularScaleSvg />
            </section>
          )}
        </div>

        {/* Right: OrganInfo detail panel */}
        <aside
          style={{
            background: 'var(--color-surface)',
            border: '1px solid var(--color-border)',
            borderRadius: 'var(--radius-lg)',
            padding: 16,
            display: 'flex',
            flexDirection: 'column',
            gap: 14,
            position: 'sticky',
            top: 12,
          }}
        >
          {activeOrganInfo && (
            <>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'flex-start',
                  gap: 8,
                  borderBottom: '1px solid var(--color-border)',
                  paddingBottom: 12,
                }}
              >
                <div>
                  <span
                    style={{
                      display: 'inline-block',
                      fontSize: 12,
                      fontWeight: 700,
                      padding: '2px 8px',
                      borderRadius: 999,
                      background: 'rgba(56, 189, 248, 0.16)',
                      color: 'var(--color-primary)',
                      marginBottom: 6,
                    }}
                  >
                    {CATEGORY_LABEL[activeOrganInfo.category]}
                  </span>
                  <h3 style={{ fontSize: 22, fontWeight: 700, color: 'var(--color-text)' }}>
                    {isSelectedOrganRevealed ? activeOrganInfo.nameKo : '??? (가려진 기관)'}
                  </h3>
                  <div style={{ fontSize: 13, color: 'var(--color-text-muted)' }}>
                    {isSelectedOrganRevealed ? activeOrganInfo.nameEn : '블라인드 퀴즈 진행 중'}
                  </div>
                </div>

                {blindMode && !isSelectedOrganRevealed && (
                  <button
                    type="button"
                    onClick={() => toggleRevealLabel(activeOrganInfo.id)}
                    style={{
                      minHeight: 38,
                      padding: '6px 12px',
                      borderRadius: 'var(--radius-sm)',
                      border: '1px solid var(--color-primary)',
                      background: 'rgba(56, 189, 248, 0.2)',
                      color: 'var(--color-primary)',
                      fontWeight: 700,
                      fontSize: 13,
                      cursor: 'pointer',
                    }}
                  >
                    정답 공개
                  </button>
                )}
              </div>

              {blindMode && !isSelectedOrganRevealed ? (
                <div
                  style={{
                    padding: 12,
                    borderRadius: 'var(--radius-md)',
                    background: 'rgba(56, 189, 248, 0.1)',
                    border: '1px solid rgba(56, 189, 248, 0.3)',
                    color: 'var(--color-text)',
                    fontSize: 15,
                  }}
                >
                  <strong style={{ color: 'var(--color-primary)' }}>힌트: </strong>
                  {activeOrganInfo.blindLabelHintKo}
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  <div
                    style={{
                      background: 'var(--color-surface-2)',
                      padding: 12,
                      borderRadius: 'var(--radius-md)',
                    }}
                  >
                    <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--color-primary)', marginBottom: 4 }}>
                      위치
                    </div>
                    <p style={{ fontSize: 14, color: 'var(--color-text)', lineHeight: 1.5 }}>
                      {activeOrganInfo.locationKo}
                    </p>
                  </div>

                  <div
                    style={{
                      background: 'var(--color-surface-2)',
                      padding: 12,
                      borderRadius: 'var(--radius-md)',
                    }}
                  >
                    <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--color-success)', marginBottom: 4 }}>
                      주요 기능
                    </div>
                    <p style={{ fontSize: 14, color: 'var(--color-text)', lineHeight: 1.55 }}>
                      {activeOrganInfo.functionKo}
                    </p>
                  </div>

                  <div
                    style={{
                      background: 'rgba(251, 191, 36, 0.1)',
                      border: '1px solid rgba(251, 191, 36, 0.35)',
                      padding: 12,
                      borderRadius: 'var(--radius-md)',
                    }}
                  >
                    <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--color-warning)', marginBottom: 4 }}>
                      핵심 포인트
                    </div>
                    <p style={{ fontSize: 14, color: 'var(--color-text)', lineHeight: 1.5 }}>
                      {activeOrganInfo.keyFactKo}
                    </p>
                  </div>

                  <div
                    style={{
                      background: 'rgba(244, 114, 182, 0.1)',
                      border: '1px solid rgba(244, 114, 182, 0.35)',
                      padding: 12,
                      borderRadius: 'var(--radius-md)',
                    }}
                  >
                    <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--color-accent)', marginBottom: 4 }}>
                      교사용 발문 팁
                    </div>
                    <p style={{ fontSize: 14, color: 'var(--color-text)', lineHeight: 1.5 }}>
                      {activeOrganInfo.teacherTip}
                    </p>
                  </div>
                </div>
              )}
            </>
          )}

          {/* Quick organ selector chips */}
          <div style={{ borderTop: '1px solid var(--color-border)', paddingTop: 12 }}>
            <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--color-text-muted)', marginBottom: 8 }}>
              구조 바로 선택하기
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
              {dataset.organs.map((org) => {
                const isSelected = activeOrganInfo?.id === org.id;
                const revealed = isLabelRevealed(org.id);
                return (
                  <button
                    key={org.id}
                    type="button"
                    onClick={() => setSelectedOrgan(org.id)}
                    style={{
                      minHeight: 34,
                      padding: '4px 10px',
                      borderRadius: 'var(--radius-sm)',
                      border: isSelected
                        ? '1px solid var(--color-warning)'
                        : '1px solid var(--color-border)',
                      background: isSelected
                        ? 'rgba(251, 191, 36, 0.2)'
                        : 'var(--color-surface-2)',
                      color: isSelected ? 'var(--color-warning)' : 'var(--color-text)',
                      fontSize: 13,
                      fontWeight: isSelected ? 700 : 500,
                      cursor: 'pointer',
                    }}
                  >
                    {revealed ? org.nameKo : '?'}
                  </button>
                );
              })}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
};
