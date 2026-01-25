import React, { useState, useEffect } from "react";
import { Game } from "../types";
import { soundManager } from "../utils/SoundManager";

interface HomeScreenProps {
  games: Game[];
  onStart: (gameId: string) => void;
  onDashboard: () => void;
}

const HomeScreen: React.FC<HomeScreenProps> = ({
  games,
  onStart,
  onDashboard,
}) => {
  const [selectedGameId, setSelectedGameId] = useState<string>("");
  const [robotPose, setRobotPose] = useState<string>("normal");

  useEffect(() => {
    if (games.length > 0 && !selectedGameId) {
      setSelectedGameId(games[0].id);
    }
  }, [games, selectedGameId]);

  const selectedGame =
    games.find((g) => g.id === selectedGameId) || games[0];

  if (!selectedGame) return null;

  return (
    <div className="relative min-h-screen overflow-x-hidden flex flex-col transition-colors duration-300">
      {/* Background Blobs */}
      <div className="absolute top-[-100px] left-[-100px] w-[500px] h-[500px] rounded-full bg-primary/20 blur-[80px] opacity-60 z-0"></div>
      <div className="absolute bottom-[-50px] right-[-50px] w-[400px] h-[400px] rounded-full bg-blue-300/20 dark:bg-blue-900/20 blur-[80px] opacity-60 z-0"></div>
      <div className="absolute top-[20%] right-[20%] w-[300px] h-[300px] rounded-full bg-yellow-200/20 dark:bg-yellow-900/10 blur-[80px] opacity-60 z-0"></div>

      <div className="relative z-10 flex flex-col h-full grow p-6 md:p-10 landscape:p-4 md:landscape:p-10 max-w-7xl mx-auto w-full">
        {/* Header */}
        <header className="flex flex-col md:flex-row landscape:flex-row items-center justify-between gap-6 landscape:gap-4 md:landscape:gap-6 w-full mb-8 md:mb-10 landscape:mb-2 md:landscape:mb-10">
          <div className="flex flex-col items-center md:items-start text-center md:text-left">
            <h1 className="text-text-dark dark:text-surface-light text-3xl md:text-5xl landscape:text-2xl md:landscape:text-5xl font-black tracking-tight leading-tight">
              你好，Alex！ <span className="text-4xl md:text-5xl">👋</span>
            </h1>
            <p className="text-text-dark/70 dark:text-surface-light/70 text-lg font-medium mt-1">
              准备好今天的冒险了吗？
            </p>
          </div>
          <div className="flex items-center gap-4 md:gap-6">
            <div className="bg-surface-light dark:bg-surface-dark shadow-toy rounded-full px-6 py-3 landscape:px-4 landscape:py-2 md:landscape:px-6 md:landscape:py-3 flex items-center gap-3 border-2 border-transparent dark:border-white/5">
              <span className="text-text-dark/60 dark:text-surface-light/60 font-bold text-lg md:text-xl uppercase tracking-wider mr-1">
                今日星星
              </span>
              <div className="flex gap-1">
                <span className="material-symbols-outlined text-yellow-400 text-3xl md:text-4xl drop-shadow-sm">
                  star
                </span>
                <span className="material-symbols-outlined text-yellow-400 text-3xl md:text-4xl drop-shadow-sm">
                  star
                </span>
                <span className="material-symbols-outlined text-gray-300 dark:text-gray-600 text-3xl md:text-4xl">
                  star
                </span>
                <span className="material-symbols-outlined text-gray-300 dark:text-gray-600 text-3xl md:text-4xl">
                  star
                </span>
                <span className="material-symbols-outlined text-gray-300 dark:text-gray-600 text-3xl md:text-4xl">
                  star
                </span>
              </div>
            </div>
            <button
              onClick={onDashboard}
              aria-label="家长中心"
              className="bg-surface-light dark:bg-surface-dark hover:bg-gray-50 dark:hover:bg-surface-dark/80 text-text-dark dark:text-surface-light w-14 h-14 rounded-full flex items-center justify-center shadow-toy active:shadow-toy-active active:translate-y-[8px] transition-all border-2 border-transparent dark:border-white/5"
            >
              <span className="material-symbols-outlined text-3xl">
                face
              </span>
            </button>
          </div>
        </header>

        {/* Main Card */}
        <main className="flex-1 flex flex-col items-center justify-center w-full gap-8">
          <div className="bg-white/40 dark:bg-white/5 backdrop-blur-sm rounded-[3rem] p-8 md:p-12 landscape:p-6 md:landscape:p-12 w-full max-w-5xl shadow-sm border border-white/50 dark:border-white/5 relative">
            <div className="flex flex-col md:flex-row landscape:flex-row items-center justify-center gap-10 md:gap-20 landscape:gap-8 md:landscape:gap-20">
              {/* Mascot Area */}
              <div
                className="relative group cursor-pointer"
                onClick={() => {
                  const poses = ["normal", "wink", "surprise", "happy"];
                  // 随机切换到一个不同的姿势
                  const availablePoses = poses.filter(p => p !== robotPose);
                  const nextPose = availablePoses[Math.floor(Math.random() * availablePoses.length)];
                  setRobotPose(nextPose);

                  // 播放机器人音效
                  soundManager.playRobotInteract();
                }}
              >
                <div className="absolute -top-20 -right-10 md:-right-20 bg-white dark:bg-surface-dark px-6 py-4 rounded-3xl rounded-bl-none shadow-lg transform transition-transform duration-500 hover:scale-105 z-20 max-w-[200px] landscape:hidden md:landscape:block pointer-events-none select-none">
                  <p className="text-text-dark dark:text-primary font-bold text-lg leading-tight">
                    {robotPose === "normal" && "准备好挑战了吗？"}
                    {robotPose === "wink" && "我相信你可以的！"}
                    {robotPose === "surprise" && "哇！你真棒！"}
                    {robotPose === "happy" && "太开心了！"}
                  </p>
                </div>
                <div className="w-56 h-56 md:w-72 md:h-72 landscape:w-40 landscape:h-40 md:landscape:w-72 md:landscape:h-72 relative z-10 transition-transform duration-300 hover:-rotate-3 active:scale-95">
                  <div
                    className="w-full h-full bg-center bg-contain bg-no-repeat drop-shadow-2xl rounded-[2rem] transition-all duration-300"
                    style={{
                      backgroundImage: `url('/robot-pose-${robotPose}.png')`,
                    }}
                  >
                    <div className="absolute inset-0 bg-gradient-to-br from-blue-400 to-indigo-500 rounded-[2rem] opacity-20 mix-blend-overlay"></div>
                  </div>
                </div>
                <div className="w-48 h-6 bg-black/10 rounded-[100%] absolute -bottom-4 left-1/2 -translate-x-1/2 blur-md"></div>
              </div>

              {/* Action Area */}
              <div className="flex flex-col items-center gap-6">
                <button
                  onClick={() => onStart(selectedGame.id)}
                  className="group relative bg-primary hover:bg-primary-dark w-44 h-44 md:w-56 md:h-56 landscape:w-32 landscape:h-32 md:landscape:w-56 md:landscape:h-56 rounded-full flex flex-col items-center justify-center shadow-toy-primary active:shadow-toy-primary-active active:translate-y-[8px] transition-all duration-150 ease-in-out"
                >
                  <div className="absolute inset-4 rounded-full border-4 border-black/5 border-dashed animate-[spin_10s_linear_infinite]"></div>
                  <span className="material-symbols-outlined text-background-dark text-6xl md:text-7xl landscape:text-5xl md:landscape:text-7xl mb-1 group-hover:scale-110 transition-transform">
                    play_arrow
                  </span>
                  <span className="text-background-dark text-2xl md:text-3xl landscape:text-xl md:landscape:text-3xl font-black tracking-widest uppercase">
                    开始
                  </span>
                </button>
                <div className="text-center">
                  <h2 className="text-text-dark dark:text-surface-light text-lg md:text-xl font-bold tracking-wide">
                    正在进行：{selectedGame.name}
                  </h2>
                  <p className="text-text-dark/60 dark:text-surface-light/50 font-medium text-sm md:text-base">
                    预计时长：10分钟
                  </p>
                </div>
              </div>
            </div>

            {/* Game Selector */}
            <div className="mt-12 landscape:mt-4 md:landscape:mt-12 w-full">
              <div className="flex items-center gap-3 mb-4">
                <span className="w-1.5 h-6 bg-primary rounded-full"></span>
                <h3 className="text-text-dark dark:text-surface-light font-bold text-lg">
                  更换游戏
                </h3>
              </div>
              <div className="flex gap-4 overflow-x-auto no-scrollbar pb-4 pl-1">
                {games.map((game) => {
                  const isSelected = selectedGameId === game.id;
                  const baseColor = game.color.split("-")[0];
                  // Handle background class.
                  const bgClass =
                    baseColor === "primary"
                      ? "bg-primary/5 dark:bg-primary/5"
                      : `bg-${baseColor}-100 dark:bg-${baseColor}-900/30`;

                  return (
                    <div
                      key={game.id}
                      onClick={() => setSelectedGameId(game.id)}
                      className="flex-shrink-0 flex flex-col items-center gap-2 group cursor-pointer"
                    >
                      <div
                        className={`w-24 h-24 md:w-28 md:h-28 rounded-3xl flex items-center justify-center shadow-toy transition-all duration-200
                          ${isSelected
                            ? "bg-primary/20 dark:bg-primary/10 border-4 border-primary scale-105"
                            : `${bgClass} border-2 border-transparent hover:border-${game.color} hover:shadow-toy-hover active:shadow-toy-active active:translate-y-1`
                          }
                        `}
                      >
                        <span
                          className={`material-symbols-outlined text-4xl md:text-5xl ${isSelected ? "text-primary" : game.iconColor
                            }`}
                        >
                          {game.icon}
                        </span>
                      </div>
                      <span
                        className={`text-xs md:text-sm font-bold ${isSelected
                          ? "text-primary"
                          : "text-text-dark/60 dark:text-surface-light/60"
                          }`}
                      >
                        {game.name}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </main>

        <footer className="mt-8 flex justify-center pb-4 opacity-40 hover:opacity-100 transition-opacity">
          <nav className="flex gap-4">
            <button
              onClick={onDashboard}
              className="text-sm font-semibold text-text-dark dark:text-surface-light hover:text-primary transition-colors"
            >
              家长中心
            </button>
            <span className="text-text-dark/30 dark:text-surface-light/30">
              •
            </span>
            <button className="text-sm font-semibold text-text-dark dark:text-surface-light hover:text-primary transition-colors">
              帮助中心
            </button>
          </nav>
        </footer>
      </div>
    </div>
  );
};

export default HomeScreen;
