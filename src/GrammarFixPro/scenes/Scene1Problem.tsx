import React from 'react';
import { AbsoluteFill, useCurrentFrame, useVideoConfig, interpolate, spring, Easing } from 'remotion';
import { COLORS } from '../index';

// Email content with errors
const EMAIL_LINES = [
    { text: "Dear Mr. Johnson,", hasError: false },
    { text: "", hasError: false },
    { text: "I am writting to follow up on our converstion from last week.", hasError: true, errors: ["writting", "converstion"] },
    { text: "I beleive we should schedual a meeting to discus the propsal.", hasError: true, errors: ["beleive", "schedual", "discus", "propsal"] },
    { text: "Plese let me know your availibility at you earliest convience.", hasError: true, errors: ["Plese", "availibility", "you", "convience"] },
    { text: "", hasError: false },
    { text: "Looking foward to hearing form you.", hasError: true, errors: ["foward", "form"] },
    { text: "", hasError: false },
    { text: "Best Regards,", hasError: false },
    { text: "John Smith", hasError: false },
];

// Underline component with squash and stretch
const ErrorUnderline: React.FC<{ word: string; frame: number; delay: number }> = ({ word, frame, delay }) => {
    const localFrame = frame - delay;

    // Pulsing animation using squash and stretch principle
    const pulse = Math.sin((localFrame * 0.1)) * 0.15 + 1;
    const scaleY = interpolate(pulse, [0.85, 1.15], [0.7, 1.3]);

    return (
        <span className="relative inline-block">
            <span>{word}</span>
            <span
                className="absolute bottom-0 left-0 right-0 h-[3px] rounded-full"
                style={{
                    background: `linear-gradient(90deg, #CC3333, #FF4444)`,
                    transform: `scaleY(${scaleY})`,
                    transformOrigin: 'bottom',
                    opacity: localFrame > 0 ? 1 : 0,
                }}
            />
        </span>
    );
};

export const Scene1Problem: React.FC = () => {
    const frame = useCurrentFrame();
    const { fps } = useVideoConfig();

    // Camera zoom effect (anticipation principle)
    const zoomProgress = interpolate(frame, [0, 240, 400], [1, 1.05, 1.15], {
        extrapolateRight: 'clamp',
        easing: Easing.bezier(0.4, 0, 0.2, 1),
    });

    // Text overlay animation
    const overlayOpacity = interpolate(frame, [60, 90, 360, 420], [0, 1, 1, 0], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
    });

    const overlayY = interpolate(frame, [60, 120], [30, 0], {
        extrapolateRight: 'clamp',
        easing: Easing.out(Easing.cubic),
    });

    // Browser window appearance
    const browserOpacity = spring({
        frame,
        fps,
        config: { damping: 20, stiffness: 100 },
    });

    // Typing effect for email lines
    const getLineVisibility = (lineIndex: number) => {
        const startFrame = 30 + lineIndex * 25;
        return frame >= startFrame;
    };

    const getCharCount = (lineIndex: number, totalChars: number) => {
        const startFrame = 30 + lineIndex * 25;
        const elapsed = frame - startFrame;
        const charsPerFrame = 0.8; // Slightly erratic typing
        const jitter = Math.sin(elapsed * 0.5) * 0.3;
        return Math.min(Math.floor(elapsed * (charsPerFrame + jitter)), totalChars);
    };

    // Highlight errors in text
    const renderTextWithErrors = (line: typeof EMAIL_LINES[0], lineIndex: number) => {
        if (!getLineVisibility(lineIndex)) return null;

        const visibleChars = getCharCount(lineIndex, line.text.length);
        const visibleText = line.text.slice(0, visibleChars);

        if (!line.hasError || !line.errors) {
            return <span>{visibleText}</span>;
        }

        // Split and highlight error words
        let result: React.ReactNode[] = [];
        let remaining = visibleText;
        let wordIndex = 0;

        line.errors.forEach((errorWord, idx) => {
            const errorIndex = remaining.indexOf(errorWord);
            if (errorIndex !== -1) {
                // Add text before error
                if (errorIndex > 0) {
                    result.push(<span key={`pre-${idx}`}>{remaining.slice(0, errorIndex)}</span>);
                }
                // Add error word with underline
                result.push(
                    <ErrorUnderline
                        key={`error-${idx}`}
                        word={errorWord}
                        frame={frame}
                        delay={30 + lineIndex * 25 + errorIndex * 2}
                    />
                );
                remaining = remaining.slice(errorIndex + errorWord.length);
            }
            wordIndex++;
        });

        // Add remaining text
        if (remaining) {
            result.push(<span key="remaining">{remaining}</span>);
        }

        return <>{result}</>;
    };

    return (
        <AbsoluteFill style={{ backgroundColor: COLORS.beige }}>
            {/* Main container with zoom effect */}
            <div
                className="w-full h-full flex items-center justify-center"
                style={{ transform: `scale(${zoomProgress})` }}
            >
                {/* Browser Window */}
                <div
                    className="w-[1400px] rounded-2xl overflow-hidden shadow-2xl"
                    style={{
                        opacity: browserOpacity,
                        backgroundColor: COLORS.white,
                        border: `1px solid ${COLORS.beigeDark}`,
                    }}
                >
                    {/* Browser Header */}
                    <div
                        className="h-12 flex items-center px-4 gap-2"
                        style={{ backgroundColor: COLORS.beigeDark }}
                    >
                        <div className="w-3 h-3 rounded-full bg-red-400" />
                        <div className="w-3 h-3 rounded-full bg-yellow-400" />
                        <div className="w-3 h-3 rounded-full bg-green-400" />
                        <div
                            className="ml-4 flex-1 h-7 rounded-md flex items-center px-3 text-sm"
                            style={{ backgroundColor: COLORS.white, color: COLORS.navy }}
                        >
                            mail.example.com/compose
                        </div>
                    </div>

                    {/* Email Compose Area */}
                    <div className="p-8" style={{ backgroundColor: COLORS.white }}>
                        {/* Email Header */}
                        <div className="mb-6 pb-4 border-b" style={{ borderColor: COLORS.beigeDark }}>
                            <div className="flex items-center gap-2 mb-2">
                                <span className="font-medium" style={{ color: COLORS.navy }}>To:</span>
                                <span style={{ color: COLORS.navyLight }}>mike.johnson@company.com</span>
                            </div>
                            <div className="flex items-center gap-2">
                                <span className="font-medium" style={{ color: COLORS.navy }}>Subject:</span>
                                <span style={{ color: COLORS.navyLight }}>Follow-up on Project Proposal</span>
                            </div>
                        </div>

                        {/* Email Body */}
                        <div
                            className="text-lg leading-relaxed font-serif"
                            style={{ color: COLORS.navy, fontFamily: 'Georgia, serif' }}
                        >
                            {EMAIL_LINES.map((line, index) => (
                                <div key={index} className="min-h-[1.75em]">
                                    {renderTextWithErrors(line, index)}
                                    {/* Blinking cursor at end of typing */}
                                    {index === Math.floor((frame - 30) / 25) && (
                                        <span
                                            className="inline-block w-[2px] h-[1.2em] ml-[2px] align-middle"
                                            style={{
                                                backgroundColor: COLORS.navy,
                                                opacity: Math.floor(frame / 30) % 2 === 0 ? 1 : 0,
                                            }}
                                        />
                                    )}
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>

            {/* Text Overlay */}
            <div
                className="absolute top-16 left-0 right-0 flex justify-center"
                style={{
                    opacity: overlayOpacity,
                    transform: `translateY(${overlayY}px)`,
                }}
            >
                <div
                    className="px-8 py-4 rounded-full text-3xl font-light tracking-wide"
                    style={{
                        backgroundColor: `${COLORS.navy}CC`,
                        color: COLORS.beige,
                        fontFamily: 'Inter, sans-serif',
                    }}
                >
                    We all make mistakes...
                </div>
            </div>
        </AbsoluteFill>
    );
};
