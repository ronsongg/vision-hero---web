/**
 * SoundManager - 使用 Web Audio API 生成简单的 UI 音效
 * 不需要外部音频文件，纯代码生成
 */

class SoundManager {
    private context: AudioContext | null = null;
    private masterGain: GainNode | null = null;

    constructor() {
        this.init();
    }

    private init() {
        try {
            // 懒加载 AudioContext，处理浏览器自动播放策略
            const AudioContextClass =
                (window as any).AudioContext || (window as any).webkitAudioContext;
            if (AudioContextClass) {
                this.context = new AudioContextClass();
                this.masterGain = this.context!.createGain();
                this.masterGain.connect(this.context!.destination);
                this.masterGain.gain.value = 0.3; // 默认音量 30%
            }
        } catch (e) {
            console.warn("Web Audio API not supported", e);
        }
    }

    private ensureContext() {
        if (!this.context) this.init();
        if (this.context?.state === "suspended") {
            this.context.resume();
        }
    }

    /**
     * 播放简单的振荡器声音
     */
    private playTone(
        freq: number,
        type: OscillatorType,
        duration: number,
        startTime: number = 0,
        vol: number = 1
    ) {
        if (!this.context || !this.masterGain) return;
        this.ensureContext();

        const osc = this.context.createOscillator();
        const gain = this.context.createGain();

        osc.type = type;
        osc.frequency.setValueAtTime(freq, this.context.currentTime + startTime);

        gain.gain.setValueAtTime(vol, this.context.currentTime + startTime);
        gain.gain.exponentialRampToValueAtTime(
            0.01,
            this.context.currentTime + startTime + duration
        );

        osc.connect(gain);
        gain.connect(this.masterGain);

        osc.start(this.context.currentTime + startTime);
        osc.stop(this.context.currentTime + startTime + duration);
    }

    /**
     * 机器人互动音效 - 可爱的机械音
     */
    public playRobotInteract() {
        // 快速的三连音，类似 R2-D2
        this.playTone(800, "sine", 0.1, 0, 0.5);
        this.playTone(1200, "square", 0.1, 0.08, 0.3);
        this.playTone(600, "sawtooth", 0.15, 0.15, 0.3);
    }

    /**
     * 游戏 - 正确点击 (清脆的高音)
     */
    public playCorrect() {
        // 叮！
        this.playTone(880, "sine", 0.1, 0, 0.5); // A5
        this.playTone(1760, "sine", 0.2, 0.05, 0.3); // A6
    }

    /**
     * 游戏 - 错误点击 (低沉的 Buzz)
     */
    public playWrong() {
        // 嗡...
        this.playTone(150, "sawtooth", 0.3, 0, 0.4);
        this.playTone(100, "square", 0.3, 0.1, 0.3);
    }

    /**
     * 游戏 - 关卡完成 (胜利和弦)
     */
    public playLevelComplete() {
        // C Major Arpeggio
        const now = 0;
        this.playTone(523.25, "sine", 0.3, now, 0.4); // C5
        this.playTone(659.25, "sine", 0.3, now + 0.1, 0.4); // E5
        this.playTone(783.99, "sine", 0.3, now + 0.2, 0.4); // G5
        this.playTone(1046.5, "sine", 0.6, now + 0.3, 0.4); // C6
    }

    /**
     * 游戏 - 普通按钮点击
     */
    public playClick() {
        this.playTone(400, "sine", 0.05, 0, 0.2);
    }
}

// 单例导出
export const soundManager = new SoundManager();
