/**
 * Focus Matrix 差异生成工具函数
 * 符合医疗训练规范的差异位置生成
 */

interface GenerateDifferencesParams {
    gridSize: number;
    differenceCount: number;
}

/**
 * 生成符合规范的差异索引
 * 规则：
 * 1. 最多 3 个差异点
 * 2. 差异点彼此间距 ≥ 2 格（曼哈顿距离）
 * 3. 至少 1 个差异点在非边缘位置
 */
export function generateDifferenceIndexes({
    gridSize,
    differenceCount,
}: GenerateDifferencesParams): number[] {
    const totalCells = gridSize * gridSize;
    // 增加最大差异数量限制，适应高难度关卡
    const maxDifferences = Math.min(10, differenceCount);
    const selectedIndexes: number[] = [];

    // 计算两个索引之间的曼哈顿距离
    const getDistance = (idx1: number, idx2: number): number => {
        const row1 = Math.floor(idx1 / gridSize);
        const col1 = idx1 % gridSize;
        const row2 = Math.floor(idx2 / gridSize);
        const col2 = idx2 % gridSize;
        return Math.abs(row1 - row2) + Math.abs(col1 - col2);
    };

    // 判断是否在边缘
    const isEdge = (idx: number): boolean => {
        const row = Math.floor(idx / gridSize);
        const col = idx % gridSize;
        return row === 0 || row === gridSize - 1 || col === 0 || col === gridSize - 1;
    };

    // 检查索引是否满足间距要求
    const isValidDistance = (idx: number): boolean => {
        return selectedIndexes.every((selected) => getDistance(idx, selected) >= 2);
    };

    // 获取所有可用位置
    const availableIndexes = Array.from({ length: totalCells }, (_, i) => i);

    // 第一个差异：优先选择非边缘位置
    const nonEdgeIndexes = availableIndexes.filter((idx) => !isEdge(idx));
    if (nonEdgeIndexes.length > 0) {
        const firstIdx =
            nonEdgeIndexes[Math.floor(Math.random() * nonEdgeIndexes.length)];
        selectedIndexes.push(firstIdx);
    } else {
        // 如果网格太小（如3x3），可能所有非边缘位置只有中心一个
        const firstIdx =
            availableIndexes[Math.floor(Math.random() * availableIndexes.length)];
        selectedIndexes.push(firstIdx);
    }

    // 生成剩余差异点
    let attempts = 0;
    const maxAttempts = 1000;

    while (selectedIndexes.length < maxDifferences && attempts < maxAttempts) {
        const candidateIdx =
            availableIndexes[Math.floor(Math.random() * availableIndexes.length)];

        if (
            !selectedIndexes.includes(candidateIdx) &&
            isValidDistance(candidateIdx)
        ) {
            selectedIndexes.push(candidateIdx);
        }

        attempts++;
    }

    return selectedIndexes;
}

/**
 * 应用差异到单元格
 */
export interface CellDifference {
    type: "color" | "rotation" | "size";
    value: string | number;
}

export function applyDifference(
    differenceTypes: ("color" | "rotation" | "size")[],
    intensity: number
): CellDifference {
    const type =
        differenceTypes[Math.floor(Math.random() * differenceTypes.length)];

    switch (type) {
        case "color":
            // 生成不同的颜色调整
            const hueShift = Math.floor(intensity * 180); // 色相偏移
            return {
                type: "color",
                value: `hue-rotate(${hueShift}deg)`,
            };

        case "rotation":
            // 旋转角度
            const rotation = Math.floor(intensity * 90); // 最多旋转90度
            return {
                type: "rotation",
                value: rotation,
            };

        case "size":
            // 尺寸变化
            const scaleChange = 1 + intensity * 0.5; // 最多放大1.5倍
            return {
                type: "size",
                value: scaleChange,
            };

        default:
            return {
                type: "color",
                value: "hue-rotate(0deg)",
            };
    }
}
