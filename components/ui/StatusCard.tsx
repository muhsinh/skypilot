import { View, Text, StyleSheet, ViewStyle } from 'react-native';
import { BlurView } from 'expo-blur';
import { ReactNode } from 'react';

interface StatusCardProps {
  title?: string;
  subtitle?: string;
  children?: ReactNode;
  variant?: 'default' | 'success' | 'warning' | 'danger' | 'info';
  style?: ViewStyle;
  blurIntensity?: number;
}

const variantColors = {
  default: {
    border: 'rgba(255, 255, 255, 0.1)',
    accent: '#60a5fa',
    background: 'rgba(255, 255, 255, 0.05)',
  },
  success: {
    border: 'rgba(34, 197, 94, 0.3)',
    accent: '#22c55e',
    background: 'rgba(34, 197, 94, 0.1)',
  },
  warning: {
    border: 'rgba(245, 158, 11, 0.3)',
    accent: '#f59e0b',
    background: 'rgba(245, 158, 11, 0.1)',
  },
  danger: {
    border: 'rgba(239, 68, 68, 0.3)',
    accent: '#ef4444',
    background: 'rgba(239, 68, 68, 0.1)',
  },
  info: {
    border: 'rgba(96, 165, 250, 0.3)',
    accent: '#60a5fa',
    background: 'rgba(96, 165, 250, 0.1)',
  },
};

export function StatusCard({ 
  title, 
  subtitle, 
  children, 
  variant = 'default',
  style,
  blurIntensity = 40,
}: StatusCardProps) {
  const colors = variantColors[variant];

  return (
    <View style={[styles.container, { borderColor: colors.border }, style]}>
      <BlurView 
        intensity={blurIntensity} 
        tint="dark" 
        style={[styles.blur, { backgroundColor: colors.background }]}
      >
        {title && (
          <View style={styles.header}>
            <View style={[styles.accentBar, { backgroundColor: colors.accent }]} />
            <View style={styles.headerText}>
              <Text style={styles.title}>{title}</Text>
              {subtitle && <Text style={styles.subtitle}>{subtitle}</Text>}
            </View>
          </View>
        )}
        {children && <View style={styles.content}>{children}</View>}
      </BlurView>
    </View>
  );
}

// Compact variant for inline status
interface StatusPillProps {
  label: string;
  variant?: 'default' | 'success' | 'warning' | 'danger' | 'info';
}

export function StatusPill({ label, variant = 'default' }: StatusPillProps) {
  const colors = variantColors[variant];

  return (
    <View style={[styles.pill, { backgroundColor: colors.background, borderColor: colors.border }]}>
      <View style={[styles.pillDot, { backgroundColor: colors.accent }]} />
      <Text style={[styles.pillText, { color: colors.accent }]}>{label}</Text>
    </View>
  );
}

// Progress bar component
interface ProgressBarProps {
  segments: Array<{
    value: number;
    color: string;
    label?: string;
  }>;
  height?: number;
}

export function ProgressBar({ segments, height = 8 }: ProgressBarProps) {
  const total = segments.reduce((acc, s) => acc + s.value, 0);

  return (
    <View style={styles.progressContainer}>
      <View style={[styles.progressTrack, { height }]}>
        {segments.map((segment, index) => (
          <View
            key={index}
            style={[
              styles.progressSegment,
              {
                flex: segment.value / total,
                backgroundColor: segment.color,
                borderTopLeftRadius: index === 0 ? 4 : 0,
                borderBottomLeftRadius: index === 0 ? 4 : 0,
                borderTopRightRadius: index === segments.length - 1 ? 4 : 0,
                borderBottomRightRadius: index === segments.length - 1 ? 4 : 0,
              },
            ]}
          />
        ))}
      </View>
      <View style={styles.progressLabels}>
        {segments.map((segment, index) => (
          segment.label && (
            <View key={index} style={[styles.progressLabel, { flex: segment.value / total }]}>
              <Text style={[styles.progressLabelText, { color: segment.color }]}>
                {segment.label}
              </Text>
            </View>
          )
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: 16,
    borderWidth: 1,
    overflow: 'hidden',
  },
  blur: {
    padding: 16,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  accentBar: {
    width: 3,
    height: '100%',
    minHeight: 40,
    borderRadius: 2,
    marginRight: 12,
  },
  headerText: {
    flex: 1,
  },
  title: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
  },
  subtitle: {
    fontSize: 13,
    color: '#9ca3af',
    marginTop: 2,
  },
  content: {
    marginTop: 12,
  },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 12,
    borderWidth: 1,
  },
  pillDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginRight: 6,
  },
  pillText: {
    fontSize: 12,
    fontWeight: '600',
  },
  progressContainer: {
    marginTop: 8,
  },
  progressTrack: {
    flexDirection: 'row',
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressSegment: {
    height: '100%',
  },
  progressLabels: {
    flexDirection: 'row',
    marginTop: 6,
  },
  progressLabel: {
    alignItems: 'center',
  },
  progressLabelText: {
    fontSize: 11,
    fontWeight: '500',
  },
});


