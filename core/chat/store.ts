import { create } from 'zustand';
import type { ChatMessage, ChatContext, QuickAction } from '../types';

interface ChatStore {
  messages: ChatMessage[];
  isLoading: boolean;
  context: ChatContext | null;
  
  // Actions
  addMessage: (message: ChatMessage) => void;
  setMessages: (messages: ChatMessage[]) => void;
  clearMessages: () => void;
  setContext: (context: ChatContext | null) => void;
  setLoading: (loading: boolean) => void;
  
  // Send message and get response
  sendMessage: (content: string) => Promise<void>;
}

// Mock AI response generator
async function generateAIResponse(
  messages: ChatMessage[],
  context: ChatContext | null
): Promise<string> {
  // Simulate network delay
  await new Promise((resolve) => setTimeout(resolve, 800 + Math.random() * 1200));

  const lastMessage = messages[messages.length - 1];
  if (!lastMessage) return "I'm here to help with your travel questions!";

  const content = lastMessage.content.toLowerCase();

  // Context-aware responses
  if (context?.currentFlight) {
    const flight = context.currentFlight;

    if (content.includes('delay') || content.includes('on time')) {
      return `Based on current data for ${flight.flightNumber}, there's a 78% probability of arriving on time. ${
        flight.delayMinutes && flight.delayMinutes > 0
          ? `Current delay is ${flight.delayMinutes} minutes.`
          : 'No delays reported so far.'
      } Main factors: favorable weather and moderate airport traffic.`;
    }

    if (content.includes('gate') || content.includes('terminal')) {
      return `${flight.flightNumber} is departing from Gate ${flight.gate || 'TBD'}, Terminal ${flight.terminal || 'TBD'}. I recommend arriving at least 30 minutes before boarding for international flights.`;
    }

    if (content.includes('weather') || content.includes('destination')) {
      return `Weather at ${flight.arrivalAirport}: Partly cloudy, 18°C. Visibility is excellent at 10km+. No weather-related delays expected for your arrival.`;
    }

    if (content.includes('connection') || content.includes('transfer')) {
      return `For ${flight.flightNumber} to ${flight.arrivalAirport}: Your connection window looks manageable. I'll monitor for any delays and alert you if timing becomes tight.`;
    }
  }

  // General responses
  if (content.includes('hello') || content.includes('hi') || content.includes('hey')) {
    return "Hello! I'm SkyPilot, your travel assistant. I can help with flight tracking, delay predictions, weather updates, and travel tips. What would you like to know?";
  }

  if (content.includes('help')) {
    return `I can help you with:
• Flight delay predictions and status updates
• Weather at your departure and arrival airports
• Connection time analysis
• Gate and terminal information
• General travel tips

Just ask me anything about your journey!`;
  }

  if (content.includes('turbulence')) {
    return 'Based on current atmospheric conditions, light turbulence is expected over the Atlantic. This is normal for this route and nothing to be concerned about. The crew will notify passengers if conditions change.';
  }

  if (content.includes('seat') || content.includes('upgrade')) {
    return 'For seat recommendations, I consider: window alignment, proximity to lavatories, emergency exits, and engine noise. Would you like me to suggest a better seat if one becomes available?';
  }

  if (content.includes('food') || content.includes('meal')) {
    return 'Most long-haul flights offer complimentary meals. For special dietary requirements, these are typically requested at booking. The crew usually begins service about 30-45 minutes after takeoff.';
  }

  if (content.includes('wifi') || content.includes('internet')) {
    return 'In-flight WiFi availability varies by aircraft and airline. I recommend checking your boarding pass or asking the crew. Many airlines offer complimentary messaging or paid internet packages.';
  }

  // Default response
  return "I can help with flight tracking, delay predictions, weather, and travel tips. Could you be more specific about what you'd like to know about your journey?";
}

export const useChatStore = create<ChatStore>((set, get) => ({
  messages: [],
  isLoading: false,
  context: null,

  addMessage: (message) => {
    set((state) => ({
      messages: [...state.messages, message],
    }));
  },

  setMessages: (messages) => set({ messages }),

  clearMessages: () => set({ messages: [] }),

  setContext: (context) => set({ context }),

  setLoading: (loading) => set({ isLoading: loading }),

  sendMessage: async (content: string) => {
    const { messages, context, addMessage, setLoading } = get();

    // Add user message
    const userMessage: ChatMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      content,
      timestamp: new Date().toISOString(),
    };
    addMessage(userMessage);

    // Generate response
    setLoading(true);
    try {
      const response = await generateAIResponse([...messages, userMessage], context);
      
      const assistantMessage: ChatMessage = {
        id: `assistant-${Date.now()}`,
        role: 'assistant',
        content: response,
        timestamp: new Date().toISOString(),
      };
      addMessage(assistantMessage);
    } catch (error) {
      const errorMessage: ChatMessage = {
        id: `error-${Date.now()}`,
        role: 'assistant',
        content: "I'm having trouble connecting right now. Please try again in a moment.",
        timestamp: new Date().toISOString(),
      };
      addMessage(errorMessage);
    } finally {
      setLoading(false);
    }
  },
}));


