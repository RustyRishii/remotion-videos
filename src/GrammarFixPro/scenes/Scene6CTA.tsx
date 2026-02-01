import React from 'react';
import { AbsoluteFill, useCurrentFrame, useVideoConfig, interpolate, spring, Easing } from 'remotion';
import { Chrome, Mail, FileText, MessageSquare } from 'lucide-react';
import { COLORS } from '../index';

// Scenario data for quick montage
const SCENARIOS = [
    { id: 'email', icon: Mail, label: 'Email Client', duration: 120 },
    { id: 'social', icon: MessageSquare, label: 'Social Media', duration: 120 },
    { id: 'document', icon: FileText, label: 'Document Editor', duration: 120 },
];

// CTA Button with follow-through bounce
const CTAButton: React.FC<{ frame: number; fps: number; delay: number }> = ({ frame, fps, delay }) => {
    const localFrame = frame - delay;

    // Spring with overshoot for bounce effect
    const bounceProgress = spring({
        frame: localFrame,
        fps,
        config: { damping: 8, stiffness: 150, mass: 0.8 },
    });

    const scale = interpolate(bounceProgress, [0, 1], [0.5, 1]);
    const y = interpolate(bounceProgress, [0, 1], [50, 0]);

    // Subtle pulse after settling
    const pulse = localFrame > 60
        ? 1 + Math.sin((localFrame - 60) * 0.1) * 0.02
        : 1;

    return (
        <div
            className="flex items-center gap-4 px-10 py-5 rounded-2xl cursor-pointer"
            style={{
                backgroundColor: COLORS.navy,
                transform: `translateY(${y}px) scale(${scale * pulse})`,
                boxShadow: '0 15px 40px rgba(0,31,63,0.3)',
            }}
        >
            <Chrome size={32} color={COLORS.beige} />
            <div>
                <span className="text-2xl font-bold block" style={{ color: COLORS.beige }}>
                    Add to Chrome
                </span>
                <span className="text-sm opacity-70" style={{ color: COLORS.beige }}>
                    It's free • 10,000+ users
                </span>
            </div>
        </div>
    );
};

// Scenario Card for montage
const ScenarioCard: React.FC<{
    scenario: typeof SCENARIOS[0];
    frame: number;
    startFrame: number;
    fps: number;
}> = ({ scenario, frame, startFrame, fps }) => {
    const localFrame = frame - startFrame;
    const isActive = localFrame >= 0 && localFrame < scenario.duration;

    const opacity = interpolate(
        localFrame,
        [-30, 0, scenario.duration - 30, scenario.duration],
        [0, 1, 1, 0],
        { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
    );

    const scale = interpolate(
        localFrame,
        [0, 20, scenario.duration - 20, scenario.duration],
        [0.9, 1, 1, 0.9],
        { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic) }
    );

    const Icon = scenario.icon;

    if (!isActive && localFrame < 0) return null;
    if (localFrame > scenario.duration) return null;

    return (
        <div
            className="absolute inset-0 flex flex-col items-center justify-center"
            style={{ opacity, transform: `scale(${scale})` }}
        >
            <div
                className="w-[800px] h-[500px] rounded-2xl overflow-hidden relative"
                style={{
                    backgroundColor: COLORS.white,
                    boxShadow: '0 20px 60px rgba(0,31,63,0.2)',
                    border: `1px solid ${COLORS.beigeDark}`,
                }}
            >
                {/* App Header */}
                <div className="h-14 flex items-center px-6 gap-3" style={{ backgroundColor: COLORS.beigeDark }}>
                    <div className="w-3 h-3 rounded-full bg-red-400" />
                    <div className="w-3 h-3 rounded-full bg-yellow-400" />
                    <div className="w-3 h-3 rounded-full bg-green-400" />
                    <span className="ml-4 font-medium" style={{ color: COLORS.navy }}>{scenario.label}</span>
                </div>

                {/* Content Area */}
                <div className="p-8 flex flex-col items-center justify-center h-[calc(100%-56px)]">
                    <Icon size={64} color={COLORS.navy} strokeWidth={1.5} />
                    <h3 className="text-3xl font-bold mt-6" style={{ color: COLORS.navy }}>
                        {scenario.label}
                    </h3>

                    {/* Animated fix indicator */}
                    <div
                        className="mt-6 px-6 py-3 rounded-full flex items-center gap-3"
                        style={{
                            backgroundColor: '#22C55E20',
                            opacity: interpolate(localFrame, [40, 60], [0, 1], { extrapolateRight: 'clamp' }),
                        }}
                    >
                        <span style={{ color: '#22C55E', fontSize: 20 }}>✓</span>
                        <span className="font-medium" style={{ color: '#22C55E' }}>
                            Grammar fixed instantly
                        </span>
                    </div>
                </div>
            </div>
        </div>
    );
};

export const Scene6CTA: React.FC = () => {
    const frame = useCurrentFrame();
    const { fps } = useVideoConfig();

    // Calculate montage timing
    const montageEnd = 360; // First 6 seconds for montage
    const ctaStart = montageEnd;

    // Title and CTA animations
    const titleOpacity = interpolate(frame, [ctaStart, ctaStart + 30], [0, 1], { extrapolateRight: 'clamp' });
    const titleY = interpolate(frame, [ctaStart, ctaStart + 40], [40, 0], { extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic) });

    // Logo animation
    const logoScale = spring({
        frame: frame - ctaStart - 20,
        fps,
        config: { damping: 10, stiffness: 120 },
    });

    return (
        <AbsoluteFill style={{ backgroundColor: COLORS.beige }}>
            {/* Montage Section (0-360 frames) */}
            {frame < montageEnd + 60 && (
                <div className="w-full h-full relative">
                    {SCENARIOS.map((scenario, index) => (
                        <ScenarioCard
                            key={scenario.id}
                            scenario={scenario}
                            frame={frame}
                            startFrame={index * 120}
                            fps={fps}
                        />
                    ))}
                </div>
            )}

            {/* CTA Section (360+ frames) */}
            {frame >= ctaStart && (
                <div
                    className="absolute inset-0 flex flex-col items-center justify-center"
                    style={{ backgroundColor: COLORS.beige }}
                >
                    {/* Logo */}
                    <div
                        className="w-24 h-24 rounded-2xl flex items-center justify-center mb-8"
                        style={{
                            backgroundColor: COLORS.navy,
                            transform: `scale(${logoScale})`,
                            boxShadow: '0 10px 30px rgba(0,31,63,0.3)',
                        }}
                    >
                        <span style={{ fontSize: 48 }}>✨</span>
                    </div>

                    {/* Title */}
                    <h1
                        className="text-7xl font-bold text-center mb-4"
                        style={{
                            color: COLORS.navy,
                            opacity: titleOpacity,
                            transform: `translateY(${titleY}px)`,
                            fontFamily: 'Inter, sans-serif',
                        }}
                    >
                        GrammarFix Pro
                    </h1>

                    {/* Tagline */}
                    <p
                        className="text-2xl mb-12 opacity-70"
                        style={{
                            color: COLORS.navy,
                            opacity: interpolate(frame, [ctaStart + 40, ctaStart + 70], [0, 0.7], { extrapolateRight: 'clamp' }),
                        }}
                    >
                        Fix grammar. Choose your AI. Use your keys.
                    </p>

                    {/* CTA Button */}
                    <CTAButton frame={frame} fps={fps} delay={ctaStart + 60} />

                    {/* Available Now text */}
                    <p
                        className="mt-8 text-lg font-medium"
                        style={{
                            color: COLORS.navy,
                            opacity: interpolate(frame, [ctaStart + 120, ctaStart + 150], [0, 1], { extrapolateRight: 'clamp' }),
                        }}
                    >
                        Available Now on Chrome Web Store
                    </p>
                </div>
            )}
        </AbsoluteFill>
    );
};
