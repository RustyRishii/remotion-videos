import React from 'react';
import { AbsoluteFill, useCurrentFrame, useVideoConfig, interpolate, spring, Easing } from 'remotion';
import { COLORS } from '../index';

// Individual Key Component with Squash and Stretch
const KeyCap: React.FC<{
    label: string;
    size?: 'normal' | 'wide';
    frame: number;
    pressFrame: number;
    fps: number;
}> = ({ label, size = 'normal', frame, pressFrame, fps }) => {
    const localFrame = frame - pressFrame;

    // Pre-press anticipation (slight rise)
    const anticipation = interpolate(localFrame, [-30, -10], [0, -8], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
        easing: Easing.out(Easing.cubic),
    });

    // Press down with squash
    const pressDown = interpolate(localFrame, [0, 8], [0, 1], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
        easing: Easing.in(Easing.cubic),
    });

    // Spring back up
    const springBack = spring({
        frame: localFrame - 8,
        fps,
        config: { damping: 8, stiffness: 200, mass: 0.5 },
    });

    // Calculate squash and stretch
    const isPressed = localFrame >= 0 && localFrame < 8;
    const isReleasing = localFrame >= 8;

    let scaleX = 1;
    let scaleY = 1;
    let translateY = anticipation;

    if (isPressed) {
        scaleX = interpolate(pressDown, [0, 1], [1, 1.15]); // Wider
        scaleY = interpolate(pressDown, [0, 1], [1, 0.7]);  // Shorter (squash)
        translateY = interpolate(pressDown, [0, 1], [-8, 15]); // Move down
    } else if (isReleasing) {
        scaleX = interpolate(springBack, [0, 1], [1.15, 1]);
        scaleY = interpolate(springBack, [0, 1], [0.7, 1]);
        translateY = interpolate(springBack, [0, 1], [15, 0]);
    }

    const width = size === 'wide' ? 140 : 90;

    return (
        <div
            style={{
                width,
                height: 90,
                backgroundColor: COLORS.beige,
                border: `4px solid ${COLORS.navy}`,
                borderRadius: 12,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                transform: `translateY(${translateY}px) scale(${scaleX}, ${scaleY})`,
                transformOrigin: 'bottom center',
                boxShadow: isPressed
                    ? `0 2px 0 ${COLORS.navy}`
                    : `0 6px 0 ${COLORS.navy}, 0 8px 20px rgba(0,31,63,0.3)`,
                transition: 'box-shadow 0.05s ease',
            }}
        >
            <span
                style={{
                    fontSize: size === 'wide' ? 24 : 32,
                    fontWeight: 700,
                    color: COLORS.navy,
                    fontFamily: 'Inter, sans-serif',
                }}
            >
                {label}
            </span>
        </div>
    );
};

// Ripple Effect Component
const RippleEffect: React.FC<{ frame: number; startFrame: number }> = ({ frame, startFrame }) => {
    const localFrame = frame - startFrame;

    if (localFrame < 0) return null;

    const ripples = [0, 10, 20]; // Staggered ripples

    return (
        <>
            {ripples.map((delay, index) => {
                const rippleFrame = localFrame - delay;
                if (rippleFrame < 0) return null;

                const scale = interpolate(rippleFrame, [0, 60], [0.5, 3], {
                    extrapolateRight: 'clamp',
                    easing: Easing.out(Easing.cubic),
                });

                const opacity = interpolate(rippleFrame, [0, 20, 60], [0, 0.6, 0], {
                    extrapolateRight: 'clamp',
                });

                return (
                    <div
                        key={index}
                        style={{
                            position: 'absolute',
                            width: 200,
                            height: 200,
                            borderRadius: '50%',
                            border: `3px solid ${COLORS.navy}`,
                            transform: `scale(${scale})`,
                            opacity,
                            pointerEvents: 'none',
                        }}
                    />
                );
            })}
        </>
    );
};

export const Scene2Trigger: React.FC = () => {
    const frame = useCurrentFrame();
    const { fps } = useVideoConfig();

    // Hands entering from bottom (staging principle)
    const handsY = interpolate(frame, [0, 60], [300, 0], {
        extrapolateRight: 'clamp',
        easing: Easing.out(Easing.cubic),
    });

    const handsOpacity = interpolate(frame, [0, 30], [0, 1], {
        extrapolateRight: 'clamp',
    });

    // Keyboard shortcut overlay
    const overlayOpacity = interpolate(frame, [120, 150], [0, 1], {
        extrapolateRight: 'clamp',
    });

    // Glow effect around keys
    const glowIntensity = interpolate(frame, [200, 240, 300, 360], [0, 1, 1, 0.5], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
    });

    // Press timing
    const pressFrame = 200;

    // Slow motion effect on keys (staging - hold on key press)
    const slowMoScale = interpolate(frame, [180, 200, 280, 320], [1, 1.2, 1.2, 1], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
        easing: Easing.inOut(Easing.cubic),
    });

    return (
        <AbsoluteFill style={{ backgroundColor: COLORS.beige }}>
            {/* Centered content */}
            <div className="w-full h-full flex flex-col items-center justify-center">

                {/* Keyboard Keys Container */}
                <div
                    className="relative flex items-center justify-center gap-6"
                    style={{
                        transform: `translateY(${handsY}px) scale(${slowMoScale})`,
                        opacity: handsOpacity,
                    }}
                >
                    {/* Glow behind keys */}
                    <div
                        style={{
                            position: 'absolute',
                            width: 350,
                            height: 150,
                            borderRadius: 30,
                            background: `radial-gradient(ellipse, ${COLORS.beige}FF 0%, ${COLORS.beige}00 70%)`,
                            boxShadow: `0 0 ${60 * glowIntensity}px ${30 * glowIntensity}px ${COLORS.beige}`,
                            opacity: glowIntensity,
                            zIndex: -1,
                        }}
                    />

                    {/* Ripple Effect */}
                    <div className="absolute flex items-center justify-center" style={{ zIndex: -2 }}>
                        <RippleEffect frame={frame} startFrame={pressFrame + 8} />
                    </div>

                    {/* Keys */}
                    <KeyCap label="Ctrl" size="wide" frame={frame} pressFrame={pressFrame} fps={fps} />

                    <span
                        style={{
                            fontSize: 48,
                            fontWeight: 300,
                            color: COLORS.navy,
                            opacity: 0.6,
                        }}
                    >
                        +
                    </span>

                    <KeyCap label="Q" frame={frame} pressFrame={pressFrame} fps={fps} />
                </div>

                {/* Keyboard Shortcut Overlay */}
                <div
                    className="mt-16 px-10 py-5 rounded-2xl"
                    style={{
                        opacity: overlayOpacity,
                        backgroundColor: `${COLORS.navy}`,
                        boxShadow: `0 0 40px ${COLORS.beige}40`,
                    }}
                >
                    <span
                        style={{
                            fontSize: 28,
                            fontWeight: 600,
                            color: COLORS.beige,
                            fontFamily: 'Inter, sans-serif',
                            letterSpacing: '0.05em',
                        }}
                    >
                        Press <span style={{ fontFamily: 'monospace', fontWeight: 700 }}>Ctrl + Q</span> to fix grammar
                    </span>
                </div>

                {/* "Magic happening" indicator after press */}
                {frame > pressFrame + 60 && (
                    <div
                        className="mt-8"
                        style={{
                            opacity: interpolate(frame, [pressFrame + 60, pressFrame + 90], [0, 1], { extrapolateRight: 'clamp' }),
                        }}
                    >
                        <div
                            className="flex items-center gap-3 px-6 py-3 rounded-full"
                            style={{ backgroundColor: `${COLORS.navy}20` }}
                        >
                            {/* Loading dots animation */}
                            {[0, 1, 2].map((i) => (
                                <div
                                    key={i}
                                    style={{
                                        width: 12,
                                        height: 12,
                                        borderRadius: '50%',
                                        backgroundColor: COLORS.navy,
                                        opacity: interpolate(
                                            (frame - pressFrame - 60 + i * 10) % 60,
                                            [0, 20, 40, 60],
                                            [0.3, 1, 1, 0.3]
                                        ),
                                    }}
                                />
                            ))}
                        </div>
                    </div>
                )}
            </div>
        </AbsoluteFill>
    );
};
