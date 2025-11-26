import { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useState } from 'react';
import { Timer, SessionBlocks } from '../../components/focus/Timer';
import { AmbientPlayer } from '../../components/focus/AmbientPlayer';
import { useFocusStore } from '../../core/focus/store';
import { useChatSheet } from '../../components/chat/ChatProvider';
import { MessageCircleIcon, CheckCircleIcon, XIcon, PlaneIcon } from '../../components/ui/Icons';

function TaskList() {
  const [newTaskText, setNewTaskText] = useState('');
  const tasks = useFocusStore((s) => s.tasks);
  const addTask = useFocusStore((s) => s.addTask);
  const toggleTask = useFocusStore((s) => s.toggleTask);
  const removeTask = useFocusStore((s) => s.removeTask);

  const handleAddTask = () => {
    if (newTaskText.trim()) {
      addTask(newTaskText.trim());
      setNewTaskText('');
    }
  };

  return (
    <View style={styles.taskSection}>
      <Text style={styles.sectionTitle}>Tasks</Text>
      
      {/* Add task input */}
      <View style={styles.addTaskContainer}>
        <TextInput
          style={styles.taskInput}
          placeholder="Add a task..."
          placeholderTextColor="#6b7280"
          value={newTaskText}
          onChangeText={setNewTaskText}
          onSubmitEditing={handleAddTask}
          returnKeyType="done"
        />
        <TouchableOpacity 
          style={styles.addTaskButton}
          onPress={handleAddTask}
        >
          <Text style={styles.addTaskButtonText}>Add</Text>
        </TouchableOpacity>
      </View>

      {/* Task list */}
      <View style={styles.taskList}>
        {tasks.length === 0 ? (
          <Text style={styles.emptyTasksText}>No tasks yet</Text>
        ) : (
          tasks.map((task) => (
            <View key={task.id} style={styles.taskItem}>
              <TouchableOpacity 
                style={styles.taskCheckbox}
                onPress={() => toggleTask(task.id)}
              >
                {task.completed ? (
                  <CheckCircleIcon color="#22c55e" size={22} />
                ) : (
                  <View style={styles.uncheckedBox} />
                )}
              </TouchableOpacity>
              <Text style={[
                styles.taskText,
                task.completed && styles.taskTextCompleted,
              ]}>
                {task.title}
              </Text>
              <TouchableOpacity 
                style={styles.removeTaskButton}
                onPress={() => removeTask(task.id)}
              >
                <XIcon color="#6b7280" size={16} />
              </TouchableOpacity>
            </View>
          ))
        )}
      </View>
    </View>
  );
}

function StatsBar() {
  const stats = useFocusStore((s) => s.stats);

  return (
    <View style={styles.statsBar}>
      <View style={styles.statItem}>
        <Text style={styles.statValue}>{stats.todayMinutes}</Text>
        <Text style={styles.statLabel}>min today</Text>
      </View>
      <View style={styles.statDivider} />
      <View style={styles.statItem}>
        <Text style={styles.statValue}>{stats.sessionsCompleted}</Text>
        <Text style={styles.statLabel}>sessions</Text>
      </View>
      <View style={styles.statDivider} />
      <View style={styles.statItem}>
        <Text style={styles.statValue}>{stats.currentStreak}</Text>
        <Text style={styles.statLabel}>day streak</Text>
      </View>
    </View>
  );
}

function FlightContext() {
  const flightContext = useFocusStore((s) => s.flightContext);

  if (!flightContext) return null;

  return (
    <View style={styles.flightContext}>
      <View style={styles.flightContextIcon}>
        <PlaneIcon color="#60a5fa" size={16} />
      </View>
      <View style={styles.flightContextInfo}>
        <Text style={styles.flightContextTitle}>
          In Flight • {flightContext.remainingFlightMinutes}min remaining
        </Text>
        <Text style={styles.flightContextSubtitle}>
          Focus schedule adjusted for landing
        </Text>
      </View>
    </View>
  );
}

export default function FocusScreen() {
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  
  const remainingSeconds = useFocusStore((s) => s.remainingSeconds);
  const isRunning = useFocusStore((s) => s.isRunning);
  const blocks = useFocusStore((s) => s.blocks);
  const currentBlockIndex = useFocusStore((s) => s.currentBlockIndex);
  const focusDuration = useFocusStore((s) => s.focusDuration);
  const ambientSound = useFocusStore((s) => s.ambientSound);
  const volume = useFocusStore((s) => s.volume);
  
  const startSession = useFocusStore((s) => s.startSession);
  const pauseSession = useFocusStore((s) => s.pauseSession);
  const resetSession = useFocusStore((s) => s.resetSession);
  const tick = useFocusStore((s) => s.tick);
  const setAmbientSound = useFocusStore((s) => s.setAmbientSound);
  const setVolume = useFocusStore((s) => s.setVolume);
  const initializeBlocks = useFocusStore((s) => s.initializeBlocks);
  
  const { openChat } = useChatSheet();

  // Initialize blocks on mount
  useEffect(() => {
    if (blocks.length === 0) {
      initializeBlocks();
    }
  }, []);

  // Timer tick
  useEffect(() => {
    if (isRunning) {
      timerRef.current = setInterval(() => {
        tick();
      }, 1000);
    } else if (timerRef.current) {
      clearInterval(timerRef.current);
    }

    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    };
  }, [isRunning]);

  const currentBlock = blocks[currentBlockIndex];
  const sessionType = currentBlock?.type || 'focus';
  const totalSeconds = currentBlock?.duration || focusDuration;

  // Format blocks for the session blocks component
  const formattedBlocks = blocks.map((block, index) => ({
    type: block.type as 'focus' | 'break' | 'rest',
    duration: block.duration,
    completed: block.completed,
    current: index === currentBlockIndex,
  }));

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView 
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.title}>Focus</Text>
            <Text style={styles.subtitle}>Stay productive</Text>
          </View>
          <TouchableOpacity 
            style={styles.chatButton}
            onPress={() => openChat({ screen: 'focus' })}
          >
            <MessageCircleIcon color="#60a5fa" size={20} />
          </TouchableOpacity>
        </View>

        {/* Flight Context Banner */}
        <FlightContext />

        {/* Stats */}
        <StatsBar />

        {/* Timer */}
        <View style={styles.timerSection}>
          <Timer
            totalSeconds={totalSeconds}
            remainingSeconds={remainingSeconds}
            isRunning={isRunning}
            sessionType={sessionType}
            onStart={startSession}
            onPause={pauseSession}
            onReset={resetSession}
          />
          
          {/* Session blocks indicator */}
          {blocks.length > 0 && (
            <View style={styles.blocksWrapper}>
              <SessionBlocks blocks={formattedBlocks} />
              <Text style={styles.blockLabel}>
                {currentBlock?.label || 'Focus Session'}
              </Text>
            </View>
          )}
        </View>

        {/* Ambient Sound */}
        <View style={styles.section}>
          <AmbientPlayer
            currentSound={ambientSound}
            onSoundChange={setAmbientSound}
            volume={volume}
            onVolumeChange={setVolume}
          />
        </View>

        {/* Tasks */}
        <TaskList />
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
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    paddingVertical: 16,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: '#fff',
    letterSpacing: -0.5,
  },
  subtitle: {
    fontSize: 14,
    color: '#6b7280',
    marginTop: 2,
  },
  chatButton: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: 'rgba(96, 165, 250, 0.15)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  flightContext: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(96, 165, 250, 0.1)',
    borderRadius: 12,
    padding: 12,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: 'rgba(96, 165, 250, 0.2)',
  },
  flightContextIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: 'rgba(96, 165, 250, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  flightContextInfo: {
    flex: 1,
  },
  flightContextTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#60a5fa',
  },
  flightContextSubtitle: {
    fontSize: 12,
    color: 'rgba(96, 165, 250, 0.7)',
    marginTop: 2,
  },
  statsBar: {
    flexDirection: 'row',
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 14,
    padding: 16,
    marginBottom: 24,
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
  },
  statValue: {
    fontSize: 24,
    fontWeight: '700',
    color: '#fff',
  },
  statLabel: {
    fontSize: 11,
    color: '#6b7280',
    marginTop: 2,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  statDivider: {
    width: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    marginHorizontal: 16,
  },
  timerSection: {
    alignItems: 'center',
    paddingVertical: 20,
  },
  blocksWrapper: {
    width: '100%',
    marginTop: 24,
    paddingHorizontal: 20,
  },
  blockLabel: {
    textAlign: 'center',
    fontSize: 13,
    color: '#9ca3af',
    marginTop: 8,
  },
  section: {
    marginBottom: 24,
  },
  taskSection: {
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
  addTaskContainer: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 12,
  },
  taskInput: {
    flex: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 15,
    color: '#fff',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
  },
  addTaskButton: {
    backgroundColor: '#3b82f6',
    paddingHorizontal: 20,
    borderRadius: 12,
    justifyContent: 'center',
  },
  addTaskButtonText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 14,
  },
  taskList: {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 14,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
  },
  emptyTasksText: {
    color: '#6b7280',
    fontSize: 14,
    textAlign: 'center',
    paddingVertical: 24,
  },
  taskItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.06)',
  },
  taskCheckbox: {
    marginRight: 12,
  },
  uncheckedBox: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    borderColor: 'rgba(255, 255, 255, 0.3)',
  },
  taskText: {
    flex: 1,
    fontSize: 15,
    color: '#fff',
  },
  taskTextCompleted: {
    color: '#6b7280',
    textDecorationLine: 'line-through',
  },
  removeTaskButton: {
    padding: 4,
  },
});


