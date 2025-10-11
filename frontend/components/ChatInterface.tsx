import { useState, useRef, useEffect } from 'react';
import {
  Box,
  Input,
  IconButton,
  VStack,
  Container,
  Spinner,
  useColorModeValue,
  Text,
} from '@chakra-ui/react';
import { IoSend } from 'react-icons/io5';
import ChatMessage from './ChatMessage';

interface Message {
  content: string;
  isUser: boolean;
  timestamp: number;
}

export default function ChatInterface() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const bg = useColorModeValue('gray.50', 'gray.900');
  const borderColor = useColorModeValue('gray.200', 'gray.700');

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;

    const userMessage = {
      content: input.trim(),
      isUser: true,
      timestamp: Date.now(),
    };

    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);

    try {
      // Replace with your actual API call
      const headers: Record<string,string> = { 'Content-Type': 'application/json' }
      try {
        const sessRaw = typeof window !== 'undefined' ? localStorage.getItem('session') : null
        if (sessRaw) {
          const sess = JSON.parse(sessRaw)
          const token = sess?.access_token || sess?.accessToken || sess?.token
          if (token) headers['Authorization'] = `Bearer ${token}`
        }
      } catch (e) {}

      const response = await fetch('/api/analyze', {
        method: 'POST',
        headers,
        body: JSON.stringify({ content: userMessage.content }),
      });

      const data = await response.json();
      
      const assistantMessage = {
        content: data.content || 'I apologize, but I am unable to process that request.',
        isUser: false,
        timestamp: Date.now(),
      };

      setMessages(prev => [...prev, assistantMessage]);
    } catch (error) {
      const errorMessage = {
        content: 'I apologize, but I encountered an error processing your request.',
        isUser: false,
        timestamp: Date.now(),
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
      inputRef.current?.focus();
    }
  };

  return (
    <Box h="100vh" display="flex" flexDirection="column">
      <Container maxW="container.lg" flex="1" py={4} overflow="hidden" display="flex" flexDirection="column">
        <Box flex="1" overflow="auto" px={4}>
          <VStack spacing={4} align="stretch">
            {messages.map((message, index) => (
              <ChatMessage
                key={message.timestamp}
                content={message.content}
                isUser={message.isUser}
              />
            ))}
            {isLoading && (
              <Box ml={4}>
                <Spinner size="sm" />
              </Box>
            )}
            <div ref={messagesEndRef} />
          </VStack>
        </Box>
        <Box mt={4}>
          <form onSubmit={handleSubmit}>
            <Box display="flex" gap={2}>
              <Input
                ref={inputRef}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Type your message..."
                size="lg"
                bg={bg}
                borderColor={borderColor}
                disabled={isLoading}
              />
              <IconButton
                type="submit"
                aria-label="Send message"
                icon={<IoSend />}
                size="lg"
                colorScheme="blue"
                isLoading={isLoading}
              />
            </Box>
          </form>
        </Box>
      </Container>
    </Box>
  );
}