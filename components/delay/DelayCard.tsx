import { View, Text, StyleSheet } from 'react-native';
import { StatusCard, ProgressBar } from '../ui/StatusCard';
import { AlertTriangleIcon, CheckCircleIcon, CloudIcon } from '../ui/Icons';
import type { DelayPredictionResponse, ContributingFactor } from '../../core/types';

interface DelayCardProps {
  prediction: DelayPredictionResponse;
  showFullDetails?: boolean;
}

function getRiskConfig(riskLevel: string) {
  switch (riskLevel) {
    case 'low':
      return {
        label: 'Likely On Time',
        variant: 'success' as const,
        icon: CheckCircleIcon,
        color: '#22c55e',
      };
    case 'moderate':
      return {
        label: 'Moderate Delay Risk',
        variant: 'warning' as const,
        icon: AlertTriangleIcon,
        color: '#f59e0b',
      };
    case 'high':
      return {
        label: 'High Delay Risk',
        variant: 'danger' as const,
        icon: AlertTriangleIcon,
        color: '#ef4444',
      };
    default:
      return {
        label: 'Unknown',
        variant: 'default' as const,
        icon: CloudIcon,
        color: '#6b7280',
      };
  }
}

function FactorItem({ factor, maxWeight }: { factor: ContributingFactor; maxWeight: number }) {
  const isPositive = factor.weight > 0;
  const color = isPositive ? '#f59e0b' : '#22c55e';
  const barWidth = Math.abs(factor.weight) / maxWeight * 100;

  return (
    <View style={styles.factorItem}>
      <View style={styles.factorHeader}>
        <Text style={styles.factorName}>{factor.factor}</Text>
        <Text style={[styles.factorWeight, { color }]}>
          {isPositive ? '+' : ''}{(factor.weight * 100).toFixed(0)}%
        </Text>
      </View>
      <View style={styles.factorBarContainer}>
        <View 
          style={[
            styles.factorBar, 
            { 
              width: `${barWidth}%`,
              backgroundColor: color,
            }
          ]} 
        />
      </View>
      {factor.description && (
        <Text style={styles.factorDescription}>{factor.description}</Text>
      )}
    </View>
  );
}

export function DelayCard({ prediction, showFullDetails = true }: DelayCardProps) {
  const riskConfig = getRiskConfig(prediction.riskLevel);
  const RiskIcon = riskConfig.icon;
  
  const maxWeight = Math.max(...prediction.contributingFactors.map(f => Math.abs(f.weight)));

  const probabilitySegments = [
    { 
      value: prediction.onTimeProbability, 
      color: '#22c55e',
      label: `${(prediction.onTimeProbability * 100).toFixed(0)}%`,
    },
    { 
      value: prediction.delayProbability, 
      color: '#f59e0b',
      label: `${(prediction.delayProbability * 100).toFixed(0)}%`,
    },
    { 
      value: prediction.cancelProbability, 
      color: '#ef4444',
      label: `${(prediction.cancelProbability * 100).toFixed(0)}%`,
    },
  ];

  return (
    <StatusCard 
      title="Delay Intelligence" 
      variant={riskConfig.variant}
    >
      {/* Risk Status */}
      <View style={styles.riskStatus}>
        <View style={[styles.riskIconContainer, { backgroundColor: `${riskConfig.color}20` }]}>
          <RiskIcon color={riskConfig.color} size={24} />
        </View>
        <View style={styles.riskInfo}>
          <Text style={[styles.riskLabel, { color: riskConfig.color }]}>
            {riskConfig.label}
          </Text>
          <Text style={styles.confidenceText}>
            {(prediction.confidence * 100).toFixed(0)}% confidence
          </Text>
        </View>
      </View>

      {/* Probability Bar */}
      <View style={styles.probabilitySection}>
        <View style={styles.probabilityLabels}>
          <Text style={styles.probabilityLabel}>On Time</Text>
          <Text style={styles.probabilityLabel}>Delayed</Text>
          <Text style={styles.probabilityLabel}>Cancelled</Text>
        </View>
        <ProgressBar segments={probabilitySegments} height={10} />
      </View>

      {/* Expected Delay */}
      {prediction.expectedDelayMinutes > 0 && (
        <View style={styles.expectedDelay}>
          <Text style={styles.expectedDelayLabel}>Expected Delay</Text>
          <Text style={styles.expectedDelayValue}>
            ~{prediction.expectedDelayMinutes} minutes
          </Text>
        </View>
      )}

      {/* Contributing Factors */}
      {showFullDetails && prediction.contributingFactors.length > 0 && (
        <View style={styles.factorsSection}>
          <Text style={styles.factorsTitle}>Contributing Factors</Text>
          {prediction.contributingFactors.slice(0, 3).map((factor, index) => (
            <FactorItem 
              key={index} 
              factor={factor} 
              maxWeight={maxWeight}
            />
          ))}
        </View>
      )}

      {/* Recommendation */}
      {prediction.recommendation && (
        <View style={styles.recommendation}>
          <Text style={styles.recommendationText}>{prediction.recommendation}</Text>
        </View>
      )}
    </StatusCard>
  );
}

// Compact version for inline use
interface DelayBadgeProps {
  riskLevel: 'low' | 'moderate' | 'high';
  expectedDelay?: number;
}

export function DelayBadge({ riskLevel, expectedDelay }: DelayBadgeProps) {
  const config = getRiskConfig(riskLevel);
  const Icon = config.icon;

  return (
    <View style={[styles.badge, { backgroundColor: `${config.color}15`, borderColor: `${config.color}30` }]}>
      <Icon color={config.color} size={14} />
      <Text style={[styles.badgeText, { color: config.color }]}>
        {config.label}
        {expectedDelay && expectedDelay > 0 && ` (~${expectedDelay}m)`}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  riskStatus: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  riskIconContainer: {
    width: 48,
    height: 48,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  riskInfo: {
    flex: 1,
  },
  riskLabel: {
    fontSize: 18,
    fontWeight: '700',
  },
  confidenceText: {
    fontSize: 13,
    color: '#6b7280',
    marginTop: 2,
  },
  probabilitySection: {
    marginBottom: 16,
  },
  probabilityLabels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  probabilityLabel: {
    fontSize: 11,
    color: '#9ca3af',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  expectedDelay: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: 'rgba(245, 158, 11, 0.1)',
    padding: 12,
    borderRadius: 10,
    marginBottom: 16,
  },
  expectedDelayLabel: {
    fontSize: 13,
    color: '#f59e0b',
  },
  expectedDelayValue: {
    fontSize: 15,
    fontWeight: '600',
    color: '#f59e0b',
  },
  factorsSection: {
    marginBottom: 16,
  },
  factorsTitle: {
    fontSize: 12,
    fontWeight: '600',
    color: '#6b7280',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 12,
  },
  factorItem: {
    marginBottom: 12,
  },
  factorHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  factorName: {
    fontSize: 13,
    color: '#e5e7eb',
    flex: 1,
  },
  factorWeight: {
    fontSize: 13,
    fontWeight: '600',
  },
  factorBarContainer: {
    height: 4,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 2,
    overflow: 'hidden',
  },
  factorBar: {
    height: '100%',
    borderRadius: 2,
  },
  factorDescription: {
    fontSize: 11,
    color: '#6b7280',
    marginTop: 4,
  },
  recommendation: {
    backgroundColor: 'rgba(96, 165, 250, 0.1)',
    padding: 12,
    borderRadius: 10,
    borderLeftWidth: 3,
    borderLeftColor: '#60a5fa',
  },
  recommendationText: {
    fontSize: 13,
    color: '#93c5fd',
    lineHeight: 18,
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
    borderWidth: 1,
    gap: 6,
  },
  badgeText: {
    fontSize: 12,
    fontWeight: '600',
  },
});


