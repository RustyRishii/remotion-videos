import React, { useMemo } from 'react';
import { AbsoluteFill, useCurrentFrame, useVideoConfig, interpolate, Easing } from 'remotion';

export const ThreeDCollage: React.FC = () => {
    const frame = useCurrentFrame();
    const { fps, width, height } = useVideoConfig();

    // Cards configuration
    const cards = useMemo(() => [
        { id: 1, x: -300, y: -200, z: -1000, color: 'bg-rose-400' },
        { id: 2, x: 300, y: 150, z: -2000, color: 'bg-blue-400' },
        { id: 3, x: -200, y: 300, z: -3000, color: 'bg-yellow-400' },
        { id: 4, x: 400, y: -300, z: -4000, color: 'bg-emerald-400' },
        { id: 5, x: 0, y: 0, z: -5000, color: 'bg-violet-400' },
    ], []);

    // Camera movement
    const cameraZ = interpolate(frame, [0, 120], [0, 5500], {
        extrapolateRight: 'clamp',
        easing: Easing.inOut(Easing.quad)
    });

    const endingOpacity = interpolate(frame, [90, 120], [0, 1]);

    return (
        <AbsoluteFill className="bg-[#0D0D0D] perspective-[1000px] overflow-hidden">
            {/* 3D Scene Container */}
            <div
                className="w-full h-full preserve-3d relative"
                style={{
                    transformStyle: 'preserve-3d',
                    transform: `translateZ(${cameraZ}px)`
                }}
            >
                {cards.map((card) => (
                    <div
                        key={card.id}
                        className={`absolute w-64 h-80 rounded-xl shadow-2xl ${card.color} flex items-center justify-center opacity-90`}
                        style={{
                            left: '50%',
                            top: '50%',
                            transform: `translate(-50%, -50%) translate3d(${card.x}px, ${card.y}px, ${card.z}px)`,
                        }}
                    >
                        <span className="text-white font-bold text-xl opacity-50 font-sans">CARD {card.id}</span>
                    </div>
                ))}
            </div>

            {/* Ending Overlay */}
            <AbsoluteFill
                className="flex items-center justify-center bg-[#0D0D0D]"
                style={{ opacity: endingOpacity }}
            >
                <div className="text-center">
                    <svg width="80" height="80" viewBox="0 0 100 100" fill="none" stroke="white" strokeWidth="6" className="mx-auto mb-6">
                        <path d="M20 20 L50 80 L80 20 M50 80 L50 20" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                    <h1 className="text-5xl font-bold text-white tracking-tighter font-sans">
                        Find your flow.
                    </h1>
                </div>
            </AbsoluteFill>
        </AbsoluteFill>
    );
};
