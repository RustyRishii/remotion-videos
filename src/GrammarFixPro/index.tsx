import React from 'react';
import { AbsoluteFill, Sequence, useCurrentFrame, useVideoConfig, interpolate, Easing } from 'remotion';
import { Scene1Problem } from './scenes/Scene1Problem';
import { Scene2Trigger } from './scenes/Scene2Trigger';
import { Scene3Transformation } from './scenes/Scene3Transformation';
import { Scene4StyleOptions } from './scenes/Scene4StyleOptions';
import { Scene5ModelSelection } from './scenes/Scene5ModelSelection';
import { Scene6CTA } from './scenes/Scene6CTA';

// Color Palette
export const COLORS = {
    beige: '#F5F5DC',
    beigeLight: '#FFFEF7',
    beigeDark: '#E8E4D0',
    navy: '#001F3F',
    navyLight: '#003366',
    navyDark: '#001529',
    white: '#FFFFFF',
};

// Scene timings at 60fps
export const SCENE_TIMINGS = {
    scene1: { start: 0, end: 480 },           // 0-8s
    scene2: { start: 480, end: 960 },         // 8-16s
    scene3: { start: 960, end: 1560 },        // 16-26s
    scene4: { start: 1560, end: 2400 },       // 26-40s
    scene5: { start: 2400, end: 3000 },       // 40-50s
    scene6: { start: 3000, end: 3600 },       // 50-60s
};

export const GrammarFixPro: React.FC = () => {
    const frame = useCurrentFrame();
    const { fps, durationInFrames } = useVideoConfig();

    return (
        <AbsoluteFill style={{ backgroundColor: COLORS.beige }}>
            {/* Scene 1: The Problem (0-8s) */}
            <Sequence from={SCENE_TIMINGS.scene1.start} durationInFrames={480}>
                <Scene1Problem />
            </Sequence>

            {/* Scene 2: The Trigger (8-16s) */}
            <Sequence from={SCENE_TIMINGS.scene2.start} durationInFrames={480}>
                <Scene2Trigger />
            </Sequence>

            {/* Scene 3: The Transformation (16-26s) */}
            <Sequence from={SCENE_TIMINGS.scene3.start} durationInFrames={600}>
                <Scene3Transformation />
            </Sequence>

            {/* Scene 4: Style Options (26-40s) */}
            <Sequence from={SCENE_TIMINGS.scene4.start} durationInFrames={840}>
                <Scene4StyleOptions />
            </Sequence>

            {/* Scene 5: Model Selection (40-50s) */}
            <Sequence from={SCENE_TIMINGS.scene5.start} durationInFrames={600}>
                <Scene5ModelSelection />
            </Sequence>

            {/* Scene 6: Final Demo & CTA (50-60s) */}
            <Sequence from={SCENE_TIMINGS.scene6.start} durationInFrames={600}>
                <Scene6CTA />
            </Sequence>
        </AbsoluteFill>
    );
};
