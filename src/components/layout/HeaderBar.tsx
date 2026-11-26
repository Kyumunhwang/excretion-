import React from 'react';
import { useSimulation } from '../../context/SimulationContext';

/**
 * Top-level header bar with app title, health preset selector,
 * and teacher tool quick-access slots (Blind Mode, Draw Mode, OX Quiz).
 */
const HeaderBar: React.FC = () => {
  const {
    healthPreset,
    setHealthPreset,
    blindMode,
    toggleBlindMode,
    revealAllLabels,
    resetBlindLabels,
    toggleDrawMode,
    drawMode,
    setQuizModalOpen,
  } = useSimulation();

  return (
    <header className="header-bar">
      <span className="header-title">
        중2 과학 [호흡과 배설] · 배설계 &amp; 네프론 인터랙티브 시뮬레이션
      </span>

      {/* Health preset pills */}
      <div className="preset-pill" role="group" aria-label="건강 프리셋 선택">
        {(['normal', 'diabetes', 'proteinuria'] as const).map((preset) => {
          const labels: Record<string, string> = {
            normal: '정상인',
            diabetes: '당뇨병',
            proteinuria: '단백뇨',
          };
          return (
            <button
              key={preset}
              className={`preset-btn ${preset}${healthPreset === preset ? ' active' : ''}`}
              onClick={() => setHealthPreset(preset)}
              aria-pressed={healthPreset === preset}
            >
              {labels[preset]}
            </button>
          );
        })}
      </div>

      {/* Teacher tools */}
      <div className="teacher-toolbar">
        <button
          className={`teacher-btn${blindMode ? ' active' : ''}`}
          onClick={toggleBlindMode}
          title="블라인드 퀴즈 모드 켜기/끄기"
          aria-pressed={blindMode}
        >
          🙈 블라인드
        </button>
        {blindMode && (
          <>
            <button
              className="teacher-btn btn-sm"
              onClick={() => revealAllLabels()}
              title="모든 라벨 공개"
            >
              모두 공개
            </button>
            <button
              className="teacher-btn btn-sm"
              onClick={resetBlindLabels}
              title="모든 라벨 가리기"
            >
              모두 가리기
            </button>
          </>
        )}
        <button
          className={`teacher-btn${drawMode ? ' active' : ''}`}
          onClick={toggleDrawMode}
          title="판서 모드 켜기/끄기"
          aria-pressed={drawMode}
        >
          ✏️ 판서
        </button>
        <button
          className="teacher-btn"
          onClick={() => setQuizModalOpen(true)}
          title="오개념 교정 OX 퀴즈 열기"
        >
          📝 OX 퀴즈
        </button>
      </div>
    </header>
  );
};

export { HeaderBar };
export default HeaderBar;
