import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';

const NAVY = '#000080';

export const KeyVisual: React.FC<{
    delay: number;
}> = ({ delay }) => {
    const frame = useCurrentFrame();
    const { fps } = useVideoConfig();

    // Calculate local frame time relative to the start of this animation
    const localFrame = frame - delay;

    // Determine opacity/visibility - appear shortly before press
    const opacity = interpolate(localFrame, [-20, 0], [0, 1], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
    });

    // Squash and Stretch Logic
    // When pressProgress goes 0 -> 1, we want it to look like it's being hit
    // However, spring goes 0->1 and stays. We want a transient impact.
    // Let's manually orchestrate the "hit" phase.
    // Frame 0-5: Press down. Frame 5+: Release/Spring back.

    // Alternative: Use the spring to drive the "recovery" from a pressed state.
    // But let's keep it simple. We'll use interpolation for the press down, and spring for the release.

    const pressDuration = 5;
    const isPressing = localFrame >= 0 && localFrame < pressDuration;

    // Scale Logic
    let scaleX = 1;
    let scaleY = 1;
    let translateY = 0;

    if (localFrame < 0) {
        // Anticipation (slight rise)
        translateY = interpolate(localFrame, [-10, 0], [0, -5], { extrapolateLeft: 'clamp' });
    } else if (isPressing) {
        // Squash (Press Down)
        const t = interpolate(localFrame, [0, pressDuration], [0, 1], { extrapolateRight: 'clamp' });
        scaleX = interpolate(t, [0, 1], [1, 1.1]); // Get wider
        scaleY = interpolate(t, [0, 1], [1, 0.8]); // Get flatter
        translateY = interpolate(t, [0, 1], [-5, 5]); // Move down
    } else {
        // Recovery (Spring Back)
        const recoveryFrame = localFrame - pressDuration;
        const bounce = spring({
            frame: recoveryFrame,
            fps,
            config: {
                damping: 10,
                stiffness: 150,
            }
        });
        // Interpolate 'bounce' (0 to 1) to return from squashed state to normal
        scaleX = interpolate(bounce, [0, 1], [1.1, 1]);
        scaleY = interpolate(bounce, [0, 1], [0.8, 1]);
        translateY = interpolate(bounce, [0, 1], [5, 0]);
    }

    // Ripple Effect Logic
    const rippleScale = interpolate(localFrame, [0, 40], [0.8, 2.5], {
        extrapolateRight: 'clamp',
        extrapolateLeft: 'clamp',
    });
    const rippleOpacity = interpolate(localFrame, [0, 10, 30], [0, 0.5, 0], {
        extrapolateRight: 'clamp',
        extrapolateLeft: 'clamp',
    });

    return (
        <div className="flex flex-col items-center justify-center w-full h-full relative">
            {/* Ripple behind keys */}
            <div
                style={{
                    position: 'absolute',
                    width: 300,
                    height: 150,
                    borderRadius: 20,
                    border: `4px solid ${NAVY}`,
                    opacity: rippleOpacity,
                    transform: `scale(${rippleScale})`,
                    top: '50%',
                    left: '50%',
                    translate: '-50% -50%',
                }}
            />

            <div
                className="flex gap-4"
                style={{
                    opacity,
                    transform: `translateY(${translateY}px)`
                }}
            >
                {/* CTRL Key */}
                <KeyBox label="Ctrl" scaleX={scaleX} scaleY={scaleY} />
                {/* Plus Sign */}
                <div className="flex items-center justify-center text-4xl font-mono font-bold" style={{ color: NAVY }}>+</div>
                {/* Q Key */}
                <KeyBox label="Q" scaleX={scaleX} scaleY={scaleY} />
            </div>
        </div>
    );
};

const KeyBox: React.FC<{
    label: string;
    scaleX: number;
    scaleY: number;
}> = ({ label, scaleX, scaleY }) => {
    return (
        <div
            style={{
                transform: `scale(${scaleX}, ${scaleY})`,
                transformOrigin: 'bottom center', // Squash from bottom
            }}
            className="w-24 h-24 border-4 border-[#000080] rounded-xl flex items-center justify-center bg-[#F5F5DC] shadow-[4px_4px_0px_0px_#000080]"
        >
            <span className="text-3xl font-mono font-bold text-[#000080]">{label}</span>
        </div>
    );
};
