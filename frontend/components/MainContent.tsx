import React from 'react';
import { Box, VStack } from '@chakra-ui/react';
import { useView } from '../context/ViewContext';
import ChatPage from './pages/ChatPage';
import SupportPage from './pages/SupportPage';
import DocsPage from './pages/DocsPage';

const MainContent: React.FC<{ children?: React.ReactNode }> = ({ children }) => {
  const { view } = useView();

  return (
    <VStack align="stretch" spacing={6}>
      <Box>
        {view === 'chat' && <ChatPage />}
        {view === 'support' && <SupportPage />}
        {view === 'docs' && <DocsPage />}
        {view === 'feature' && <div>Feature Requests (coming soon)</div>}
      </Box>
    </VStack>
  );
};

export default MainContent;
