import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Switch } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useState } from 'react';
import { UserIcon, PlaneIcon, ChevronRightIcon } from '../../components/ui/Icons';

function SettingsSection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>{title}</Text>
      <View style={styles.sectionContent}>
        {children}
      </View>
    </View>
  );
}

function SettingsRow({ 
  label, 
  value, 
  onPress, 
  isSwitch, 
  switchValue, 
  onSwitchChange 
}: { 
  label: string; 
  value?: string; 
  onPress?: () => void;
  isSwitch?: boolean;
  switchValue?: boolean;
  onSwitchChange?: (val: boolean) => void;
}) {
  return (
    <TouchableOpacity 
      style={styles.settingsRow}
      onPress={onPress}
      disabled={isSwitch}
    >
      <Text style={styles.settingsLabel}>{label}</Text>
      {isSwitch ? (
        <Switch
          value={switchValue}
          onValueChange={onSwitchChange}
          trackColor={{ false: '#374151', true: '#3b82f6' }}
          thumbColor="#fff"
        />
      ) : (
        <View style={styles.settingsValue}>
          <Text style={styles.settingsValueText}>{value}</Text>
          <ChevronRightIcon color="#6b7280" size={16} />
        </View>
      )}
    </TouchableOpacity>
  );
}

export default function ProfileScreen() {
  const [pushEnabled, setPushEnabled] = useState(true);
  const [delayAlerts, setDelayAlerts] = useState(true);
  const [gateChanges, setGateChanges] = useState(true);

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView 
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Profile Header */}
        <View style={styles.profileHeader}>
          <View style={styles.avatar}>
            <UserIcon color="#60a5fa" size={40} />
          </View>
          <View style={styles.profileInfo}>
            <Text style={styles.profileName}>Traveler</Text>
            <Text style={styles.profileEmail}>Sign in for more features</Text>
          </View>
          <TouchableOpacity style={styles.signInButton}>
            <Text style={styles.signInText}>Sign In</Text>
          </TouchableOpacity>
        </View>

        {/* Pro Badge */}
        <View style={styles.proBanner}>
          <View style={styles.proIcon}>
            <PlaneIcon color="#fbbf24" size={20} />
          </View>
          <View style={styles.proInfo}>
            <Text style={styles.proTitle}>SkyPilot Pro</Text>
            <Text style={styles.proSubtitle}>Unlock delay predictions & route weather</Text>
          </View>
          <TouchableOpacity style={styles.proButton}>
            <Text style={styles.proButtonText}>Upgrade</Text>
          </TouchableOpacity>
        </View>

        <SettingsSection title="Notifications">
          <SettingsRow 
            label="Push Notifications" 
            isSwitch 
            switchValue={pushEnabled}
            onSwitchChange={setPushEnabled}
          />
          <SettingsRow 
            label="Delay Alerts" 
            isSwitch 
            switchValue={delayAlerts}
            onSwitchChange={setDelayAlerts}
          />
          <SettingsRow 
            label="Gate Changes" 
            isSwitch 
            switchValue={gateChanges}
            onSwitchChange={setGateChanges}
          />
        </SettingsSection>

        <SettingsSection title="Preferences">
          <SettingsRow label="Time Format" value="24-hour" onPress={() => {}} />
          <SettingsRow label="Distance Units" value="Kilometers" onPress={() => {}} />
          <SettingsRow label="Temperature" value="Celsius" onPress={() => {}} />
          <SettingsRow label="Home Airport" value="Not set" onPress={() => {}} />
        </SettingsSection>

        <SettingsSection title="Focus Mode">
          <SettingsRow label="Default Timer" value="25 min" onPress={() => {}} />
          <SettingsRow label="Break Duration" value="5 min" onPress={() => {}} />
          <SettingsRow label="Ambient Sound" value="Airplane Hum" onPress={() => {}} />
        </SettingsSection>

        <SettingsSection title="About">
          <SettingsRow label="Version" value="1.0.0" />
          <SettingsRow label="Privacy Policy" onPress={() => {}} />
          <SettingsRow label="Terms of Service" onPress={() => {}} />
          <SettingsRow label="Open Source Licenses" onPress={() => {}} />
        </SettingsSection>

        <View style={styles.footer}>
          <Text style={styles.footerText}>SkyPilot</Text>
          <Text style={styles.footerSubtext}>Built with ❤️ for travelers</Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0a0a0f',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingBottom: 120,
  },
  profileHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 24,
  },
  avatar: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: 'rgba(96, 165, 250, 0.15)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  profileInfo: {
    flex: 1,
    marginLeft: 16,
  },
  profileName: {
    fontSize: 20,
    fontWeight: '600',
    color: '#fff',
  },
  profileEmail: {
    fontSize: 14,
    color: '#6b7280',
    marginTop: 2,
  },
  signInButton: {
    backgroundColor: '#3b82f6',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 10,
  },
  signInText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
  proBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(251, 191, 36, 0.1)',
    borderRadius: 16,
    padding: 16,
    marginBottom: 24,
    borderWidth: 1,
    borderColor: 'rgba(251, 191, 36, 0.2)',
  },
  proIcon: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: 'rgba(251, 191, 36, 0.15)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  proInfo: {
    flex: 1,
    marginLeft: 12,
  },
  proTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fbbf24',
  },
  proSubtitle: {
    fontSize: 12,
    color: 'rgba(251, 191, 36, 0.7)',
    marginTop: 2,
  },
  proButton: {
    backgroundColor: '#fbbf24',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
  },
  proButtonText: {
    color: '#0a0a0f',
    fontSize: 13,
    fontWeight: '700',
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 13,
    fontWeight: '600',
    color: '#6b7280',
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: 12,
  },
  sectionContent: {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 16,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
  },
  settingsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.06)',
  },
  settingsLabel: {
    fontSize: 15,
    color: '#fff',
  },
  settingsValue: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  settingsValueText: {
    fontSize: 14,
    color: '#6b7280',
  },
  footer: {
    alignItems: 'center',
    paddingTop: 32,
    paddingBottom: 16,
  },
  footerText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#374151',
  },
  footerSubtext: {
    fontSize: 12,
    color: '#4b5563',
    marginTop: 4,
  },
});

