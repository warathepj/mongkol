export type PieceType =
  | 'frame'        // กรอบพระทรงสามเหลี่ยมลายไทย
  | 'coin'         // เหรียญมงคลทรงกลม
  | 'casket'       // ตลับพระลายทอง
  | 'lotus_white'  // ดอกบัวสีขาว
  | 'lotus_pink'   // ดอกบัวสีชมพู
  | 'lotus_gold'   // ดอกบัวสีทอง
  | 'bodhi'        // ใบโพธิ์
  | 'kanok'        // ลายกนก
  | 'bell';        // ระฆังวัด

export type SpecialType =
  | 'none'
  | 'beam_h'       // แสงธรรมแนวนอน (จับคู่ 4 แนวตั้ง/แนวนอน)
  | 'beam_v'       // แสงธรรมแนวตั้ง
  | 'aura'         // แสงออร่ามงคล (จับคู่รูปตัว L หรือ T)
  | 'wheel';       // วงล้อบุญ (จับคู่ 5 แนวตรง)

export type BoosterId = 'bell_chime' | 'kanok_fan' | 'dawn_beam';

export type ZoneId = 'lotus_garden' | 'old_town' | 'riverside' | 'art_hall';

export type GoalType = 'score' | 'collect' | 'mist' | 'casket_unlock';

export interface LevelGoal {
  type: GoalType;
  piece?: PieceType;
  target: number;
  label: string;
}

export interface CellCoord {
  row: number;
  col: number;
  layers?: number;
}

export interface LevelConfig {
  id: number;
  zoneId: ZoneId;
  title: string;
  subtitle: string;
  moves: number;
  palette: PieceType[];
  goals: LevelGoal[];
  starThresholds: [number, number, number];
  mistCells?: CellCoord[];
  lockCells?: CellCoord[];
  rewardBoosters?: Partial<Record<BoosterId, number>>;
  unlockStoryId?: string;
  unlockPatternId?: string;
  tip: string;
  difficultyLabel: string;
}

export interface ZoneConfig {
  id: ZoneId;
  name: string;
  englishSub: string;
  description: string;
  backdropImage: string;
  accentHex: string;
  levelIds: number[];
}

export interface TileEntity {
  id: string;
  type: PieceType;
  special: SpecialType;
  isNew?: boolean;
  isClearing?: boolean;
  justDropped?: boolean;
}

export interface BoardCell {
  row: number;
  col: number;
  tile: TileEntity | null;
  mist: number;   // 0, 1, 2 layers of soft mist tile beneath piece
  locked: boolean; // golden ribbon lock around tile (ตลับมงคล)
}

export interface CulturalStory {
  id: string;
  title: string;
  category: string;
  unlockLevelId: number;
  excerpt: string;
  body: string[];
  accentPiece: PieceType;
}

export interface BoardTheme {
  id: string;
  name: string;
  patternName: string;
  unlockLevelId: number;
  description: string;
  boardBg: string;
  boardBorder: string;
  cellLight: string;
  cellDark: string;
  mistFill: string;
  accentHex: string;
}

export interface ProfileFrame {
  id: string;
  name: string;
  patternName: string;
  unlockLevelId: number;
  borderClass: string;
  accentHex: string;
  description: string;
}

export interface PlayerProgress {
  unlockedLevel: number;
  starsByLevel: Record<number, number>;
  bestScoreByLevel: Record<number, number>;
  boosters: Record<BoosterId, number>;
  activeThemeId: string;
  activeFrameId: string;
  soundEnabled: boolean;
  musicEnabled: boolean;
  totalMatches: number;
  totalPatterns: number;
}

export interface PieceCatalogItem {
  id: PieceType;
  name: string;
  shortDesc: string;
  colorName: string;
  colorHex: string;
  role: string;
  symbolism: string;
}

export interface SpecialCatalogItem {
  id: Exclude<SpecialType, 'none'> | 'combo_cross' | 'combo_aura_beam' | 'combo_wheel_all';
  name: string;
  howToCreate: string;
  ability: string;
  visualEffect: string;
  badgeText: string;
}

export interface BoosterCatalogItem {
  id: BoosterId;
  name: string;
  howToEarn: string;
  ability: string;
  usageNote: string;
}

export interface CopyEntry {
  id: string;
  category: 'ต้อนรับ' | 'ระหว่างเล่น' | 'ชนะด่าน' | 'แนะนำอย่างสุภาพ' | 'ปลดล็อกรางวัล';
  context: string;
  thaiText: string;
  toneNote: string;
}
