import React, { useState, useRef } from "react";
import {
  Area,
  AreaChart,
  ResponsiveContainer,
  Tooltip,
} from "recharts";
import { Game, GameConfig } from "../types";

interface DashboardScreenProps {
  games: Game[];
  onAddGame: (game: Game) => void;
  onUpdateGame: (game: Game) => void;
  onDeleteGame: (gameId: string) => void;
  onBack: () => void;
}

const data = [
  { name: "Week 1", value: 20 },
  { name: "1.5", value: 90 },
  { name: "2", value: 60 },
  { name: "2.5", value: 75 },
  { name: "Week 2", value: 30 },
  { name: "3.5", value: 95 },
  { name: "4", value: 60 },
  { name: "Week 3", value: 90 },
  { name: "5.5", value: 65 },
  { name: "6", value: 30 },
  { name: "Week 4", value: 100 },
  { name: "7.5", value: 60 },
  { name: "8", value: 85 },
];

const PRESET_ICONS = [
  "rocket_launch",
  "set_meal",
  "park",
  "stars",
  "bubble_chart",
  "pets",
  "sports_soccer",
  "flight",
  "directions_car",
  "music_note",
  "science",
  "psychology",
  "visibility",
  "extension",
];

const PRESET_COLORS = [
  { name: "primary", hex: "#25f4af", label: "Green" },
  { name: "blue-500", hex: "#3b82f6", label: "Blue" },
  { name: "red-500", hex: "#ef4444", label: "Red" },
  { name: "yellow-500", hex: "#eab308", label: "Yellow" },
  { name: "purple-500", hex: "#a855f7", label: "Purple" },
  { name: "pink-500", hex: "#ec4899", label: "Pink" },
];

const DEFAULT_CONFIG: GameConfig = {
  targetSize: 1,
  speed: 1,
  gravity: true,
  description: "自定义训练模块",
};

const DashboardScreen: React.FC<DashboardScreenProps> = ({
  games,
  onAddGame,
  onUpdateGame,
  onDeleteGame,
  onBack,
}) => {
  const [showAddModal, setShowAddModal] = useState(false);
  const [activeTab, setActiveTab] = useState<"designer" | "import">("designer");
  const [editingGameId, setEditingGameId] = useState<string | null>(null);

  // Designer State
  const [newGameName, setNewGameName] = useState("");
  const [newGameIcon, setNewGameIcon] = useState(PRESET_ICONS[0]);
  const [newGameColor, setNewGameColor] = useState(PRESET_COLORS[0]);
  const [gameConfig, setGameConfig] = useState<GameConfig>(DEFAULT_CONFIG);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleSaveGame = () => {
    if (!newGameName.trim()) {
      alert("请输入游戏名称");
      return;
    }

    const gameData: Game = {
      id: editingGameId || `custom-${Date.now()}`,
      name: newGameName,
      icon: newGameIcon,
      color: newGameColor.name,
      iconColor: newGameColor.name === "primary" ? "text-primary" : `text-${newGameColor.name}`,
      config: gameConfig,
    };

    if (editingGameId) {
      onUpdateGame(gameData);
    } else {
      onAddGame(gameData);
    }
    resetForm();
  };

  const handleEditClick = (game: Game) => {
    setEditingGameId(game.id);
    setNewGameName(game.name);
    setNewGameIcon(game.icon);
    const colorObj = PRESET_COLORS.find(c => c.name === game.color) || PRESET_COLORS[0];
    setNewGameColor(colorObj);
    if (game.config) {
      setGameConfig(game.config);
    } else {
      setGameConfig(DEFAULT_CONFIG);
    }
    setActiveTab("designer");
    setShowAddModal(true);
    setShowDeleteConfirm(false);
  };

  const resetForm = () => {
    setShowAddModal(false);
    setEditingGameId(null);
    setNewGameName("");
    setNewGameIcon(PRESET_ICONS[0]);
    setNewGameColor(PRESET_COLORS[0]);
    setGameConfig(DEFAULT_CONFIG);
    setActiveTab("designer");
    setShowDeleteConfirm(false);
  };

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const json = JSON.parse(e.target?.result as string);

        // Basic Validation
        if (!json.name || !json.icon || !json.config) {
          throw new Error("无效的模块格式: 缺少必要字段");
        }

        setNewGameName(json.name);
        if (PRESET_ICONS.includes(json.icon)) setNewGameIcon(json.icon);
        // Try to match color, default to primary
        const matchedColor = PRESET_COLORS.find(c => c.name === json.color) || PRESET_COLORS[0];
        setNewGameColor(matchedColor);

        setGameConfig({
          targetSize: json.config.targetSize || 1,
          speed: json.config.speed || 1,
          gravity: json.config.gravity !== undefined ? json.config.gravity : true,
          description: json.config.description || "导入的模块"
        });

        setActiveTab("designer"); // Switch to designer to review
        alert("模块加载成功！请检查并确认。");

      } catch (error) {
        alert("导入失败: " + (error as any).message);
      }
    };
    reader.readAsText(file);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const downloadTemplate = () => {
    const template = {
      name: "示例游戏模块",
      icon: "rocket_launch",
      color: "blue-500",
      config: {
        targetSize: 1.5,
        speed: 0.8,
        gravity: true,
        description: "这是一个标准的游戏模块配置模板"
      }
    };
    const blob = new Blob([JSON.stringify(template, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "vision-hero-module-template.json";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  return (
    <div className="relative flex min-h-screen flex-col overflow-x-hidden bg-background-light dark:bg-background-dark text-neutral-900 dark:text-neutral-50 font-display transition-colors duration-200">
      {/* Header */}
      <header className="sticky top-0 z-20 bg-surface-light/80 dark:bg-surface-dark/80 backdrop-blur-md border-b border-primary/20 px-6 py-4">
        <div className="mx-auto max-w-6xl flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/20 text-primary-dark dark:text-primary">
              <span className="material-symbols-outlined text-2xl">
                health_and_safety
              </span>
            </div>
            <h1 className="text-xl font-bold tracking-tight text-neutral-900 dark:text-white">
              Vision Hero{" "}
              <span className="hidden sm:inline-block opacity-60 font-normal ml-2">
                | 家长看板
              </span>
            </h1>
          </div>
          <div className="flex items-center gap-4">
            <button
              onClick={onBack}
              className="hidden sm:flex items-center justify-center gap-2 rounded-full bg-primary px-6 py-2.5 text-sm font-bold text-neutral-900 hover:bg-primary-dark hover:text-white transition-colors shadow-sm active:scale-95"
            >
              <span className="material-symbols-outlined text-lg">
                videogame_asset
              </span>
              <span>返回游戏</span>
            </button>
            <button
              onClick={onBack}
              className="sm:hidden flex h-10 w-10 items-center justify-center rounded-full bg-primary text-neutral-900"
            >
              <span className="material-symbols-outlined">videogame_asset</span>
            </button>
            <div
              className="h-10 w-10 rounded-full bg-cover bg-center border-2 border-white dark:border-neutral-700 shadow-md"
              style={{
                backgroundImage:
                  'url("https://lh3.googleusercontent.com/aida-public/AB6AXuCcJZtscz1cWForVevZRCFtQwTzAeiCZCVdtnQxMAYbQNZL80qmHfQJ97crAPqPYXkTkvy_zTWrVyWmlttd6kAbtjS8hCOvyTUhrHSfD0VsCK5qYv881OGeBV8K66ZKbX7yo-6K6R5r4vRMiY3jo7u_di5dnoPQNAYIGZh1sWVn6LWnSUBhgbsQOvW9E3u514ON2hRrB7AEMqX3YPCGATMemyyhwNI3YVcTtkUGPZHweZGq59r1AemZvrvdZ3CW2XKotpR9UuSYiIZA")',
              }}
            ></div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 px-4 py-8 sm:px-8 z-10 pb-20">
        <div className="mx-auto max-w-5xl flex flex-col gap-8">

          {/* Stats Section Omitted for Brevity - Keeping Game Management Focus */}
          <div className="flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <h3 className="text-2xl font-black text-neutral-900 dark:text-white flex items-center gap-2">
                <span className="material-symbols-outlined text-primary-dark dark:text-primary">
                  extension
                </span>
                训练项目管理
              </h3>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {games.map(game => (
                <div key={game.id} className="relative group bg-surface-light dark:bg-surface-dark p-4 rounded-xl border border-neutral-200 dark:border-neutral-700 flex flex-col items-center gap-3 hover:border-primary/50 transition-colors">
                  <div className={`w-14 h-14 rounded-2xl flex items-center justify-center text-3xl transition-transform group-hover:scale-110
                    ${game.color === 'primary' ? 'bg-primary/20 text-primary-dark dark:text-primary' : `bg-${game.color.split('-')[0]}-100 dark:bg-${game.color.split('-')[0]}-900/30 ${game.iconColor}`}
                   `}>
                    <span className="material-symbols-outlined">{game.icon}</span>
                  </div>
                  <div className="flex flex-col items-center gap-0.5">
                    <span className="font-bold text-neutral-900 dark:text-white text-center text-sm sm:text-base">{game.name}</span>
                    <span className="text-[10px] uppercase tracking-wider text-neutral-400 bg-neutral-100 dark:bg-neutral-800 px-2 py-0.5 rounded-full">
                      {game.config ? '自定义' : '标准'}
                    </span>
                  </div>

                  <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button
                      onClick={(e) => { e.stopPropagation(); handleEditClick(game); }}
                      className="w-8 h-8 flex items-center justify-center rounded-full bg-neutral-100 dark:bg-neutral-800 text-neutral-500 hover:text-primary hover:bg-white dark:hover:bg-neutral-700 shadow-sm transition-colors"
                      title="编辑配置"
                    >
                      <span className="material-symbols-outlined text-sm">settings</span>
                    </button>
                  </div>
                </div>
              ))}

              {/* Add New Game Button */}
              <button
                onClick={() => setShowAddModal(true)}
                className="flex flex-col items-center justify-center gap-3 p-4 rounded-xl border-2 border-dashed border-neutral-300 dark:border-neutral-700 hover:border-primary hover:bg-primary/5 transition-all text-neutral-400 hover:text-primary group min-h-[160px]"
              >
                <div className="w-12 h-12 rounded-full bg-neutral-100 dark:bg-neutral-800 flex items-center justify-center group-hover:bg-primary group-hover:text-white transition-colors">
                  <span className="material-symbols-outlined text-2xl">add</span>
                </div>
                <span className="font-bold text-sm">导入/创建新模块</span>
              </button>
            </div>
          </div>

        </div>
      </main>

      {/* Advanced Game Designer Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-md animate-fade-in">
          <div className="bg-surface-light dark:bg-surface-dark w-full max-w-2xl rounded-2xl shadow-2xl border border-neutral-100 dark:border-neutral-700 flex flex-col overflow-hidden max-h-[90vh] animate-scale-up">

            {/* Modal Header */}
            <div className="flex justify-between items-center border-b border-neutral-100 dark:border-neutral-800 p-6 bg-neutral-50/50 dark:bg-neutral-900/50">
              <div>
                <h3 className="text-xl font-bold text-neutral-900 dark:text-white flex items-center gap-2">
                  <span className="material-symbols-outlined text-primary">developer_board</span>
                  {editingGameId ? "编辑训练模块" : "创建新训练模块"}
                </h3>
                <p className="text-sm text-neutral-500">
                  {editingGameId ? `正在修改：${newGameName}` : "设计或导入符合 VisionHero 标准的训练模块"}
                </p>
              </div>
              <button onClick={resetForm} className="text-neutral-500 hover:text-neutral-900 dark:hover:text-white w-8 h-8 flex items-center justify-center rounded-full hover:bg-neutral-200 dark:hover:bg-neutral-700 transition-colors">
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>

            {/* Tabs */}
            <div className="flex border-b border-neutral-100 dark:border-neutral-800">
              <button
                onClick={() => setActiveTab("designer")}
                className={`flex-1 py-4 text-sm font-bold border-b-2 transition-colors flex items-center justify-center gap-2
                    ${activeTab === "designer" ? "border-primary text-primary" : "border-transparent text-neutral-500 hover:text-neutral-700 dark:hover:text-neutral-300"}`}
              >
                <span className="material-symbols-outlined text-lg">edit_note</span>
                可视化编辑器
              </button>
              {!editingGameId && (
                <button
                  onClick={() => setActiveTab("import")}
                  className={`flex-1 py-4 text-sm font-bold border-b-2 transition-colors flex items-center justify-center gap-2
                        ${activeTab === "import" ? "border-primary text-primary" : "border-transparent text-neutral-500 hover:text-neutral-700 dark:hover:text-neutral-300"}`}
                >
                  <span className="material-symbols-outlined text-lg">cloud_upload</span>
                  上传模块包
                </button>
              )}
            </div>

            <div className="flex-1 overflow-y-auto p-6">
              {activeTab === "designer" ? (
                <div className="flex flex-col gap-8">
                  {/* 1. Identity */}
                  <section className="flex flex-col gap-4">
                    <h4 className="text-sm font-black text-neutral-400 uppercase tracking-widest">基础信息</h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="flex flex-col gap-2">
                        <label className="text-xs font-bold text-neutral-600 dark:text-neutral-400">模块名称</label>
                        <input
                          type="text"
                          value={newGameName}
                          onChange={(e) => setNewGameName(e.target.value)}
                          placeholder="例如：极限追踪"
                          className="w-full bg-neutral-100 dark:bg-neutral-800 rounded-lg px-4 py-3 text-neutral-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary font-bold"
                        />
                      </div>
                      <div className="flex flex-col gap-2">
                        <label className="text-xs font-bold text-neutral-600 dark:text-neutral-400">主题颜色</label>
                        <div className="flex gap-2">
                          {PRESET_COLORS.map(color => (
                            <button
                              key={color.name}
                              onClick={() => setNewGameColor(color)}
                              className={`w-8 h-8 rounded-full border-2 transition-transform hover:scale-110 flex items-center justify-center
                                                ${newGameColor.name === color.name ? 'border-neutral-900 dark:border-white scale-110 shadow-sm' : 'border-transparent opacity-70 hover:opacity-100'}
                                            `}
                              style={{ backgroundColor: color.hex }}
                            >
                              {newGameColor.name === color.name && <span className="material-symbols-outlined text-white text-sm">check</span>}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                    <div className="flex flex-col gap-2">
                      <label className="text-xs font-bold text-neutral-600 dark:text-neutral-400">模块图标</label>
                      <div className="flex flex-wrap gap-2">
                        {PRESET_ICONS.map(icon => (
                          <button
                            key={icon}
                            onClick={() => setNewGameIcon(icon)}
                            className={`w-10 h-10 rounded-lg flex items-center justify-center hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors
                                        ${newGameIcon === icon ? 'bg-primary/20 text-primary-dark dark:text-primary ring-2 ring-primary' : 'text-neutral-400'}
                                    `}
                          >
                            <span className="material-symbols-outlined text-xl">{icon}</span>
                          </button>
                        ))}
                      </div>
                    </div>
                  </section>

                  <hr className="border-neutral-100 dark:border-neutral-800" />

                  {/* 2. Physics / Config */}
                  <section className="flex flex-col gap-6">
                    <h4 className="text-sm font-black text-neutral-400 uppercase tracking-widest">物理引擎配置</h4>

                    {/* Target Size Slider */}
                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <label className="text-sm font-bold text-neutral-700 dark:text-neutral-200">目标大小系数</label>
                        <span className="text-sm font-mono text-primary">{gameConfig.targetSize}x</span>
                      </div>
                      <input
                        type="range" min="0.5" max="2.0" step="0.1"
                        value={gameConfig.targetSize}
                        onChange={(e) => setGameConfig({ ...gameConfig, targetSize: parseFloat(e.target.value) })}
                        className="w-full h-2 bg-neutral-200 dark:bg-neutral-700 rounded-lg appearance-none cursor-pointer accent-primary"
                      />
                      <div className="flex justify-between text-xs text-neutral-400">
                        <span>精细 (0.5x)</span>
                        <span>标准 (1.0x)</span>
                        <span>巨大 (2.0x)</span>
                      </div>
                    </div>

                    {/* Speed Slider */}
                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <label className="text-sm font-bold text-neutral-700 dark:text-neutral-200">生成速度/节奏</label>
                        <span className="text-sm font-mono text-primary">{gameConfig.speed}x</span>
                      </div>
                      <input
                        type="range" min="0.5" max="3.0" step="0.5"
                        value={gameConfig.speed}
                        onChange={(e) => setGameConfig({ ...gameConfig, speed: parseFloat(e.target.value) })}
                        className="w-full h-2 bg-neutral-200 dark:bg-neutral-700 rounded-lg appearance-none cursor-pointer accent-primary"
                      />
                      <div className="flex justify-between text-xs text-neutral-400">
                        <span>慢速 (0.5x)</span>
                        <span>标准 (1.0x)</span>
                        <span>极速 (3.0x)</span>
                      </div>
                    </div>

                    {/* Gravity Toggle */}
                    <div className="flex items-center justify-between p-4 bg-neutral-100 dark:bg-neutral-800 rounded-xl">
                      <div className="flex items-center gap-3">
                        <div className="p-2 bg-blue-500/10 text-blue-500 rounded-lg">
                          <span className="material-symbols-outlined">waves</span>
                        </div>
                        <div className="flex flex-col">
                          <span className="font-bold text-sm text-neutral-900 dark:text-white">启用重力悬浮</span>
                          <span className="text-xs text-neutral-500">目标会产生上下浮动的物理效果</span>
                        </div>
                      </div>
                      <label className="relative inline-flex items-center cursor-pointer">
                        <input type="checkbox" checked={gameConfig.gravity} onChange={(e) => setGameConfig({ ...gameConfig, gravity: e.target.checked })} className="sr-only peer" />
                        <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 dark:peer-focus:ring-blue-800 rounded-full peer dark:bg-gray-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-gray-600 peer-checked:bg-blue-600"></div>
                      </label>
                    </div>
                  </section>
                </div>
              ) : (
                // Import Tab
                <div className="flex flex-col items-center justify-center h-full gap-8 py-8">
                  <div className="text-center space-y-2">
                    <div className="w-20 h-20 bg-neutral-100 dark:bg-neutral-800 rounded-full flex items-center justify-center mx-auto mb-4 text-neutral-400">
                      <span className="material-symbols-outlined text-4xl">folder_zip</span>
                    </div>
                    <h4 className="text-lg font-bold text-neutral-900 dark:text-white">上传模块配置文件</h4>
                    <p className="text-neutral-500 max-w-xs mx-auto">支持标准的 .json 格式游戏模块配置包。</p>
                  </div>

                  <div className="flex flex-col gap-4 w-full max-w-sm">
                    <label className="flex items-center justify-center w-full px-4 py-3 bg-primary text-neutral-900 font-bold rounded-xl cursor-pointer hover:bg-primary-dark hover:text-white transition-colors shadow-lg shadow-primary/20">
                      <span className="material-symbols-outlined mr-2">upload_file</span>
                      选择文件
                      <input ref={fileInputRef} type="file" accept=".json" className="hidden" onChange={handleFileUpload} />
                    </label>

                    <button
                      onClick={downloadTemplate}
                      className="flex items-center justify-center w-full px-4 py-3 bg-white dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 text-neutral-600 dark:text-neutral-400 font-bold rounded-xl hover:bg-neutral-50 dark:hover:bg-neutral-700 transition-colors"
                    >
                      <span className="material-symbols-outlined mr-2">download</span>
                      下载标准设计规范 (.json)
                    </button>
                  </div>

                  <div className="bg-neutral-50 dark:bg-neutral-900 p-4 rounded-lg w-full text-xs font-mono text-neutral-500 border border-neutral-200 dark:border-neutral-800">
                    <p className="mb-2 font-bold text-neutral-700 dark:text-neutral-300">Supported Schema:</p>
                    <pre>{`{
  "name": "String",
  "icon": "String (Material Symbol)",
  "color": "String (Tailwind class)",
  "config": {
    "targetSize": Number (0.5-2.0),
    "speed": Number (0.5-3.0),
    "gravity": Boolean
  }
}`}</pre>
                  </div>
                </div>
              )}
            </div>

            {/* Footer */}
            {activeTab === "designer" && (
              <div className="p-6 border-t border-neutral-100 dark:border-neutral-800 bg-neutral-50/50 dark:bg-neutral-900/50 flex gap-4 justify-end">
                {editingGameId && (
                  showDeleteConfirm ? (
                    <div className="mr-auto flex items-center gap-2 animate-fade-in">
                      <span className="text-sm font-bold text-red-500 hidden sm:inline">确定删除？</span>
                      <button
                        onClick={() => {
                          onDeleteGame(editingGameId);
                          resetForm();
                        }}
                        className="py-2 px-3 rounded-lg bg-red-500 text-white text-sm font-bold hover:bg-red-600 transition-colors shadow-sm"
                      >
                        确认
                      </button>
                      <button
                        onClick={() => setShowDeleteConfirm(false)}
                        className="py-2 px-3 rounded-lg bg-neutral-200 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-400 text-sm font-bold hover:bg-neutral-300 dark:hover:bg-neutral-700 transition-colors"
                      >
                        取消
                      </button>
                    </div>
                  ) : (
                    <button
                      onClick={() => setShowDeleteConfirm(true)}
                      className="mr-auto py-3 px-4 rounded-xl font-bold text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors flex items-center gap-2 group/delete"
                    >
                      <span className="material-symbols-outlined group-hover/delete:scale-110 transition-transform">delete</span>
                      <span className="hidden sm:inline">删除</span>
                    </button>
                  )
                )}
                <div className="flex gap-4 flex-1 justify-end">
                  <button
                    onClick={resetForm}
                    className="flex-1 max-w-[120px] py-3 rounded-xl font-bold text-neutral-600 hover:bg-neutral-200 dark:text-neutral-400 dark:hover:bg-neutral-700 transition-colors"
                  >
                    取消
                  </button>
                  <button
                    onClick={handleSaveGame}
                    className="flex-1 max-w-[160px] py-3 rounded-xl bg-neutral-900 dark:bg-white text-white dark:text-neutral-900 font-bold hover:opacity-90 transition-opacity shadow-xl flex items-center justify-center gap-2"
                  >
                    <span className="material-symbols-outlined">save</span>
                    {editingGameId ? "保存修改" : "创建模块"}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Background Blobs for Dashboard */}
      <div className="fixed top-0 left-0 w-full h-full -z-10 overflow-hidden pointer-events-none">
        <div className="absolute -top-[10%] -left-[10%] w-[40%] h-[40%] rounded-full bg-primary/5 blur-3xl"></div>
        <div className="absolute top-[40%] right-[10%] w-[30%] h-[30%] rounded-full bg-blue-400/5 blur-3xl"></div>
        <div className="absolute -bottom-[10%] left-[20%] w-[35%] h-[35%] rounded-full bg-purple-400/5 blur-3xl"></div>
      </div>
    </div>
  );
};

export default DashboardScreen;