import React, { useEffect, useState } from "react";
import { BackgroundStimulusConfig } from "../types";

interface BackgroundStimulusProps extends BackgroundStimulusConfig { }

/**
 * 红蓝背景刺激组件
 * 用于双眼视觉训练，通过交替闪烁红蓝背景刺激
 */
const BackgroundStimulus: React.FC<BackgroundStimulusProps> = ({
    enabled,
    redOpacity,
    blueOpacity,
    flashFrequency,
}) => {
    const [isRed, setIsRed] = useState(true);

    useEffect(() => {
        if (!enabled) return;

        // 根据频率计算切换间隔（毫秒）
        const interval = (1000 / flashFrequency) / 2; // 除以2因为一个周期包含红和蓝

        const timer = setInterval(() => {
            setIsRed((prev) => !prev);
        }, interval);

        return () => clearInterval(timer);
    }, [enabled, flashFrequency]);

    if (!enabled) return null;

    return (
        <>
            {/* 红色背景层 */}
            <div
                className="fixed inset-0 z-0 pointer-events-none transition-opacity duration-300"
                style={{
                    backgroundColor: `rgba(255, 0, 0, ${isRed ? redOpacity : 0})`,
                }}
            />

            {/* 蓝色背景层 */}
            <div
                className="fixed inset-0 z-0 pointer-events-none transition-opacity duration-300"
                style={{
                    backgroundColor: `rgba(0, 0, 255, ${!isRed ? blueOpacity : 0})`,
                }}
            />
        </>
    );
};

export default BackgroundStimulus;
