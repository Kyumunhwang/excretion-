import React, { Suspense } from 'react';
import './styles/theme.css';
import { useSimulation } from './context/SimulationContext';

// Layout components
import HeaderBar from './components/layout/HeaderBar';
import TabNavigation from './components/layout/TabNavigation';
import SubstanceFilterBar from './components/layout/SubstanceFilterBar';

// Tab content components
import NutrientWasteSimulator from './components/nutrients/NutrientWasteSimulator';
import { AnatomyGallery } from './components/visuals/AnatomyGallery';
import { NephronSimulation } from './components/nephron/NephronSimulation';
import { ConcentrationAnalyzer } from './components/analyzer/ConcentrationAnalyzer';

// Teacher tools
import { TeacherToolbar } from './components/teacher/TeacherToolbar';
import { FocusStageControls } from './components/teacher/FocusStageControls';
import { MisconceptionQuizModal } from './components/teacher/MisconceptionQuizModal';
import { SmartboardDrawCanvas } from './components/teacher/SmartboardDrawCanvas';

/**
 * Main application shell.
 * Renders the 4-tab classroom interface and wires all components
 * through the shared SimulationContext.
 */
const AppShell: React.FC = () => {
  const { activeTab, quizModalOpen, setQuizModalOpen, drawMode } = useSimulation();

  return (
    <div className="app-root">
      {/* Top header bar */}
      <HeaderBar />

      {/* 4-tab navigation */}
      <TabNavigation />

      {/* Substance filter / legend bar */}
      <SubstanceFilterBar />

      {/* Focus stage controls — visible only on Tab 3 (nephron) */}
      {activeTab === 'nephron' && (
        <div
          style={{
            padding: '8px 16px',
            background: 'var(--color-surface)',
            borderBottom: '1px solid var(--color-border)',
            flexShrink: 0,
          }}
        >
          <FocusStageControls />
        </div>
      )}

      {/* Tab content area */}
      <main className="tab-content" role="tabpanel">
        <Suspense
          fallback={
            <div style={{ padding: 32, textAlign: 'center', color: 'var(--color-text-muted)' }}>
              로딩 중...
            </div>
          }
        >
          {activeTab === 'nutrients'     && <NutrientWasteSimulator />}
          {activeTab === 'anatomy'       && <AnatomyGallery />}
          {activeTab === 'nephron'       && <NephronSimulation />}
          {activeTab === 'concentration' && <ConcentrationAnalyzer />}
        </Suspense>
      </main>

      {/* Teacher toolbar — docked floating panel */}
      <TeacherToolbar
        docked
        onOpenQuiz={() => setQuizModalOpen(true)}
      />

      {/* Misconception OX quiz modal */}
      {quizModalOpen && (
        <MisconceptionQuizModal
          isOpen={quizModalOpen}
          onClose={() => setQuizModalOpen(false)}
        />
      )}

      {/* Smartboard draw canvas overlay */}
      <SmartboardDrawCanvas active={drawMode} />
    </div>
  );
};

export default AppShell;
