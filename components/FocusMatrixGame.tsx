import React, { useState, useEffect } from "react";
import { Game, FocusMatrixConfig } from "../types";
import FocusMatrixRenderer from "./FocusMatrixRenderer";
import BackgroundStimulus from "./BackgroundStimulus";
import { generateDifferenceIndexes } from "../utils/generateDifferences";
import { soundManager } from "../utils/SoundManager";

interface FocusMatrixGameProps {
    game: Game & { config: FocusMatrixConfig };
    onPause: () => void;
    onExit: () => void;
    onFinish: () => void;
}

/**
 * Focus Matrix 主游戏组件
 * 支持多轮训练和难度递进
 */
const FocusMatrixGame: React.FC<FocusMatrixGameProps> = ({
    game,
    onPause,
    onExit,
    onFinish,
}) => {
    const baseConfig = game.config as FocusMatrixConfig;

    // 多轮训练配置
    // 移除总关卡上限，开启无限模式
    const [currentRound, setCurrentRound] = useState(1);
    const [totalScore, setTotalScore] = useState(0);

    // 动态难度配置
    const [currentConfig, setCurrentConfig] = useState(baseConfig);

    // 当前关卡状态
    const [foundIndexes, setFoundIndexes] = useState<number[]>([]);
    const [differenceIndexes, setDifferenceIndexes] = useState<number[]>([]);
    const [timeLeft, setTimeLeft] = useState(currentConfig.timeLimit);
    const [roundCompleted, setRoundCompleted] = useState(false);
    const [showRoundTransition, setShowRoundTransition] = useState(false);

    // 生成下一关的配置（难度递进）
    const getNextRoundConfig = (round: number): FocusMatrixConfig => {
        let gridSize = baseConfig.gridSize; // 初始 6
        let differenceCount = baseConfig.differenceCount;
        let differenceTypes = [...baseConfig.differenceTypes];

        // 难度递进规则 - 精细化训练
        // Round 1: 6x6, 2 diffs (base)
        if (round === 2) {
            gridSize = 7; // 7x7
            differenceCount = 3;
        } else if (round === 3) {
            gridSize = 8; // 8x8
            differenceCount = 3;
        } else if (round === 4) {
            gridSize = 9; // 9x9
            differenceCount = 4;
            if (!differenceTypes.includes("rotation")) {
                differenceTypes.push("rotation");
            }
        } else if (round >= 5) {
            // Level 5 及以后：锁定最高难度，无限循环
            // 时间调整为 5 分钟 (300秒) 以支持持续训练
            gridSize = 10; // 10x10 (高密度)
            differenceCount = 5;
            if (!differenceTypes.includes("size")) {
                differenceTypes.push("size");
            }
            if (!differenceTypes.includes("rotation")) {
                differenceTypes.push("rotation");
            }

            return {
                ...baseConfig,
                gridSize,
                differenceCount,
                differenceTypes,
                timeLimit: 300, // 5分钟
            };
        }

        return {
            ...baseConfig,
            gridSize,
            differenceCount,
            differenceTypes,
            timeLimit: baseConfig.timeLimit + (round - 1) * 10,
        };
    };

    // 生成差异索引（每关开始时）
    useEffect(() => {
        const indexes = generateDifferenceIndexes({
            gridSize: currentConfig.gridSize,
            differenceCount: currentConfig.differenceCount,
        });
        setDifferenceIndexes(indexes);
        setFoundIndexes([]);
        setTimeLeft(currentConfig.timeLimit);
        setRoundCompleted(false);
    }, [currentRound, currentConfig]);

    // 倒计时逻辑
    useEffect(() => {
        if (roundCompleted || showRoundTransition) return;

        const timer = setInterval(() => {
            setTimeLeft((prev) => {
                if (prev <= 0) {
                    clearInterval(timer);
                    handleRoundComplete(false); // 时间到，失败
                    return 0;
                }
                return prev - 1;
            });
        }, 1000);

        return () => clearInterval(timer);
    }, [roundCompleted, showRoundTransition]);

    // 完成判定（必须找到所有差异）
    useEffect(() => {
        if (roundCompleted) return;

        // 严格模式：必须找到所有差异才能过关
        if (foundIndexes.length === currentConfig.differenceCount) {
            handleRoundComplete(true); // 成功完成
        }
    }, [foundIndexes, currentConfig.differenceCount, roundCompleted]);

    // 处理关卡完成
    const handleRoundComplete = (success: boolean) => {
        setRoundCompleted(true);

        if (success) {
            // 计算得分：剩余时间 * 10 + 找到差异数 * 50
            const score = timeLeft * 10 + foundIndexes.length * 50;
            setTotalScore((prev) => prev + score);
            // 播放过关音效
            soundManager.playLevelComplete();
        } else {
            soundManager.playWrong();
        }

        // 显示关卡过渡动画
        setShowRoundTransition(true);

        setTimeout(() => {
            // 无限模式：永远进入下一关
            setCurrentRound((prev) => prev + 1);
            const nextConfig = getNextRoundConfig(currentRound + 1);
            setCurrentConfig(nextConfig);
            setShowRoundTransition(false);
        }, 2000);
    };

    // 点击判定
    const handleCellClick = (index: number) => {
        if (roundCompleted || showRoundTransition) return;

        if (differenceIndexes.includes(index)) {
            // 正确点击
            if (!foundIndexes.includes(index)) {
                setFoundIndexes([...foundIndexes, index]);
                soundManager.playCorrect();
            }
        } else {
            // 错误点击 - 温和提示，无惩罚
            console.log("温和提示：这不是差异点");
            soundManager.playWrong();
        }
    };

    // 进度百分比
    const progress = (foundIndexes.length / currentConfig.differenceCount) * 100;
    const timeProgress = (timeLeft / currentConfig.timeLimit) * 100;
    // 移除 overallProgress，因为是无限模式

    const getColorClass = (prefix: string, opacity?: string) => {
        if (game.color === "primary") return `${prefix}-primary${opacity || ""}`;
        return `${prefix}-${game.color}${opacity || ""}`;
    };

    return (
        <div className="relative w-screen h-screen overflow-hidden bg-background-light dark:bg-background-dark text-[#0d1c17] dark:text-white font-display">
            {/* 红蓝背景刺激 */}
            {currentConfig.backgroundMode === "red_blue_flash" && currentConfig.backgroundStimulus && (
                <BackgroundStimulus {...currentConfig.backgroundStimulus} />
            )}

            {/* HUD Debug Info */}
            <div className="fixed top-20 left-5 z-40 bg-black/10 dark:bg-white/5 backdrop-blur-md rounded-lg p-2 text-[10px] text-neutral-500 font-mono pointer-events-none opacity-50">
                第 {currentRound} 关 (无限模式)
                <br />
                网格: {currentConfig.gridSize}×{currentConfig.gridSize}
                <br />
                差异数: {currentConfig.differenceCount}
                <br />
                差异类型: {currentConfig.differenceTypes.join(", ")}
                <br />
                已找到: {foundIndexes.length}/{currentConfig.differenceCount}
                <br />
                总分: {totalScore}
            </div>

            {/* 顶部整体进度条 - 移除，或改为显示当前关卡进度 */}

            {/* 当前关卡进度条 */}
            <div className="fixed top-1 left-0 w-full z-50 pointer-events-none">
                <div className="w-full h-1.5 bg-gray-200/50 dark:bg-white/5 backdrop-blur-sm">
                    <div
                        className={`h-full rounded-r-full shadow-[0_0_10px_rgba(255,255,255,0.5)] transition-all duration-300 ease-linear ${getColorClass(
                            "bg"
                        )}`}
                        style={{ width: `${progress}%` }}
                    ></div>
                </div>
            </div>

            {/* 时间进度条（第三层） */}
            <div className="fixed top-2.5 left-0 w-full z-50 pointer-events-none">
                <div className="w-full h-1 bg-transparent">
                    <div
                        className={`h-full rounded-r-full transition-all duration-1000 ease-linear ${timeLeft <= 5 ? "bg-rose-500" : "bg-blue-500/50"
                            }`}
                        style={{ width: `${timeProgress}%` }}
                    ></div>
                </div>
            </div>

            {/* 退出按钮 */}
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

            {/* 暂停按钮 */}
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

            {/* 关卡和时间显示 */}
            <div className="fixed top-5 left-1/2 transform -translate-x-1/2 z-50 flex gap-3">
                {/* 关卡显示 */}
                <div className="bg-white/50 dark:bg-black/20 backdrop-blur-sm rounded-full px-5 py-2 shadow-sm">
                    <div className="flex items-center gap-2">
                        <span className="material-symbols-outlined text-xl">flag</span>
                        <span className="text-lg font-bold">
                            第 {currentRound} 关
                        </span>
                    </div>
                </div>

                {/* 时间显示 */}
                <div className="bg-white/50 dark:bg-black/20 backdrop-blur-sm rounded-full px-5 py-2 shadow-sm">
                    <div className="flex items-center gap-2">
                        <span className="material-symbols-outlined text-xl">timer</span>
                        <span className={`text-lg font-bold ${timeLeft <= 5 ? "text-rose-500 animate-pulse" : ""}`}>
                            {timeLeft}s
                        </span>
                    </div>
                </div>
            </div>

            {/* 主游戏区域 */}
            <div className="relative w-full h-full flex items-center justify-center p-6">
                {/* 背景装饰 - 移动到 Renderer 内部或保留在此均可，保留在此作为全局背景 */}
                <div
                    className={`absolute top-[-10%] left-[-5%] w-[40vw] h-[40vw] rounded-full blur-[100px] pointer-events-none opacity-20 ${getColorClass(
                        "bg"
                    )}`}
                ></div>
                <div className="absolute bottom-[-10%] right-[-5%] w-[35vw] h-[35vw] bg-blue-400/5 dark:bg-blue-400/5 rounded-full blur-[100px] pointer-events-none"></div>

                {/* 网格渲染器 */}
                <FocusMatrixRenderer
                    gridSize={currentConfig.gridSize}
                    differenceIndexes={differenceIndexes}
                    foundIndexes={foundIndexes}
                    differenceTypes={currentConfig.differenceTypes}
                    differenceIntensity={currentConfig.differenceIntensity}
                    color={game.color}
                    onCellClick={handleCellClick}
                />
            </div>

            {/* 关卡过渡动画 */}
            {showRoundTransition && (
                <div className="fixed inset-0 z-[200] flex items-center justify-center bg-black/40 backdrop-blur-sm animate-fadeIn">
                    <div className={`bg-white dark:bg-gray-800 rounded-2xl p-10 shadow-2xl text-center transform transition-all duration-500 scale-100 ${getColorClass("border", "")} border-4`}>
                        <span className={`material-symbols-outlined text-7xl mb-4 animate-bounce ${getColorClass("text")}`}>
                            check_circle
                        </span>
                        <h2 className="text-3xl font-bold mb-3">
                            第 {currentRound} 关完成！
                        </h2>
                        <p className="text-xl text-gray-600 dark:text-gray-400 mb-2">
                            找到 {foundIndexes.length}/{currentConfig.differenceCount} 个差异
                        </p>
                        <p className="text-lg text-gray-500 dark:text-gray-500 mb-4">
                            用时 {currentConfig.timeLimit - timeLeft} 秒
                        </p>
                        <div className={`text-2xl font-bold ${getColorClass("text")}`}>
                            总分: {totalScore}
                        </div>
                        <p className="text-sm text-gray-400 mt-4 animate-pulse">
                            准备进入第 {currentRound + 1} 关...
                        </p>
                    </div>
                </div>
            )}
        </div>
    );
};

export default FocusMatrixGame;
