import React, { useMemo, useState } from 'react';
import { useSimulation } from '../../context/SimulationContext';
import { SubstanceGlyph } from '../visuals/SubstanceGlyph';
import type {
  ConcentrationEntry,
  HealthPresetId,
  SubstanceId,
  ZoneId,
} from '../../types/excretion';

export interface ConcentrationAnalyzerProps {
  /** When true, renders a compact live summary suitable for embedding in Tab 3. */
  compact?: boolean;
}

const ZONE_COLORS: Record<ZoneId, { border: string; bg: string; bar: string; text: string }> = {
  plasma: {
    border: '#38bdf8',
    bg: 'rgba(56, 189, 248, 0.14)',
    bar: '#38bdf8',
    text: '#7dd3fc',
  },
  filtrate: {
    border: '#34d399',
    bg: 'rgba(52, 211, 153, 0.14)',
    bar: '#34d399',
    text: '#6ee7b7',
  },
  urine: {
    border: '#fbbf24',
    bg: 'rgba(251, 191, 36, 0.14)',
    bar: '#fbbf24',
    text: '#fde68a',
  },
};

const PRESET_ACCENT: Record<HealthPresetId, string> = {
  normal: '#34d399',
  diabetes: '#fbbf24',
  proteinuria: '#f87171',
};

/**
 * Interactive mini-animation explaining why urea concentration increases ~67x
 * from plasma/filtrate (0.03 g/100mL) to urine (2.0 g/100mL).
 */
const UreaConcentrationHelper: React.FC = () => {
  const { dataset } = useSimulation();
  const [step, setStep] = useState<'before' | 'after'>('after');
  const info = dataset.ureaConcentrationExplanation;

  const isAfter = step === 'after';

  return (
    <section
      aria-label="요소 농축 원리 도우미"
      style={{
        background: 'var(--color-surface, #1e293b)',
        border: '1px solid var(--color-border, #334155)',
        borderRadius: 12,
        padding: 16,
      }}
    >
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 10,
          marginBottom: 12,
        }}
      >
        <div>
          <h4 style={{ fontSize: 18, fontWeight: 700, color: '#fde68a', margin: 0 }}>
            요소 농축 원리 도우미 (0.03 → 2.0 g/100mL, {info.foldIncreaseApproxLabel})
          </h4>
          <p style={{ fontSize: 14, color: 'var(--color-text-muted, #94a3b8)', margin: '4px 0 0' }}>
            {info.volumeReductionExampleKo}
          </p>
        </div>

        <div style={{ display: 'flex', gap: 8 }}>
          <button
            type="button"
            onClick={() => setStep('before')}
            style={{
              minHeight: 44,
              padding: '8px 14px',
              borderRadius: 8,
              border: `1px solid ${!isAfter ? '#38bdf8' : '#475569'}`,
              background: !isAfter ? 'rgba(56, 189, 248, 0.2)' : '#0f172a',
              color: '#f1f5f9',
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            1) 여과 직후 원뇨 (물 100%)
          </button>
          <button
            type="button"
            onClick={() => setStep('after')}
            style={{
              minHeight: 44,
              padding: '8px 14px',
              borderRadius: 8,
              border: `1px solid ${isAfter ? '#fbbf24' : '#475569'}`,
              background: isAfter ? 'rgba(251, 191, 36, 0.2)' : '#0f172a',
              color: '#f1f5f9',
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            2) 물 99% 재흡수 후 오줌
          </button>
        </div>
      </div>

      {/* Animated volume & urea density visual */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
          gap: 12,
          background: '#0f172a',
          border: '1px solid #334155',
          borderRadius: 10,
          padding: 14,
          marginBottom: 12,
        }}
      >
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 14, marginBottom: 6 }}>
            <span style={{ color: '#93c5fd', fontWeight: 600 }}>용액 부피 (물)</span>
            <span style={{ color: '#f1f5f9', fontWeight: 700 }}>
              {isAfter ? '약 1.5 L (99% 재흡수됨)' : '약 180 L (여과 직후)'}
            </span>
          </div>
          <div
            style={{
              height: 22,
              background: '#1e293b',
              borderRadius: 999,
              overflow: 'hidden',
              border: '1px solid #334155',
            }}
          >
            <div
              style={{
                width: isAfter ? '4%' : '100%',
                height: '100%',
                background: 'linear-gradient(90deg, #3b82f6, #38bdf8)',
                transition: 'width 0.65s cubic-bezier(0.22, 1, 0.36, 1)',
              }}
            />
          </div>
        </div>

        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 14, marginBottom: 6 }}>
            <span style={{ color: '#fde047', fontWeight: 600 }}>요소 농도 (g/100mL)</span>
            <span style={{ color: '#fde047', fontWeight: 700 }}>
              {isAfter ? `${info.urineConcentration} g/100mL (약 67배!)` : `${info.filtrateConcentration} g/100mL`}
            </span>
          </div>
          <div
            style={{
              height: 22,
              background: '#1e293b',
              borderRadius: 999,
              overflow: 'hidden',
              border: '1px solid #334155',
            }}
          >
            <div
              style={{
                width: isAfter ? '100%' : '3%',
                height: '100%',
                background: 'linear-gradient(90deg, #eab308, #f59e0b)',
                transition: 'width 0.65s cubic-bezier(0.22, 1, 0.36, 1)',
              }}
            />
          </div>
        </div>
      </div>

      <ul style={{ margin: 0, paddingLeft: 20, display: 'grid', gap: 6, fontSize: 15, color: '#e2e8f0' }}>
        {info.reasonsKo.map((reason, idx) => (
          <li key={idx}>{reason}</li>
        ))}
      </ul>
    </section>
  );
};

/**
 * Tab 4 component: Plasma (A), Primary Urine / Filtrate (B), and Urine (C)
 * concentration comparison table, animated bar chart, urea concentration helper,
 * renal artery vs vein card, and virtual diagnosis presets.
 */
export const ConcentrationAnalyzer: React.FC<ConcentrationAnalyzerProps> = ({
  compact = false,
}) => {
  const {
    dataset,
    healthPreset,
    setHealthPreset,
    selectedZone,
    setSelectedZone,
    activeSubstance,
    toggleActiveSubstance,
    setSelectedOrgan,
  } = useSimulation();

  const preset = dataset.concentrationPresets[healthPreset];
  const concentrations = preset.concentrations;

  const substanceMap = useMemo(() => {
    return new Map(dataset.substances.map((s) => [s.id, s]));
  }, [dataset.substances]);

  const activeZoneMeta = useMemo(() => {
    if (!selectedZone) return null;
    return dataset.zones.find((z) => z.id === selectedZone) ?? null;
  }, [dataset.zones, selectedZone]);

  const handleZoneSelect = (zoneId: ZoneId) => {
    const next = selectedZone === zoneId ? null : zoneId;
    setSelectedZone(next);
    if (next) {
      const zoneMeta = dataset.zones.find((z) => z.id === next);
      if (zoneMeta) setSelectedOrgan(zoneMeta.organId);
    }
  };

  if (compact) {
    const keyItems = concentrations.filter((c) =>
      ['protein', 'glucose', 'urea', 'water'].includes(c.substanceId)
    );
    return (
      <div
        style={{
          background: 'var(--color-surface, #1e293b)',
          border: '1px solid var(--color-border, #334155)',
          borderRadius: 12,
          padding: 12,
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
          <strong style={{ fontSize: 15, color: PRESET_ACCENT[healthPreset] }}>
            {preset.labelKo} · 농도 요약 (g/100mL)
          </strong>
          <span style={{ fontSize: 12, color: '#94a3b8' }}>A 혈장 / B 원뇨 / C 오줌</span>
        </div>
        <div style={{ display: 'grid', gap: 6 }}>
          {keyItems.map((c) => (
            <div
              key={c.substanceId}
              onClick={() => toggleActiveSubstance(c.substanceId)}
              style={{
                display: 'grid',
                gridTemplateColumns: '90px repeat(3, 1fr)',
                alignItems: 'center',
                gap: 6,
                padding: '4px 6px',
                borderRadius: 6,
                cursor: 'pointer',
                background: activeSubstance === c.substanceId ? 'rgba(56,189,248,0.16)' : '#0f172a',
                fontSize: 13,
              }}
            >
              <span style={{ display: 'flex', alignItems: 'center', gap: 6, fontWeight: 600 }}>
                <SubstanceGlyph id={c.substanceId} size={0.75} />
                {c.nameKo}
              </span>
              <span style={{ color: ZONE_COLORS.plasma.text }}>A: {c.plasma}</span>
              <span style={{ color: ZONE_COLORS.filtrate.text }}>B: {c.filtrate}</span>
              <span style={{ color: ZONE_COLORS.urine.text }}>C: {c.urine}</span>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div style={{ display: 'grid', gap: 16, padding: 16, maxWidth: 1360, margin: '0 auto' }}>
      {/* 1. 건강 이상 진단 미니 실험 (Preset Toggle + Physiological Cause) */}
      <section
        aria-label="건강 이상 진단 미니 실험"
        style={{
          background: 'var(--color-surface, #1e293b)',
          border: `1px solid ${PRESET_ACCENT[healthPreset]}`,
          borderRadius: 12,
          padding: 16,
        }}
      >
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 12,
            marginBottom: 12,
          }}
        >
          <div>
            <h3 style={{ fontSize: 20, fontWeight: 700, margin: 0, color: '#f8fafc' }}>
              성분 농도 비교 &amp; 가상 진단 실험
            </h3>
            <p style={{ fontSize: 15, color: '#94a3b8', margin: '4px 0 0' }}>
              건강 상태를 전환하며 혈장(A)·원뇨(B)·오줌(C) 농도(g/100mL) 변화를 비교해 보세요.
            </p>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            {(['normal', 'diabetes', 'proteinuria'] as HealthPresetId[]).map((id) => {
              const item = dataset.concentrationPresets[id];
              const isSelected = healthPreset === id;
              const accent = PRESET_ACCENT[id];
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => setHealthPreset(id)}
                  style={{
                    minHeight: 44,
                    padding: '8px 16px',
                    borderRadius: 10,
                    border: `2px solid ${isSelected ? accent : '#475569'}`,
                    background: isSelected ? `${accent}26` : '#0f172a',
                    color: isSelected ? accent : '#e2e8f0',
                    fontWeight: 700,
                    fontSize: 15,
                    cursor: 'pointer',
                  }}
                >
                  {item.labelKo}
                </button>
              );
            })}
          </div>
        </div>

        <div
          style={{
            background: '#0f172a',
            borderRadius: 10,
            padding: 14,
            border: '1px solid #334155',
            display: 'grid',
            gap: 6,
          }}
        >
          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 10 }}>
            <span
              style={{
                padding: '3px 10px',
                borderRadius: 999,
                background: `${PRESET_ACCENT[healthPreset]}26`,
                color: PRESET_ACCENT[healthPreset],
                fontWeight: 700,
                fontSize: 14,
              }}
            >
              {preset.badgeKo}
            </span>
            <strong style={{ fontSize: 16, color: '#f8fafc' }}>{preset.keyDiagnosticFindingKo}</strong>
          </div>
          <p style={{ margin: 0, fontSize: 15, color: '#cbd5e1' }}>{preset.mechanismKo}</p>
          <p style={{ margin: 0, fontSize: 14, color: '#94a3b8' }}>{preset.rbcStatusKo}</p>
        </div>
      </section>

      {/* 2. Interactive Zone Explanation Banner (when A, B, or C is clicked) */}
      {activeZoneMeta && (
        <section
          aria-label="선택된 구간 생물학적 해설"
          style={{
            background: ZONE_COLORS[activeZoneMeta.id].bg,
            border: `1px solid ${ZONE_COLORS[activeZoneMeta.id].border}`,
            borderRadius: 12,
            padding: 14,
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 10,
          }}
        >
          <div>
            <strong style={{ fontSize: 17, color: ZONE_COLORS[activeZoneMeta.id].text }}>
              {activeZoneMeta.nameKo} · {activeZoneMeta.locationKo}
            </strong>
            <p style={{ margin: '4px 0 0', fontSize: 15, color: '#f1f5f9' }}>
              {activeZoneMeta.descriptionKo}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setSelectedZone(null)}
            style={{
              minHeight: 44,
              padding: '6px 12px',
              borderRadius: 8,
              border: '1px solid #475569',
              background: '#0f172a',
              color: '#e2e8f0',
              cursor: 'pointer',
              fontWeight: 600,
            }}
          >
            선택 해제
          </button>
        </section>
      )}

      {/* 3. Main Comparison Grid: Table (Left) + Per-Substance Animated Bar Chart (Right) */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(420px, 1fr))',
          gap: 16,
          alignItems: 'start',
        }}
      >
        {/* Interactive Concentration Table */}
        <section
          aria-label="혈장 원뇨 오줌 성분 농도 표"
          style={{
            background: 'var(--color-surface, #1e293b)',
            border: '1px solid var(--color-border, #334155)',
            borderRadius: 12,
            padding: 16,
            overflowX: 'auto',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
            <h4 style={{ fontSize: 18, fontWeight: 700, margin: 0 }}>
              성분 농도 비교 표 (단위: g/100mL)
            </h4>
            <span style={{ fontSize: 13, color: '#94a3b8' }}>A·B·C 열 클릭 시 구간 해설 표시</span>
          </div>

          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 15 }}>
            <thead>
              <tr style={{ borderBottom: '2px solid #334155' }}>
                <th style={{ textAlign: 'left', padding: '10px 8px', color: '#cbd5e1' }}>성분</th>
                {dataset.zones.map((zone) => {
                  const isZoneSelected = selectedZone === zone.id;
                  const zc = ZONE_COLORS[zone.id];
                  return (
                    <th
                      key={zone.id}
                      onClick={() => handleZoneSelect(zone.id)}
                      style={{
                        textAlign: 'right',
                        padding: '10px 10px',
                        cursor: 'pointer',
                        background: isZoneSelected ? zc.bg : 'transparent',
                        color: zc.text,
                        borderTopLeftRadius: 8,
                        borderTopRightRadius: 8,
                        minWidth: 88,
                      }}
                      title={`${zone.nameKo} 클릭하여 해설 보기`}
                    >
                      {zone.nameKo}
                    </th>
                  );
                })}
              </tr>
            </thead>
            <tbody>
              {concentrations.map((c: ConcentrationEntry) => {
                const subInfo = substanceMap.get(c.substanceId as SubstanceId);
                const isRowActive = activeSubstance === c.substanceId;
                return (
                  <React.Fragment key={c.substanceId}>
                    <tr
                      onClick={() => toggleActiveSubstance(c.substanceId)}
                      style={{
                        borderBottom: '1px solid #334155',
                        cursor: 'pointer',
                        background: isRowActive ? 'rgba(56, 189, 248, 0.14)' : 'transparent',
                      }}
                    >
                      <td style={{ padding: '10px 8px', fontWeight: 700 }}>
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                          <SubstanceGlyph id={c.substanceId} size={0.9} />
                          <span style={{ color: subInfo?.color ?? '#f1f5f9' }}>{c.nameKo}</span>
                        </span>
                      </td>
                      <td
                        style={{
                          textAlign: 'right',
                          padding: '10px 10px',
                          fontVariantNumeric: 'tabular-nums',
                          background: selectedZone === 'plasma' ? ZONE_COLORS.plasma.bg : 'transparent',
                          fontWeight: selectedZone === 'plasma' ? 700 : 500,
                        }}
                      >
                        {c.plasma}
                      </td>
                      <td
                        style={{
                          textAlign: 'right',
                          padding: '10px 10px',
                          fontVariantNumeric: 'tabular-nums',
                          background: selectedZone === 'filtrate' ? ZONE_COLORS.filtrate.bg : 'transparent',
                          fontWeight: selectedZone === 'filtrate' ? 700 : 500,
                        }}
                      >
                        {c.filtrate}
                      </td>
                      <td
                        style={{
                          textAlign: 'right',
                          padding: '10px 10px',
                          fontVariantNumeric: 'tabular-nums',
                          background: selectedZone === 'urine' ? ZONE_COLORS.urine.bg : 'transparent',
                          fontWeight: 700,
                          color:
                            (healthPreset === 'diabetes' && c.substanceId === 'glucose') ||
                            (healthPreset === 'proteinuria' && c.substanceId === 'protein')
                              ? PRESET_ACCENT[healthPreset]
                              : '#f8fafc',
                        }}
                      >
                        {c.urine}
                      </td>
                    </tr>
                    {isRowActive && (
                      <tr style={{ background: 'rgba(15, 23, 42, 0.7)' }}>
                        <td colSpan={4} style={{ padding: '8px 12px', fontSize: 14, color: '#cbd5e1' }}>
                          {c.interpretationKo}
                        </td>
                      </tr>
                    )}
                  </React.Fragment>
                );
              })}
            </tbody>
          </table>
        </section>

        {/* Per-Substance Animated Bar Chart */}
        <section
          aria-label="성분별 농도 변화 막대 그래프"
          style={{
            background: 'var(--color-surface, #1e293b)',
            border: '1px solid var(--color-border, #334155)',
            borderRadius: 12,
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
            <h4 style={{ fontSize: 18, fontWeight: 700, margin: 0 }}>
              성분별 A·B·C 농도 변화 막대 그래프
            </h4>
            <div style={{ display: 'flex', gap: 12, fontSize: 13 }}>
              <span style={{ color: ZONE_COLORS.plasma.text }}>■ A 혈장</span>
              <span style={{ color: ZONE_COLORS.filtrate.text }}>■ B 원뇨</span>
              <span style={{ color: ZONE_COLORS.urine.text }}>■ C 오줌</span>
            </div>
          </div>

          <div style={{ display: 'grid', gap: 12 }}>
            {concentrations.map((c) => {
              const rowMax = Math.max(c.plasma, c.filtrate, c.urine, 0.01);
              const isRowActive = activeSubstance === c.substanceId;
              const bars: Array<{ zone: ZoneId; label: string; value: number }> = [
                { zone: 'plasma', label: 'A', value: c.plasma },
                { zone: 'filtrate', label: 'B', value: c.filtrate },
                { zone: 'urine', label: 'C', value: c.urine },
              ];

              return (
                <div
                  key={c.substanceId}
                  onClick={() => toggleActiveSubstance(c.substanceId)}
                  style={{
                    background: isRowActive ? 'rgba(56, 189, 248, 0.14)' : '#0f172a',
                    border: `1px solid ${isRowActive ? '#38bdf8' : '#334155'}`,
                    borderRadius: 10,
                    padding: '10px 12px',
                    cursor: 'pointer',
                  }}
                >
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      marginBottom: 6,
                    }}
                  >
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontWeight: 700 }}>
                      <SubstanceGlyph id={c.substanceId} size={0.8} />
                      <span>{c.nameKo}</span>
                    </span>
                    <span style={{ fontSize: 12, color: '#94a3b8' }}>최대 {rowMax} g/100mL 기준</span>
                  </div>

                  <div style={{ display: 'grid', gap: 4 }}>
                    {bars.map((b) => {
                      const pct = b.value === 0 ? 0 : Math.max((b.value / rowMax) * 100, 3);
                      return (
                        <div
                          key={b.zone}
                          style={{
                            display: 'grid',
                            gridTemplateColumns: '22px 1fr 56px',
                            alignItems: 'center',
                            gap: 8,
                            fontSize: 13,
                          }}
                        >
                          <span style={{ color: ZONE_COLORS[b.zone].text, fontWeight: 700 }}>{b.label}</span>
                          <div
                            style={{
                              height: 12,
                              background: '#1e293b',
                              borderRadius: 999,
                              overflow: 'hidden',
                            }}
                          >
                            <div
                              style={{
                                width: `${pct}%`,
                                height: '100%',
                                background: ZONE_COLORS[b.zone].bar,
                                transition: 'width 0.5s ease-out',
                              }}
                            />
                          </div>
                          <span style={{ textAlign: 'right', fontVariantNumeric: 'tabular-nums', color: '#e2e8f0' }}>
                            {b.value}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </div>

      {/* 4. 요소 농축 원리 도우미 */}
      <UreaConcentrationHelper />

      {/* 5. 콩팥동맥 vs 콩팥정맥 비교 카드 */}
      <section
        aria-label="콩팥동맥 vs 콩팥정맥 비교"
        style={{
          background: 'var(--color-surface, #1e293b)',
          border: '1px solid var(--color-border, #334155)',
          borderRadius: 12,
          padding: 16,
        }}
      >
        <h4 style={{ fontSize: 18, fontWeight: 700, margin: '0 0 6px', color: '#f8fafc' }}>
          {dataset.renalVesselComparison.titleKo}
        </h4>
        <p style={{ fontSize: 15, color: '#7dd3fc', fontWeight: 600, margin: '0 0 12px' }}>
          {dataset.renalVesselComparison.keyTakeawayKo}
        </p>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
            gap: 12,
            marginBottom: 12,
          }}
        >
          <div
            style={{
              background: '#0f172a',
              border: '1px solid #f87171',
              borderRadius: 10,
              padding: 12,
            }}
          >
            <strong style={{ fontSize: 16, color: '#fca5a5' }}>
              {dataset.renalVesselComparison.artery.nameKo}
            </strong>
            <div style={{ fontSize: 14, marginTop: 6, color: '#fde047', fontWeight: 700 }}>
              요소 농도: {dataset.renalVesselComparison.artery.ureaLevelKo}
            </div>
            <div style={{ fontSize: 14, color: '#cbd5e1', marginTop: 4 }}>
              산소: {dataset.renalVesselComparison.artery.oxygenLevelKo} · 이산화탄소:{' '}
              {dataset.renalVesselComparison.artery.co2LevelKo}
            </div>
            <p style={{ fontSize: 14, color: '#94a3b8', margin: '6px 0 0' }}>
              {dataset.renalVesselComparison.artery.descriptionKo}
            </p>
          </div>

          <div
            style={{
              background: '#0f172a',
              border: '1px solid #38bdf8',
              borderRadius: 10,
              padding: 12,
            }}
          >
            <strong style={{ fontSize: 16, color: '#7dd3fc' }}>
              {dataset.renalVesselComparison.vein.nameKo}
            </strong>
            <div style={{ fontSize: 14, marginTop: 6, color: '#34d399', fontWeight: 700 }}>
              요소 농도: {dataset.renalVesselComparison.vein.ureaLevelKo}
            </div>
            <div style={{ fontSize: 14, color: '#cbd5e1', marginTop: 4 }}>
              산소: {dataset.renalVesselComparison.vein.oxygenLevelKo} · 이산화탄소:{' '}
              {dataset.renalVesselComparison.vein.co2LevelKo}
            </div>
            <p style={{ fontSize: 14, color: '#94a3b8', margin: '6px 0 0' }}>
              {dataset.renalVesselComparison.vein.descriptionKo}
            </p>
          </div>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          {dataset.renalVesselComparison.substanceChanges.map((item) => (
            <div
              key={item.substanceNameKo}
              style={{
                background: '#0f172a',
                border: '1px solid #334155',
                borderRadius: 8,
                padding: '6px 10px',
                fontSize: 13,
                color: '#e2e8f0',
              }}
            >
              <strong>{item.substanceNameKo}:</strong> {item.comparisonKo}
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};

export default ConcentrationAnalyzer;
