import React from 'react';
import { AbsoluteFill, useCurrentFrame, useVideoConfig, interpolate, spring, Easing } from 'remotion';
import { Check, Key, Sparkles } from 'lucide-react';
import { COLORS } from '../index';

const AI_MODELS = [
    { id: 'claude', name: 'Claude', company: 'Anthropic', color: '#D97706', isDefault: true },
    { id: 'openai', name: 'GPT-4o', company: 'OpenAI', color: '#10B981', isDefault: false },
    { id: 'gemini', name: 'Gemini Pro', company: 'Google', color: '#3B82F6', isDefault: false },
];

const ModelCard: React.FC<{
    model: typeof AI_MODELS[0];
    index: number;
    frame: number;
    fps: number;
    isSelected: boolean;
}> = ({ model, index, frame, fps, isSelected }) => {
    const appearDelay = 60 + index * 30;
    const appearProgress = spring({ frame: frame - appearDelay, fps, config: { damping: 15, stiffness: 100 } });
    const checkScale = spring({ frame: isSelected ? frame - 180 : 0, fps, config: { damping: 8, stiffness: 150 } });

    return (
        <div
            className="flex items-center gap-5 p-6 rounded-2xl"
            style={{
                opacity: appearProgress,
                transform: `translateX(${interpolate(appearProgress, [0, 1], [80, 0])}px)`,
                backgroundColor: isSelected ? `${model.color}15` : COLORS.white,
                border: isSelected ? `2px solid ${model.color}` : `1px solid ${COLORS.beigeDark}`,
                boxShadow: `0 ${isSelected ? 12 : 6}px ${isSelected ? 30 : 15}px rgba(0,0,0,${isSelected ? 0.25 : 0.1})`,
            }}
        >
            <div className="w-14 h-14 rounded-xl flex items-center justify-center" style={{ backgroundColor: model.color }}>
                <Sparkles size={28} color="white" />
            </div>
            <div className="flex-1">
                <h4 className="text-xl font-bold" style={{ color: COLORS.navy }}>{model.name}</h4>
                <p className="text-sm opacity-60" style={{ color: COLORS.navy }}>{model.company}</p>
            </div>
            <div
                className="w-8 h-8 rounded-full flex items-center justify-center"
                style={{ backgroundColor: isSelected ? model.color : COLORS.beigeDark, transform: `scale(${isSelected ? checkScale : 0.8})` }}
            >
                {isSelected && <Check size={18} color="white" strokeWidth={3} />}
            </div>
        </div>
    );
};

export const Scene5ModelSelection: React.FC = () => {
    const frame = useCurrentFrame();
    const { fps } = useVideoConfig();
    const panelSlide = spring({ frame, fps, config: { damping: 20, stiffness: 80 } });
    const panelX = interpolate(panelSlide, [0, 1], [600, 0]);
    const badgeOpacity = interpolate(frame, [300, 360], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
    const badgeY = interpolate(frame, [300, 360], [20, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic) });

    return (
        <AbsoluteFill style={{ backgroundColor: COLORS.beige }}>
            <div className="w-full h-full flex items-center justify-center gap-16 p-16">
                <div className="flex-1 max-w-xl" style={{ opacity: panelSlide, transform: `translateX(${interpolate(panelSlide, [0, 1], [-50, 0])}px)` }}>
                    <h2 className="text-6xl font-bold mb-6 leading-tight" style={{ color: COLORS.navy }}>
                        Choose Your<br /><span style={{ color: '#D97706' }}>AI Engine</span>
                    </h2>
                    <p className="text-xl opacity-70 leading-relaxed" style={{ color: COLORS.navy }}>
                        Select from the world's most advanced language models.
                    </p>
                </div>
                <div className="w-[500px] p-8 rounded-3xl" style={{ backgroundColor: COLORS.white, transform: `translateX(${panelX}px)`, boxShadow: '0 30px 60px rgba(0,31,63,0.15)' }}>
                    <h3 className="text-2xl font-bold mb-6" style={{ color: COLORS.navy }}>Select Model</h3>
                    <div className="flex flex-col gap-4">
                        {AI_MODELS.map((model, index) => (
                            <ModelCard key={model.id} model={model} index={index} frame={frame} fps={fps} isSelected={model.id === 'claude'} />
                        ))}
                    </div>
                    <div className="mt-8 p-5 rounded-xl flex items-center gap-4" style={{ backgroundColor: `${COLORS.navy}08`, border: `1px dashed ${COLORS.navy}40`, opacity: badgeOpacity, transform: `translateY(${badgeY}px)` }}>
                        <div className="w-12 h-12 rounded-xl flex items-center justify-center" style={{ backgroundColor: COLORS.navy }}>
                            <Key size={24} color={COLORS.beige} />
                        </div>
                        <div>
                            <span className="text-sm font-bold uppercase tracking-wider" style={{ color: COLORS.navy }}>Bring Your Own API Key</span>
                            <p className="text-xs opacity-60" style={{ color: COLORS.navy }}>Use your own keys for unlimited usage</p>
                        </div>
                    </div>
                </div>
            </div>
        </AbsoluteFill>
    );
};
