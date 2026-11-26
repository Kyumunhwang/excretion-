import React, { createContext, useCallback, useContext, useMemo, useState } from 'react';
import rawExcretionData from '../data/excretionData.json';
import type {
  ExcretionDataset,
  FocusStageId,
  HealthPresetId,
  OrganId,
  SimulationSpeed,
  SubstanceId,
  TabId,
  ZoneId,
} from '../types/excretion';

const excretionData = rawExcretionData as ExcretionDataset;

/**
 * Standard blind-quiz label keys used across anatomical diagrams,
 * the nephron simulation, and urine formation process arrows.
 */
export const STANDARD_BLIND_LABEL_KEYS: readonly string[] = [
  'renal_artery',
  'renal_vein',
  'kidney',
  'kidney_cortex',
  'kidney_medulla',
  'renal_pelvis',
  'ureter',
  'bladder',
  'urethra',
  'malpighian_corpuscle',
  'glomerulus',
  'bowmans_capsule',
  'renal_tubule',
  'peritubular_capillaries',
  'collecting_duct',
  'filtration',
  'reabsorption',
  'secretion',
  'stage_filtration',
  'stage_reabsorption',
  'stage_secretion',
  'arrow_filtration',
  'arrow_reabsorption',
  'arrow_secretion',
];

export interface SimulationContextValue {
  /** Currently active top-level curriculum tab. */
  activeTab: TabId;
  setActiveTab: (tab: TabId) => void;

  /** Currently highlighted substance across all tabs and simulations, or null for all. */
  activeSubstance: SubstanceId | null;
  setActiveSubstance: (substance: SubstanceId | null) => void;
  toggleActiveSubstance: (substance: SubstanceId) => void;

  /** Active physiological / clinical preset ('normal' | 'diabetes' | 'proteinuria'). */
  healthPreset: HealthPresetId;
  setHealthPreset: (preset: HealthPresetId) => void;

  /** Currently selected anatomical organ or nephron part. */
  selectedOrgan: OrganId | null;
  setSelectedOrgan: (organ: OrganId | null) => void;

  /** Currently inspected fluid zone ('plasma' | 'filtrate' | 'urine'). */
  selectedZone: ZoneId | null;
  setSelectedZone: (zone: ZoneId | null) => void;

  /** Progressive teaching focus stage in the nephron simulation. */
  focusStage: FocusStageId;
  setFocusStage: (stage: FocusStageId) => void;

  /** Blind quiz mode state and label reveal controls. */
  blindMode: boolean;
  setBlindMode: (enabled: boolean) => void;
  toggleBlindMode: () => void;
  revealedLabels: Record<string, boolean>;
  allLabelsRevealed: boolean;
  isLabelRevealed: (labelKey: string) => boolean;
  toggleRevealLabel: (labelKey: string) => void;
  revealAllLabels: (extraKeys?: string[]) => void;
  resetBlindLabels: () => void;

  /** Simulation playback state and speed multiplier. */
  isPlaying: boolean;
  setIsPlaying: (playing: boolean) => void;
  togglePlaying: () => void;
  speed: SimulationSpeed;
  setSpeed: (speed: SimulationSpeed) => void;

  /** Smartboard annotation overlay and misconception OX quiz modal state. */
  drawMode: boolean;
  setDrawMode: (enabled: boolean) => void;
  toggleDrawMode: () => void;
  quizModalOpen: boolean;
  setQuizModalOpen: (open: boolean) => void;

  /** Typed curriculum dataset loaded from excretionData.json. */
  dataset: ExcretionDataset;
}

const SimulationContext = createContext<SimulationContextValue | undefined>(undefined);

export interface SimulationProviderProps {
  children: React.ReactNode;
}

/**
 * Provides synchronized global state across all 4 curriculum tabs,
 * substance filters, health presets, nephron playback, and teacher tools.
 */
export const SimulationProvider: React.FC<SimulationProviderProps> = ({ children }) => {
  const [activeTab, setActiveTab] = useState<TabId>('nutrients');
  const [activeSubstance, setActiveSubstance] = useState<SubstanceId | null>(null);
  const [healthPreset, setHealthPreset] = useState<HealthPresetId>('normal');
  const [selectedOrgan, setSelectedOrgan] = useState<OrganId | null>(null);
  const [selectedZone, setSelectedZone] = useState<ZoneId | null>(null);
  const [focusStage, setFocusStage] = useState<FocusStageId>('all');

  const [blindMode, setBlindModeState] = useState<boolean>(false);
  const [revealedLabels, setRevealedLabels] = useState<Record<string, boolean>>({});
  const [allLabelsRevealed, setAllLabelsRevealed] = useState<boolean>(false);

  const [isPlaying, setIsPlaying] = useState<boolean>(true);
  const [speed, setSpeed] = useState<SimulationSpeed>(1);
  const [drawMode, setDrawMode] = useState<boolean>(false);
  const [quizModalOpen, setQuizModalOpen] = useState<boolean>(false);

  const toggleActiveSubstance = useCallback((substance: SubstanceId) => {
    setActiveSubstance((prev) => (prev === substance ? null : substance));
  }, []);

  const setBlindMode = useCallback((enabled: boolean) => {
    setBlindModeState(enabled);
    if (enabled) {
      setAllLabelsRevealed(false);
      setRevealedLabels({});
    }
  }, []);

  const toggleBlindMode = useCallback(() => {
    setBlindModeState((prev) => {
      const next = !prev;
      if (next) {
        setAllLabelsRevealed(false);
        setRevealedLabels({});
      }
      return next;
    });
  }, []);

  const toggleRevealLabel = useCallback(
    (labelKey: string) => {
      if (allLabelsRevealed) {
        // Transition from global reveal to explicit per-key map with the target key hidden
        const nextMap: Record<string, boolean> = {};
        for (const key of STANDARD_BLIND_LABEL_KEYS) {
          nextMap[key] = true;
        }
        nextMap[labelKey] = false;
        setAllLabelsRevealed(false);
        setRevealedLabels(nextMap);
        return;
      }

      setRevealedLabels((prev) => ({
        ...prev,
        [labelKey]: !prev[labelKey],
      }));
    },
    [allLabelsRevealed]
  );

  const revealAllLabels = useCallback((extraKeys?: string[]) => {
    setAllLabelsRevealed(true);
    setRevealedLabels((prev) => {
      const next: Record<string, boolean> = { ...prev };
      for (const key of STANDARD_BLIND_LABEL_KEYS) {
        next[key] = true;
      }
      if (extraKeys) {
        for (const key of extraKeys) {
          next[key] = true;
        }
      }
      return next;
    });
  }, []);

  const resetBlindLabels = useCallback(() => {
    setAllLabelsRevealed(false);
    setRevealedLabels({});
  }, []);

  const isLabelRevealed = useCallback(
    (labelKey: string): boolean => {
      if (!blindMode) return true;
      if (allLabelsRevealed) return true;
      return Boolean(revealedLabels[labelKey]);
    },
    [blindMode, allLabelsRevealed, revealedLabels]
  );

  const togglePlaying = useCallback(() => {
    setIsPlaying((prev) => !prev);
  }, []);

  const toggleDrawMode = useCallback(() => {
    setDrawMode((prev) => !prev);
  }, []);

  const value = useMemo<SimulationContextValue>(
    () => ({
      activeTab,
      setActiveTab,
      activeSubstance,
      setActiveSubstance,
      toggleActiveSubstance,
      healthPreset,
      setHealthPreset,
      selectedOrgan,
      setSelectedOrgan,
      selectedZone,
      setSelectedZone,
      focusStage,
      setFocusStage,
      blindMode,
      setBlindMode,
      toggleBlindMode,
      revealedLabels,
      allLabelsRevealed,
      isLabelRevealed,
      toggleRevealLabel,
      revealAllLabels,
      resetBlindLabels,
      isPlaying,
      setIsPlaying,
      togglePlaying,
      speed,
      setSpeed,
      drawMode,
      setDrawMode,
      toggleDrawMode,
      quizModalOpen,
      setQuizModalOpen,
      dataset: excretionData,
    }),
    [
      activeTab,
      activeSubstance,
      toggleActiveSubstance,
      healthPreset,
      selectedOrgan,
      selectedZone,
      focusStage,
      blindMode,
      setBlindMode,
      toggleBlindMode,
      revealedLabels,
      allLabelsRevealed,
      isLabelRevealed,
      toggleRevealLabel,
      revealAllLabels,
      resetBlindLabels,
      isPlaying,
      togglePlaying,
      speed,
      drawMode,
      toggleDrawMode,
      quizModalOpen,
    ]
  );

  return <SimulationContext.Provider value={value}>{children}</SimulationContext.Provider>;
};

/**
 * Hook for accessing shared simulation state and actions.
 * Must be used within a SimulationProvider.
 */
export function useSimulation(): SimulationContextValue {
  const ctx = useContext(SimulationContext);
  if (!ctx) {
    throw new Error('useSimulation must be used within a SimulationProvider');
  }
  return ctx;
}
