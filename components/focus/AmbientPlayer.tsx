import { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { VolumeIcon, VolumeOffIcon } from '../ui/Icons';
import type { AmbientSound } from '../../core/types';

interface AmbientPlayerProps {
  currentSound: AmbientSound | null;
  onSoundChange: (sound: AmbientSound | null) => void;
  volume: number;
  onVolumeChange: (volume: number) => void;
}

const SOUNDS: Array<{ id: AmbientSound; label: string; emoji: string }> = [
  { id: 'airplane_hum', label: 'Airplane', emoji: '✈️' },
  { id: 'rain', label: 'Rain', emoji: '🌧️' },
  { id: 'ocean', label: 'Ocean', emoji: '🌊' },
  { id: 'forest', label: 'Forest', emoji: '🌲' },
  { id: 'cafe', label: 'Café', emoji: '☕' },
  { id: 'white_noise', label: 'White Noise', emoji: '📻' },
  { id: 'lofi', label: 'Lo-Fi', emoji: '🎵' },
];

export function AmbientPlayer({
  currentSound,
  onSoundChange,
  volume,
  onVolumeChange,
}: AmbientPlayerProps) {
  const [isExpanded, setIsExpanded] = useState(false);

  const handleSoundToggle = (soundId: AmbientSound) => {
    if (currentSound === soundId) {
      onSoundChange(null);
    } else {
      onSoundChange(soundId);
    }
  };

  const currentSoundData = SOUNDS.find(s => s.id === currentSound);

  return (
    <View style={styles.container}>
      {/* Collapsed view */}
      <TouchableOpacity 
        style={styles.header}
        onPress={() => setIsExpanded(!isExpanded)}
      >
        <View style={styles.headerLeft}>
          {currentSound ? (
            <VolumeIcon color="#60a5fa" size={20} />
          ) : (
            <VolumeOffIcon color="#6b7280" size={20} />
          )}
          <Text style={styles.headerText}>
            {currentSoundData ? `${currentSoundData.emoji} ${currentSoundData.label}` : 'Ambient Sound'}
          </Text>
        </View>
        <Text style={styles.expandText}>
          {isExpanded ? 'Hide' : 'Show'}
        </Text>
      </TouchableOpacity>

      {/* Expanded view */}
      {isExpanded && (
        <View style={styles.content}>
          {/* Sound options */}
          <ScrollView 
            horizontal 
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.soundsContainer}
          >
            {SOUNDS.map((sound) => (
              <TouchableOpacity
                key={sound.id}
                style={[
                  styles.soundButton,
                  currentSound === sound.id && styles.soundButtonActive,
                ]}
                onPress={() => handleSoundToggle(sound.id)}
              >
                <Text style={styles.soundEmoji}>{sound.emoji}</Text>
                <Text style={[
                  styles.soundLabel,
                  currentSound === sound.id && styles.soundLabelActive,
                ]}>
                  {sound.label}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>

          {/* Volume slider */}
          {currentSound && (
            <View style={styles.volumeContainer}>
              <Text style={styles.volumeLabel}>Volume</Text>
              <View style={styles.volumeSlider}>
                <View style={styles.volumeTrack}>
                  <View 
                    style={[styles.volumeFill, { width: `${volume * 100}%` }]} 
                  />
                </View>
                <View style={styles.volumeButtons}>
                  {[0.25, 0.5, 0.75, 1].map((level) => (
                    <TouchableOpacity
                      key={level}
                      style={[
                        styles.volumeButton,
                        volume === level && styles.volumeButtonActive,
                      ]}
                      onPress={() => onVolumeChange(level)}
                    >
                      <Text style={styles.volumeButtonText}>
                        {level * 100}%
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>
            </View>
          )}
        </View>
      )}
    </View>
  );
}

// Compact ambient toggle for inline use
interface AmbientToggleProps {
  isPlaying: boolean;
  soundLabel: string;
  onToggle: () => void;
}

export function AmbientToggle({ isPlaying, soundLabel, onToggle }: AmbientToggleProps) {
  return (
    <TouchableOpacity 
      style={[styles.toggle, isPlaying && styles.toggleActive]}
      onPress={onToggle}
    >
      {isPlaying ? (
        <VolumeIcon color="#60a5fa" size={16} />
      ) : (
        <VolumeOffIcon color="#6b7280" size={16} />
      )}
      <Text style={[styles.toggleText, isPlaying && styles.toggleTextActive]}>
        {soundLabel}
      </Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
    overflow: 'hidden',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  headerText: {
    fontSize: 15,
    color: '#fff',
    fontWeight: '500',
  },
  expandText: {
    fontSize: 13,
    color: '#60a5fa',
    fontWeight: '500',
  },
  content: {
    paddingBottom: 16,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.06)',
  },
  soundsContainer: {
    paddingHorizontal: 12,
    paddingTop: 16,
    gap: 8,
  },
  soundButton: {
    alignItems: 'center',
    justifyContent: 'center',
    width: 72,
    height: 72,
    borderRadius: 16,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    marginHorizontal: 4,
  },
  soundButtonActive: {
    backgroundColor: 'rgba(96, 165, 250, 0.2)',
    borderWidth: 1,
    borderColor: 'rgba(96, 165, 250, 0.4)',
  },
  soundEmoji: {
    fontSize: 24,
    marginBottom: 4,
  },
  soundLabel: {
    fontSize: 11,
    color: '#9ca3af',
    fontWeight: '500',
  },
  soundLabelActive: {
    color: '#60a5fa',
  },
  volumeContainer: {
    marginTop: 16,
    paddingHorizontal: 16,
  },
  volumeLabel: {
    fontSize: 12,
    color: '#6b7280',
    marginBottom: 8,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  volumeSlider: {
    gap: 8,
  },
  volumeTrack: {
    height: 4,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 2,
    overflow: 'hidden',
  },
  volumeFill: {
    height: '100%',
    backgroundColor: '#60a5fa',
    borderRadius: 2,
  },
  volumeButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  volumeButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
  },
  volumeButtonActive: {
    backgroundColor: 'rgba(96, 165, 250, 0.2)',
  },
  volumeButtonText: {
    fontSize: 12,
    color: '#9ca3af',
  },
  toggle: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    gap: 6,
  },
  toggleActive: {
    backgroundColor: 'rgba(96, 165, 250, 0.15)',
    borderWidth: 1,
    borderColor: 'rgba(96, 165, 250, 0.3)',
  },
  toggleText: {
    fontSize: 13,
    color: '#6b7280',
  },
  toggleTextActive: {
    color: '#60a5fa',
  },
});


