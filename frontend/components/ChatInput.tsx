import React, { KeyboardEvent, useState } from 'react';
import {
  Flex,
  IconButton,
  Textarea,
  useColorModeValue,
  Box,
} from '@chakra-ui/react';
import { motion } from 'framer-motion';
import { FiSend } from 'react-icons/fi';

type Props = {
  enhanced?: boolean;
  onSend?: (text: string) => void;
};

const ChatInput: React.FC<Props> = ({ enhanced = false, onSend }) => {
  const [message, setMessage] = useState('');
  const bg = useColorModeValue('white', 'gray.800');
  const borderColor = useColorModeValue('gray.200', 'gray.600');

  const handleSend = () => {
    if (message.trim()) {
      if (onSend) {
        onSend(message.trim());
      } else {
        // fallback behavior
        if (enhanced) console.log('[ENHANCED] Sending message:', message);
        else console.log('Sending message:', message);
      }
      setMessage('');
    }
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <Box position="relative">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
      >
        <Flex gap={2} alignItems="flex-end">
          <Textarea
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={enhanced ? 'Enhanced mode: ask anything with context...' : 'Type your message...'}
            minH="60px"
            maxH="200px"
            bg={bg}
            borderColor={borderColor}
            _focus={{
              borderColor: 'blue.500',
              boxShadow: 'lg',
            }}
            _hover={{
              borderColor: 'blue.400',
            }}
            resize="none"
            fontSize="md"
            transition="all 0.2s"
          />
          <motion.div whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }}>
            <IconButton
              aria-label="Send message"
              icon={<FiSend />}
              colorScheme="blue"
              onClick={handleSend}
              isDisabled={!message.trim()}
              size="lg"
              borderRadius="full"
              shadow="md"
              _hover={{
                transform: 'translateY(-2px)',
                shadow: 'lg',
              }}
            />
          </motion.div>
        </Flex>
      </motion.div>
    </Box>
  );
};

export default ChatInput;