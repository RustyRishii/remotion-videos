import React from 'react';
import { AbsoluteFill, useCurrentFrame, useVideoConfig, spring, interpolate } from 'remotion';

export const ColorGrid: React.FC = () => {
    const frame = useCurrentFrame();
    const { fps } = useVideoConfig();

    const springConfig = {
        damping: 12,
        mass: 0.5,
        stiffness: 120,
    };

    const colors = [
        'bg-gradient-to-br from-orange-400 to-red-500',   // Sunset
        'bg-gradient-to-br from-blue-500 to-indigo-600',  // Indigo
        'bg-gradient-to-br from-lime-400 to-green-500',   // Lime
        'bg-gradient-to-br from-pink-400 to-rose-500',    // Rose
        'bg-gradient-to-br from-purple-400 to-violet-500',// Violet
        'bg-gradient-to-br from-cyan-400 to-teal-500',    // Teal
    ];

    return (
        <AbsoluteFill className="bg-[#FBF9F1]">
            <div className="grid grid-cols-3 grid-rows-2 h-full w-full">
                {colors.map((colorClass, i) => {
                    const delay = i * 5; // Rapid ripple
                    const progress = spring({
                        frame: frame - delay,
                        fps,
                        config: springConfig,
                    });

                    const scale = interpolate(progress, [0, 1], [0, 1]);

                    return (
                        <div key={i} className="flex items-center justify-center overflow-hidden">
                            <div
                                className={`w-full h-full ${colorClass}`}
                                style={{ transform: `scale(${scale})` }}
                            />
                        </div>
                    );
                })}
            </div>

            {/* Text Overlay */}
            <AbsoluteFill className="flex items-center justify-center">
                {(() => {
                    const textDelay = 40;
                    const progress = spring({
                        frame: frame - textDelay,
                        fps,
                        config: springConfig
                    });
                    const opacity = interpolate(progress, [0, 1], [0, 1]);
                    const translateY = interpolate(progress, [0, 1], [20, 0]);

                    return (
                        <h2
                            className="text-7xl font-bold text-white tracking-tighter mix-blend-overlay font-sans"
                            style={{
                                opacity,
                                transform: `translateY(${translateY}px)`
                            }}
                        >
                            Limitless Brilliance
                        </h2>
                    );
                })()}
            </AbsoluteFill>
        </AbsoluteFill>
    );
};
