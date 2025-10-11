import React, { useEffect, useRef } from 'react';
import { VStack, Box, Badge } from '@chakra-ui/react';
import Message from './Message';
import { motion, AnimatePresence } from 'framer-motion';

type MessageType = {
  id: string;
  content: string;
  sender: 'user' | 'assistant';
  timestamp: Date;
};

type ChatMessage = {
  id: string;
  content: string;
  sender: 'user' | 'assistant';
  timestamp: Date | string;
};

type Props = {
  enhanced?: boolean;
  messages?: ChatMessage[];
};

const MessageList: React.FC<Props> = ({ enhanced = false, messages }) => {
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const localMessages: ChatMessage[] = [
    {
      id: '1',
      content: 'Hello! How can I help you today?',
      sender: 'assistant',
      timestamp: new Date(),
    },
    {
      id: '2',
      content: 'I have a question about the documentation.',
      sender: 'user',
      timestamp: new Date(),
    },
  ];

  const effectiveMessages = messages && messages.length ? messages : localMessages;

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [effectiveMessages]);

  return (
    <Box w="full">
      <AnimatePresence>
        <VStack spacing={6} align="stretch">
          {enhanced && (
            <Badge alignSelf="center" colorScheme="blue" variant="subtle" fontSize="sm" px={3} py={1}>
              Enhanced mode
            </Badge>
          )}
          {effectiveMessages.map((message) => (
            <Message
              key={message.id}
              content={message.content}
              sender={message.sender}
              timestamp={typeof message.timestamp === 'string' ? new Date(message.timestamp) : message.timestamp}
              system={(message as any).system}
              enhanced={enhanced}
            />
          ))}
        </VStack>
      </AnimatePresence>
      <div ref={messagesEndRef} />
    </Box>
  );
};

export default MessageList;