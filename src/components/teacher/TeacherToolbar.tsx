/**
 * TeacherToolbar.tsx
 * Compact floating/docked smartboard toolbar for classroom teacher tools.
 * Controls: Blind Quiz Mode, Smartboard Draw Mode, Misconception OX Quiz launcher.
 */

import React, { useState } from 'react';
import {
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  ClipboardCheck,
  Eye,
  EyeOff,
  GraduationCap,
  PenTool,
  RotateCcw,
} from 'lucide-react';
import { useSimulation } from '../../context/SimulationContext';

export interface TeacherToolbarProps {
  /** Whether the toolbar is docked to the bottom-right corner (default: true) or rendered inline */
  docked?: boolean;
  /** Optional custom callback when launching the Misconception OX Quiz */
  onOpenQuiz?: () => void;
}

export const TeacherToolbar: React.FC<TeacherToolbarProps> = ({
  docked = true,
  onOpenQuiz,
}) => {
  const {
    blindMode,
    toggleBlindMode,
    allLabelsRevealed,
    revealAllLabels,
    resetBlindLabels,
    drawMode,
    toggleDrawMode,
    quizModalOpen,
    setQuizModalOpen,
  } = useSimulation();

  const [expanded, setExpanded] = useState<boolean>(true);

  const handleQuizOpen = () => {
    if (onOpenQuiz) {
      onOpenQuiz();
    } else {
      setQuizModalOpen(true);
    }
  };

  const containerStyle: React.CSSProperties = docked
    ? {
        position: 'fixed',
        bottom: '1.25rem',
        right: '1.25rem',
        zIndex: 9000,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'flex-end',
        userSelect: 'none',
      }
    : {
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'stretch',
        userSelect: 'none',
      };

  const panelStyle: React.CSSProperties = {
    background: 'rgba(15, 23, 42, 0.96)',
    border: '2px solid #334155',
    borderRadius: '16px',
    padding: expanded ? '14px' : '10px 14px',
    display: 'flex',
    flexDirection: 'column',
    gap: '10px',
    boxShadow: '0 12px 32px rgba(15, 23, 42, 0.35)',
    minWidth: expanded ? '248px' : 'auto',
    color: '#F8FAFC',
  };

  const headerStyle: React.CSSProperties = {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: '10px',
  };

  const btnBaseStyle: React.CSSProperties = {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    padding: '10px 14px',
    borderRadius: '12px',
    cursor: 'pointer',
    fontSize: '15px',
    fontWeight: 700,
    lineHeight: 1.25,
    minHeight: '48px',
    width: '100%',
    textAlign: 'left',
    transition: 'all 0.16s ease',
  };

  return (
    <aside style={containerStyle} role="toolbar" aria-label="교사용 수업 보조 도구">
      <div style={panelStyle}>
        <div style={headerStyle}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <GraduationCap size={18} color="#38BDF8" />
            <span
              style={{
                fontSize: '13px',
                fontWeight: 800,
                letterSpacing: '0.04em',
                color: '#CBD5E1',
              }}
            >
              교사용 수업 도구
            </span>
          </div>
          <button
            type="button"
            onClick={() => setExpanded((prev) => !prev)}
            aria-expanded={expanded}
            aria-label={expanded ? '교사 도구 접기' : '교사 도구 펼치기'}
            title={expanded ? '교사 도구 접기' : '교사 도구 펼치기'}
            style={{
              background: '#1E293B',
              border: '1px solid #475569',
              borderRadius: '8px',
              color: '#CBD5E1',
              cursor: 'pointer',
              minWidth: '36px',
              minHeight: '36px',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            {expanded ? <ChevronDown size={18} /> : <ChevronUp size={18} />}
          </button>
        </div>

        {expanded && (
          <>
            {/* 1. Blind Quiz Mode Toggle */}
            <button
              type="button"
              onClick={toggleBlindMode}
              aria-pressed={blindMode}
              style={{
                ...btnBaseStyle,
                background: blindMode ? '#1D4ED8' : '#1E293B',
                color: '#FFFFFF',
                border: `2px solid ${blindMode ? '#60A5FA' : '#334155'}`,
              }}
              title="기관명과 여과·재흡수·분비 화살표 라벨을 ?로 가립니다."
            >
              {blindMode ? <EyeOff size={20} color="#BFDBFE" /> : <Eye size={20} color="#94A3B8" />}
              <span style={{ display: 'flex', flexDirection: 'column' }}>
                <span>블라인드 퀴즈 {blindMode ? 'ON' : 'OFF'}</span>
                <span style={{ fontSize: '12px', fontWeight: 500, color: '#CBD5E1' }}>
                  {blindMode ? '클릭 시 ? 라벨 개별 공개' : '기관명 · 화살표 라벨 표시 중'}
                </span>
              </span>
            </button>

            {blindMode && (
              <div style={{ display: 'flex', gap: '8px' }}>
                <button
                  type="button"
                  onClick={() => revealAllLabels()}
                  style={{
                    flex: 1,
                    minHeight: '44px',
                    padding: '6px 10px',
                    borderRadius: '10px',
                    border: `1.5px solid ${allLabelsRevealed ? '#4ADE80' : '#334155'}`,
                    background: allLabelsRevealed ? 'rgba(34, 197, 94, 0.22)' : '#1E293B',
                    color: '#86EFAC',
                    fontSize: '13px',
                    fontWeight: 700,
                    cursor: 'pointer',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '6px',
                  }}
                >
                  <CheckCircle2 size={15} />
                  모두 공개
                </button>
                <button
                  type="button"
                  onClick={resetBlindLabels}
                  style={{
                    flex: 1,
                    minHeight: '44px',
                    padding: '6px 10px',
                    borderRadius: '10px',
                    border: '1.5px solid #475569',
                    background: '#1E293B',
                    color: '#FCA5A5',
                    fontSize: '13px',
                    fontWeight: 700,
                    cursor: 'pointer',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '6px',
                  }}
                >
                  <RotateCcw size={15} />
                  모두 가리기
                </button>
              </div>
            )}

            {/* 2. Smartboard Pen / Annotation Toggle */}
            <button
              type="button"
              onClick={toggleDrawMode}
              aria-pressed={drawMode}
              style={{
                ...btnBaseStyle,
                background: drawMode ? '#15803D' : '#1E293B',
                color: '#FFFFFF',
                border: `2px solid ${drawMode ? '#4ADE80' : '#334155'}`,
              }}
              title="전자칠판 위에 직접 필기할 수 있는 투명 판서 캔버스를 켭니다."
            >
              <PenTool size={20} color={drawMode ? '#BBF7D0' : '#94A3B8'} />
              <span style={{ display: 'flex', flexDirection: 'column' }}>
                <span>판서 모드 {drawMode ? 'ON' : 'OFF'}</span>
                <span style={{ fontSize: '12px', fontWeight: 500, color: '#CBD5E1' }}>
                  {drawMode ? '화면 위 펜 · 형광펜 필기 활성' : '터치 · 마우스 판서 켜기'}
                </span>
              </span>
            </button>

            {/* 3. Misconception OX Quiz Launcher */}
            <button
              type="button"
              onClick={handleQuizOpen}
              aria-pressed={quizModalOpen}
              style={{
                ...btnBaseStyle,
                background: quizModalOpen ? '#6D28D9' : '#1E293B',
                color: '#FFFFFF',
                border: `2px solid ${quizModalOpen ? '#C084FC' : '#334155'}`,
              }}
              title="핵심 오개념 7문항 OX 퀴즈를 실행합니다."
            >
              <ClipboardCheck size={20} color="#DDD6FE" />
              <span style={{ display: 'flex', flexDirection: 'column' }}>
                <span>오개념 교정 OX 퀴즈 7문항</span>
                <span style={{ fontSize: '12px', fontWeight: 500, color: '#CBD5E1' }}>
                  실시간 이해도 점검 & 해설
                </span>
              </span>
            </button>
          </>
        )}
      </div>
    </aside>
  );
};

export default TeacherToolbar;
