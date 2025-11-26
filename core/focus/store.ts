import { create } from 'zustand';
import type { FocusSession, FocusBlock, FocusTask, FocusStats, AmbientSound } from '../types';

interface FocusStore {
  // Current session state
  currentSession: FocusSession | null;
  remainingSeconds: number;
  isRunning: boolean;
  
  // Blocks for the current focus period
  blocks: FocusBlock[];
  currentBlockIndex: number;
  
  // Tasks
  tasks: FocusTask[];
  
  // Settings
  focusDuration: number; // seconds
  breakDuration: number; // seconds
  longBreakDuration: number; // seconds
  sessionsUntilLongBreak: number;
  
  // Ambient sound
  ambientSound: AmbientSound | null;
  volume: number;
  
  // Stats
  stats: FocusStats;
  
  // Flight context (when in-flight)
  flightContext: {
    flightId: string;
    remainingFlightMinutes: number;
    suggestedBlocks: FocusBlock[];
  } | null;

  // Actions
  startSession: () => void;
  pauseSession: () => void;
  resetSession: () => void;
  skipToNextBlock: () => void;
  tick: () => void;
  
  // Task actions
  addTask: (title: string) => void;
  toggleTask: (id: string) => void;
  removeTask: (id: string) => void;
  
  // Settings actions
  setFocusDuration: (minutes: number) => void;
  setBreakDuration: (minutes: number) => void;
  setAmbientSound: (sound: AmbientSound | null) => void;
  setVolume: (volume: number) => void;
  
  // Flight context
  setFlightContext: (context: FocusStore['flightContext']) => void;
  
  // Initialize default blocks
  initializeBlocks: () => void;
}

const DEFAULT_FOCUS_DURATION = 25 * 60; // 25 minutes
const DEFAULT_BREAK_DURATION = 5 * 60; // 5 minutes
const DEFAULT_LONG_BREAK_DURATION = 15 * 60; // 15 minutes

export const useFocusStore = create<FocusStore>((set, get) => ({
  currentSession: null,
  remainingSeconds: DEFAULT_FOCUS_DURATION,
  isRunning: false,
  
  blocks: [],
  currentBlockIndex: 0,
  
  tasks: [],
  
  focusDuration: DEFAULT_FOCUS_DURATION,
  breakDuration: DEFAULT_BREAK_DURATION,
  longBreakDuration: DEFAULT_LONG_BREAK_DURATION,
  sessionsUntilLongBreak: 4,
  
  ambientSound: null,
  volume: 0.5,
  
  stats: {
    todayMinutes: 0,
    weekMinutes: 0,
    currentStreak: 0,
    longestStreak: 0,
    sessionsCompleted: 0,
  },
  
  flightContext: null,

  startSession: () => {
    const { currentBlockIndex, blocks, focusDuration } = get();
    const block = blocks[currentBlockIndex];
    
    const session: FocusSession = {
      id: `session-${Date.now()}`,
      type: block?.type || 'focus',
      duration: block?.duration || focusDuration,
      startedAt: new Date().toISOString(),
      isActive: true,
    };
    
    set({
      currentSession: session,
      isRunning: true,
    });
  },

  pauseSession: () => {
    set({ isRunning: false });
  },

  resetSession: () => {
    const { currentBlockIndex, blocks, focusDuration } = get();
    const block = blocks[currentBlockIndex];
    
    set({
      remainingSeconds: block?.duration || focusDuration,
      isRunning: false,
      currentSession: null,
    });
  },

  skipToNextBlock: () => {
    const { currentBlockIndex, blocks } = get();
    const nextIndex = (currentBlockIndex + 1) % blocks.length;
    const nextBlock = blocks[nextIndex];
    
    // Mark current block as completed
    const updatedBlocks = blocks.map((block, index) => ({
      ...block,
      completed: index < nextIndex || (index === currentBlockIndex),
    }));
    
    set({
      currentBlockIndex: nextIndex,
      blocks: updatedBlocks,
      remainingSeconds: nextBlock?.duration || get().focusDuration,
      isRunning: false,
      currentSession: null,
    });
  },

  tick: () => {
    const { remainingSeconds, isRunning, stats } = get();
    
    if (!isRunning) return;
    
    if (remainingSeconds <= 0) {
      // Session complete
      get().skipToNextBlock();
      
      // Update stats
      set({
        stats: {
          ...stats,
          sessionsCompleted: stats.sessionsCompleted + 1,
          todayMinutes: stats.todayMinutes + Math.floor(get().focusDuration / 60),
        },
      });
      return;
    }
    
    set({ remainingSeconds: remainingSeconds - 1 });
  },

  addTask: (title: string) => {
    const task: FocusTask = {
      id: `task-${Date.now()}`,
      title,
      completed: false,
      createdAt: new Date().toISOString(),
    };
    
    set((state) => ({ tasks: [...state.tasks, task] }));
  },

  toggleTask: (id: string) => {
    set((state) => ({
      tasks: state.tasks.map(task =>
        task.id === id
          ? {
              ...task,
              completed: !task.completed,
              completedAt: !task.completed ? new Date().toISOString() : undefined,
            }
          : task
      ),
    }));
  },

  removeTask: (id: string) => {
    set((state) => ({
      tasks: state.tasks.filter(task => task.id !== id),
    }));
  },

  setFocusDuration: (minutes: number) => {
    const seconds = minutes * 60;
    set({ focusDuration: seconds });
    get().initializeBlocks();
  },

  setBreakDuration: (minutes: number) => {
    const seconds = minutes * 60;
    set({ breakDuration: seconds });
    get().initializeBlocks();
  },

  setAmbientSound: (sound: AmbientSound | null) => {
    set({ ambientSound: sound });
  },

  setVolume: (volume: number) => {
    set({ volume });
  },

  setFlightContext: (context) => {
    set({ flightContext: context });
    
    if (context) {
      // Generate flight-aware blocks
      const { remainingFlightMinutes } = context;
      const blocks: FocusBlock[] = [];
      let timeUsed = 0;
      let blockId = 0;
      
      // Reserve last 30 minutes for landing prep
      const usableTime = Math.max(0, remainingFlightMinutes - 30);
      
      while (timeUsed < usableTime) {
        // Focus block
        const focusDuration = Math.min(25, usableTime - timeUsed);
        if (focusDuration > 0) {
          blocks.push({
            id: `block-${blockId++}`,
            label: 'Focus',
            type: 'focus',
            duration: focusDuration * 60,
            completed: false,
          });
          timeUsed += focusDuration;
        }
        
        // Break block
        if (timeUsed < usableTime) {
          const breakDuration = Math.min(5, usableTime - timeUsed);
          if (breakDuration > 0) {
            blocks.push({
              id: `block-${blockId++}`,
              label: 'Break',
              type: 'break',
              duration: breakDuration * 60,
              completed: false,
            });
            timeUsed += breakDuration;
          }
        }
      }
      
      // Add landing prep block
      if (remainingFlightMinutes > 30) {
        blocks.push({
          id: `block-${blockId++}`,
          label: 'Landing Prep',
          type: 'rest',
          duration: 20 * 60,
          completed: false,
        });
      }
      
      set({ blocks, currentBlockIndex: 0, remainingSeconds: blocks[0]?.duration || DEFAULT_FOCUS_DURATION });
    }
  },

  initializeBlocks: () => {
    const { focusDuration, breakDuration, longBreakDuration, sessionsUntilLongBreak } = get();
    
    const blocks: FocusBlock[] = [];
    
    for (let i = 0; i < sessionsUntilLongBreak; i++) {
      blocks.push({
        id: `block-focus-${i}`,
        label: `Focus ${i + 1}`,
        type: 'focus',
        duration: focusDuration,
        completed: false,
      });
      
      const isLongBreak = i === sessionsUntilLongBreak - 1;
      blocks.push({
        id: `block-break-${i}`,
        label: isLongBreak ? 'Long Break' : 'Break',
        type: 'break',
        duration: isLongBreak ? longBreakDuration : breakDuration,
        completed: false,
      });
    }
    
    set({ blocks, currentBlockIndex: 0, remainingSeconds: focusDuration });
  },
}));


