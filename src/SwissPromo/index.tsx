import React from 'react';
import { AbsoluteFill, Sequence } from 'remotion';
import { FlowStateIntro } from './scenes/FlowStateIntro';
import { ColorGrid } from './scenes/ColorGrid';
import { DarkModeSwitch } from './scenes/DarkModeSwitch';
import { ThreeDCollage } from './scenes/ThreeDCollage';

export const SwissPromo: React.FC = () => {
    return (
        <AbsoluteFill className="bg-[#FBF9F1]">
            {/* Scene 1: The 'Flow State' Intro (0s - 3s) */}
            <Sequence from={0} durationInFrames={90}>
                <FlowStateIntro />
            </Sequence>

            {/* Scene 2: The Color Grid (3s - 6s) */}
            <Sequence from={90} durationInFrames={90}>
                <ColorGrid />
            </Sequence>

            {/* Scene 3: The Dark Mode Switch (6s - 10s) */}
            <Sequence from={180} durationInFrames={120}>
                <DarkModeSwitch />
            </Sequence>

            {/* Scene 4: The 3D Collage (10s - 15s) */}
            <Sequence from={300} durationInFrames={150}>
                <ThreeDCollage />
            </Sequence>
        </AbsoluteFill>
    );
};
