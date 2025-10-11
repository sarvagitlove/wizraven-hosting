import React from 'react';
import { Box } from '@chakra-ui/react';
import ChatWindow from '../ChatWindow';

export default function ChatPage() {
  return (
    <Box h="calc(100vh - 80px)" p={4}>
      <ChatWindow />
    </Box>
  );
}
