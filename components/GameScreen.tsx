import React, { useState, useEffect } from "react";
import { Game } from "../types";
import FocusMatrixGame from "./FocusMatrixGame";

interface GameScreenProps {
  game: Game;
  onPause: () => void;
  onExit: () => void;
  onFinish: () => void;
}

const GameScreen: React.FC<GameScreenProps> = (props) => {
  const { game } = props;

  // Focus Matrix 游戏分支
  if (game.id === "focus-matrix") {
    return <FocusMatrixGame {...props} game={game as any} />;
  }

  // 以下是原有游戏逻辑
  return <DefaultGame {...props} />;
};

// 默认游戏组件（原有逻辑）
const DefaultGame: React.FC<GameScreenProps> = ({
  game,
  onPause,
  onExit,
  onFinish,
}) => {
  const [progress, setProgress] = useState(0);
  const [score, setScore] = useState(0);

  // Default config if not present
  const config = game.config || {
    targetSize: 1,
    speed: 1,
    gravity: true,
    description: ""
  };

  // Simulate game progress
  useEffect(() => {
    // Speed multiplier from config
    const baseSpeed = 0.1;
    const increment = baseSpeed * config.speed;

    const timer = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          clearInterval(timer);
          onFinish();
          return 100;
        }
        return prev + increment;
      });
    }, 50);
    return () => clearInterval(timer);
  }, [onFinish, config.speed]);

  const handleScore = () => {
    setScore((s) => s + 10);
  };

  const getColorClass = (prefix: string, opacity?: string) => {
    if (game.color === "primary") return `${prefix}-primary${opacity || ""}`;
    return `${prefix}-${game.color}${opacity || ""}`;
  };

  // Inline style for dynamic animation speed
  const animationStyle = {
    animationDuration: `${6 / config.speed}s`
  } as React.CSSProperties;

  return (
    <div className="relative w-screen h-screen overflow-hidden bg-background-light dark:bg-background-dark text-[#0d1c17] dark:text-white font-display selection:bg-primary selection:text-[#0d1c17]">
      {/* HUD Info (Optional for debug/feedback) */}
      <div className="fixed top-20 left-5 z-40 bg-black/10 dark:bg-white/5 backdrop-blur-md rounded-lg p-2 text-[10px] text-neutral-500 font-mono pointer-events-none opacity-50">
        MODE: {game.name}<br />
        SPEED: {config.speed}x<br />
        SIZE: {config.targetSize}x<br />
        GRAVITY: {config.gravity ? "ON" : "OFF"}
      </div>

      {/* Top Progress Bar */}
      <div
        aria-label="进度"
        className="fixed top-0 left-0 w-full z-50 pointer-events-none"
      >
        <div className="w-full h-1.5 bg-gray-200/50 dark:bg-white/5 backdrop-blur-sm">
          <div
            className={`h-full rounded-r-full shadow-[0_0_10px_rgba(255,255,255,0.5)] transition-all duration-100 ease-linear ${getColorClass(
              "bg"
            )}`}
            style={{ width: `${progress}%` }}
          ></div>
        </div>
      </div>

      {/* Exit Button */}
      <div className="fixed top-5 left-5 z-[100]">
        <button
          onClick={onExit}
          className="group flex items-center justify-center h-12 w-12 rounded-full bg-white/50 dark:bg-black/20 hover:bg-rose-500 hover:text-white dark:hover:bg-rose-600 hover:w-32 hover:px-4 backdrop-blur-sm shadow-sm transition-all duration-300 overflow-hidden text-[#0d1c17] dark:text-white border border-transparent hover:border-rose-400"
        >
          <span className="material-symbols-outlined text-2xl group-hover:mr-2 transition-all">
            close
          </span>
          <span className="opacity-0 group-hover:opacity-100 whitespace-nowrap text-sm font-bold tracking-wide w-0 group-hover:w-auto transition-all duration-300 delay-75">
            退出
          </span>
        </button>
      </div>

      {/* Main Game Area */}
      <div className="relative w-full h-full flex flex-col items-center justify-center">
        {/* Background Gradients */}
        <div
          className={`absolute top-[-10%] left-[-5%] w-[40vw] h-[40vw] rounded-full blur-[100px] pointer-events-none opacity-20 ${getColorClass(
            "bg"
          )}`}
        ></div>
        <div className="absolute bottom-[-10%] right-[-5%] w-[35vw] h-[35vw] bg-blue-400/5 dark:bg-blue-400/5 rounded-full blur-[100px] pointer-events-none"></div>

        <div className="relative w-full h-full max-w-7xl mx-auto p-6 flex items-center justify-center">
          {/* Floating Element: Cloud */}
          <div
            className="absolute top-[20%] left-[20%] pointer-events-auto cursor-pointer transition-transform hover:scale-90 animate-float-1"
            style={animationStyle}
          >
            <div className="w-24 h-24 rounded-full bg-[#e0e8e5] dark:bg-[#1a332b] flex items-center justify-center opacity-80 shadow-md">
              <span className="material-symbols-outlined text-gray-300 dark:text-gray-600 text-4xl">
                cloud
              </span>
            </div>
          </div>

          {/* Central Target */}
          <div
            onClick={handleScore}
            className={`relative z-10 group cursor-pointer select-none ${config.gravity ? 'animate-float-2' : ''}`}
            style={{
              ...animationStyle,
              transform: `scale(${config.targetSize})`
            }}
          >
            <div
              className={`absolute -inset-4 rounded-full border opacity-0 group-hover:opacity-100 transition-all duration-500 scale-90 group-hover:scale-100 ${getColorClass(
                "border",
                "/30"
              )}`}
            ></div>
            <div
              className={`w-56 h-56 sm:w-64 sm:h-64 rounded-full animate-pulse-glow flex items-center justify-center transform transition-transform duration-200 active:scale-95 shadow-xl ${getColorClass(
                "bg"
              )}`}
            >
              <span className="material-symbols-outlined text-[#0d1c17] text-[80px]">
                {game.icon}
              </span>
            </div>
          </div>

          {/* Score Bubble */}
          {score > 0 && (
            <div className="absolute bottom-[20%] left-[30%] z-10 animate-float-2 delay-700">
              <div
                className={`w-16 h-16 rounded-full backdrop-blur-md border flex items-center justify-center cursor-pointer transition-colors duration-300 shadow-lg ${getColorClass(
                  "bg",
                  "/20"
                )} ${getColorClass("border")} ${getColorClass("text")}`}
              >
                <span className="text-xl font-bold">+{score}</span>
              </div>
            </div>
          )}
        </div>

        {/* Background Big Number */}
        <div className="absolute top-[15%] pointer-events-none select-none mix-blend-multiply dark:mix-blend-screen opacity-10 dark:opacity-20">
          <h1 className="text-[12rem] font-bold leading-none tracking-tighter text-gray-300 dark:text-gray-600">
            08
          </h1>
        </div>
      </div>

      {/* Pause Button */}
      <div className="fixed top-5 right-5 z-[100]">
        <button
          onClick={onPause}
          className="group flex items-center justify-center h-12 w-12 rounded-full bg-white/50 dark:bg-black/20 hover:bg-white dark:hover:bg-[#1a332b] hover:w-32 hover:px-4 backdrop-blur-sm shadow-sm transition-all duration-300 overflow-hidden text-[#0d1c17] dark:text-white border border-transparent hover:border-gray-100 dark:hover:border-gray-700"
        >
          <span className="material-symbols-outlined text-2xl group-hover:mr-2 transition-all">
            pause
          </span>
          <span className="opacity-0 group-hover:opacity-100 whitespace-nowrap text-sm font-bold tracking-wide w-0 group-hover:w-auto transition-all duration-300 delay-75">
            暂停
          </span>
        </button>
      </div>
    </div>
  );
};

export default GameScreen;

