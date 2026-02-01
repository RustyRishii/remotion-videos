import React from 'react';
import { AbsoluteFill, useCurrentFrame, useVideoConfig, interpolate, spring, Easing } from 'remotion';
import { COLORS } from '../index';

// Word transformation data
const TRANSFORMATIONS = [
    { before: "writting", after: "writing", delay: 0 },
    { before: "converstion", after: "conversation", delay: 15 },
    { before: "beleive", after: "believe", delay: 30 },
    { before: "schedual", after: "schedule", delay: 45 },
    { before: "discus", after: "discuss", delay: 60 },
    { before: "propsal", after: "proposal", delay: 75 },
    { before: "Plese", after: "Please", delay: 90 },
    { before: "availibility", after: "availability", delay: 105 },
    { before: "you", after: "your", delay: 120 },
    { before: "convience", after: "convenience", delay: 135 },
    { before: "foward", after: "forward", delay: 150 },
    { before: "form", after: "from", delay: 165 },
];

// Animated word component with arc motion
const TransformingWord: React.FC<{
    before: string;
    after: string;
    frame: number;
    startFrame: number;
    fps: number;
}> = ({ before, after, frame, startFrame, fps }) => {
    const localFrame = frame - startFrame;

    if (localFrame < 0) {
        return <span style={{ color: '#CC3333' }}>{before}</span>;
    }

    // Arc motion for transformation (arcs principle)
    const progress = spring({
        frame: localFrame,
        fps,
        config: { damping: 15, stiffness: 120 },
    });

    // Create arc path - move up and to the side, then settle
    const arcY = interpolate(progress, [0, 0.5, 1], [0, -30, 0], {
        easing: Easing.bezier(0.4, 0, 0.2, 1),
    });

    const arcX = interpolate(progress, [0, 0.5, 1], [0, 15, 0], {
        easing: Easing.bezier(0.4, 0, 0.2, 1),
    });

    // Scale bounce
    const scale = interpolate(progress, [0, 0.3, 0.6, 1], [1, 1.2, 0.95, 1]);

    // Crossfade between words
    const beforeOpacity = interpolate(progress, [0, 0.4], [1, 0], { extrapolateRight: 'clamp' });
    const afterOpacity = interpolate(progress, [0.3, 0.7], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

    // Color transition
    const colorProgress = interpolate(progress, [0, 1], [0, 1]);

    return (
        <span
            className="relative inline-block"
            style={{
                transform: `translate(${arcX}px, ${arcY}px) scale(${scale})`,
            }}
        >
            {/* Before text (fading out) */}
            <span
                style={{
                    position: 'absolute',
                    left: 0,
                    opacity: beforeOpacity,
                    color: '#CC3333',
                    whiteSpace: 'nowrap',
                }}
            >
                {before}
            </span>
            {/* After text (fading in) */}
            <span
                style={{
                    opacity: afterOpacity,
                    color: interpolate(colorProgress, [0, 1], [0, 1]) > 0.5 ? COLORS.navy : '#CC3333',
                    whiteSpace: 'nowrap',
                }}
            >
                {after}
            </span>
        </span>
    );
};

// Gradient wave component (secondary action)
const GradientWave: React.FC<{ frame: number }> = ({ frame }) => {
    const waveProgress = interpolate(frame, [60, 300], [0, 1], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
        easing: Easing.inOut(Easing.cubic),
    });

    const waveOpacity = interpolate(frame, [60, 120, 240, 300], [0, 0.3, 0.3, 0], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
    });

    return (
        <div
            style={{
                position: 'absolute',
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                background: `linear-gradient(90deg, 
                    transparent ${waveProgress * 100 - 20}%, 
                    ${COLORS.navy}40 ${waveProgress * 100}%, 
                    transparent ${waveProgress * 100 + 20}%
                )`,
                opacity: waveOpacity,
                pointerEvents: 'none',
            }}
        />
    );
};

export const Scene3Transformation: React.FC = () => {
    const frame = useCurrentFrame();
    const { fps } = useVideoConfig();

    // Text container animation
    const containerScale = interpolate(frame, [0, 30], [0.95, 1], {
        extrapolateRight: 'clamp',
        easing: Easing.out(Easing.cubic),
    });

    // Corrected text for final display
    const fullTextAfter = `Dear Mr. Johnson,

I am writing to follow up on our conversation from last week.
I believe we should schedule a meeting to discuss the proposal.
Please let me know your availability at your earliest convenience.

Looking forward to hearing from you.

Best Regards,
John Smith`;

    // Determine which text to show based on completion
    const allComplete = frame > 350;

    return (
        <AbsoluteFill style={{ backgroundColor: COLORS.beige }}>
            {/* Gradient Wave (secondary action) */}
            <GradientWave frame={frame} />

            <div
                className="w-full h-full flex items-center justify-center"
                style={{ transform: `scale(${containerScale})` }}
            >
                {/* Paper/Document Container */}
                <div
                    className="w-[1000px] p-12 rounded-2xl"
                    style={{
                        backgroundColor: COLORS.white,
                        boxShadow: '0 20px 60px rgba(0,31,63,0.15)',
                        border: `1px solid ${COLORS.beigeDark}`,
                    }}
                >
                    {/* Header */}
                    <div
                        className="flex items-center gap-4 mb-8 pb-6"
                        style={{ borderBottom: `2px solid ${COLORS.beigeDark}` }}
                    >
                        <div
                            className="w-12 h-12 rounded-full flex items-center justify-center"
                            style={{ backgroundColor: COLORS.navy }}
                        >
                            <span style={{ color: COLORS.beige, fontSize: 24 }}>✨</span>
                        </div>
                        <div>
                            <h3
                                className="text-xl font-semibold"
                                style={{ color: COLORS.navy, fontFamily: 'Inter, sans-serif' }}
                            >
                                AI Grammar Fix in Progress
                            </h3>
                            {/* <p
                                className="text-sm opacity-60"
                                style={{ color: COLORS.navy }}
                            >
                                {TRANSFORMATIONS.filter(t => frame > t.delay + 60).length} of {TRANSFORMATIONS.length} corrections applied
                            </p> */}
                        </div>
                    </div>

                    {/* Transforming Text Display */}
                    <div
                        className="text-xl leading-loose"
                        style={{
                            color: COLORS.navy,
                            fontFamily: 'Georgia, serif',
                            whiteSpace: 'pre-wrap',
                        }}
                    >
                        {allComplete ? (
                            // Show final clean version
                            <span>{fullTextAfter}</span>
                        ) : (
                            // Show with animations
                            <>
                                Dear Mr. Johnson,{'\n\n'}
                                I am <TransformingWord before="writting" after="writing" frame={frame} startFrame={60} fps={fps} /> to follow up on our <TransformingWord before="converstion" after="conversation" frame={frame} startFrame={75} fps={fps} /> from last week.{'\n'}
                                I <TransformingWord before="beleive" after="believe" frame={frame} startFrame={90} fps={fps} /> we should <TransformingWord before="schedual" after="schedule" frame={frame} startFrame={105} fps={fps} /> a meeting to <TransformingWord before="discus" after="discuss" frame={frame} startFrame={120} fps={fps} /> the <TransformingWord before="propsal" after="proposal" frame={frame} startFrame={135} fps={fps} />.{'\n'}
                                <TransformingWord before="Plese" after="Please" frame={frame} startFrame={150} fps={fps} /> let me know <TransformingWord before="you" after="your" frame={frame} startFrame={165} fps={fps} /> <TransformingWord before="availibility" after="availability" frame={frame} startFrame={180} fps={fps} /> at <TransformingWord before="you" after="your" frame={frame} startFrame={195} fps={fps} /> earliest <TransformingWord before="convience" after="convenience" frame={frame} startFrame={210} fps={fps} />.{'\n\n'}
                                Looking <TransformingWord before="foward" after="forward" frame={frame} startFrame={225} fps={fps} /> to hearing <TransformingWord before="form" after="from" frame={frame} startFrame={240} fps={fps} /> you.{'\n\n'}
                                Best Regards,{'\n'}
                                John Smith
                            </>
                        )}
                    </div>

                    {/* Completion indicator */}
                    {allComplete && (
                        <div
                            className="mt-8 pt-6 flex items-center justify-center gap-3"
                            style={{ borderTop: `2px solid ${COLORS.beigeDark}` }}
                        >
                            <div
                                className="w-8 h-8 rounded-full flex items-center justify-center"
                                style={{
                                    backgroundColor: '#22C55E',
                                    transform: `scale(${spring({ frame: frame - 350, fps, config: { damping: 8 } })})`,
                                }}
                            >
                                <span style={{ color: 'white', fontSize: 18 }}>✓</span>
                            </div>
                            <span
                                className="text-lg font-medium"
                                style={{
                                    color: '#22C55E',
                                    opacity: interpolate(frame, [350, 380], [0, 1], { extrapolateRight: 'clamp' }),
                                }}
                            >
                                All corrections applied!
                            </span>
                        </div>
                    )}
                </div>
            </div>
        </AbsoluteFill>
    );
};
