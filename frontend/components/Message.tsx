import React, { useState, useEffect } from 'react';
import { Box, Flex, Text, VStack, useColorModeValue } from '@chakra-ui/react';
import { motion } from 'framer-motion';

type MessageProps = {
  content: string;
  sender: 'user' | 'assistant';
  timestamp: Date;
  enhanced?: boolean;
  system?: boolean;
};
export const Message: React.FC<MessageProps> = ({ content, sender, timestamp, system = false }) => {
  const [mounted, setMounted] = useState(false);
  
  // Prevent hydration mismatch for timestamps
  useEffect(() => {
    setMounted(true);
  }, []);

  const isUser = sender === 'user';
  
  // ChatGPT-style colors
  const userBg = useColorModeValue('blue.500', 'blue.600');
  const assistantBg = useColorModeValue('white', 'gray.700');
  const systemBg = useColorModeValue('blue.50', 'blue.900');
  
  const userColor = 'white';
  const assistantColor = useColorModeValue('gray.800', 'gray.100');
  const systemColor = useColorModeValue('blue.800', 'blue.100');

  const bg = system ? systemBg : (isUser ? userBg : assistantBg);
  const color = system ? systemColor : (isUser ? userColor : assistantColor);
  const borderColor = useColorModeValue('gray.200', 'gray.600');

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      <Flex justify={system ? 'center' : (isUser ? 'flex-end' : 'flex-start')} w="100%">
        <Box
          bg={bg}
          color={color}
          p={4}
          borderRadius="xl"
          maxW={system ? "90%" : "75%"}
          border={isUser ? "none" : "1px solid"}
          borderColor={borderColor}
          boxShadow={isUser ? "md" : "sm"}
        >
          <VStack align="flex-start" spacing={2}>
            <Text whiteSpace="pre-wrap" lineHeight="1.6">
              {content}
            </Text>
            <Text fontSize="xs" opacity={0.7} alignSelf={isUser ? 'flex-end' : 'flex-start'}>
              {mounted ? timestamp.toLocaleTimeString() : ''}
            </Text>
          </VStack>
        </Box>
      </Flex>
    </motion.div>
  );
};

export default Message;