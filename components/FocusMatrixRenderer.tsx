import React, { useEffect, useState } from "react";
import { DifferenceType } from "../types";
import { CellDifference, applyDifference } from "../utils/generateDifferences";
import { selectBaseIcon, getRandomCategory } from "../utils/iconLibrary";

interface FocusMatrixRendererProps {
    gridSize: number;
    differenceIndexes: number[];
    foundIndexes: number[];
    differenceTypes: DifferenceType[];
    differenceIntensity: number;
    color: string;
    onCellClick: (index: number) => void;
}

/**
 * Focus Matrix 网格渲染组件
 * 使用卡通 emoji 图标，提供丰富的视觉体验
 */
const FocusMatrixRenderer: React.FC<FocusMatrixRendererProps> = ({
    gridSize,
    differenceIndexes,
    foundIndexes,
    differenceTypes,
    differenceIntensity,
    color,
    onCellClick,
}) => {
    const totalCells = gridSize * gridSize;
    const cellSize = `calc(100% / ${gridSize})`;

    // 基础图标（统一使用）
    const [baseIcon, setBaseIcon] = useState("");

    // 初始化基础图标（每次网格变化或差异更新时重新选择）
    useEffect(() => {
        setBaseIcon(selectBaseIcon(getRandomCategory()));
    }, [gridSize, differenceIndexes]);

    // 生成差异映射（每个差异索引对应一个差异效果）
    const differenceMap = new Map<number, CellDifference>();
    differenceIndexes.forEach((idx) => {
        differenceMap.set(idx, applyDifference(differenceTypes, differenceIntensity));
    });

    // 获取颜色类
    const getColorClass = (prefix: string, opacity?: string) => {
        if (color === "primary") return `${prefix}-primary${opacity || ""}`;
        return `${prefix}-${color}${opacity || ""}`;
    };

    // 渲染单个单元格
    const renderCell = (index: number) => {
        const isDifference = differenceIndexes.includes(index);
        const isFound = foundIndexes.includes(index);
        const difference = differenceMap.get(index);

        // 应用差异样式
        // 适应高密度网格，图标尺寸大幅缩小
        let baseFontSize = "2.5rem"; // default (6x6)
        if (gridSize >= 10) baseFontSize = "1.5rem";
        else if (gridSize >= 8) baseFontSize = "1.8rem";
        else if (gridSize >= 7) baseFontSize = "2rem";

        let iconStyle: React.CSSProperties = {
            fontSize: baseFontSize,
            transition: "all 0.3s ease",
            lineHeight: 1,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            width: "100%",
            height: "100%",
        };

        if (isDifference && difference) {
            switch (difference.type) {
                case "color":
                    iconStyle.filter = difference.value as string;
                    break;
                case "rotation":
                    iconStyle.transform = `rotate(${difference.value}deg)`;
                    break;
                case "size":
                    // 减小放大倍数，避免溢出
                    const baseSizeNum = parseFloat(baseFontSize);
                    // 限制最大放大倍数为 1.3
                    const scale = Math.min(difference.value as number, 1.3);
                    iconStyle.fontSize = `${baseSizeNum * scale}rem`;
                    break;
            }
        }

        return (
            <div
                key={index}
                className={`relative border-2 flex items-center justify-center cursor-pointer transition-all duration-300 hover:scale-95 active:scale-90 group ${isFound
                    ? `${getColorClass("bg", "/30")} ${getColorClass("border", "/80")} border-4 shadow-lg`
                    : "border-gray-200/40 dark:border-gray-700/40 hover:bg-white/30 dark:hover:bg-black/20 hover:border-gray-300 dark:hover:border-gray-600"
                    }`}
                style={{
                    width: cellSize,
                    height: cellSize,
                }}
                onClick={() => onCellClick(index)}
            >
                {/* emoji 图标 */}
                <div
                    className={`select-none ${isFound ? "opacity-80" : "opacity-90"
                        } group-hover:opacity-100 transition-opacity flex items-center justify-center`}
                    style={iconStyle}
                >
                    {baseIcon || "⭐"}
                </div>

                {/* 找到标记 - 星星 */}
                {isFound && (
                    <div className="absolute top-1 right-1 animate-bounce z-10">
                        <div className="text-2xl">⭐</div>
                    </div>
                )}

                {/* 鼠标悬停提示气泡 */}
                <div className="absolute inset-0 pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                    <div className={`absolute inset-0 rounded-md ${getColorClass("bg", "/5")}`}></div>
                </div>
            </div>
        );
    };

    return (
        <div className="relative mx-auto aspect-square bg-gradient-to-br from-white/60 to-white/40 dark:from-black/30 dark:to-black/20 backdrop-blur-md rounded-3xl p-4 shadow-2xl border border-white/40 dark:border-gray-700/40 transform transition-all flex items-center justify-center shrink-0"
            style={{ width: 'min(85vw, 70vh)' }}
        >
            {/* 装饰性背景图案 */}
            <div className="absolute inset-0 overflow-hidden rounded-3xl opacity-10 dark:opacity-5 pointer-events-none">
                <div className="absolute top-0 left-0 w-32 h-32 bg-gradient-to-br from-purple-400 to-pink-400 rounded-full blur-3xl"></div>
                <div className="absolute bottom-0 right-0 w-40 h-40 bg-gradient-to-br from-blue-400 to-cyan-400 rounded-full blur-3xl"></div>
            </div>

            <div
                className="relative w-full h-full grid gap-0.5 rounded-2xl"
                style={{
                    gridTemplateColumns: `repeat(${gridSize}, 1fr)`,
                    gridTemplateRows: `repeat(${gridSize}, 1fr)`,
                }}
            >
                {Array.from({ length: totalCells }, (_, index) => renderCell(index))}
            </div>
        </div>
    );
};

export default FocusMatrixRenderer;
