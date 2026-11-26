import React from 'react';
import type { TabId } from '../../types/excretion';
import { useSimulation } from '../../context/SimulationContext';

const TABS: Array<{ id: TabId; label: string }> = [
  { id: 'nutrients',      label: '1. 노폐물의 생성과 배출' },
  { id: 'anatomy',        label: '2. 배설계의 구조와 콩팥 단면' },
  { id: 'nephron',        label: '3. 네프론과 오줌 생성 원리' },
  { id: 'concentration',  label: '4. 성분 농도 비교 & 가상 진단' },
];

/**
 * 4-tab navigation bar for the 4 core curriculum sections.
 */
const TabNavigation: React.FC = () => {
  const { activeTab, setActiveTab } = useSimulation();

  return (
    <nav className="tab-nav" role="tablist" aria-label="학습 탭">
      {TABS.map((tab) => (
        <button
          key={tab.id}
          role="tab"
          aria-selected={activeTab === tab.id}
          className={`tab-btn${activeTab === tab.id ? ' active' : ''}`}
          onClick={() => setActiveTab(tab.id)}
        >
          {tab.label}
        </button>
      ))}
    </nav>
  );
};

export { TabNavigation };
export default TabNavigation;
