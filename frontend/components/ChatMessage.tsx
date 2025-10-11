import { Box, Text, useColorModeValue } from '@chakra-ui/react';

interface ChatMessageProps {
  content: string;
  isUser: boolean;
}

export default function ChatMessage({ content, isUser }: ChatMessageProps) {
  const bgColor = useColorModeValue(
    isUser ? 'blue.50' : 'gray.50',
    isUser ? 'blue.800' : 'gray.700'
  );
  const textColor = useColorModeValue(
    'gray.800',
    'white'
  );

  return (
    <Box
      maxW="80%"
      ml={isUser ? 'auto' : '0'}
      mr={isUser ? '0' : 'auto'}
      bg={bgColor}
      p={4}
      borderRadius="lg"
      my={2}
    >
      <Text color={textColor}>{content}</Text>
    </Box>
  );
}