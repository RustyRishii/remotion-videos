import React from 'react';
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig, Sequence, Easing } from 'remotion';
import { KeyVisual } from './KeyVisual';

const NAVY = '#000080';
const FONT_FAMILY = 'monospace';

// Helper for typewriter effect
const TypewriterText: React.FC<{
    text: string;
    startFrame: number;
    typingSpeed?: number;
    showCursor?: boolean;
    className?: string;
}> = ({ text, startFrame, typingSpeed = 3, showCursor = true, className }) => {
    const frame = useCurrentFrame();
    const charsToShow = Math.floor((frame - startFrame) / typingSpeed);
    const visibleText = text.slice(0, Math.max(0, charsToShow));

    // Cursor blinking every 30 frames
    const cursorVisible = showCursor && Math.floor(frame / 15) % 2 === 0;

    return (
        <span className={className}>
            {visibleText}
            {cursorVisible && <span className="text-secondary opacity-70">|</span>}
        </span>
    );
};

// Main Composition
export const GrammarFixComposition: React.FC = () => {
    const frame = useCurrentFrame();
    const { fps } = useVideoConfig();

    // --- Scene 1: The Struggle (0-200) ---
    // Text: "I am writng a emial to yu."
    const typoText = "I am writng a emial to yu.";
    const correctionMap = [
        { original: "I", corrected: "I", type: "keep" },
        { original: " am ", corrected: " am ", type: "keep" },
        { original: "writng", corrected: "writing", type: "fix" },
        { original: " ", corrected: " ", type: "keep" },
        { original: "a", corrected: "an", type: "fix" }, // Inserting 'n'
        { original: " ", corrected: " ", type: "keep" },
        { original: "emial", corrected: "email", type: "fix" },
        { original: " ", corrected: " ", type: "keep" },
        { original: "to", corrected: "to", type: "keep" },
        { original: " ", corrected: " ", type: "keep" },
        { original: "yu.", corrected: "you.", type: "fix" },
    ];

    // --- Scene 3: The Transformation (351-550) ---
    // Trigger correction at frame 380 (giving some buffer after scene start)
    const fixStartFrame = 380;

    // Anticipation Shake (Frame 351-379)
    const isAnticipation = frame >= 350 && frame < fixStartFrame;
    const shake = isAnticipation ? Math.sin(frame * 0.8) * 3 : 0;

    // --- Scene 4: Customization (551-750) ---
    const panelStartFrame = 551;
    const panelSlide = spring({
        frame: frame - panelStartFrame,
        fps,
        config: { damping: 20, stiffness: 90 }
    });
    const panelY = interpolate(panelSlide, [0, 1], [1000, 0]); // Slide up from bottom

    // Dropdown animation (Frame 620+)
    const dropdownOpen = spring({
        frame: frame - 620,
        fps,
        config: { damping: 12, stiffness: 120 }
    });

    // API Key Input appear (Frame 680+)
    const apiKeyAppear = spring({
        frame: frame - 680,
        fps,
        config: { damping: 20, stiffness: 150 }
    });

    // --- Scene 5: Outro (751-900) ---
    const outroStartFrame = 751;
    const outroScale = interpolate(frame - outroStartFrame, [0, 30], [1, 0.8], { extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic) });
    const outroOpacity = interpolate(frame - outroStartFrame, [0, 20], [1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

    // Outro Text Fly In
    const outroTextStart = outroStartFrame + 30;
    const outroText1 = spring({ frame: frame - outroTextStart, fps, config: { damping: 15 } });
    const outroText2 = spring({ frame: frame - (outroTextStart + 10), fps, config: { damping: 15 } });
    const outroText3 = spring({ frame: frame - (outroTextStart + 20), fps, config: { damping: 15 } });


    return (
        <AbsoluteFill className="bg-[#F5F5DC] text-[#000080]" style={{ fontFamily: FONT_FAMILY }}>

            {/* Main Content Container - affected by Outro Zoom/Fade */}
            <div
                className="w-full h-full flex flex-col items-center justify-center relative"
                style={{
                    transform: `scale(${frame > outroStartFrame ? outroScale : 1})`,
                    opacity: frame > outroStartFrame ? outroOpacity : 1,
                }}
            >
                {/* Scene 1 & 3: Typing & Correction UI */}
                <div
                    className="text-4xl md:text-5xl font-bold flex flex-row items-center justify-center flex-wrap max-w-4xl leading-tight"
                    style={{
                        transform: `translateX(${shake}px)`,
                    }}
                >
                    {frame < fixStartFrame ? (
                        // Scene 1: Typing Phase
                        <TypewriterText
                            text={typoText}
                            startFrame={30}
                            typingSpeed={4}
                        />
                    ) : (
                        // Scene 3: Correction Phase
                        // We map the words and animate 'fix' types
                        correctionMap.map((part, index) => {
                            const isFix = part.type === 'fix';
                            // Staggered spring for each fixed word
                            const delay = index * 5;
                            const wordProgress = spring({
                                frame: frame - fixStartFrame - delay,
                                fps,
                                config: { damping: 12, stiffness: 180 }
                            });

                            // Interpolate individual word property
                            const yOffset = isFix ? interpolate(wordProgress, [0, 0.5, 1], [0, -20, 0]) : 0;
                            const color = isFix
                                ? `rgba(0, 0, 128, ${interpolate(wordProgress, [0, 1], [0.5, 1])})` // flash effect
                                : NAVY;

                            // For fixed words, we can morph simply by crossfading or just snapping if fast
                            // But here let's render the NEW text, but pop it in

                            return (
                                <span
                                    key={index}
                                    style={{
                                        display: 'inline-block',
                                        transform: `translateY(${yOffset}px)`,
                                        color: color,
                                        whiteSpace: part.corrected.startsWith(' ') ? 'pre' : 'normal'
                                    }}
                                >
                                    {part.corrected}
                                </span>
                            );
                        })
                    )}
                </div>

                {/* Scene 2: The Trigger (Overlay) */}
                <Sequence from={201} durationInFrames={150}>
                    <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                        <KeyVisual delay={20} />
                    </div>
                </Sequence>

            </div>

            {/* Scene 4: Customization Panel (Slide Up) */}
            <Sequence from={551} durationInFrames={200}>
                <div
                    className="absolute bottom-0 left-0 right-0 h-[500px] bg-white rounded-t-3xl shadow-2xl flex flex-col items-center p-10 border-t-4 border-[#000080]"
                    style={{ transform: `translateY(${panelY}px)` }}
                >
                    <h2 className="text-3xl font-bold mb-8 text-[#000080]">Preference Settings</h2>

                    {/* Toggle */}
                    <div className="flex items-center gap-8 mb-10 w-full justify-center">
                        <span className="text-xl font-bold opacity-50">Professional</span>
                        <div className="w-20 h-10 rounded-full border-4 border-[#000080] relative flex items-center p-1">
                            <div
                                className="w-6 h-6 bg-[#000080] rounded-full"
                                style={{
                                    transform: `translateX(${interpolate(frame - 580, [0, 20], [0, 36], { extrapolateRight: 'clamp', easing: Easing.bezier(0.2, 0.8, 0.2, 1) })}px)`
                                }}
                            />
                        </div>
                        <span className="text-xl font-bold text-[#000080]">Twitter Friendly</span>
                    </div>

                    {/* Dropdown */}
                    <div className="w-full max-w-md relative">
                        <div className="w-full border-4 border-[#000080] p-4 rounded-xl flex justify-between items-center bg-[#F5F5DC]">
                            <span className="font-bold text-xl">Model: Gemini 1.5 Pro</span>
                            <span className="transform rotate-90 font-bold">▶</span>
                        </div>

                        {/* Dropdown Menu */}
                        <div
                            className="absolute top-full left-0 right-0 mt-2 border-4 border-[#000080] rounded-xl bg-white overflow-hidden origin-top"
                            style={{
                                transform: `scaleY(${dropdownOpen})`,
                                opacity: dropdownOpen
                            }}
                        >
                            <div className="p-4 hover:bg-gray-100 font-bold text-lg opacity-50">Claude 3.5 Sonnet</div>
                            <div className="p-4 hover:bg-gray-100 font-bold text-lg opacity-50">GPT-4o</div>
                            <div className="p-4 bg-[#000080] text-white font-bold text-lg">Gemini 1.5 Pro</div>
                        </div>
                    </div>

                    {/* API Key Input */}
                    <div
                        className="mt-8 w-full max-w-md"
                        style={{
                            opacity: apiKeyAppear,
                            transform: `translateY(${interpolate(apiKeyAppear, [0, 1], [20, 0])}px)`
                        }}
                    >
                        <div className="flex items-center justify-between mb-2">
                            <span className="text-sm font-bold uppercase tracking-wider">Gemini API Key</span>
                            <span className="bg-[#000080] text-white text-xs px-2 py-1 rounded">Bring Your Own Key</span>
                        </div>
                        <div className="w-full border-2 border-dashed border-[#000080] p-3 rounded bg-transparent font-mono text-sm opacity-60">
                            AIzaSyB...
                        </div>
                    </div>
                </div>
            </Sequence>

            {/* Scene 5: Outro (Text Overlay) */}
            <Sequence from={751}>
                <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                    <img
                        src="https://upload.wikimedia.org/wikipedia/commons/thumb/e/e1/Google_Chrome_icon_%28February_2022%29.svg/768px-Google_Chrome_icon_%28February_2022%29.svg.png"
                        alt="Logo"
                        className="w-32 h-32 mb-8"
                        style={{
                            transform: `scale(${spring({ frame: frame - 760, fps, config: { damping: 12 } })})`
                        }}
                    />
                    <h1 className="text-6xl font-black mb-4 flex flex-col items-center gap-2 text-center">
                        <span style={{ transform: `translateY(${interpolate(outroText1, [0, 1], [50, 0])}px)`, opacity: outroText1 }}>
                            Fix Grammar.
                        </span>
                        <span style={{ transform: `translateY(${interpolate(outroText2, [0, 1], [50, 0])}px)`, opacity: outroText2 }}>
                            Your Way.
                        </span>
                        <span style={{ transform: `translateY(${interpolate(outroText3, [0, 1], [50, 0])}px)`, opacity: outroText3 }}>
                            Your Keys.
                        </span>
                    </h1>
                </div>
            </Sequence>

        </AbsoluteFill>
    );
};
