import React, { useMemo } from 'react';
import { AbsoluteFill, useCurrentFrame, useVideoConfig, spring, interpolate } from 'remotion';

export const DarkModeSwitch: React.FC = () => {
    const frame = useCurrentFrame();
    const { fps, width, height } = useVideoConfig();

    const nodes = useMemo(() => [
        { id: 1, x: width * 0.3, y: height * 0.4 },
        { id: 2, x: width * 0.7, y: height * 0.3 },
        { id: 3, x: width * 0.5, y: height * 0.7 },
    ], [width, height]);

    // Connect lines nicely
    const lines = [
        { from: 0, to: 1 },
        { from: 1, to: 2 },
        { from: 2, to: 0 },
    ];

    return (
        <AbsoluteFill className="bg-[#0D0D0D]">
            <svg className="absolute inset-0 w-full h-full text-white">
                {/* Draw Lines */}
                {lines.map((line, i) => {
                    const nodeA = nodes[line.from];
                    const nodeB = nodes[line.to];

                    // Animate positions
                    const driftA_X = Math.sin((frame + i * 10) * 0.05) * 30;
                    const driftA_Y = Math.cos((frame + i * 10) * 0.05) * 30;
                    const driftB_X = Math.sin((frame + (i + 1) * 10) * 0.05) * 30;
                    const driftB_Y = Math.cos((frame + (i + 1) * 10) * 0.05) * 30;

                    return (
                        <line
                            key={i}
                            x1={nodeA.x + driftA_X}
                            y1={nodeA.y + driftA_Y}
                            x2={nodeB.x + driftB_X}
                            y2={nodeB.y + driftB_Y}
                            stroke="white"
                            strokeWidth="2"
                            strokeOpacity="0.5"
                        />
                    );
                })}

                {/* Draw Nodes */}
                {nodes.map((node, i) => {
                    const driftX = Math.sin((frame + i * 10) * 0.05) * 30;
                    const driftY = Math.cos((frame + i * 10) * 0.05) * 30;

                    return (
                        <circle
                            key={i}
                            cx={node.x + driftX}
                            cy={node.y + driftY}
                            r="8"
                            fill="white"
                        />
                    );
                })}
            </svg>

            {/* Floating Chat Bubble */}
            {(() => {
                const springConfig = { damping: 12, mass: 0.5, stiffness: 120 };
                const progress = spring({
                    frame: frame - 20,
                    fps,
                    config: springConfig
                });
                const scale = interpolate(progress, [0, 1], [0, 1]);
                const yFloat = Math.sin(frame * 0.1) * 10;

                return (
                    <div
                        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2"
                        style={{
                            transform: `translateX(-50%) translateY(calc(-50% + ${yFloat}px)) scale(${scale})`
                        }}
                    >
                        <div className="bg-white px-8 py-4 rounded-full shadow-2xl">
                            <p className="text-[#0D0D0D] font-bold text-2xl font-sans tracking-tight">
                                Hi, Let's Surf 🏄‍♂️
                            </p>
                        </div>
                    </div>
                )

            })()}
        </AbsoluteFill>
    );
};
