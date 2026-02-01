import React from 'react';
import {
  AbsoluteFill,
  Sequence,
  useCurrentFrame,
  useVideoConfig,
  interpolate,
  spring,
  Easing,
} from 'remotion';
import {
  Waves,
  Wind,
  ArrowRightCircle,
  Sparkles,
  Zap,
  Navigation,
  Compass,
  Anchor,
  Sun,
  Cloud,
  Droplets,
} from 'lucide-react';

// ============================================================================
// COLOR CONSTANTS
// ============================================================================
const COLORS = {
  beige: '#F5F5DC',
  deepBlue: '#003366',
  teal: '#00BFA5',
  tealLight: 'rgba(0, 191, 165, 0.3)',
  deepBlueLight: 'rgba(0, 51, 102, 0.1)',
};

// ============================================================================
// ANIMATION HELPERS - 12 Principles Implementation
// ============================================================================

// Squash & Stretch helper
const squashStretch = (progress: number, intensity = 0.3) => {
  const squash = 1 + Math.sin(progress * Math.PI) * intensity;
  const stretch = 1 - Math.sin(progress * Math.PI) * intensity * 0.5;
  return { scaleX: squash, scaleY: stretch };
};

// Arc path calculation
const arcPath = (progress: number, startX: number, endX: number, arcHeight: number) => {
  const x = interpolate(progress, [0, 1], [startX, endX]);
  const y = -Math.sin(progress * Math.PI) * arcHeight;
  return { x, y };
};

// Follow-through oscillation
const followThrough = (frame: number, delay: number, damping = 0.92) => {
  const t = Math.max(0, frame - delay);
  return Math.sin(t * 0.3) * Math.pow(damping, t) * 10;
};

// ============================================================================
// SCENE TRANSITIONS
// ============================================================================
const CrossFadeTransition: React.FC<{
  children: React.ReactNode;
  fadeInDuration?: number;
  fadeOutDuration?: number;
}> = ({ children, fadeInDuration = 15, fadeOutDuration = 15 }) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();

  const opacity = interpolate(
    frame,
    [0, fadeInDuration, durationInFrames - fadeOutDuration, durationInFrames],
    [0, 1, 1, 0],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
  );

  return <div style={{ opacity }}>{children}</div>;
};

// ============================================================================
// SECTION 1: Opening Scene (0-5 seconds)
// Fade in scattered elements with anticipation, squash/stretch, arcs
// ============================================================================
const OpeningScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const scatteredElements = [
    { text: '2023', x: 250, y: 200, delay: 0, rotation: -8 },
    { text: '24', x: 1500, y: 180, delay: 8, rotation: 12 },
    { text: 'Wave', x: 1200, y: 680, delay: 16, rotation: -5 },
    { text: '∞', x: 350, y: 600, delay: 24, rotation: 15 },
    { text: 'FLOW', x: 1550, y: 450, delay: 32, rotation: -10 },
    { text: '01', x: 180, y: 420, delay: 40, rotation: 8 },
  ];

  // Wavy line animation with arcs
  const waveProgress = interpolate(frame, [60, 150], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.quad),
  });

  return (
    <AbsoluteFill style={{ backgroundColor: COLORS.beige, overflow: 'hidden' }}>
      {/* Secondary action: Subtle background pulse */}
      <div
        style={{
          position: 'absolute',
          width: '100%',
          height: '100%',
          background: `radial-gradient(circle at 50% 50%, ${COLORS.deepBlueLight} 0%, transparent 60%)`,
          opacity: 0.3 + Math.sin(frame * 0.05) * 0.1,
        }}
      />

      {/* Scattered text elements with anticipation + squash/stretch */}
      {scatteredElements.map((el, i) => {
        // Anticipation pause before reveal
        const anticipationFrame = el.delay;
        const animationStart = anticipationFrame + 10;

        // Spring for bouncy entry
        const entryProgress = spring({
          frame: frame - animationStart,
          fps,
          config: { damping: 12, stiffness: 100 },
        });

        // Arc path entry
        const arc = arcPath(Math.min(entryProgress, 1), el.x - 100, el.x, 80);

        // Squash & stretch effect
        const ss = squashStretch(Math.min(entryProgress * 2, 1), 0.25);

        // Follow-through wiggle
        const wiggle = followThrough(frame, animationStart + 30);

        const opacity = interpolate(frame, [el.delay, el.delay + 20], [0, 1], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        });

        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: arc.x,
              top: el.y + arc.y,
              transform: `rotate(${el.rotation + wiggle * 0.3}deg) scaleX(${ss.scaleX}) scaleY(${ss.scaleY})`,
              opacity,
              fontSize: 64,
              fontWeight: 300,
              fontFamily: 'system-ui, sans-serif',
              color: COLORS.deepBlue,
              letterSpacing: '0.15em',
            }}
          >
            {el.text}
          </div>
        );
      })}

      {/* Teal wavy lines with arcs and slow in/out */}
      <svg
        style={{
          position: 'absolute',
          width: '100%',
          height: '100%',
        }}
      >
        {[0, 1, 2, 3].map((lineIndex) => {
          const yBase = 350 + lineIndex * 100;
          const lineProgress = interpolate(
            waveProgress,
            [lineIndex * 0.15, lineIndex * 0.15 + 0.7],
            [0, 1],
            { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
          );

          const pathD = Array.from({ length: 25 }, (_, i) => {
            const baseX = i * 85 * lineProgress;
            const waveY = yBase + Math.sin((i * 0.4) + frame * 0.03 + lineIndex) * 30;
            const arcY = -Math.sin((i / 24) * Math.PI) * 20; // Arc curve
            return `${i === 0 ? 'M' : 'L'} ${baseX} ${waveY + arcY}`;
          }).join(' ');

          return (
            <path
              key={lineIndex}
              d={pathD}
              stroke={COLORS.teal}
              strokeWidth={2.5 - lineIndex * 0.3}
              fill="none"
              opacity={0.6 - lineIndex * 0.1}
              strokeLinecap="round"
            />
          );
        })}
      </svg>
    </AbsoluteFill>
  );
};

// ============================================================================
// SECTION 2: Logo Introduction (5-10 seconds)
// Cross-fade, pulsing teal waves, exaggerated logo entry
// ============================================================================
const LogoScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Logo entrance with exaggeration
  const logoEntrySpring = spring({
    frame: frame - 45,
    fps,
    config: { damping: 8, stiffness: 80 },
  });

  // Exaggerated scale
  const logoScale = interpolate(logoEntrySpring, [0, 1], [0.3, 1.05]);
  const logoFinalScale = logoScale - Math.max(0, (logoEntrySpring - 1) * 0.05);

  // Follow-through wiggle on logo
  const logoWiggle = followThrough(frame, 75);

  // Secondary action: Wave pulse timing for rhythm
  const wavePulse = 1 + Math.sin(frame * 0.15) * 0.08;

  // Appeal glow
  const glowIntensity = 15 + Math.sin(frame * 0.1) * 8;

  return (
    <AbsoluteFill style={{ backgroundColor: COLORS.beige, overflow: 'hidden' }}>
      <CrossFadeTransition fadeInDuration={20}>
        {/* Pulsing teal wave shapes - Secondary action */}
        <svg
          style={{
            position: 'absolute',
            width: '100%',
            height: '100%',
          }}
        >
          {[0, 1, 2, 3, 4].map((waveIndex) => {
            const yBase = 400 + waveIndex * 70;
            const amplitude = (50 + waveIndex * 15) * wavePulse;

            const pathPoints = Array.from({ length: 30 }, (_, i) => {
              const x = i * 70;
              const y = yBase + Math.sin((i * 0.25) + frame * 0.04 + waveIndex * 0.5) * amplitude;
              return `${i === 0 ? 'M' : 'L'} ${x} ${y}`;
            }).join(' ');

            return (
              <path
                key={waveIndex}
                d={`${pathPoints} L 2000 1100 L 0 1100 Z`}
                fill={`rgba(0, 191, 165, ${0.08 - waveIndex * 0.015})`}
              />
            );
          })}
        </svg>

        {/* Logo with exaggeration and appeal glow */}
        <div
          style={{
            position: 'absolute',
            bottom: 140,
            left: '50%',
            transform: `translateX(-50%) scale(${logoFinalScale}) rotate(${logoWiggle * 0.2}deg)`,
            display: 'flex',
            alignItems: 'center',
            gap: 20,
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 16,
              filter: `drop-shadow(0 0 ${glowIntensity}px ${COLORS.teal})`,
            }}
          >
            <span
              style={{
                fontSize: 130,
                fontWeight: 900,
                fontFamily: 'system-ui, sans-serif',
                color: COLORS.deepBlue,
              }}
            >
              W
            </span>
            <span
              style={{
                fontSize: 80,
                fontWeight: 800,
                fontFamily: 'system-ui, sans-serif',
                color: COLORS.deepBlue,
                letterSpacing: '0.08em',
              }}
            >
              Windsurf
            </span>
          </div>
        </div>

        {/* Lucide Wave icon accents */}
        <Waves
          style={{
            position: 'absolute',
            left: 150,
            bottom: 200,
            color: COLORS.teal,
            opacity: 0.4 + Math.sin(frame * 0.08) * 0.2,
            transform: `scale(${1 + Math.sin(frame * 0.1) * 0.1})`,
          }}
          size={48}
        />
        <Wind
          style={{
            position: 'absolute',
            right: 180,
            bottom: 220,
            color: COLORS.teal,
            opacity: 0.4 + Math.cos(frame * 0.08) * 0.2,
            transform: `scale(${1 + Math.cos(frame * 0.1) * 0.1}) rotate(${Math.sin(frame * 0.05) * 10}deg)`,
          }}
          size={44}
        />
      </CrossFadeTransition>
    </AbsoluteFill>
  );
};

// ============================================================================
// SECTION 3: Tagline Scene (10-15 seconds)
// Zoom-in transition, squash/stretch text entry, sparkle dopamine pops
// ============================================================================
const TaglineScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const taglines = ['Effortless Flow', 'Limitless Brilliance'];

  // Zoom-in transition effect
  const zoomProgress = interpolate(frame, [0, 30], [1.1, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.quad),
  });

  // Sparkle positions for dopamine pops
  const sparkles = [
    { x: 650, y: 380, delay: 40 },
    { x: 1250, y: 420, delay: 55 },
    { x: 850, y: 630, delay: 70 },
    { x: 1100, y: 350, delay: 85 },
    { x: 750, y: 680, delay: 100 },
  ];

  return (
    <AbsoluteFill style={{ backgroundColor: COLORS.beige, overflow: 'hidden' }}>
      <div style={{ transform: `scale(${zoomProgress})`, width: '100%', height: '100%' }}>
        <CrossFadeTransition fadeInDuration={20}>
          {/* Secondary action: Subtle radial pulse */}
          <div
            style={{
              position: 'absolute',
              width: '100%',
              height: '100%',
              background: `radial-gradient(circle at 50% 50%, ${COLORS.tealLight} 0%, transparent 50%)`,
              opacity: 0.3 + Math.sin(frame * 0.08) * 0.15,
            }}
          />

          {/* Tagline text with squash/stretch and arcs */}
          <div
            style={{
              position: 'absolute',
              top: '50%',
              left: '50%',
              transform: 'translate(-50%, -50%)',
              textAlign: 'center',
            }}
          >
            {taglines.map((line, i) => {
              const lineDelay = 20 + i * 25;
              const entrySpring = spring({
                frame: frame - lineDelay,
                fps,
                config: { damping: 10, stiffness: 120 },
              });

              // Squash & stretch on entry
              const ss = squashStretch(Math.min(entrySpring * 1.5, 1), 0.2);

              // Arc drift
              const driftY = Math.sin((frame - lineDelay) * 0.02) * 5;

              return (
                <div
                  key={i}
                  style={{
                    fontSize: 72,
                    fontWeight: 600,
                    fontFamily: 'system-ui, sans-serif',
                    fontStyle: 'italic',
                    color: COLORS.deepBlue,
                    letterSpacing: '0.05em',
                    marginBottom: 20,
                    opacity: Math.min(entrySpring, 1),
                    transform: `scaleX(${ss.scaleX}) scaleY(${ss.scaleY}) translateY(${driftY}px)`,
                  }}
                >
                  {line}
                </div>
              );
            })}
          </div>

          {/* Sparkle dopamine pops */}
          {sparkles.map((sparkle, i) => {
            const sparkleProgress = spring({
              frame: frame - sparkle.delay,
              fps,
              config: { damping: 8, stiffness: 200 },
            });

            const scale = interpolate(sparkleProgress, [0, 0.5, 1], [0, 1.3, 0.9]);
            const rotation = interpolate(sparkleProgress, [0, 1], [0, 45]);

            return (
              <Sparkles
                key={i}
                style={{
                  position: 'absolute',
                  left: sparkle.x,
                  top: sparkle.y,
                  color: COLORS.teal,
                  opacity: Math.min(sparkleProgress * 1.5, 0.8),
                  transform: `scale(${scale}) rotate(${rotation}deg)`,
                }}
                size={28}
              />
            );
          })}
        </CrossFadeTransition>
      </div>
    </AbsoluteFill>
  );
};

// ============================================================================
// SECTION 4: Wave Counter Scene (15-20 seconds)
// Slide-up transition, glitchy wave labels, bouncing icons
// ============================================================================
const WaveCounterScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const waves = [
    { label: 'Wave 1', Icon: Waves },
    { label: 'Wave 2', Icon: Wind },
    { label: 'Wave 3', Icon: Droplets },
    { label: 'Wave 4', Icon: Navigation },
    { label: 'Wave 5', Icon: Compass },
    { label: 'Wave 6', Icon: Anchor },
    { label: 'Wave 7', Icon: Sun },
    { label: 'Wave 8', Icon: Cloud },
    { label: 'Wave 9', Icon: Zap },
    { label: 'Wave 10', Icon: Sparkles },
  ];

  const waveDuration = 12;
  const currentWaveIndex = Math.min(Math.floor(frame / waveDuration), waves.length - 1);
  const waveLocalFrame = frame % waveDuration;

  // Slide-up transition
  const slideProgress = interpolate(frame, [0, 20], [100, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.quad),
  });

  // Glitch effect with exaggeration
  const glitchIntensity = Math.random() > 0.85 ? 1 : 0;
  const glitchOffset = glitchIntensity * (Math.random() - 0.5) * 15;

  // Icon bounce with squash/stretch
  const iconSpring = spring({
    frame: waveLocalFrame,
    fps,
    config: { damping: 8, stiffness: 150 },
  });
  const iconSS = squashStretch(Math.min(iconSpring, 1), 0.35);

  // Button animation with timing for dopamine hit
  const buttonFrame = Math.max(0, frame - 130);
  const buttonSpring = spring({
    frame: buttonFrame,
    fps,
    config: { damping: 12 },
  });
  const buttonPulse = 1 + Math.sin(buttonFrame * 0.12) * 0.08;

  const CurrentIcon = waves[currentWaveIndex].Icon;

  return (
    <AbsoluteFill style={{ backgroundColor: COLORS.beige, overflow: 'hidden' }}>
      <div style={{ transform: `translateY(${slideProgress}px)`, width: '100%', height: '100%' }}>
        {/* Current wave display */}
        {frame < 135 && (
          <div
            style={{
              position: 'absolute',
              top: '42%',
              left: '50%',
              transform: `translate(-50%, -50%) translateX(${glitchOffset}px)`,
              display: 'flex',
              alignItems: 'center',
              gap: 30,
            }}
          >
            {/* Icon with squash/stretch bounce */}
            <CurrentIcon
              style={{
                color: COLORS.teal,
                transform: `scaleX(${iconSS.scaleX}) scaleY(${iconSS.scaleY})`,
              }}
              size={64}
            />

            {/* Label with glitch exaggeration */}
            <span
              style={{
                fontSize: 96,
                fontWeight: 700,
                fontFamily: 'system-ui, sans-serif',
                color: COLORS.deepBlue,
                letterSpacing: '0.1em',
                textShadow: glitchIntensity
                  ? `${glitchOffset}px 0 ${COLORS.teal}, ${-glitchOffset}px 0 ${COLORS.deepBlue}`
                  : 'none',
              }}
            >
              {waves[currentWaveIndex].label}
            </span>
          </div>
        )}

        {/* CTA Button with timing for dopamine hit */}
        <div
          style={{
            position: 'absolute',
            bottom: 120,
            left: '50%',
            transform: `translateX(-50%) scale(${buttonSpring * buttonPulse})`,
            opacity: buttonSpring,
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 16,
              padding: '22px 56px',
              backgroundColor: COLORS.teal,
              borderRadius: 50,
              boxShadow: `0 0 30px rgba(0, 191, 165, 0.5)`,
            }}
          >
            <span
              style={{
                fontSize: 28,
                fontWeight: 700,
                fontFamily: 'system-ui, sans-serif',
                color: 'white',
                letterSpacing: '0.05em',
              }}
            >
              Hi, Let&apos;s Surf
            </span>
            <ArrowRightCircle size={32} color="white" />
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ============================================================================
// SECTION 5: Feature Cards Scene (20-35 seconds)
// Spiral zoom, cards on arcs, pose-to-pose grid, follow-through disperse
// ============================================================================
const FeatureCardsScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  // Spiral zoom transition
  const spiralRotation = interpolate(frame, [0, 40], [15, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.quad),
  });
  const spiralScale = interpolate(frame, [0, 40], [0.85, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.quad),
  });

  const cards = [
    { id: 1, title: 'Flow State', Icon: Waves, startX: -200, startY: -400 },
    { id: 2, title: 'Wave Rider', Icon: Wind, startX: 400, startY: -350 },
    { id: 3, title: 'Surf Mode', Icon: Navigation, startX: 900, startY: -300 },
    { id: 4, title: 'Ocean View', Icon: Compass, startX: 1400, startY: -380 },
    { id: 5, title: 'Tide Watch', Icon: Anchor, startX: 100, startY: -420 },
    { id: 6, title: 'Breeze Control', Icon: Sun, startX: 700, startY: -360 },
    { id: 7, title: 'Coast Guard', Icon: Droplets, startX: 1200, startY: -340 },
  ];

  // Grid positions (pose-to-pose target)
  const gridPositions = [
    { x: 180, y: 220 }, { x: 580, y: 180 }, { x: 980, y: 240 }, { x: 1380, y: 200 },
    { x: 380, y: 550 }, { x: 780, y: 520 }, { x: 1180, y: 560 },
  ];

  // Phase timing
  const entryPhase = frame < 180;
  const gridPhase = frame >= 180 && frame < 350;
  const dispersePhase = frame >= 350;

  return (
    <AbsoluteFill style={{ backgroundColor: COLORS.beige, overflow: 'hidden' }}>
      <div
        style={{
          transform: `rotate(${spiralRotation}deg) scale(${spiralScale})`,
          width: '100%',
          height: '100%',
        }}
      >
        <CrossFadeTransition fadeInDuration={25} fadeOutDuration={20}>
          {/* Secondary action: Swirling background */}
          <div
            style={{
              position: 'absolute',
              width: '100%',
              height: '100%',
              background: `conic-gradient(from ${frame * 0.5}deg at 50% 50%, 
                ${COLORS.tealLight} 0deg, 
                transparent 60deg, 
                ${COLORS.deepBlueLight} 180deg, 
                transparent 240deg, 
                ${COLORS.tealLight} 360deg)`,
              opacity: 0.25,
            }}
          />

          {/* Feature cards */}
          {cards.map((card, i) => {
            const entryDelay = i * 12;
            const entrySpring = spring({
              frame: frame - entryDelay,
              fps,
              config: { damping: 15, stiffness: 60 },
            });

            // Arc path entry
            const arcProgress = Math.min(entrySpring, 1);
            const arc = arcPath(arcProgress, card.startX, gridPositions[i].x, 150);

            // Entry Y position
            const entryY = interpolate(arcProgress, [0, 1], [card.startY, gridPositions[i].y]);

            // Exaggerated rotation during entry
            const entryRotation = interpolate(arcProgress, [0, 0.5, 1], [-25, 10, 0]);

            // Grid phase: Pose-to-pose settle
            let currentX = arc.x;
            let currentY = entryY + arc.y;
            let currentRotation = entryRotation;

            if (gridPhase) {
              const settleProgress = spring({
                frame: frame - 180,
                fps,
                config: { damping: 200 },
              });
              currentRotation = interpolate(settleProgress, [0, 1], [entryRotation, 0]);
            }

            // Disperse phase with follow-through trails
            if (dispersePhase) {
              const disperseSpring = spring({
                frame: frame - 350,
                fps,
                config: { damping: 12, stiffness: 40 },
              });
              const disperseAngle = (i - 3) * 0.6;
              const disperseDistance = 800 * disperseSpring;
              currentX = gridPositions[i].x + Math.cos(disperseAngle) * disperseDistance;
              currentY = gridPositions[i].y + Math.sin(disperseAngle) * disperseDistance * 0.5;
              currentRotation = disperseAngle * 30 * disperseSpring;
            }

            // Follow-through subtle float
            const floatY = Math.sin((frame + i * 25) * 0.04) * 6;

            const CardIcon = card.Icon;

            return (
              <div
                key={card.id}
                style={{
                  position: 'absolute',
                  left: currentX,
                  top: currentY + floatY,
                  width: 280,
                  transform: `rotate(${currentRotation}deg)`,
                  opacity: Math.min(entrySpring, 1),
                }}
              >
                <div
                  style={{
                    padding: 24,
                    borderRadius: 20,
                    border: `3px solid ${COLORS.teal}`,
                    background: 'rgba(245, 245, 220, 0.95)',
                    boxShadow: `0 8px 32px rgba(0, 51, 102, 0.15)`,
                  }}
                >
                  {/* Icon placeholder with wave pattern */}
                  <div
                    style={{
                      width: '100%',
                      height: 90,
                      borderRadius: 12,
                      background: `linear-gradient(135deg, ${COLORS.teal} 0%, ${COLORS.deepBlue} 100%)`,
                      marginBottom: 16,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <CardIcon size={40} color="white" />
                  </div>
                  <div
                    style={{
                      fontSize: 22,
                      fontWeight: 700,
                      color: COLORS.deepBlue,
                      fontFamily: 'system-ui, sans-serif',
                      marginBottom: 10,
                    }}
                  >
                    {card.title}
                  </div>
                  <div
                    style={{
                      fontSize: 13,
                      color: COLORS.deepBlue,
                      fontFamily: 'system-ui, sans-serif',
                      opacity: 0.7,
                      lineHeight: 1.5,
                    }}
                  >
                    Lorem ipsum dolor sit amet, consectetur adipiscing elit.
                  </div>
                </div>
              </div>
            );
          })}
        </CrossFadeTransition>
      </div>
    </AbsoluteFill>
  );
};

// ============================================================================
// SECTION 6: Climax Scene (35-45 seconds)
// Faster waves, pulsing glows, hypnotic staging
// ============================================================================
const ClimaxScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Wave speed increases for energy
  const waveSpeed = 0.08 + frame * 0.0003;

  // Pulsing rhythm for timing
  const pulsePhase = frame * 0.12;
  const primaryPulse = 1 + Math.sin(pulsePhase) * 0.15;
  const secondaryPulse = 1 + Math.sin(pulsePhase * 1.5 + 1) * 0.1;

  // Central card staging
  const centralCardScale = spring({
    frame: frame - 60,
    fps,
    config: { damping: 10 },
  });

  return (
    <AbsoluteFill style={{ backgroundColor: COLORS.beige, overflow: 'hidden' }}>
      <CrossFadeTransition fadeInDuration={20}>
        {/* Faster overlapping waves */}
        <svg
          style={{
            position: 'absolute',
            width: '100%',
            height: '100%',
          }}
        >
          <defs>
            <filter id="glow-teal" x="-50%" y="-50%" width="200%" height="200%">
              <feGaussianBlur stdDeviation="6" result="coloredBlur" />
              <feMerge>
                <feMergeNode in="coloredBlur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {Array.from({ length: 10 }, (_, waveIndex) => {
            const yBase = 100 + waveIndex * 95;
            const amplitude = (40 + waveIndex * 8) * primaryPulse;
            const speed = waveSpeed * (1 + waveIndex * 0.1);

            const pathPoints = Array.from({ length: 35 }, (_, i) => {
              const x = i * 60;
              const y = yBase +
                Math.sin((i * 0.2) + frame * speed) * amplitude +
                Math.cos((i * 0.15) + frame * speed * 0.7) * (amplitude * 0.4);
              return `${i === 0 ? 'M' : 'L'} ${x} ${y}`;
            }).join(' ');

            const isHighlight = waveIndex % 3 === 0;

            return (
              <path
                key={waveIndex}
                d={pathPoints}
                stroke={isHighlight ? COLORS.teal : COLORS.deepBlue}
                strokeWidth={isHighlight ? 4 : 2}
                fill="none"
                opacity={isHighlight ? 0.7 : 0.3}
                filter={isHighlight ? 'url(#glow-teal)' : undefined}
                strokeLinecap="round"
              />
            );
          })}
        </svg>

        {/* Remnant floating cards with exaggerated scales */}
        {[0, 1, 2].map((i) => {
          const cardX = 350 + i * 450 + Math.sin(frame * 0.03 + i) * 80;
          const cardY = 350 + Math.cos(frame * 0.025 + i * 2) * 120;
          const cardScale = secondaryPulse * (0.6 + i * 0.15);
          const cardRotation = Math.sin(frame * 0.02 + i) * 12;

          return (
            <div
              key={i}
              style={{
                position: 'absolute',
                left: cardX,
                top: cardY,
                width: 180,
                height: 120,
                transform: `rotate(${cardRotation}deg) scale(${cardScale})`,
                borderRadius: 16,
                border: `2px solid ${COLORS.teal}`,
                background: 'rgba(245, 245, 220, 0.8)',
                boxShadow: `0 0 ${30 * primaryPulse}px ${COLORS.teal}`,
              }}
            />
          );
        })}

        {/* Central staged card reveal */}
        <div
          style={{
            position: 'absolute',
            top: '50%',
            left: '50%',
            transform: `translate(-50%, -50%) scale(${centralCardScale * primaryPulse})`,
            opacity: centralCardScale,
          }}
        >
          <div
            style={{
              width: 320,
              padding: 28,
              borderRadius: 24,
              border: `4px solid ${COLORS.teal}`,
              background: COLORS.beige,
              boxShadow: `0 0 50px ${COLORS.teal}, 0 0 100px rgba(0, 191, 165, 0.3)`,
              textAlign: 'center',
            }}
          >
            <Waves
              style={{
                color: COLORS.teal,
                marginBottom: 16,
              }}
              size={56}
            />
            <div
              style={{
                fontSize: 28,
                fontWeight: 800,
                color: COLORS.deepBlue,
                fontFamily: 'system-ui, sans-serif',
              }}
            >
              Ride the Wave
            </div>
          </div>
        </div>
      </CrossFadeTransition>
    </AbsoluteFill>
  );
};

// ============================================================================
// SECTION 7: Outro Scene (45-50 seconds)
// Slow zoom-out, dramatic logo scale, appealing glow trail
// ============================================================================
const OutroScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  // Slow zoom-out transition
  const zoomOut = interpolate(frame, [0, durationInFrames], [1, 0.92], {
    easing: Easing.inOut(Easing.quad),
  });

  // Dramatic logo scale with exaggeration
  const logoSpring = spring({
    frame,
    fps,
    config: { damping: 15, stiffness: 40 },
  });
  const logoScale = interpolate(logoSpring, [0, 1], [0.6, 1.15]);

  // Slow out for final scale
  const finalScale = interpolate(frame, [80, 150], [logoScale, logoScale * 1.1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.quad),
  });

  // Fade out
  const opacity = interpolate(frame, [0, 30, 120, 150], [0, 1, 1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // Appealing glow trail
  const glowIntensity = 25 + Math.sin(frame * 0.06) * 12;
  const glowTrailOpacity = interpolate(frame, [100, 150], [0.6, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <AbsoluteFill style={{ backgroundColor: COLORS.beige, overflow: 'hidden' }}>
      <div style={{ transform: `scale(${zoomOut})`, width: '100%', height: '100%' }}>
        {/* Subtle particle dust */}
        {Array.from({ length: 25 }, (_, i) => {
          const x = 100 + (i * 79) % 1720;
          const y = 100 + (i * 61) % 880;
          const size = 3 + (i % 4);
          const particleOpacity = (0.15 + Math.sin(frame * 0.04 + i) * 0.08) * opacity;

          return (
            <div
              key={i}
              style={{
                position: 'absolute',
                left: x,
                top: y + Math.sin(frame * 0.02 + i) * 15,
                width: size,
                height: size,
                borderRadius: '50%',
                backgroundColor: COLORS.teal,
                opacity: particleOpacity,
              }}
            />
          );
        })}

        {/* Glow trail effect behind logo */}
        <div
          style={{
            position: 'absolute',
            top: '50%',
            left: '50%',
            transform: `translate(-50%, -50%) scale(${finalScale * 1.3})`,
            opacity: glowTrailOpacity,
            filter: `blur(30px)`,
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 20,
            }}
          >
            <span style={{ fontSize: 160, fontWeight: 900, color: COLORS.teal }}>W</span>
            <span style={{ fontSize: 100, fontWeight: 800, color: COLORS.teal }}>Windsurf</span>
          </div>
        </div>

        {/* Main logo with dramatic scale */}
        <div
          style={{
            position: 'absolute',
            top: '50%',
            left: '50%',
            transform: `translate(-50%, -50%) scale(${finalScale})`,
            opacity,
            filter: `drop-shadow(0 0 ${glowIntensity}px ${COLORS.teal})`,
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 24,
            }}
          >
            <span
              style={{
                fontSize: 160,
                fontWeight: 900,
                fontFamily: 'system-ui, sans-serif',
                color: COLORS.deepBlue,
              }}
            >
              W
            </span>
            <span
              style={{
                fontSize: 100,
                fontWeight: 800,
                fontFamily: 'system-ui, sans-serif',
                color: COLORS.deepBlue,
                letterSpacing: '0.12em',
              }}
            >
              Windsurf
            </span>
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ============================================================================
// MAIN COMPOSITION
// ============================================================================
export const WindsurfPromo: React.FC = () => {
  const { fps } = useVideoConfig();

  return (
    <AbsoluteFill style={{ backgroundColor: COLORS.beige }}>
      {/* Section 1: Opening (0-5 seconds) */}
      <Sequence from={0} durationInFrames={5 * fps} premountFor={fps}>
        <OpeningScene />
      </Sequence>

      {/* Section 2: Logo Introduction (5-10 seconds) */}
      <Sequence from={5 * fps} durationInFrames={5 * fps} premountFor={fps}>
        <LogoScene />
      </Sequence>

      {/* Section 3: Tagline (10-15 seconds) */}
      <Sequence from={10 * fps} durationInFrames={5 * fps} premountFor={fps}>
        <TaglineScene />
      </Sequence>

      {/* Section 4: Wave Counter (15-20 seconds) */}
      <Sequence from={15 * fps} durationInFrames={5 * fps} premountFor={fps}>
        <WaveCounterScene />
      </Sequence>

      {/* Section 5: Feature Cards (20-35 seconds) */}
      <Sequence from={20 * fps} durationInFrames={15 * fps} premountFor={fps}>
        <FeatureCardsScene />
      </Sequence>

      {/* Section 6: Climax (35-45 seconds) */}
      <Sequence from={35 * fps} durationInFrames={10 * fps} premountFor={fps}>
        <ClimaxScene />
      </Sequence>

      {/* Section 7: Outro (45-50 seconds) */}
      <Sequence from={45 * fps} durationInFrames={5 * fps} premountFor={fps}>
        <OutroScene />
      </Sequence>
    </AbsoluteFill>
  );
};
