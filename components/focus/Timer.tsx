import { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withRepeat,
  withSequence,
  interpolate,
  Easing,
} from 'react-native-reanimated';
import Svg, { Circle, G } from 'react-native-svg';
import { PlayIcon, PauseIcon, RefreshIcon } from '../ui/Icons';
import * as Haptics from 'expo-haptics';

interface TimerProps {
  totalSeconds: number;
  remainingSeconds: number;
  isRunning: boolean;
  sessionType: 'focus' | 'break' | 'rest';
  onStart: () => void;
  onPause: () => void;
  onReset: () => void;
}

const AnimatedCircle = Animated.createAnimatedComponent(Circle);

export function Timer({
  totalSeconds,
  remainingSeconds,
  isRunning,
  sessionType,
  onStart,
  onPause,
  onReset,
}: TimerProps) {
  const pulseAnim = useSharedValue(1);
  const glowAnim = useSharedValue(0);

  const progress = remainingSeconds / totalSeconds;
  const minutes = Math.floor(remainingSeconds / 60);
  const seconds = remainingSeconds % 60;

  // Circle dimensions
  const size = 280;
  const strokeWidth = 8;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference * (1 - progress);

  // Color based on session type
  const getColors = () => {
    switch (sessionType) {
      case 'focus':
        return { primary: '#3b82f6', secondary: '#60a5fa', glow: 'rgba(59, 130, 246, 0.3)' };
      case 'break':
        return { primary: '#22c55e', secondary: '#4ade80', glow: 'rgba(34, 197, 94, 0.3)' };
      case 'rest':
        return { primary: '#a855f7', secondary: '#c084fc', glow: 'rgba(168, 85, 247, 0.3)' };
      default:
        return { primary: '#3b82f6', secondary: '#60a5fa', glow: 'rgba(59, 130, 246, 0.3)' };
    }
  };

  const colors = getColors();

  useEffect(() => {
    if (isRunning) {
      pulseAnim.value = withRepeat(
        withSequence(
          withTiming(1.02, { duration: 1000, easing: Easing.inOut(Easing.ease) }),
          withTiming(1, { duration: 1000, easing: Easing.inOut(Easing.ease) })
        ),
        -1,
        true
      );
      glowAnim.value = withRepeat(
        withSequence(
          withTiming(1, { duration: 2000 }),
          withTiming(0.5, { duration: 2000 })
        ),
        -1,
        true
      );
    } else {
      pulseAnim.value = withTiming(1, { duration: 300 });
      glowAnim.value = withTiming(0, { duration: 300 });
    }
  }, [isRunning]);

  const animatedContainerStyle = useAnimatedStyle(() => ({
    transform: [{ scale: pulseAnim.value }],
  }));

  const animatedGlowStyle = useAnimatedStyle(() => ({
    opacity: interpolate(glowAnim.value, [0, 1], [0.2, 0.6]),
  }));

  const handlePlayPause = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    if (isRunning) {
      onPause();
    } else {
      onStart();
    }
  };

  const handleReset = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onReset();
  };

  return (
    <View style={styles.container}>
      <Animated.View style={[styles.timerContainer, animatedContainerStyle]}>
        {/* Glow effect */}
        <Animated.View 
          style={[
            styles.glow, 
            { backgroundColor: colors.glow },
            animatedGlowStyle,
          ]} 
        />

        {/* Timer circle */}
        <Svg width={size} height={size} style={styles.svg}>
          <G rotation="-90" origin={`${size / 2}, ${size / 2}`}>
            {/* Background circle */}
            <Circle
              cx={size / 2}
              cy={size / 2}
              r={radius}
              stroke="rgba(255, 255, 255, 0.08)"
              strokeWidth={strokeWidth}
              fill="transparent"
            />
            {/* Progress circle */}
            <Circle
              cx={size / 2}
              cy={size / 2}
              r={radius}
              stroke={colors.primary}
              strokeWidth={strokeWidth}
              fill="transparent"
              strokeDasharray={circumference}
              strokeDashoffset={strokeDashoffset}
              strokeLinecap="round"
            />
          </G>
        </Svg>

        {/* Time display */}
        <View style={styles.timeDisplay}>
          <Text style={styles.timeText}>
            {String(minutes).padStart(2, '0')}:{String(seconds).padStart(2, '0')}
          </Text>
          <Text style={[styles.sessionLabel, { color: colors.secondary }]}>
            {sessionType.charAt(0).toUpperCase() + sessionType.slice(1)}
          </Text>
        </View>
      </Animated.View>

      {/* Controls */}
      <View style={styles.controls}>
        <TouchableOpacity 
          style={styles.resetButton} 
          onPress={handleReset}
        >
          <RefreshIcon color="#6b7280" size={24} />
        </TouchableOpacity>

        <TouchableOpacity 
          style={[styles.playButton, { backgroundColor: colors.primary }]} 
          onPress={handlePlayPause}
        >
          {isRunning ? (
            <PauseIcon color="#fff" size={32} />
          ) : (
            <PlayIcon color="#fff" size={32} />
          )}
        </TouchableOpacity>

        <View style={styles.placeholderButton} />
      </View>
    </View>
  );
}

// Session block indicator
interface SessionBlocksProps {
  blocks: Array<{
    type: 'focus' | 'break' | 'rest';
    duration: number;
    completed: boolean;
    current: boolean;
  }>;
}

export function SessionBlocks({ blocks }: SessionBlocksProps) {
  const getBlockColor = (type: string, completed: boolean, current: boolean) => {
    const baseColors = {
      focus: '#3b82f6',
      break: '#22c55e',
      rest: '#a855f7',
    };
    const color = baseColors[type as keyof typeof baseColors] || '#6b7280';
    
    if (current) return color;
    if (completed) return `${color}80`;
    return 'rgba(255, 255, 255, 0.1)';
  };

  return (
    <View style={styles.blocksContainer}>
      {blocks.map((block, index) => (
        <View key={index} style={styles.blockWrapper}>
          <View 
            style={[
              styles.block,
              { 
                backgroundColor: getBlockColor(block.type, block.completed, block.current),
                flex: block.duration,
              },
              block.current && styles.currentBlock,
            ]} 
          />
          {index < blocks.length - 1 && <View style={styles.blockSeparator} />}
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
  },
  timerContainer: {
    width: 280,
    height: 280,
    alignItems: 'center',
    justifyContent: 'center',
  },
  glow: {
    position: 'absolute',
    width: 300,
    height: 300,
    borderRadius: 150,
  },
  svg: {
    position: 'absolute',
  },
  timeDisplay: {
    alignItems: 'center',
  },
  timeText: {
    fontSize: 64,
    fontWeight: '200',
    color: '#fff',
    letterSpacing: -2,
    fontVariant: ['tabular-nums'],
  },
  sessionLabel: {
    fontSize: 14,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 2,
    marginTop: 4,
  },
  controls: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 40,
    gap: 24,
  },
  resetButton: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  playButton: {
    width: 72,
    height: 72,
    borderRadius: 36,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#3b82f6',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 12,
    elevation: 8,
  },
  placeholderButton: {
    width: 56,
    height: 56,
  },
  blocksContainer: {
    flexDirection: 'row',
    height: 6,
    borderRadius: 3,
    overflow: 'hidden',
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    marginTop: 32,
    width: '100%',
  },
  blockWrapper: {
    flexDirection: 'row',
    flex: 1,
  },
  block: {
    height: '100%',
    borderRadius: 3,
  },
  currentBlock: {
    shadowColor: '#fff',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.5,
    shadowRadius: 4,
  },
  blockSeparator: {
    width: 2,
    backgroundColor: '#0a0a0f',
  },
});


