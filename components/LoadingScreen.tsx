import React, { useEffect, useState } from "react";

interface LoadingScreenProps {
  onComplete: () => void;
}

const LoadingScreen: React.FC<LoadingScreenProps> = ({ onComplete }) => {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          clearInterval(timer);
          return 100;
        }
        return prev + 2; // Speed of loading
      });
    }, 50);

    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (progress === 100) {
      const timeout = setTimeout(onComplete, 500);
      return () => clearTimeout(timeout);
    }
  }, [progress, onComplete]);

  return (
    <div className="relative flex min-h-screen w-full flex-col overflow-hidden items-center justify-center">
      {/* Background Blobs */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none z-0">
        <div className="absolute top-[-10%] left-[-10%] w-[40vw] h-[40vw] rounded-full bg-primary/5 blur-[100px]"></div>
        <div className="absolute bottom-[-10%] right-[-10%] w-[40vw] h-[40vw] rounded-full bg-primary/10 blur-[100px]"></div>
      </div>

      <div className="layout-container flex w-full max-w-[1024px] grow flex-col z-10 p-6 md:p-12 animate-float-2">
        <div className="flex flex-1 flex-col items-center justify-center gap-10 md:gap-14">
          <div className="relative group/mascot">
            <div className="absolute inset-0 bg-primary/20 rounded-full blur-2xl transform scale-110"></div>
            <div className="relative w-64 h-64 md:w-80 md:h-80 bg-white dark:bg-gray-800 rounded-full border-[6px] border-white dark:border-gray-700 shadow-xl overflow-hidden flex items-center justify-center">
              <div
                className="w-full h-full bg-center bg-no-repeat bg-cover"
                style={{
                  backgroundImage:
                    'url("https://lh3.googleusercontent.com/aida-public/AB6AXuCfY1hTz851vNR-iYZha5CCXWga-vjOuyAseCvJxJHUvf76vYAlp0CfiHUzslERlGN4mlQmBcJEPNfkBVVXH6bE_budkloysOX70Ew9cASzqXZ1aWVfRu5r6WTcBfZiy8PrxA9JjLdaBbu02_s8lClBER2fxiJHjR7-PJUICaxLoCzwqfkxR0x6MB9BOM7p8GpS-uTlWUX5TASo7Vf1oI5MlKZIbbobLShRqExmigF_75OAGyZhjAxW-kPFoog_zgzO2d4WltCdLOpn")',
                }}
              ></div>
            </div>
            <div className="absolute -right-4 top-8 bg-white dark:bg-gray-700 p-3 rounded-full shadow-lg border-2 border-primary/20 animate-bounce">
              <span className="material-symbols-outlined text-3xl text-primary">
                bolt
              </span>
            </div>
            <div className="absolute -left-2 bottom-8 bg-white dark:bg-gray-700 p-3 rounded-full shadow-lg border-2 border-primary/20 animate-bounce delay-150">
              <span className="material-symbols-outlined text-3xl text-primary">
                videogame_asset
              </span>
            </div>
          </div>

          <div className="w-full max-w-[600px] flex flex-col items-center gap-6">
            <div className="flex flex-col items-center text-center gap-2">
              <h1 className="text-text-dark dark:text-white tracking-tight text-4xl md:text-5xl font-extrabold leading-tight">
                准备中...
              </h1>
              <p className="text-gray-500 dark:text-gray-400 text-lg font-medium">
                正在预热机器人传感器！
              </p>
            </div>

            <div className="w-full flex flex-col gap-3 p-2">
              <div className="h-10 md:h-12 w-full bg-gray-200 dark:bg-gray-800 rounded-full p-1.5 shadow-inner box-border relative overflow-hidden">
                <div
                  className="h-full rounded-full bg-primary shadow-glow relative overflow-hidden flex items-center justify-end pr-3 transition-all duration-200 ease-out"
                  style={{ width: `${progress}%` }}
                >
                  <div
                    className="absolute inset-0 opacity-20"
                    style={{
                      backgroundImage:
                        "linear-gradient(45deg,rgba(255,255,255,.3) 25%,transparent 25%,transparent 50%,rgba(255,255,255,.3) 50%,rgba(255,255,255,.3) 75%,transparent 75%,transparent)",
                      backgroundSize: "20px 20px",
                    }}
                  ></div>
                  <div className="absolute top-0 left-0 right-0 h-1/2 bg-gradient-to-b from-white/30 to-transparent"></div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoadingScreen;
