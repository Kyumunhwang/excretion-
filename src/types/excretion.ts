/**
 * Type definitions for Korean Middle School Grade 2 Science [9과11-04]
 * Excretion & Respiration Simulation Dataset and Shared Application State.
 */

export type TabId = 'nutrients' | 'anatomy' | 'nephron' | 'concentration';

export type SubstanceId =
  | 'rbc'
  | 'protein'
  | 'glucose'
  | 'amino_acid'
  | 'urea'
  | 'salt'
  | 'water';

export type SubstanceShape =
  | 'disc'
  | 'polygon'
  | 'hexagon'
  | 'pentagon'
  | 'triangle'
  | 'diamond'
  | 'droplet';

export type HealthPresetId = 'normal' | 'diabetes' | 'proteinuria';

export type OrganId =
  | 'renal_artery'
  | 'renal_vein'
  | 'kidney'
  | 'kidney_cortex'
  | 'kidney_medulla'
  | 'renal_pelvis'
  | 'ureter'
  | 'bladder'
  | 'urethra'
  | 'malpighian_corpuscle'
  | 'glomerulus'
  | 'bowmans_capsule'
  | 'renal_tubule'
  | 'peritubular_capillaries'
  | 'collecting_duct';

export type OrganSystemCategory =
  | 'urinary_organ'
  | 'kidney_layer'
  | 'nephron_part';

export type ZoneId = 'plasma' | 'filtrate' | 'urine';

export type UrineStageId = 'filtration' | 'reabsorption' | 'secretion';

export type FocusStageId = 'all' | UrineStageId;

export type SimulationSpeed = 0.5 | 1 | 2;

export type NutrientId = 'carbohydrate' | 'fat' | 'protein';

export type WasteProductId = 'CO2' | 'H2O' | 'NH3' | 'urea';

export interface SubstanceInfo {
  id: SubstanceId;
  nameKo: string;
  nameEn: string;
  shape: SubstanceShape;
  shapeKo: string;
  color: string;
  relativeSize: number;
  glomerularPoreLimit: number;
  canFilterNormal: boolean;
  reabsorptionNormal: number;
  secreted: boolean;
  categoryKo: string;
  filtrationNote: string;
  reabsorptionNote: string;
  secretionNote: string;
  presetNotes: Record<HealthPresetId, string>;
  teacherTip: string;
}

export interface NutrientBreakdownStep {
  stepNumber: number;
  titleKo: string;
  descriptionKo: string;
  organKo: string;
}

export interface NutrientInfo {
  id: NutrientId;
  nameKo: string;
  nameEn: string;
  elements: Array<'C' | 'H' | 'O' | 'N'>;
  hasNitrogen: boolean;
  color: string;
  cellularRespirationEquationKo: string;
  wasteProducts: Array<'CO2' | 'H2O' | 'NH3'>;
  liverConversionRequired: boolean;
  liverConversionSummaryKo: string;
  finalExcretionSummaryKo: string;
  breakdownSteps: NutrientBreakdownStep[];
  teacherTip: string;
}

export interface LiverConversionInfo {
  fromSubstance: 'NH3';
  fromNameKo: string;
  toSubstance: 'urea';
  toNameKo: string;
  organKo: string;
  toxicityChangeKo: string;
  pathwayKo: string[];
  explanationKo: string;
}

export interface ExcretionPathwayInfo {
  wasteId: WasteProductId;
  nameKo: string;
  formula: string;
  sourceNutrientsKo: string;
  routes: Array<{
    organKo: string;
    formKo: string;
    systemKo: string;
    detailKo: string;
  }>;
}

export interface ExcretionVsEgestionInfo {
  excretion: {
    termKo: string;
    termEn: string;
    definitionKo: string;
    originKo: string;
    examplesKo: string[];
    organsKo: string[];
  };
  egestion: {
    termKo: string;
    termEn: string;
    definitionKo: string;
    originKo: string;
    examplesKo: string[];
    organsKo: string[];
  };
  keyComparisonPointKo: string;
}

export interface OrganInfo {
  id: OrganId;
  nameKo: string;
  nameEn: string;
  category: OrganSystemCategory;
  locationKo: string;
  functionKo: string;
  keyFactKo: string;
  connectedTo: OrganId[];
  teacherTip: string;
  blindLabelHintKo: string;
}

export interface UrineFormationStageInfo {
  id: UrineStageId;
  order: number;
  nameKo: string;
  nameEn: string;
  fromOrganId: OrganId;
  toOrganId: OrganId;
  fromNameKo: string;
  toNameKo: string;
  directionKo: string;
  drivingForceKo: string;
  movedSubstances: SubstanceId[];
  retainedSubstances: SubstanceId[];
  summaryKo: string;
  detailKo: string;
  teacherTip: string;
}

export interface RenalVesselComparisonInfo {
  titleKo: string;
  keyTakeawayKo: string;
  artery: {
    organId: 'renal_artery';
    nameKo: string;
    ureaLevelKo: string;
    oxygenLevelKo: string;
    co2LevelKo: string;
    descriptionKo: string;
  };
  vein: {
    organId: 'renal_vein';
    nameKo: string;
    ureaLevelKo: string;
    oxygenLevelKo: string;
    co2LevelKo: string;
    descriptionKo: string;
  };
  substanceChanges: Array<{
    substanceNameKo: string;
    trend: 'decreased' | 'unchanged' | 'increased';
    comparisonKo: string;
  }>;
  teacherTip: string;
}

export interface ZoneMetadata {
  id: ZoneId;
  code: 'A' | 'B' | 'C';
  nameKo: string;
  locationKo: string;
  organId: OrganId;
  descriptionKo: string;
}

export interface ConcentrationEntry {
  substanceId: Exclude<SubstanceId, 'rbc'>;
  nameKo: string;
  plasma: number;
  filtrate: number;
  urine: number;
  unit: 'g/100mL';
  interpretationKo: string;
}

export interface ConcentrationPresetData {
  id: HealthPresetId;
  labelKo: string;
  badgeKo: string;
  summaryKo: string;
  mechanismKo: string;
  rbcStatusKo: string;
  keyDiagnosticFindingKo: string;
  concentrations: ConcentrationEntry[];
}

export interface UreaConcentrationExplanation {
  plasmaConcentration: number;
  filtrateConcentration: number;
  urineConcentration: number;
  unit: 'g/100mL';
  foldIncreaseExact: number;
  foldIncreaseApproxLabel: string;
  waterReabsorptionPercent: number;
  volumeReductionExampleKo: string;
  reasonsKo: string[];
  teacherTip: string;
}

export interface QuizQuestion {
  id: string;
  number: number;
  statementKo: string;
  answer: 'O' | 'X';
  targetMisconceptionKo: string;
  explanationKo: string;
  relatedTab: TabId;
}

export interface ExcretionDataset {
  curriculumMeta: {
    standardCode: string;
    subjectKo: string;
    unitKo: string;
    targetGradeKo: string;
    achievementStandardKo: string;
  };
  substances: SubstanceInfo[];
  nutrients: NutrientInfo[];
  liverConversion: LiverConversionInfo;
  excretionPathways: ExcretionPathwayInfo[];
  excretionVsEgestion: ExcretionVsEgestionInfo;
  organs: OrganInfo[];
  urineStages: UrineFormationStageInfo[];
  renalVesselComparison: RenalVesselComparisonInfo;
  zones: ZoneMetadata[];
  concentrationPresets: Record<HealthPresetId, ConcentrationPresetData>;
  ureaConcentrationExplanation: UreaConcentrationExplanation;
  oxQuizzes: QuizQuestion[];
}
