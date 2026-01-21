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

export interface Game {
  id: string;
  name: string;
  icon: string;
  color: string;
  iconColor: string;
  config?: GameConfig;
}

export const INITIAL_GAMES: Game[] = [
  {
    id: "space-jump",
    name: "太空跳跃",
    icon: "rocket_launch",
    color: "primary",
    iconColor: "text-primary",
    config: { targetSize: 1, speed: 1, gravity: true, description: "标准重力训练" },
  },
  {
    id: "deep-sea",
    name: "深海探险",
    icon: "set_meal",
    color: "blue-500",
    iconColor: "text-blue-500",
    config: { targetSize: 1.2, speed: 0.8, gravity: true, description: "舒缓的视觉追踪" },
  },
  {
    id: "forest-party",
    name: "森林派对",
    icon: "park",
    color: "green-500",
    iconColor: "text-green-500",
    config: { targetSize: 0.8, speed: 1.2, gravity: false, description: "快速定点注视" },
  },
  {
    id: "star-collect",
    name: "星星收集",
    icon: "stars",
    color: "yellow-500",
    iconColor: "text-yellow-500",
    config: { targetSize: 0.6, speed: 1.5, gravity: true, description: "高精度追踪训练" },
  },
  {
    id: "rainbow-bubble",
    name: "彩虹泡泡",
    icon: "bubble_chart",
    color: "purple-500",
    iconColor: "text-purple-500",
    config: { targetSize: 1.5, speed: 0.5, gravity: true, description: "初学者友好模式" },
  },
];
