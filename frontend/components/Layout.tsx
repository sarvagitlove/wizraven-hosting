import React from 'react';
import { Box, Flex, useColorModeValue } from '@chakra-ui/react';
import Sidebar from './Sidebar';
import MainContent from './MainContent';
import { ViewProvider } from '../context/ViewContext';

const Layout: React.FC<{ children?: React.ReactNode }> = ({ children }) => {
  const bg = useColorModeValue('gray.50', 'gray.900');

  return (
    <ViewProvider>
      <Flex bg={bg} minH="100vh" align="stretch">
        <Sidebar />
        <Box as="main" flex="1" p={{ base: 4, md: 8 }} minH="100vh">
          <MainContent>{children}</MainContent>
        </Box>
      </Flex>
    </ViewProvider>
  );
};

export default Layout;

