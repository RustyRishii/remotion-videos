import React from 'react';
import { AbsoluteFill, useCurrentFrame, useVideoConfig, interpolate, spring, Easing } from 'remotion';
import { Briefcase, Coffee, Twitter } from 'lucide-react';
import { COLORS } from '../index';

// Style card data
const STYLES = [
    {
        id: 'professional',
        label: 'Professional',
        icon: Briefcase,
        text: `Dear Mr. Johnson,

I am writing to follow up on our conversation from last week regarding the Q4 budget proposal. I believe it would be beneficial to schedule a meeting at your earliest convenience to discuss the key points in detail.

Please let me know your availability.

Best regards,
John Smith`,
    },
    {
        id: 'casual',
        label: 'Casual',
        icon: Coffee,
        text: `Hey Mike!

Just wanted to touch base about our chat last week. Thinking we should grab some time to go over that budget stuff for Q4. Let me know when works for you!

Cheers,
John`,
    },
    {
        id: 'twitter',
        label: 'Twitter-Friendly',
        icon: Twitter,
        text: `Following up on our Q4 budget chat 💼

Key takeaways:
• Need to align on timeline
• Budget review pending
• Let's sync this week?

DM me your availability! 📅`,
    },
];

// Style Card Component
const StyleCard: React.FC<{
    style: typeof STYLES[0];
    index: number;
    frame: number;
    fps: number;
    isActive: boolean;
}> = ({ style, index, frame, fps, isActive }) => {
    // Staggered appearance (straight ahead animation principle)
    const appearDelay = index * 40;
    const appearProgress = spring({
        frame: frame - appearDelay,
        fps,
        config: { damping: 15, stiffness: 100 },
    });

    // Text morph animation
    const textMorphDelay = 180 + index * 60;
    const textOpacity = interpolate(frame, [textMorphDelay, textMorphDelay + 30], [0, 1], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
    });

    // Highlight active card
    const activeScale = isActive
        ? interpolate(frame % 120, [0, 60, 120], [1, 1.02, 1])
        : 1;

    const Icon = style.icon;

    return (
        <div
            className="flex-1 flex flex-col rounded-2xl overflow-hidden"
            style={{
                opacity: appearProgress,
                transform: `translateY(${interpolate(appearProgress, [0, 1], [50, 0])}px) scale(${activeScale})`,
                backgroundColor: COLORS.white,
                border: isActive ? `3px solid ${COLORS.navy}` : `1px solid ${COLORS.beigeDark}`,
                boxShadow: isActive
                    ? `0 20px 40px rgba(0,31,63,0.2)`
                    : `0 10px 30px rgba(0,31,63,0.1)`,
            }}
        >
            {/* Card Header */}
            <div
                className="p-5 flex items-center gap-4"
                style={{
                    backgroundColor: isActive ? COLORS.navy : COLORS.beigeDark,
                }}
            >
                <div
                    className="w-12 h-12 rounded-xl flex items-center justify-center"
                    style={{
                        backgroundColor: isActive ? COLORS.beige : COLORS.white,
                    }}
                >
                    <Icon
                        size={24}
                        color={COLORS.navy}
                        strokeWidth={2}
                    />
                </div>
                <span
                    className="text-xl font-bold"
                    style={{
                        color: isActive ? COLORS.beige : COLORS.navy,
                        fontFamily: 'Inter, sans-serif',
                    }}
                >
                    {style.label}
                </span>
            </div>

            {/* Card Body - Text Content */}
            <div
                className="flex-1 p-6"
                style={{
                    opacity: textOpacity,
                }}
            >
                <p
                    className="text-sm leading-relaxed whitespace-pre-wrap"
                    style={{
                        color: COLORS.navy,
                        fontFamily: style.id === 'twitter' ? 'system-ui, sans-serif' : 'Georgia, serif',
                    }}
                >
                    {style.text}
                </p>
            </div>
        </div>
    );
};

export const Scene4StyleOptions: React.FC = () => {
    const frame = useCurrentFrame();
    const { fps } = useVideoConfig();

    // Header animation
    const headerOpacity = spring({
        frame,
        fps,
        config: { damping: 20, stiffness: 100 },
    });

    // Divider lines animation
    const dividerHeight = interpolate(frame, [120, 180], [0, 100], {
        extrapolateRight: 'clamp',
        easing: Easing.out(Easing.cubic),
    });

    // Active card cycles through
    const cycleTime = 200;
    const activeIndex = Math.floor((frame / cycleTime) % 3);

    return (
        <AbsoluteFill style={{ backgroundColor: COLORS.beige }}>
            <div className="w-full h-full flex flex-col p-16">
                {/* Header */}
                <div
                    className="text-center mb-12"
                    style={{ opacity: headerOpacity }}
                >
                    <h2
                        className="text-5xl font-bold mb-4"
                        style={{
                            color: COLORS.navy,
                            fontFamily: 'Inter, sans-serif',
                        }}
                    >
                        Choose Your Style
                    </h2>
                    <p
                        className="text-xl opacity-70"
                        style={{ color: COLORS.navy }}
                    >
                        Same message, different tones - powered by AI
                    </p>
                </div>

                {/* Style Cards Container */}
                <div className="flex-1 flex gap-8 relative">
                    {/* Navy Blue Dividing Lines */}
                    <div
                        className="absolute top-0 bottom-0 left-1/3 w-[2px]"
                        style={{
                            backgroundColor: COLORS.navy,
                            height: `${dividerHeight}%`,
                            opacity: 0.3,
                        }}
                    />
                    <div
                        className="absolute top-0 bottom-0 left-2/3 w-[2px]"
                        style={{
                            backgroundColor: COLORS.navy,
                            height: `${dividerHeight}%`,
                            opacity: 0.3,
                        }}
                    />

                    {/* Cards */}
                    {STYLES.map((style, index) => (
                        <StyleCard
                            key={style.id}
                            style={style}
                            index={index}
                            frame={frame}
                            fps={fps}
                            isActive={index === activeIndex}
                        />
                    ))}
                </div>

                {/* Style Selector Indicator */}
                <div className="mt-8 flex justify-center">
                    <div
                        className="flex gap-4 p-2 rounded-full"
                        style={{ backgroundColor: `${COLORS.navy}10` }}
                    >
                        {STYLES.map((style, index) => {
                            const isActive = index === activeIndex;

                            return (
                                <div
                                    key={style.id}
                                    className="w-4 h-4 rounded-full"
                                    style={{
                                        backgroundColor: isActive ? COLORS.navy : COLORS.beigeDark,
                                        transform: `scale(${isActive ? 1.3 : 1})`,
                                    }}
                                />
                            );
                        })}
                    </div>
                </div>
            </div>
        </AbsoluteFill>
    );
};
