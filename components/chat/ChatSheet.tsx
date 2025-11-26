import { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
} from 'react-native';
import { BlurView } from 'expo-blur';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
  runOnJS,
} from 'react-native-reanimated';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useChatSheet } from './ChatProvider';
import { SendIcon, XIcon, PlaneIcon } from '../ui/Icons';
import type { ChatMessage, QuickAction } from '../../core/types';

// Mock chatbot responses
const MOCK_RESPONSES: Record<string, string> = {
  'delay': "Based on current conditions, your flight has a 78% chance of being on time. The main factors are favorable weather at your destination and low airport congestion. I'll keep monitoring and alert you if anything changes.",
  'weather': "Weather at your destination looks good! Partly cloudy with temperatures around 18°C. No significant weather delays expected. The current visibility is excellent at 10km+.",
  'connection': "Your connection window of 1h 45m looks safe. Even with a 30-minute delay (which has 19% probability), you'd still have plenty of time. Gate B23 is a 12-minute walk from your arrival gate.",
  'seat': "You're in seat 14A - a window seat with good alignment. It's positioned between the wings, which means less engine noise but slightly limited emergency exit access. The legroom is standard at 31 inches.",
  'default': "I'm your SkyPilot assistant. I can help with flight delays, weather conditions, connection times, and travel tips. What would you like to know?",
};

const QUICK_ACTIONS: QuickAction[] = [
  { id: '1', label: 'Delay risk?', prompt: 'What is my delay risk?', icon: '⏱️' },
  { id: '2', label: 'Weather', prompt: 'What is the weather at my destination?', icon: '🌤️' },
  { id: '3', label: 'Connection', prompt: 'Is my connection safe?', icon: '🔄' },
  { id: '4', label: 'My seat', prompt: 'Tell me about my seat', icon: '💺' },
];

function generateResponse(message: string): string {
  const lowerMessage = message.toLowerCase();
  
  if (lowerMessage.includes('delay') || lowerMessage.includes('on time') || lowerMessage.includes('late')) {
    return MOCK_RESPONSES['delay'];
  }
  if (lowerMessage.includes('weather') || lowerMessage.includes('rain') || lowerMessage.includes('storm')) {
    return MOCK_RESPONSES['weather'];
  }
  if (lowerMessage.includes('connection') || lowerMessage.includes('connect') || lowerMessage.includes('transfer')) {
    return MOCK_RESPONSES['connection'];
  }
  if (lowerMessage.includes('seat') || lowerMessage.includes('legroom') || lowerMessage.includes('window')) {
    return MOCK_RESPONSES['seat'];
  }
  
  return MOCK_RESPONSES['default'];
}

function MessageBubble({ message }: { message: ChatMessage }) {
  const isUser = message.role === 'user';

  return (
    <View style={[styles.messageBubble, isUser ? styles.userBubble : styles.assistantBubble]}>
      {!isUser && (
        <View style={styles.assistantAvatar}>
          <PlaneIcon color="#60a5fa" size={14} />
        </View>
      )}
      <View style={[styles.bubbleContent, isUser ? styles.userBubbleContent : styles.assistantBubbleContent]}>
        <Text style={[styles.messageText, isUser && styles.userMessageText]}>
          {message.content}
        </Text>
        {message.isStreaming && (
          <View style={styles.streamingIndicator}>
            <ActivityIndicator size="small" color="#60a5fa" />
          </View>
        )}
      </View>
    </View>
  );
}

export function ChatSheet() {
  const { isOpen, closeChat, context } = useChatSheet();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputText, setInputText] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const scrollViewRef = useRef<ScrollView>(null);
  const insets = useSafeAreaInsets();

  const translateY = useSharedValue(1000);

  useEffect(() => {
    if (isOpen) {
      translateY.value = withSpring(0, { damping: 20, stiffness: 200 });
      
      // Add welcome message if empty
      if (messages.length === 0) {
        const welcomeMessage: ChatMessage = {
          id: 'welcome',
          role: 'assistant',
          content: context?.flight 
            ? `Hi! I'm tracking your ${context.flight.flightNumber} flight. How can I help?`
            : "Hi! I'm your SkyPilot assistant. Ask me anything about your flights, delays, or travel.",
          timestamp: new Date().toISOString(),
        };
        setMessages([welcomeMessage]);
      }
    } else {
      translateY.value = withTiming(1000, { duration: 300 });
    }
  }, [isOpen, context]);

  const gesture = Gesture.Pan()
    .onUpdate((event) => {
      if (event.translationY > 0) {
        translateY.value = event.translationY;
      }
    })
    .onEnd((event) => {
      if (event.translationY > 150 || event.velocityY > 500) {
        translateY.value = withTiming(1000, { duration: 300 });
        runOnJS(closeChat)();
      } else {
        translateY.value = withSpring(0, { damping: 20 });
      }
    });

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: translateY.value }],
  }));

  const handleSend = async () => {
    if (!inputText.trim()) return;

    const userMessage: ChatMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      content: inputText.trim(),
      timestamp: new Date().toISOString(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInputText('');
    setIsTyping(true);

    // Scroll to bottom
    setTimeout(() => {
      scrollViewRef.current?.scrollToEnd({ animated: true });
    }, 100);

    // Simulate AI response with typing delay
    setTimeout(() => {
      const response = generateResponse(userMessage.content);
      const assistantMessage: ChatMessage = {
        id: `assistant-${Date.now()}`,
        role: 'assistant',
        content: response,
        timestamp: new Date().toISOString(),
      };

      setMessages((prev) => [...prev, assistantMessage]);
      setIsTyping(false);

      setTimeout(() => {
        scrollViewRef.current?.scrollToEnd({ animated: true });
      }, 100);
    }, 1000 + Math.random() * 1000);
  };

  const handleQuickAction = (action: QuickAction) => {
    setInputText(action.prompt);
    handleSend();
  };

  if (!isOpen) return null;

  return (
    <View style={styles.overlay}>
      <TouchableOpacity 
        style={styles.backdrop} 
        activeOpacity={1}
        onPress={closeChat}
      />
      
      <GestureDetector gesture={gesture}>
        <Animated.View style={[styles.sheet, animatedStyle, { paddingBottom: insets.bottom }]}>
          <BlurView intensity={90} tint="dark" style={styles.blurContainer}>
            {/* Handle */}
            <View style={styles.handleContainer}>
              <View style={styles.handle} />
            </View>

            {/* Header */}
            <View style={styles.header}>
              <View style={styles.headerLeft}>
                <View style={styles.headerIcon}>
                  <PlaneIcon color="#60a5fa" size={18} />
                </View>
                <View>
                  <Text style={styles.headerTitle}>SkyPilot</Text>
                  <Text style={styles.headerSubtitle}>
                    {context?.flight ? `Tracking ${context.flight.flightNumber}` : 'Travel Assistant'}
                  </Text>
                </View>
              </View>
              <TouchableOpacity style={styles.closeButton} onPress={closeChat}>
                <XIcon color="#9ca3af" size={20} />
              </TouchableOpacity>
            </View>

            {/* Messages */}
            <ScrollView 
              ref={scrollViewRef}
              style={styles.messagesContainer}
              contentContainerStyle={styles.messagesContent}
              showsVerticalScrollIndicator={false}
            >
              {messages.map((message) => (
                <MessageBubble key={message.id} message={message} />
              ))}
              
              {isTyping && (
                <View style={styles.typingIndicator}>
                  <View style={styles.typingDot} />
                  <View style={[styles.typingDot, styles.typingDotDelay1]} />
                  <View style={[styles.typingDot, styles.typingDotDelay2]} />
                </View>
              )}
            </ScrollView>

            {/* Quick Actions */}
            {messages.length <= 1 && (
              <ScrollView 
                horizontal 
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.quickActionsContainer}
              >
                {QUICK_ACTIONS.map((action) => (
                  <TouchableOpacity
                    key={action.id}
                    style={styles.quickAction}
                    onPress={() => handleQuickAction(action)}
                  >
                    <Text style={styles.quickActionEmoji}>{action.icon}</Text>
                    <Text style={styles.quickActionLabel}>{action.label}</Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            )}

            {/* Input */}
            <KeyboardAvoidingView 
              behavior={Platform.OS === 'ios' ? 'padding' : undefined}
            >
              <View style={styles.inputContainer}>
                <TextInput
                  style={styles.input}
                  placeholder="Ask anything..."
                  placeholderTextColor="#6b7280"
                  value={inputText}
                  onChangeText={setInputText}
                  onSubmitEditing={handleSend}
                  returnKeyType="send"
                  multiline
                  maxLength={500}
                />
                <TouchableOpacity 
                  style={[styles.sendButton, !inputText.trim() && styles.sendButtonDisabled]}
                  onPress={handleSend}
                  disabled={!inputText.trim()}
                >
                  <SendIcon color={inputText.trim() ? '#fff' : '#6b7280'} size={20} />
                </TouchableOpacity>
              </View>
            </KeyboardAvoidingView>
          </BlurView>
        </Animated.View>
      </GestureDetector>
    </View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 1000,
  },
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  sheet: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: '85%',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    overflow: 'hidden',
  },
  blurContainer: {
    flex: 1,
    backgroundColor: 'rgba(15, 15, 20, 0.95)',
  },
  handleContainer: {
    alignItems: 'center',
    paddingVertical: 12,
  },
  handle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.06)',
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  headerIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: 'rgba(96, 165, 250, 0.15)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  headerTitle: {
    fontSize: 17,
    fontWeight: '600',
    color: '#fff',
  },
  headerSubtitle: {
    fontSize: 13,
    color: '#6b7280',
    marginTop: 1,
  },
  closeButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  messagesContainer: {
    flex: 1,
  },
  messagesContent: {
    padding: 20,
    paddingBottom: 8,
  },
  messageBubble: {
    flexDirection: 'row',
    marginBottom: 16,
  },
  userBubble: {
    justifyContent: 'flex-end',
  },
  assistantBubble: {
    justifyContent: 'flex-start',
  },
  assistantAvatar: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: 'rgba(96, 165, 250, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 8,
    marginTop: 2,
  },
  bubbleContent: {
    maxWidth: '80%',
    borderRadius: 18,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  userBubbleContent: {
    backgroundColor: '#3b82f6',
    borderBottomRightRadius: 4,
  },
  assistantBubbleContent: {
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    borderBottomLeftRadius: 4,
  },
  messageText: {
    fontSize: 15,
    lineHeight: 21,
    color: '#e5e7eb',
  },
  userMessageText: {
    color: '#fff',
  },
  streamingIndicator: {
    marginTop: 8,
  },
  typingIndicator: {
    flexDirection: 'row',
    marginLeft: 36,
    gap: 4,
    paddingVertical: 8,
  },
  typingDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#6b7280',
    opacity: 0.6,
  },
  typingDotDelay1: {
    opacity: 0.8,
  },
  typingDotDelay2: {
    opacity: 1,
  },
  quickActionsContainer: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 8,
  },
  quickAction: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.06)',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 20,
    marginRight: 8,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
  },
  quickActionEmoji: {
    fontSize: 14,
    marginRight: 6,
  },
  quickActionLabel: {
    fontSize: 13,
    color: '#9ca3af',
    fontWeight: '500',
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.06)',
    gap: 10,
  },
  input: {
    flex: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.06)',
    borderRadius: 22,
    paddingHorizontal: 18,
    paddingVertical: 12,
    fontSize: 15,
    color: '#fff',
    maxHeight: 100,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
  },
  sendButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#3b82f6',
    justifyContent: 'center',
    alignItems: 'center',
  },
  sendButtonDisabled: {
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
  },
});


