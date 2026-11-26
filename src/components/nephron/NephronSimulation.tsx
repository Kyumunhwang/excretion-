/**
 * NephronSimulation.tsx
 * Tab 3: Interactive Nephron vector diagram + 60fps HTML5 Canvas particle physics simulation.
 * Synchronizes with SimulationContext (play/pause, speed, activeSubstance, healthPreset,
 * focusStage, blindMode, selectedOrgan, selectedZone).
 */

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Play, Pause, RotateCcw, Eye, EyeOff, Activity, Droplets } from 'lucide-react';
import { useSimulation } from '../../context/SimulationContext';
import type { FocusStageId, OrganId, ZoneId } from '../../types/excretion';
import {
  LOGICAL_HEIGHT,
  LOGICAL_WIDTH,
  NephronTelemetry,
  ParticleEngine,
} from './particleEngine';

interface BlindBadgeProps {
  labelKey: string;
  text: string;
  x: number;
  y: number;
  accent?: string;
  onClickOrgan?: () => void;
  isSelected?: boolean;
}

const STAGE_TRANSFORM: Record<FocusStageId, string> = {
  all: 'scale(1) translate(0%, 0%)',
  filtration: 'scale(1.65) translate(18%, 12%)',
  reabsorption: 'scale(1.58) translate(-5%, -2%)',
  secretion: 'scale(1.58) translate(-18%, -4%)',
};

const ZONE_BUTTONS: Array<{ id: ZoneId; code: 'A' | 'B' | 'C'; label: string; color: string }> = [
  { id: 'plasma', code: 'A', label: '혈장 (사구체·혈관)', color: '#ef4444' },
  { id: 'filtrate', code: 'B', label: '원뇨 (보먼주머니)', color: '#38bdf8' },
  { id: 'urine', code: 'C', label: '오줌 (집합관)', color: '#eab308' },
];

export const NephronSimulation: React.FC = () => {
  const {
    isPlaying,
    togglePlaying,
    speed,
    setSpeed,
    activeSubstance,
    healthPreset,
    focusStage,
    blindMode,
    isLabelRevealed,
    toggleRevealLabel,
    selectedOrgan,
    setSelectedOrgan,
    selectedZone,
    setSelectedZone,
    dataset,
  } = useSimulation();

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const stageBoxRef = useRef<HTMLDivElement | null>(null);
  const engineRef = useRef<ParticleEngine | null>(null);

  const [telemetry, setTelemetry] = useState<NephronTelemetry>({
    totalParticles: 118,
    arteryUrea: 0,
    veinUrea: 0,
    urineUrea: 0,
    urineGlucose: 0,
    urineProtein: 0,
    reabsorbedGlucoseCount: 0,
  });

  // Initialize particle engine once and clean up on unmount
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const syncCanvasSize = () => {
      if (!canvas) return;
      const dpr = window.devicePixelRatio || 1;
      const w = canvas.clientWidth || LOGICAL_WIDTH;
      const h = canvas.clientHeight || LOGICAL_HEIGHT;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
    };

    syncCanvasSize();
    const ro = new ResizeObserver(syncCanvasSize);
    ro.observe(canvas);
    window.addEventListener('resize', syncCanvasSize);

    const engine = new ParticleEngine(canvas, healthPreset, activeSubstance, (t) => {
      setTelemetry(t);
    });
    engine.setRunning(isPlaying);
    engine.setSpeed(speed);
    engine.setFocusStage(focusStage);
    engine.start();
    engineRef.current = engine;

    return () => {
      ro.disconnect();
      window.removeEventListener('resize', syncCanvasSize);
      engine.destroy();
      engineRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Sync dynamic simulation parameters without recreating the engine
  useEffect(() => {
    engineRef.current?.setRunning(isPlaying);
  }, [isPlaying]);

  useEffect(() => {
    engineRef.current?.setSpeed(speed);
  }, [speed]);

  useEffect(() => {
    engineRef.current?.setActiveSubstance(activeSubstance);
  }, [activeSubstance]);

  useEffect(() => {
    engineRef.current?.setHealthPreset(healthPreset);
  }, [healthPreset]);

  useEffect(() => {
    engineRef.current?.setFocusStage(focusStage);
  }, [focusStage]);

  const handleReset = () => {
    engineRef.current?.resetParticles();
  };

  const selectedOrganInfo = useMemo(() => {
    if (!selectedOrgan) return null;
    return dataset.organs.find((o) => o.id === selectedOrgan) ?? null;
  }, [dataset.organs, selectedOrgan]);

  const selectedZoneInfo = useMemo(() => {
    if (!selectedZone) return null;
    return dataset.zones.find((z) => z.id === selectedZone) ?? null;
  }, [dataset.zones, selectedZone]);

  const presetMeta = dataset.concentrationPresets[healthPreset];

  const handleSelectOrgan = (organId: OrganId, zoneId?: ZoneId) => {
    setSelectedOrgan(organId);
    if (zoneId) setSelectedZone(zoneId);
  };

  const renderLabelBadge = ({
    labelKey,
    text,
    x,
    y,
    accent = '#38bdf8',
    onClickOrgan,
    isSelected = false,
  }: BlindBadgeProps) => {
    const revealed = isLabelRevealed(labelKey);
    const leftPct = (x / LOGICAL_WIDTH) * 100;
    const topPct = (y / LOGICAL_HEIGHT) * 100;

    return (
      <button
        key={labelKey}
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          if (blindMode && !revealed) {
            toggleRevealLabel(labelKey);
          } else {
            onClickOrgan?.();
          }
        }}
        title={blindMode && !revealed ? '클릭하여 명칭 확인' : text}
        style={{
          position: 'absolute',
          left: `${leftPct}%`,
          top: `${topPct}%`,
          transform: 'translate(-50%, -50%)',
          zIndex: 12,
          padding: blindMode && !revealed ? '4px 12px' : '4px 10px',
          minHeight: '30px',
          borderRadius: '999px',
          border: isSelected
            ? `2px solid ${accent}`
            : blindMode && !revealed
            ? '2px dashed #fbbf24'
            : `1.5px solid ${accent}`,
          background:
            blindMode && !revealed
              ? 'rgba(245, 158, 11, 0.92)'
              : isSelected
              ? 'rgba(14, 165, 233, 0.95)'
              : 'rgba(15, 23, 42, 0.88)',
          color: blindMode && !revealed ? '#0f172a' : '#f8fafc',
          fontWeight: 700,
          fontSize: '13px',
          lineHeight: 1.2,
          whiteSpace: 'nowrap',
          cursor: 'pointer',
          boxShadow: '0 2px 8px rgba(0, 0, 0, 0.45)',
          transition: 'transform 0.15s ease, background 0.15s ease',
        }}
      >
        {blindMode && !revealed ? '?' : text}
      </button>
    );
  };

  return (
    <div
      className="flex-col gap-sm w-full h-full"
      style={{ padding: '12px 16px', overflow: 'auto' }}
    >
      {/* Top Control & Telemetry Strip */}
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '10px',
          padding: '10px 14px',
          background: 'var(--color-surface)',
          border: '1px solid var(--color-border)',
          borderRadius: 'var(--radius-md)',
        }}
      >
        {/* Playback + Speed Controls */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
          <button
            type="button"
            onClick={togglePlaying}
            aria-label={isPlaying ? '시뮬레이션 일시정지' : '시뮬레이션 재생'}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              minHeight: '44px',
              padding: '0 16px',
              borderRadius: 'var(--radius-sm)',
              border: 'none',
              background: isPlaying ? '#f59e0b' : '#10b981',
              color: '#0f172a',
              fontWeight: 700,
              fontSize: '15px',
              cursor: 'pointer',
            }}
          >
            {isPlaying ? <Pause size={18} /> : <Play size={18} />}
            {isPlaying ? '일시정지' : '재생'}
          </button>

          <div
            role="group"
            aria-label="배속 선택"
            style={{
              display: 'inline-flex',
              background: 'var(--color-bg)',
              borderRadius: 'var(--radius-sm)',
              border: '1px solid var(--color-border)',
              padding: '2px',
              gap: '2px',
            }}
          >
            {([0.5, 1, 2] as const).map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setSpeed(s)}
                style={{
                  minWidth: '48px',
                  minHeight: '40px',
                  padding: '0 10px',
                  borderRadius: '4px',
                  border: 'none',
                  background: speed === s ? 'var(--color-primary)' : 'transparent',
                  color: speed === s ? '#0f172a' : 'var(--color-text)',
                  fontWeight: 700,
                  fontSize: '14px',
                  cursor: 'pointer',
                }}
              >
                {s}x
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={handleReset}
            title="입자 위치 초기화"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              minHeight: '44px',
              padding: '0 12px',
              borderRadius: 'var(--radius-sm)',
              border: '1px solid var(--color-border)',
              background: 'var(--color-surface-2)',
              color: 'var(--color-text)',
              fontWeight: 600,
              fontSize: '14px',
              cursor: 'pointer',
            }}
          >
            <RotateCcw size={16} />
            초기화
          </button>
        </div>

        {/* Zone Quick Selectors (A: 혈장, B: 원뇨, C: 오줌) */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
          <span style={{ fontSize: '13px', color: 'var(--color-text-muted)', fontWeight: 600 }}>
            성분 구역:
          </span>
          {ZONE_BUTTONS.map((z) => {
            const active = selectedZone === z.id;
            return (
              <button
                key={z.id}
                type="button"
                onClick={() => setSelectedZone(active ? null : z.id)}
                style={{
                  minHeight: '40px',
                  padding: '0 12px',
                  borderRadius: '999px',
                  border: `1.5px solid ${active ? z.color : 'var(--color-border)'}`,
                  background: active ? `${z.color}28` : 'var(--color-bg)',
                  color: 'var(--color-text)',
                  fontWeight: 700,
                  fontSize: '13px',
                  cursor: 'pointer',
                }}
              >
                {z.code}. {z.label}
              </button>
            );
          })}
        </div>

        {/* Live Telemetry Summary */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            flexWrap: 'wrap',
            fontSize: '13px',
          }}
        >
          <span
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '5px',
              padding: '4px 10px',
              borderRadius: '999px',
              background: 'rgba(234, 179, 8, 0.14)',
              border: '1px solid rgba(234, 179, 8, 0.4)',
              color: '#fde047',
              fontWeight: 700,
            }}
          >
            <Activity size={14} />
            콩팥동맥 요소: {telemetry.arteryUrea} → 콩팥정맥: {telemetry.veinUrea}
          </span>
          {healthPreset === 'diabetes' && (
            <span
              style={{
                padding: '4px 10px',
                borderRadius: '999px',
                background: 'rgba(245, 158, 11, 0.2)',
                border: '1px solid #f59e0b',
                color: '#fcd34d',
                fontWeight: 700,
              }}
            >
              오줌 포도당 검출 ({telemetry.urineGlucose})
            </span>
          )}
          {healthPreset === 'proteinuria' && (
            <span
              style={{
                padding: '4px 10px',
                borderRadius: '999px',
                background: 'rgba(124, 58, 237, 0.22)',
                border: '1px solid #a78bfa',
                color: '#ddd6fe',
                fontWeight: 700,
              }}
            >
              오줌 단백질 검출 ({telemetry.urineProtein})
            </span>
          )}
          <span
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '4px',
              color: 'var(--color-text-muted)',
              fontWeight: 600,
            }}
          >
            {blindMode ? <EyeOff size={15} color="#fbbf24" /> : <Eye size={15} color="#38bdf8" />}
            {presetMeta.labelKo}
          </span>
        </div>
      </div>

      {/* Main Simulation Viewport + Side Inspector */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'minmax(0, 1fr) 290px',
          gap: '12px',
          flex: 1,
          minHeight: '420px',
        }}
      >
        {/* Interactive Nephron Stage (SVG Vector Diagram + 60fps Canvas + Blind Badges) */}
        <div
          style={{
            position: 'relative',
            background: '#0b1220',
            border: '1px solid var(--color-border)',
            borderRadius: 'var(--radius-lg)',
            overflow: 'hidden',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            minHeight: '420px',
          }}
        >
          <div
            ref={stageBoxRef}
            style={{
              position: 'relative',
              width: '100%',
              maxWidth: '1000px',
              aspectRatio: `${LOGICAL_WIDTH} / ${LOGICAL_HEIGHT}`,
              transform: STAGE_TRANSFORM[focusStage],
              transformOrigin: 'center center',
              transition: 'transform 0.45s cubic-bezier(0.22, 1, 0.36, 1)',
            }}
          >
            {/* Vector Nephron Anatomy SVG */}
            <svg
              viewBox={`0 0 ${LOGICAL_WIDTH} ${LOGICAL_HEIGHT}`}
              style={{
                position: 'absolute',
                inset: 0,
                width: '100%',
                height: '100%',
                display: 'block',
              }}
              aria-label="네프론 여과 재흡수 분비 모식도"
            >
              <defs>
                <linearGradient id="arteryGrad" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor="#991b1b" stopOpacity="0.85" />
                  <stop offset="100%" stopColor="#dc2626" stopOpacity="0.75" />
                </linearGradient>
                <linearGradient id="veinGrad" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor="#dc2626" stopOpacity="0.55" />
                  <stop offset="100%" stopColor="#2563eb" stopOpacity="0.8" />
                </linearGradient>
                <linearGradient id="tubuleGrad" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor="#0284c7" stopOpacity="0.32" />
                  <stop offset="100%" stopColor="#eab308" stopOpacity="0.32" />
                </linearGradient>
                <marker
                  id="arrowAmber"
                  markerWidth="8"
                  markerHeight="8"
                  refX="6"
                  refY="4"
                  orient="auto"
                >
                  <path d="M0,0 L8,4 L0,8 Z" fill="#38bdf8" />
                </marker>
                <marker
                  id="arrowGreen"
                  markerWidth="8"
                  markerHeight="8"
                  refX="6"
                  refY="4"
                  orient="auto"
                >
                  <path d="M0,0 L8,4 L0,8 Z" fill="#34d399" />
                </marker>
                <marker
                  id="arrowYellow"
                  markerWidth="8"
                  markerHeight="8"
                  refX="6"
                  refY="4"
                  orient="auto"
                >
                  <path d="M0,0 L8,4 L0,8 Z" fill="#facc15" />
                </marker>
              </defs>

              {/* Subtle Kidney Layer Background: Cortex (left/top) vs Medulla (right/bottom) */}
              <rect
                x="14"
                y="14"
                width="972"
                height="532"
                rx="18"
                fill="#0f172a"
                stroke="#1e293b"
                strokeWidth="2"
              />
              <text x="32" y="42" fill="#475569" fontSize="13" fontWeight="700">
                콩팥 겉질 (말피기소체 분포)
              </text>
              <text x="680" y="42" fill="#475569" fontSize="13" fontWeight="700">
                콩팥 속질 → 콩팥깔때기
              </text>

              {/* Malpighian Corpuscle Highlight Region (말피기소체) */}
              <ellipse
                cx="275"
                cy="178"
                rx="108"
                ry="98"
                fill="rgba(56, 189, 248, 0.05)"
                stroke={selectedOrgan === 'malpighian_corpuscle' ? '#38bdf8' : '#334155'}
                strokeWidth={selectedOrgan === 'malpighian_corpuscle' ? 2.5 : 1.5}
                strokeDasharray="6 5"
                style={{ cursor: 'pointer' }}
                onClick={() => handleSelectOrgan('malpighian_corpuscle', 'filtrate')}
              />

              {/* 1. Renal Artery (콩팥동맥) */}
              <path
                d="M 24 175 L 222 175"
                stroke="url(#arteryGrad)"
                strokeWidth="36"
                strokeLinecap="round"
                fill="none"
                style={{ cursor: 'pointer' }}
                onClick={() => handleSelectOrgan('renal_artery', 'plasma')}
              />

              {/* 2. Bowman's Capsule (보먼주머니) */}
              <path
                d="M 228 112 C 305 88, 362 128, 362 180 C 362 232, 305 268, 228 244"
                fill="rgba(56, 189, 248, 0.14)"
                stroke={
                  selectedOrgan === 'bowmans_capsule' || selectedZone === 'filtrate'
                    ? '#38bdf8'
                    : '#0284c7'
                }
                strokeWidth={selectedOrgan === 'bowmans_capsule' ? 5 : 3.5}
                style={{ cursor: 'pointer' }}
                onClick={() => handleSelectOrgan('bowmans_capsule', 'filtrate')}
              />

              {/* 3. Glomerulus (사구체 - coiled capillary knot) */}
              <g
                style={{ cursor: 'pointer' }}
                onClick={() => handleSelectOrgan('glomerulus', 'plasma')}
              >
                <circle
                  cx="264"
                  cy="175"
                  r="44"
                  fill="rgba(220, 38, 38, 0.25)"
                  stroke={selectedOrgan === 'glomerulus' ? '#fb7185' : '#ef4444'}
                  strokeWidth={selectedOrgan === 'glomerulus' ? 4 : 2.5}
                  strokeDasharray={healthPreset === 'proteinuria' ? '10 8' : '4 5'}
                />
                {/* Coiled capillary loops inside glomerulus */}
                <path
                  d="M 230 175 C 240 142, 275 142, 285 168 C 295 192, 252 212, 242 184 C 234 162, 272 152, 290 178"
                  fill="none"
                  stroke="#f87171"
                  strokeWidth="8"
                  strokeLinecap="round"
                  opacity="0.6"
                />
                {healthPreset === 'proteinuria' && (
                  <text
                    x="264"
                    y="232"
                    textAnchor="middle"
                    fill="#fb7185"
                    fontSize="11"
                    fontWeight="700"
                  >
                    여과막 손상 (구멍 확대)
                  </text>
                )}
              </g>

              {/* 4. Efferent Arteriole -> Peritubular Capillaries (모세혈관) -> Renal Vein (콩팥정맥) */}
              <path
                d="M 290 152 Q 405 132 435 380 L 825 380"
                fill="none"
                stroke="rgba(220, 38, 38, 0.45)"
                strokeWidth="34"
                strokeLinecap="round"
                style={{ cursor: 'pointer' }}
                onClick={() => handleSelectOrgan('peritubular_capillaries', 'plasma')}
              />
              <path
                d="M 825 380 L 972 380"
                fill="none"
                stroke="url(#veinGrad)"
                strokeWidth="36"
                strokeLinecap="round"
                style={{ cursor: 'pointer' }}
                onClick={() => handleSelectOrgan('renal_vein', 'plasma')}
              />

              {/* 5. Renal Tubule (세뇨관) -> Collecting Duct (집합관) */}
              <path
                d="M 358 212 Q 395 220 435 220 L 830 220 Q 895 220 895 285 L 895 524"
                fill="none"
                stroke="url(#tubuleGrad)"
                strokeWidth="38"
                strokeLinecap="round"
                style={{ cursor: 'pointer' }}
                onClick={() => handleSelectOrgan('renal_tubule', 'filtrate')}
              />
              <path
                d="M 358 212 Q 395 220 435 220 L 830 220"
                fill="none"
                stroke={selectedOrgan === 'renal_tubule' ? '#38bdf8' : '#0ea5e9'}
                strokeWidth="2.5"
                strokeOpacity="0.65"
                style={{ cursor: 'pointer' }}
                onClick={() => handleSelectOrgan('renal_tubule', 'filtrate')}
              />
              <path
                d="M 830 220 Q 895 220 895 285 L 895 524"
                fill="none"
                stroke={
                  selectedOrgan === 'collecting_duct' || selectedZone === 'urine'
                    ? '#facc15'
                    : '#eab308'
                }
                strokeWidth="3"
                strokeOpacity="0.7"
                style={{ cursor: 'pointer' }}
                onClick={() => handleSelectOrgan('collecting_duct', 'urine')}
              />

              {/* 6. Process Direction Arrows (Filtration, Reabsorption, Secretion) */}
              {/* Filtration: Glomerulus -> Bowman's Capsule */}
              <path
                d="M 294 185 Q 325 205 348 210"
                fill="none"
                stroke="#38bdf8"
                strokeWidth="3.5"
                markerEnd="url(#arrowAmber)"
                opacity={focusStage === 'all' || focusStage === 'filtration' ? 0.95 : 0.25}
              />

              {/* Reabsorption: Renal Tubule -> Peritubular Capillaries */}
              <path
                d="M 545 248 L 545 352"
                fill="none"
                stroke="#34d399"
                strokeWidth="4"
                markerEnd="url(#arrowGreen)"
                opacity={focusStage === 'all' || focusStage === 'reabsorption' ? 0.95 : 0.25}
              />

              {/* Secretion: Peritubular Capillaries -> Renal Tubule */}
              <path
                d="M 715 352 L 715 248"
                fill="none"
                stroke="#facc15"
                strokeWidth="4"
                markerEnd="url(#arrowYellow)"
                opacity={focusStage === 'all' || focusStage === 'secretion' ? 0.95 : 0.25}
              />

              {/* Urine Exit Indicator */}
              <text x="895" y="544" textAnchor="middle" fill="#fde047" fontSize="13" fontWeight="700">
                ▼ 오줌 (콩팥깔때기 → 오줌관)
              </text>
            </svg>

            {/* 60fps HTML5 Canvas Particle Layer */}
            <canvas
              ref={canvasRef}
              style={{
                position: 'absolute',
                inset: 0,
                width: '100%',
                height: '100%',
                pointerEvents: 'none',
              }}
            />

            {/* Interactive Organ & Process Labels (Supports Blind Quiz Mode) */}
            {renderLabelBadge({
              labelKey: 'renal_artery',
              text: '콩팥동맥 (혈장 A)',
              x: 115,
              y: 138,
              accent: '#ef4444',
              isSelected: selectedOrgan === 'renal_artery',
              onClickOrgan: () => handleSelectOrgan('renal_artery', 'plasma'),
            })}
            {renderLabelBadge({
              labelKey: 'malpighian_corpuscle',
              text: '말피기소체',
              x: 270,
              y: 66,
              accent: '#38bdf8',
              isSelected: selectedOrgan === 'malpighian_corpuscle',
              onClickOrgan: () => handleSelectOrgan('malpighian_corpuscle', 'filtrate'),
            })}
            {renderLabelBadge({
              labelKey: 'glomerulus',
              text: '사구체',
              x: 252,
              y: 132,
              accent: '#f87171',
              isSelected: selectedOrgan === 'glomerulus',
              onClickOrgan: () => handleSelectOrgan('glomerulus', 'plasma'),
            })}
            {renderLabelBadge({
              labelKey: 'bowmans_capsule',
              text: '보먼주머니 (원뇨 B)',
              x: 286,
              y: 266,
              accent: '#38bdf8',
              isSelected: selectedOrgan === 'bowmans_capsule',
              onClickOrgan: () => handleSelectOrgan('bowmans_capsule', 'filtrate'),
            })}
            {renderLabelBadge({
              labelKey: 'renal_tubule',
              text: '세뇨관',
              x: 615,
              y: 182,
              accent: '#38bdf8',
              isSelected: selectedOrgan === 'renal_tubule',
              onClickOrgan: () => handleSelectOrgan('renal_tubule', 'filtrate'),
            })}
            {renderLabelBadge({
              labelKey: 'peritubular_capillaries',
              text: '모세혈관',
              x: 615,
              y: 422,
              accent: '#f87171',
              isSelected: selectedOrgan === 'peritubular_capillaries',
              onClickOrgan: () => handleSelectOrgan('peritubular_capillaries', 'plasma'),
            })}
            {renderLabelBadge({
              labelKey: 'collecting_duct',
              text: '집합관 (오줌 C)',
              x: 895,
              y: 455,
              accent: '#eab308',
              isSelected: selectedOrgan === 'collecting_duct',
              onClickOrgan: () => handleSelectOrgan('collecting_duct', 'urine'),
            })}
            {renderLabelBadge({
              labelKey: 'renal_vein',
              text: '콩팥정맥',
              x: 910,
              y: 342,
              accent: '#60a5fa',
              isSelected: selectedOrgan === 'renal_vein',
              onClickOrgan: () => handleSelectOrgan('renal_vein', 'plasma'),
            })}

            {/* Process Arrow Labels */}
            {renderLabelBadge({
              labelKey: 'arrow_filtration',
              text: '① 여과 (사구체 → 보먼주머니)',
              x: 365,
              y: 105,
              accent: '#38bdf8',
            })}
            {renderLabelBadge({
              labelKey: 'arrow_reabsorption',
              text: '② 재흡수 (세뇨관 → 모세혈관)',
              x: 545,
              y: 300,
              accent: '#34d399',
            })}
            {renderLabelBadge({
              labelKey: 'arrow_secretion',
              text: '③ 분비 (모세혈관 → 세뇨관)',
              x: 715,
              y: 300,
              accent: '#facc15',
            })}
          </div>
        </div>

        {/* Right Side Inspector: Organ/Zone Details + Compact Concentration Snapshot */}
        <aside
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: '10px',
            background: 'var(--color-surface)',
            border: '1px solid var(--color-border)',
            borderRadius: 'var(--radius-lg)',
            padding: '14px',
            overflowY: 'auto',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Droplets size={18} color="#38bdf8" />
            <h3 style={{ fontSize: '16px', fontWeight: 700, margin: 0 }}>
              실시간 구역 · 구조 해설
            </h3>
          </div>

          {selectedOrganInfo ? (
            <div
              style={{
                padding: '10px 12px',
                background: 'var(--color-bg)',
                borderRadius: 'var(--radius-md)',
                border: '1px solid var(--color-primary)',
              }}
            >
              <div style={{ fontSize: '15px', fontWeight: 700, color: 'var(--color-primary)' }}>
                {selectedOrganInfo.nameKo} ({selectedOrganInfo.nameEn})
              </div>
              <p style={{ fontSize: '13px', marginTop: '6px', color: 'var(--color-text)' }}>
                {selectedOrganInfo.functionKo}
              </p>
              <div
                style={{
                  marginTop: '8px',
                  padding: '8px',
                  background: 'rgba(251, 191, 36, 0.1)',
                  borderLeft: '3px solid #fbbf24',
                  fontSize: '12px',
                  color: '#fde68a',
                }}
              >
                💡 발문 팁: {selectedOrganInfo.teacherTip}
              </div>
            </div>
          ) : (
            <div
              style={{
                padding: '10px 12px',
                background: 'var(--color-bg)',
                borderRadius: 'var(--radius-md)',
                border: '1px dashed var(--color-border)',
                fontSize: '13px',
                color: 'var(--color-text-muted)',
              }}
            >
              다이어그램의 기관 라벨(사구체, 보먼주머니, 세뇨관 등)을 클릭하면 상세 기능과 교사용 발문 팁을 확인할 수 있습니다.
            </div>
          )}

          {selectedZoneInfo && (
            <div
              style={{
                padding: '10px 12px',
                background: 'var(--color-bg)',
                borderRadius: 'var(--radius-md)',
                border: '1px solid var(--color-border)',
              }}
            >
              <div style={{ fontSize: '14px', fontWeight: 700, color: '#38bdf8' }}>
                [{selectedZoneInfo.code}] {selectedZoneInfo.nameKo}
              </div>
              <p style={{ fontSize: '12px', marginTop: '4px', color: 'var(--color-text-muted)' }}>
                {selectedZoneInfo.descriptionKo}
              </p>
            </div>
          )}

          {/* Compact Concentration Snapshot (g/100mL) */}
          <div
            style={{
              padding: '10px 12px',
              background: 'var(--color-bg)',
              borderRadius: 'var(--radius-md)',
              border: '1px solid var(--color-border)',
            }}
          >
            <div style={{ fontSize: '13px', fontWeight: 700, marginBottom: '6px' }}>
              성분 농도 요약 ({presetMeta.labelKo}, g/100mL)
            </div>
            <table style={{ width: '100%', fontSize: '12px', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ color: 'var(--color-text-muted)', borderBottom: '1px solid var(--color-border)' }}>
                  <th style={{ textAlign: 'left', padding: '4px 2px' }}>물질</th>
                  <th style={{ textAlign: 'right', padding: '4px 2px' }}>혈장A</th>
                  <th style={{ textAlign: 'right', padding: '4px 2px' }}>원뇨B</th>
                  <th style={{ textAlign: 'right', padding: '4px 2px' }}>오줌C</th>
                </tr>
              </thead>
              <tbody>
                {presetMeta.concentrations.map((c) => (
                  <tr
                    key={c.substanceId}
                    style={{
                      background:
                        activeSubstance === c.substanceId
                          ? 'rgba(56, 189, 248, 0.16)'
                          : 'transparent',
                    }}
                  >
                    <td style={{ padding: '4px 2px', fontWeight: 600 }}>{c.nameKo}</td>
                    <td style={{ textAlign: 'right', padding: '4px 2px' }}>{c.plasma}</td>
                    <td style={{ textAlign: 'right', padding: '4px 2px' }}>{c.filtrate}</td>
                    <td
                      style={{
                        textAlign: 'right',
                        padding: '4px 2px',
                        fontWeight: 700,
                        color:
                          (c.substanceId === 'glucose' && healthPreset === 'diabetes') ||
                          (c.substanceId === 'protein' && healthPreset === 'proteinuria')
                            ? '#f87171'
                            : 'inherit',
                      }}
                    >
                      {c.urine}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </aside>
      </div>
    </div>
  );
};

export default NephronSimulation;
