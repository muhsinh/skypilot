import React, { createContext, useContext, useState, useCallback, ReactNode } from 'react';
import { ChatSheet } from './ChatSheet';
import type { FlightStatus, Trip } from '../../core/types';

interface ChatContextValue {
  isOpen: boolean;
  openChat: (context?: ChatContext) => void;
  closeChat: () => void;
  context: ChatContext | null;
}

interface ChatContext {
  flight?: FlightStatus;
  trip?: Trip;
  screen?: string;
}

const ChatContext = createContext<ChatContextValue | null>(null);

export function useChatSheet() {
  const context = useContext(ChatContext);
  if (!context) {
    throw new Error('useChatSheet must be used within ChatProvider');
  }
  return context;
}

interface ChatProviderProps {
  children: ReactNode;
}

export function ChatProvider({ children }: ChatProviderProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [chatContext, setChatContext] = useState<ChatContext | null>(null);

  const openChat = useCallback((context?: ChatContext) => {
    setChatContext(context || null);
    setIsOpen(true);
  }, []);

  const closeChat = useCallback(() => {
    setIsOpen(false);
  }, []);

  return (
    <ChatContext.Provider value={{ isOpen, openChat, closeChat, context: chatContext }}>
      {children}
      <ChatSheet />
    </ChatContext.Provider>
  );
}

