/**
 * 卡通图标库
 * 提供多样化的 emoji 图标用于 Focus Matrix 游戏
 */

export type IconCategory = "animals" | "fruits" | "shapes" | "nature" | "objects";

export interface IconSet {
    category: IconCategory;
    icons: string[];
}

// 图标库
export const ICON_LIBRARY: IconSet[] = [
    {
        category: "animals",
        icons: ["🐶", "🐱", "🐭", "🐹", "🐰", "🦊", "🐻", "🐼", "🐨", "🐯", "🦁", "🐮", "🐷", "🐸", "🐵", "🐔", "🐧", "🐦", "🐤", "🦆", "🦅", "🦉", "🦇", "🐺", "🐗"],
    },
    {
        category: "fruits",
        icons: ["🍎", "🍐", "🍊", "🍋", "🍌", "🍉", "🍇", "🍓", "🫐", "🍈", "🍒", "🍑", "🥭", "🍍", "🥥", "🥝", "🍅", "🥑"],
    },
    {
        category: "shapes",
        icons: ["⭐", "💫", "✨", "🌟", "💥", "🔥", "💧", "⚡", "🌈", "☀️", "🌙", "⭕", "🔴", "🟠", "🟡", "🟢", "🔵", "🟣", "🟤", "⚪", "⚫"],
    },
    {
        category: "nature",
        icons: ["🌸", "🌺", "🌻", "🌷", "🌹", "🥀", "💐", "🌼", "🌿", "☘️", "🍀", "🍁", "🍂", "🍃", "🌾", "🌵", "🌴", "🌳", "🌲", "🎄"],
    },
    {
        category: "objects",
        icons: ["⚽", "🏀", "🏈", "⚾", "🎾", "🏐", "🏉", "🥎", "🎱", "🏓", "🏸", "🥏", "🎯", "🎮", "🎲", "🧩", "🎨", "🎭", "🎪", "🎬"],
    },
];

/**
 * 随机选择一个图标分类
 */
export function getRandomCategory(): IconCategory {
    const categories: IconCategory[] = ["animals", "fruits", "shapes", "nature", "objects"];
    return categories[Math.floor(Math.random() * categories.length)];
}

/**
 * 从指定分类中随机选择一个图标
 */
export function getRandomIcon(category?: IconCategory): string {
    const targetCategory = category || getRandomCategory();
    const iconSet = ICON_LIBRARY.find((set) => set.category === targetCategory);

    if (!iconSet || iconSet.icons.length === 0) {
        return "⭐"; // 默认图标
    }

    return iconSet.icons[Math.floor(Math.random() * iconSet.icons.length)];
}

/**
 * 生成一组不重复的图标（用于网格）
 */
export function generateIconGrid(size: number, category?: IconCategory): string[] {
    const targetCategory = category || getRandomCategory();
    const iconSet = ICON_LIBRARY.find((set) => set.category === targetCategory);

    if (!iconSet) {
        return Array(size).fill("⭐");
    }

    const grid: string[] = [];
    const availableIcons = [...iconSet.icons];

    for (let i = 0; i < size; i++) {
        if (availableIcons.length === 0) {
            // 如果图标用完了，重新填充
            availableIcons.push(...iconSet.icons);
        }
        const randomIndex = Math.floor(Math.random() * availableIcons.length);
        grid.push(availableIcons[randomIndex]);
        availableIcons.splice(randomIndex, 1);
    }

    return grid;
}

/**
 * 选择一个基础图标（网格中的主图标）
 */
export function selectBaseIcon(category?: IconCategory): string {
    return getRandomIcon(category);
}
