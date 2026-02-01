import React from 'react';
import { AbsoluteFill, useCurrentFrame, useVideoConfig, spring, interpolate } from 'remotion';

export const FlowStateIntro: React.FC = () => {
    const frame = useCurrentFrame();
    const { fps } = useVideoConfig();

    // Animation config
    const springConfig = {
        damping: 12,
        mass: 0.5,
        stiffness: 120,
    };

    const words = ['ENTER', 'FLOW', 'STATE'];

    return (
        <AbsoluteFill className="bg-[#FBF9F1] flex items-center justify-center">
            <div className="flex flex-col items-center justify-center gap-4">
                {words.map((word, i) => {
                    const delay = i * 15;
                    const progress = spring({
                        frame: frame - delay,
                        fps,
                        config: springConfig,
                    });

                    const translateY = interpolate(progress, [0, 1], [20, 0]);
                    const opacity = interpolate(progress, [0, 1], [0, 1]);

                    return (
                        <h1
                            key={word}
                            className="text-8xl font-bold tracking-tighter text-[#0D0D0D] font-sans"
                            style={{
                                opacity,
                                transform: `translateY(${translateY}px)`,
                            }}
                        >
                            {word}
                        </h1>
                    );
                })}
            </div>

            {/* Stylized Logo Reveal */}
            {(() => {
                const logoDelay = 60;
                const progress = spring({
                    frame: frame - logoDelay,
                    fps,
                    config: springConfig,
                });

                const scale = interpolate(progress, [0, 1], [0, 1]);
                const opacity = interpolate(progress, [0, 1], [0, 1]);

                return (
                    <div
                        className="absolute bottom-12"
                        style={{
                            opacity,
                            transform: `scale(${scale})`
                        }}
                    >
                        <svg width="60" height="60" viewBox="0 0 100 100" fill="none" stroke="#0D0D0D" strokeWidth="8">
                            <path d="M20 20 L50 80 L80 20 M50 80 L50 20" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                    </div>
                );
            })()}
        </AbsoluteFill>
    );
};
