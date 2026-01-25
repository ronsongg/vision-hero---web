export enum Screen {
  HOME = "HOME",
  LOADING = "LOADING",
  GAME = "GAME",
  DASHBOARD = "DASHBOARD",
}

export interface GameConfig {
  targetSize: number; // Scale 0.5 - 2.0
  speed: number; // Speed multiplier 0.5 - 3.0
  gravity: boolean; // Enable vertical floating
  description?: string;
}

// Focus Matrix 专属类型定义
export type DifferenceType = "color" | "rotation" | "size";
export type BackgroundMode = "normal" | "red_blue_flash";

export interface BackgroundStimulusConfig {
  enabled: boolean;
  redOpacity: number; // 0.0 - 1.0
  blueOpacity: number; // 0.0 - 1.0
  flashFrequency: number; // Hz
}

export interface FocusMatrixConfig extends GameConfig {
  gridSize: number; // 3 - 7
  differenceCount: number; // 1 - 3
  differenceTypes: DifferenceType[]; // 最多 2 种
  differenceIntensity: number; // 0.1 - 1.0
  timeLimit: number; // 秒
  backgroundMode: BackgroundMode;
  backgroundStimulus?: BackgroundStimulusConfig;
}

export interface Game {
  id: string;
  name: string;
  icon: string;
  color: string;
  iconColor: string;
  config?: GameConfig | FocusMatrixConfig;
}

export const INITIAL_GAMES: Game[] = [
  {
    id: "focus-matrix",
    name: "专注矩阵",
    icon: "grid_view",
    color: "indigo-500",
    iconColor: "text-indigo-500",
    config: {
      targetSize: 1.0,
      speed: 1.0,
      gravity: false,
      gridSize: 6, // 提高初始密度到 6x6
      differenceCount: 2,
      differenceTypes: ["color"],
      differenceIntensity: 0.8,
      timeLimit: 30,
      backgroundMode: "red_blue_flash",
      backgroundStimulus: {
        enabled: true,
        redOpacity: 0.2,
        blueOpacity: 0.2,
        flashFrequency: 0.8,
      },
    } as FocusMatrixConfig,
  },
];
